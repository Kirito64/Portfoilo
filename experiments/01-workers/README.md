# 01 · When do more workers slow a system down?

## How the workload changes the answer

[Explore all four workloads](workloads.html) · [Methods and reproduction steps](METHODS.md)

On a 12-core laptop, I expected HTTP to keep benefiting from extra workers long after prime counting stopped getting faster. I was less sure what would happen when every job had to do both.

The table shows median milliseconds to finish 2,000 jobs across seven batches at each count. Read down each column. The jobs differ across columns.

| Go workers | CPU | HTTP | CPU then HTTP | Ten PGlite slots |
| ---: | ---: | ---: | ---: | ---: |
| 1 | 479.33 | 22,171.74 | 24,268.45 | 277.42 |
| 10 | 64.30 | 2,231.31 | 2,405.35 | **35.53** |
| 16 | **58.73** | 1,391.75 | 1,498.63 | 39.28 |
| 64 | 62.56 | 361.03 | 365.29 | 41.64 |
| 128 | 62.47 | 178.60 | 187.64 | 37.89 |
| 256 | 62.24 | 91.83 | 111.75 | 38.75 |
| 512 | 61.86 | **47.77** | **82.80** | 37.13 |

**Why 512 helped HTTP.** A single worker had to wait through every 10 ms delay. With 512 workers and enough connections, 2,000 requests could finish in four waves. Four perfectly aligned waves would take 40 ms just for the delays. The measured median was 47.77 ms. That was the highest concurrency tested, so this run does not establish an optimum.

**The last doubling.** At 256 workers, adding prime counting to the HTTP jobs cost about 20 ms per batch. At 512 the gap grew to 35 ms. The mixed batch still finished about 29 ms sooner at 512, but the p99 time a job spent processing after pickup grew from 22.86 to 36.34 ms. The choice depends on whether the deadline applies to the whole batch or to work already in progress.

**Where the queue moved.** For indexed reads the ten-slot pool kept throughput close to its maximum even when hundreds more goroutines were available. At ten workers p99 slot wait was under 0.001 ms. At 512 it was 9.55 ms. Meanwhile the lookup itself took 0.40 and 0.43 ms at p99. If I only looked at the database call, I would miss almost all of the extra wait.

The sandbox blocked sockets and native PostgreSQL shared memory. HTTP used real HTTP/1.1 requests over in-memory Go pipes. SQL used ten independent embedded PostgreSQL instances via PGlite. The observed timings describe this setup. The runner also supports a follow-up with loopback TCP and a shared native PostgreSQL server.

## Go and Bun on the same CPU batch

[Interactive comparison](comparison.html) · [All 168 measured runs](comparison.json) · [Go implementation](go/main.go)

Both implementations count the 664,579 primes below ten million by trial division. Each pool claims 2,000 ranges of 5,000 integers from a shared atomic counter. An independent sieve checks the result for each range outside the timed section.

On this Apple M4 Pro (12 logical CPUs), Go 1.27.5 ran with GOMAXPROCS 12. Bun 1.4.3 used Web Workers. Each trial used a fresh process and a full warm-up pass on the same pool. The two runtimes ran back to back for each matching worker count, alternating which ran first across seven rounds. The order of counts follows the earlier Bun pilot. The four Go-only counts ran at the end of each round, alternating ascending and descending order.

| Workers | Go batch (ms) | Bun batch (ms) | Go processing p99 (ms) | Bun processing p99 (ms) |
| ---: | ---: | ---: | ---: | ---: |
| 1 | 479.33 | 520.58 | 0.37 | 0.43 |
| 4 | 123.43 | 130.44 | 0.36 | 0.40 |
| 8 | 67.66 | 71.37 | 0.83 | 0.79 |
| 10 | 64.30 | 68.86 | 1.72 | 1.72 |
| 12 | 62.54 | 67.39 | 2.20 | 2.21 |
| 16 | 58.73 | 65.25 | 2.27 | 4.83 |
| 32 | 62.15 | 69.68 | 3.52 | 14.32 |
| 64 | 62.56 | — | 2.59 | — |
| 128 | 62.47 | — | 2.32 | — |
| 256 | 62.24 | — | 4.43 | — |
| 512 | 61.86 | — | 17.47 | — |

All columns show medians across seven runs. Go finished first in 66 of the 70 matched pairs. Both pools reached their lowest median batch time at 16 workers. At that point, Go took 10.0% less elapsed time than Bun and used 15.2 MiB of resident memory at the end of the batch, compared with 55.9 MiB for Bun. These are whole-process snapshots, including allocations for validation.

From 16 to 512 goroutines, Go's batch time rose by only 3.1 ms. The processing p99 for a single range rose from 2.27 to 17.47 ms. That clock includes time a goroutine spends waiting to be scheduled after it starts. The measurements alone cannot isolate the cause.

Bun's best count shifted from ten in the original pilot to 16 here. A shared laptop, short runs and overlapping timings make the exact winning count uncertain. The more repeatable observation is that the large gains came early.

### Reproduce the paired run

Run from this folder. Build Go before timing it. The runner needs Bun and Go, with no third-party packages. Current Go RSS is available on macOS with cgo enabled.

```sh
trial_dir=$(mktemp -d)
(cd go && go test ./... && go build -o "$trial_dir/trial" .)
bun run.ts "$trial_dir/trial" > repeat-paired.json
bun report.ts repeat-paired.json > repeat-paired.html
```

For one Go-only measurement, run `"$trial_dir/trial" 16` after the build.

## Original Bun CPU pilot

How quickly can a worker pool count every prime below ten million? The same 2,000 non-overlapping ranges of 5,000 integers must be processed exactly once per batch. Each worker takes the next available range from an atomic counter. The workers never repeat the entire problem.

Open [results.html](results.html) to switch measurements and see all seven runs at each worker count. The trial-level measurements are in [pilot.json](pilot.json).

### Results on one Apple M4 Pro with 12 logical CPUs

| Workers | Batch (ms) | Ranges/s | Processing p99 (ms) | Completion p99 (ms) | End RSS (MiB) |
| ---: | ---: | ---: | ---: | ---: | ---: |
| 1 | 520.1 | 3,845 | 0.41 | 513.1 | 9.9 |
| 4 | 131.4 | 15,224 | 0.40 | 129.6 | 27.6 |
| 8 | 88.9 | 22,505 | 1.46 | 87.7 | 38.6 |
| 10 | 77.1 | 25,928 | 1.89 | 76.0 | 42.8 |
| 12 | 86.3 | 23,164 | 3.43 | 85.2 | 47.2 |
| 16 | 87.7 | 22,798 | 7.71 | 86.5 | 55.1 |
| 24 | 82.5 | 24,232 | 16.67 | 81.8 | 72.3 |
| 32 | 83.1 | 24,068 | 16.86 | 82.5 | 89.1 |

The first four workers gave almost linear speedup. Ten had the lowest median elapsed time, about 6.7× faster than one. At 32 workers the median was 7.7% longer than at ten. The order flipped in three of the seven rounds. A longer follow-up around 8–16 workers would help pin down where throughput levels off.

The larger effect was the time a job took after a worker picked it up. At 32 workers, processing p99 was about nine times that at ten workers. Scheduling contention is one possible explanation. We did not measure context switches, core placement or clock frequency.

### Measurement boundaries

- Bun 1.4.3, macOS arm64. Seven seeded, shuffled rounds on a shared workstation. Each configuration starts in a fresh process and warms its workers on a full batch before timing a second batch.
- Batch time starts before dispatch and ends after the final worker reports completion. Input generation, worker startup, warm-up and validation are excluded. A sieve checks every result, including the total of 664,579 primes.
- All jobs are ready when the batch starts. Queue time ends when the worker starts the range. Processing time runs from there until the result is stored. Completion time includes both. Each percentile uses nearest rank within a batch. The reported values are medians across batches.
- Range cost grows with candidate size. This is a finite CPU batch with dynamic scheduling. It does not measure request latency under continuous arrivals. Process memory is end-of-batch RSS. CPU time sums user and system time across threads.

### Reproduce

Run from this folder with Bun. No package installation or network access is needed. Use new filenames to preserve the original measurements.

```sh
bun test workload.test.ts
bun trial.ts 10
bun run.ts > repeat.json
bun report.ts repeat.json > repeat.html
```

[workload.ts](workload.ts) contains the task and reference sieve. [worker.ts](worker.ts) claims ranges. [trial.ts](trial.ts) handles timing and validation. [run.ts](run.ts) sets the sweep and repeat count.
