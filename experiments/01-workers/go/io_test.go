package main

import (
	"sync/atomic"
	"testing"
	"time"
)

func TestPipeHTTP(t *testing.T) {
	server := newResponder("pipe", time.Millisecond)
	defer server.close()
	const n = 64
	expected := make([]int, n)
	for i := range expected {
		expected[i] = i
	}
	run := func(i int) (int, time.Duration, time.Duration) {
		start := time.Now()
		server.fetch(i)
		return i, 0, time.Since(start)
	}
	for _, workers := range []int{8, 32} {
		row := measure(workers, n, run, expected)
		if row["callMs"].(map[string]float64)["p50"] < 1 {
			t.Fatal("request delay missing")
		}
	}
	if server.hits.Load() != 2*n {
		t.Fatal("request count mismatch")
	}
}

func TestBoundedReadPool(t *testing.T) {
	// Keep the test independent of a running database.
	pool := make(chan struct{}, poolSize)
	for i := 0; i < poolSize; i++ {
		pool <- struct{}{}
	}
	expected := make([]int, jobs)
	var seen [100000]bool
	for i := range expected {
		key := lookupKey(i)
		if seen[key] {
			t.Fatalf("duplicate key %d", key)
		}
		seen[key] = true
		expected[i] = key*3 + 7
	}
	var count atomic.Int32
	row := measure(512, jobs, func(i int) (int, time.Duration, time.Duration) {
		begin := time.Now()
		<-pool
		leased := time.Now()
		count.Add(1)
		value := lookupKey(i)*3 + 7
		time.Sleep(50 * time.Microsecond)
		pool <- struct{}{}
		return value, leased.Sub(begin), time.Since(leased)
	}, expected)
	if count.Load() != jobs || len(pool) != poolSize {
		t.Fatal("jobs or leases lost")
	}
	for _, key := range []string{"callMs", "acquireMs", "serviceMs", "queueMs", "completionMs"} {
		d := row[key].(map[string]float64)
		if d["p50"] < 0 || d["p50"] > d["p95"] || d["p95"] > d["p99"] || d["p99"] > row["wallMs"].(float64) {
			t.Fatal(key, d)
		}
	}
}
