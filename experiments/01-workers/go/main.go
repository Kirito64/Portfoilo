package main

import (
	"encoding/json"
	"fmt"
	"os"
	"runtime"
	"sort"
	"strconv"
	"sync"
	"sync/atomic"
	"syscall"
	"time"
)

const jobs, size = 2000, 5000

// Match the Bun kernel: trial division of odd candidates in [start, end).
func countPrimes(start, end int) int {
	count := 0
	if start <= 2 && end > 2 {
		count++
	}
next:
	for n := max(3, start|1); n < end; n += 2 {
		for d := 3; d*d <= n; d += 2 {
			if n%d == 0 {
				continue next
			}
		}
		count++
	}
	return count
}

func expectedCounts() []int {
	composite := make([]bool, jobs*size)
	composite[0], composite[1] = true, true
	for i := 2; i*i < len(composite); i++ {
		if !composite[i] {
			for k := i * i; k < len(composite); k += i {
				composite[k] = true
			}
		}
	}
	expected := make([]int, jobs)
	total := 0
	for i, skip := range composite {
		if !skip {
			expected[i/size]++
			total++
		}
	}
	if total != 664579 {
		panic("reference count mismatch")
	}
	return expected
}

func cpuMS() float64 {
	var u syscall.Rusage
	if err := syscall.Getrusage(syscall.RUSAGE_SELF, &u); err != nil {
		panic(err)
	}
	return float64(u.Utime.Nano()+u.Stime.Nano()) / 1e6
}

func percentiles(values []float64) map[string]float64 {
	sort.Float64s(values)
	at := func(p int) float64 { return values[(len(values)*p+99)/100-1] }
	return map[string]float64{"p50": at(50), "p95": at(95), "p99": at(99)}
}

type batch struct {
	start        time.Time
	cursor       atomic.Int32
	counts       [jobs]int
	starts, ends [jobs]time.Duration
	done         sync.WaitGroup
}

func (b *batch) work() {
	defer b.done.Done()
	for {
		i := int(b.cursor.Add(1)) - 1
		if i >= jobs {
			return
		}
		b.starts[i] = time.Since(b.start)
		b.counts[i] = countPrimes(i*size, (i+1)*size)
		b.ends[i] = time.Since(b.start)
	}
}

func trial(workers int) map[string]any {
	expected := expectedCounts()
	// Each goroutine receives exactly one dispatch per pass, even at 512.
	pool := make([]chan *batch, workers)
	var ready sync.WaitGroup
	ready.Add(workers)
	for i := range pool {
		pool[i] = make(chan *batch, 1)
		go func(in <-chan *batch) {
			ready.Done()
			for b := range in {
				b.work()
			}
		}(pool[i])
	}
	ready.Wait()
	run := func() map[string]any {
		b := new(batch)
		for i := range b.counts {
			b.counts[i] = -1
		}
		b.done.Add(workers)
		cpuStart := cpuMS()
		b.start = time.Now()
		for _, in := range pool {
			in <- b
		}
		b.done.Wait()
		elapsed := time.Since(b.start)
		cpu := cpuMS() - cpuStart
		rss := residentMiB()
		queue, service, completion := make([]float64, jobs), make([]float64, jobs), make([]float64, jobs)
		for i, want := range expected {
			if b.counts[i] != want || b.ends[i] < b.starts[i] || b.ends[i] > elapsed {
				panic(fmt.Sprintf("invalid result at range %d", i))
			}
			queue[i] = float64(b.starts[i]) / 1e6
			service[i] = float64(b.ends[i]-b.starts[i]) / 1e6
			completion[i] = float64(b.ends[i]) / 1e6
		}
		return map[string]any{
			"workers": workers, "wallMs": float64(elapsed) / 1e6, "jobsPerSec": jobs / elapsed.Seconds(),
			"cpuMs": cpu, "rssMiB": rss, "queueMs": percentiles(queue),
			"serviceMs": percentiles(service), "completionMs": percentiles(completion),
		}
	}
	run()
	result := run()
	for _, in := range pool {
		close(in)
	}
	return result
}

func main() {
	if len(os.Args) == 4 && (os.Args[1] == "http" || os.Args[1] == "db") {
		rounds, err := strconv.Atoi(os.Args[3])
		if err != nil {
			panic(err)
		}
		if os.Args[1] == "db" {
			runDB(os.Args[2], rounds)
		} else {
			runHTTP(os.Args[2], rounds)
		}
		return
	}
	if len(os.Args) != 2 {
		panic("provide the worker count")
	}
	n, err := strconv.Atoi(os.Args[1])
	if err != nil || n < 1 || n > 512 {
		panic("expected 1 to 512 workers")
	}
	result := trial(n)
	result["go"] = runtime.Version()
	result["gomaxprocs"] = runtime.GOMAXPROCS(0)
	result["jobs"], result["size"] = jobs, size
	if err := json.NewEncoder(os.Stdout).Encode(result); err != nil {
		panic(err)
	}
}
