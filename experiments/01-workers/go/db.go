package main

import (
	"bufio"
	"context"
	"fmt"
	"io"
	"os"
	"os/exec"
	"strconv"
	"strings"
	"time"
)

const poolSize = 10

type dbSession struct {
	cmd *exec.Cmd
	in  io.WriteCloser
	out *bufio.Scanner
}

func openSession(ctx context.Context, engine string) (*dbSession, string) {
	cmd := exec.CommandContext(ctx, "bun", "pg-worker.ts", engine)
	cmd.Stderr = os.Stderr
	input, err := cmd.StdinPipe()
	if err != nil {
		panic(err)
	}
	output, err := cmd.StdoutPipe()
	if err != nil {
		panic(err)
	}
	if err = cmd.Start(); err != nil {
		panic(err)
	}
	session := &dbSession{cmd, input, bufio.NewScanner(output)}
	line := session.read()
	if !strings.HasPrefix(line, "ready ") {
		panic("missing SQL setup confirmation")
	}
	return session, strings.TrimPrefix(line, "ready ")
}

func (s *dbSession) read() string {
	if s.out.Scan() {
		return s.out.Text()
	}
	if err := s.out.Err(); err != nil {
		panic(err)
	}
	panic("unexpected end of SQL worker output")
}

func (s *dbSession) query(key int) int {
	if _, err := fmt.Fprintln(s.in, key); err != nil {
		panic(err)
	}
	n, err := strconv.Atoi(s.read())
	if err != nil {
		panic(err)
	}
	return n
}

// Walk a fixed set of distinct keys across the table instead of reading adjacent rows.
func lookupKey(i int) int { return (i*7919 + 17) % 100_000 }

func runDB(engine string, rounds int) {
	if engine != "pglite" && engine != "postgres" {
		panic("expected postgres or pglite")
	}
	ctx, cancel := context.WithTimeout(context.Background(), 10*time.Minute)
	defer cancel()
	pool := make(chan *dbSession, poolSize)
	var version string
	for i := 0; i < poolSize; i++ {
		session, serverVersion := openSession(ctx, engine)
		pool <- session
		if i > 0 && version != serverVersion {
			panic("inconsistent database versions")
		}
		version = serverVersion
	}
	expected := make([]int, jobs)
	for i := range expected {
		expected[i] = lookupKey(i)*3 + 7
	}
	run := func(i int) (int, time.Duration, time.Duration) {
		start := time.Now()
		session := <-pool
		acquired := time.Now()
		value := session.query(lookupKey(i))
		call := time.Since(acquired)
		pool <- session
		return value, acquired.Sub(start), call
	}
	// The initial one-batch warm-up showed a substantial first-round slowdown.
	const warmups = 50
	for i := 0; i < warmups; i++ {
		measure(poolSize, jobs, run, expected)
	}
	sweep(rounds, []string{engine}, func(_ string, workers int) map[string]any {
		row := measure(workers, jobs, run, expected)
		row["warmupBatches"] = warmups
		row["poolSize"], row["serverVersion"], row["tableRows"] = poolSize, version, 100_000
		return row
	})
	for i := 0; i < poolSize; i++ {
		session := <-pool
		session.in.Close()
		if err := session.cmd.Wait(); err != nil {
			panic(err)
		}
	}
}
