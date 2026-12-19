package main

import (
	"reflect"
	"testing"
)

func TestHalfOpenRanges(t *testing.T) {
	for _, c := range []struct{ start, end, want int }{
		{0, 2, 0}, {2, 3, 1}, {3, 5, 1}, {5, 5, 0}, {0, 100, 25},
	} {
		if got := countPrimes(c.start, c.end); got != c.want {
			t.Errorf("[%d, %d): got %d, want %d", c.start, c.end, got, c.want)
		}
	}
}

func TestNearestRank(t *testing.T) {
	values := make([]float64, jobs)
	for i := range values {
		values[i] = float64(jobs - i)
	}
	want := map[string]float64{"p50": 1000, "p95": 1900, "p99": 1980}
	if got := percentiles(values); !reflect.DeepEqual(got, want) {
		t.Fatal(got)
	}
}

func TestConcurrentBatch(t *testing.T) {
	// trial validates every range in both passes against a sieve.
	result := trial(16)
	completion := result["completionMs"].(map[string]float64)
	if completion["p99"] > result["wallMs"].(float64) || result["jobsPerSec"].(float64) <= 0 {
		t.Fatal(result)
	}
}
