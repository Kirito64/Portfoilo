package main

import (
	"encoding/json"
	"fmt"
	"math/rand"
	"os"
	"runtime"
	"sync"
	"sync/atomic"
	"time"
)

var levels = []int{1, 2, 4, 6, 8, 10, 12, 16, 24, 32, 64, 128, 256, 512}

type jobFunc func(i int) (value int, acquire, call time.Duration)
type observation struct {
	start, end, acquire, call time.Duration
	value                     int
}

// All jobs are available at release. Each worker takes the next unclaimed id.
func measure(workers, n int, run jobFunc, expected []int) map[string]any {
	results := make([]observation, n)
	var cursor atomic.Int32
	var done, ready sync.WaitGroup
	var start time.Time
	release := make(chan struct{})
	done.Add(workers)
	ready.Add(workers)
	for w := 0; w < workers; w++ {
		go func() {
			defer done.Done()
			ready.Done()
			<-release
			for {
				i := int(cursor.Add(1)) - 1
				if i >= n {
					return
				}
				row := &results[i]
				row.start = time.Since(start)
				row.value, row.acquire, row.call = run(i)
				row.end = time.Since(start)
			}
		}()
	}
	ready.Wait()
	cpuStart := cpuMS()
	start = time.Now()
	close(release)
	done.Wait()
	elapsed := time.Since(start)
	cpu := cpuMS() - cpuStart
	rss := residentMiB()
	queue, service, completion, acquire, call := make([]float64, n), make([]float64, n), make([]float64, n), make([]float64, n), make([]float64, n)
	for i, row := range results {
		if row.value != expected[i] || row.end == 0 || row.end > elapsed {
			panic(fmt.Sprintf("invalid job %d", i))
		}
		queue[i] = float64(row.start) / 1e6
		service[i] = float64(row.end-row.start) / 1e6
		completion[i] = float64(row.end) / 1e6
		acquire[i] = float64(row.acquire) / 1e6
		call[i] = float64(row.call) / 1e6
	}
	return map[string]any{"workers": workers, "completed": n, "wallMs": float64(elapsed) / 1e6,
		"jobsPerSec": float64(n) / elapsed.Seconds(), "cpuMs": cpu, "rssMiB": rss,
		"queueMs": percentiles(queue), "serviceMs": percentiles(service), "completionMs": percentiles(completion),
		"acquireMs": percentiles(acquire), "callMs": percentiles(call)}
}

func sweep(rounds int, modes []string, trial func(string, int) map[string]any) {
	if rounds < 1 || rounds > 7 {
		panic("choose 1 to 7 rounds")
	}
	rng := rand.New(rand.NewSource(4567))
	encoder := json.NewEncoder(os.Stdout)
	for round := 1; round <= rounds; round++ {
		for _, index := range rng.Perm(len(levels)) {
			workers := levels[index]
			for m := range modes {
				mode := modes[(round+index+m)%len(modes)]
				row := trial(mode, workers)
				row["mode"], row["round"] = mode, round
				row["go"], row["gomaxprocs"] = runtime.Version(), runtime.GOMAXPROCS(0)
				if err := encoder.Encode(row); err != nil {
					panic(err)
				}
				fmt.Fprintf(os.Stderr, "round %d %s %d workers %.2f ms\n", round, mode, workers, row["wallMs"])
			}
		}
	}
}

func runHTTP(transport string, rounds int) {
	const delay = 10 * time.Millisecond
	r := newResponder(transport, delay)
	defer r.close()
	primes := expectedCounts()
	ids := make([]int, jobs)
	for i := range ids {
		ids[i] = i
	}
	sweep(rounds, []string{"http", "mixed"}, func(mode string, workers int) map[string]any {
		expected := ids
		if mode == "mixed" {
			expected = primes
		}
		run := func(i int) (int, time.Duration, time.Duration) {
			value := i
			if mode == "mixed" {
				value = countPrimes(i*size, (i+1)*size)
			}
			start := time.Now()
			r.fetch(i)
			return value, 0, time.Since(start)
		}
		// One wave warms keep-alive connections before every batch.
		measure(workers, workers, run, expected)
		before := r.hits.Load()
		row := measure(workers, jobs, run, expected)
		if r.hits.Load()-before != jobs {
			panic("unexpected HTTP request count")
		}
		row["transport"], row["delayMs"], row["maxConns"] = transport, delay.Milliseconds(), 512
		row["status200"] = jobs
		delete(row, "acquireMs")
		return row
	})
}
