# Running the worker experiment

[Compare workloads](workloads.html) · [HTTP and mixed batches](http.jsonl) · [Indexed reads](sql.jsonl) · [Earlier CPU batches](comparison.json)

## What changes in each run?

Each configuration processes 2,000 jobs. In each round a seeded shuffle chooses the order of the 14 worker counts from 1 to 512. A worker claims a job with an atomic increment, completes it, then claims another. The whole batch is ready when the timer starts. There is no simulated stream of arrivals.

The [Go runner](go/io.go) records three timestamps for each job. The time from batch release to pickup is queue time. From pickup to completion is processing time, including any waits inside that job. From release to completion is their sum. The sum of the two p99s usually differs from the p99 of completion time because the same jobs need not be slow in both stages.

Each recorded line contains batch elapsed time, jobs per second, per-batch p50, p95 and p99 computed by nearest rank, plus process CPU time and resident memory at batch end. The comparison uses the median of seven per-batch values. The min and max refer to the seven batch summaries, not individual jobs. The CPU and memory fields cover the Go process only. That includes the HTTP handler and excludes database helper processes.

## CPU control

The CPU series uses only the Go samples in the original [Go and Bun comparison](comparison.json). Each job counts primes in a different range of 5,000 consecutive integers. An independent sieve verifies the total of 664,579 and every range count. Startup and one full warm-up batch were excluded. The earlier CPU run used a fresh process for each trial. The I/O sweeps reuse a process per sweep and create a fresh goroutine pool per batch.

## HTTP and mixed

The [HTTP handler](go/http.go) waits 10 ms, then returns the job ID. This is the requested sleep interval. Scheduling and request handling add time. The client uses Go’s standard HTTP/1.1 transport, a five-second timeout, keep-alive, and a cap of 512 connections. It checks every status code, response body and total number of requests. Any failure aborts the sweep. The raw results cover completed batches only.

Each pair alternates which workload runs first across rounds. One wave of requests equal to the worker count warms the transport before each batch. Mixed jobs compute their prime count **before** calling the same HTTP endpoint. Time inside the HTTP operation is also recorded separately. The server shares a process and CPU budget with the client.

The saved run uses in-memory duplex connections via Go's `net.Pipe`. It measures HTTP parsing, scheduling and overlapping waits without using sockets. The handler has no rate limit or fixed pool of its own. A remote service with a concurrency limit can behave very differently.

## Indexed reads

The [Go pool](go/db.go) holds ten long-lived [Bun helpers](pg-worker.ts). Each helper prepares an identical temporary table of 100,000 rows with an integer primary key. Setup runs ANALYZE and checks the query plan for an index scan. Each batch fetches 2,000 distinct, nonadjacent keys and checks the returned value (three times the key plus seven). The report uses 50 full warm-up batches before the sweep. We retained the [first sweep](sql-first.jsonl), which used one warm-up batch and showed unusually slow first-round times. At ten workers the first timed batch fell from 74.8 to 36.7 ms in the second sweep. Both sweeps had their lowest median batch time at ten workers. The machine was shared, so some variation remains.

The recorded database run uses ten separate PGlite 0.5.11 in-memory instances. Each embeds PostgreSQL 18.6 compiled to WebAssembly. There is no shared buffer pool, disk traffic or server-side contention between those instances. The experiment tests what happens when workers compete for ten available query slots.

- `acquireMs` measures the wait inside a job to obtain a pool slot.
- `callMs` measures the lookup after acquisition, including the round trip over standard input and output, Bun execution and SQL work.
- `queueMs` measures time before the job was assigned to any goroutine.

## Reproduce

Use Go, Bun and the experiment folder as your working directory. The commands below create a new output directory and leave the saved files intact. A full run includes deliberately slow one-worker batches and takes roughly 15 minutes on the test machine.

For a run with embedded databases and in-memory HTTP, install the pinned PGlite package in a scratch folder. You can also set `PGLITE_MODULE` to an existing installation’s absolute entry point.

```sh
scratch=$(mktemp -d)
npm install --prefix "$scratch" @electric-sql/pglite@0.5.11
export PGLITE_MODULE="$scratch/node_modules/@electric-sql/pglite/dist/index.js"
bun regenerate.ts pipe pglite repeat-embedded
```

For a native local PostgreSQL comparison, set `BENCH_DATABASE_URL` to a dedicated local test database with permission for ten sessions and temporary tables. The native mode uses a reserved Bun SQL connection per helper. The TCP mode binds the HTTP listener to an ephemeral loopback port. Neither native mode was measured in the saved run.

```sh
bun regenerate.ts tcp postgres repeat-native
```

The wrapper reuses the CPU control when the machine model, Go version and GOMAXPROCS match. It runs a new CPU comparison when those change. To run one sweep directly or rebuild the report from the saved measurements, use the commands below. The HTML report requires all seven rounds.

```sh
trial_dir=$(mktemp -d)
(cd go && go test -race ./... && go build -o "$trial_dir/workers" .)
"$trial_dir/workers" http pipe 1 > "$trial_dir/http-smoke.jsonl"
bun workloads.ts http.jsonl sql.jsonl > "$trial_dir/workloads.html"
```
