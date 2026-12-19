package main

import (
	"context"
	"fmt"
	"io"
	"net"
	"net/http"
	"strconv"
	"sync"
	"sync/atomic"
	"time"
)

// Serve real HTTP/1.1 over Go pipes when the host cannot bind a TCP port.
type pipeListener struct {
	incoming chan net.Conn
	stop     chan struct{}
	once     sync.Once
}

func (l *pipeListener) Accept() (net.Conn, error) {
	select {
	case c := <-l.incoming:
		return c, nil
	case <-l.stop:
		return nil, net.ErrClosed
	}
}
func (l *pipeListener) Close() error   { l.once.Do(func() { close(l.stop) }); return nil }
func (l *pipeListener) Addr() net.Addr { return &net.TCPAddr{IP: net.IPv4(127, 0, 0, 1)} }
func (l *pipeListener) dial(ctx context.Context, _, _ string) (net.Conn, error) {
	client, server := net.Pipe()
	select {
	case l.incoming <- server:
		return client, nil
	case <-ctx.Done():
	case <-l.stop:
	}
	client.Close()
	server.Close()
	return nil, net.ErrClosed
}

type responder struct {
	client *http.Client
	server *http.Server
	url    string
	hits   atomic.Int64
}

func newResponder(mode string, delay time.Duration) *responder {
	t := &http.Transport{MaxIdleConns: 512, MaxIdleConnsPerHost: 512, MaxConnsPerHost: 512}
	r := &responder{client: &http.Client{Transport: t, Timeout: 5 * time.Second}}
	var listener net.Listener
	switch mode {
	case "pipe":
		l := &pipeListener{incoming: make(chan net.Conn), stop: make(chan struct{})}
		t.DialContext = l.dial
		listener = l
	case "tcp":
		var err error
		listener, err = net.Listen("tcp4", "127.0.0.1:0")
		if err != nil {
			panic(err)
		}
	default:
		panic("expected pipe or tcp")
	}
	r.url = "http://" + listener.Addr().String() + "/"
	r.server = &http.Server{Handler: http.HandlerFunc(func(w http.ResponseWriter, req *http.Request) {
		r.hits.Add(1)
		time.Sleep(delay)
		io.WriteString(w, req.URL.Path[1:])
	})}
	go func() {
		if err := r.server.Serve(listener); err != http.ErrServerClosed {
			panic(err)
		}
	}()
	return r
}

func (r *responder) close() { r.client.CloseIdleConnections(); r.server.Close() }
func (r *responder) fetch(i int) {
	key := strconv.Itoa(i)
	response, err := r.client.Get(r.url + key)
	if err != nil {
		panic(err)
	}
	defer response.Body.Close()
	body, err := io.ReadAll(response.Body)
	if err != nil || response.StatusCode != 200 || string(body) != key {
		panic(fmt.Sprintf("HTTP job %d: status %d, read error %v, body %q", i, response.StatusCode, err, body))
	}
}
