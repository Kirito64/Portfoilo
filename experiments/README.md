# Portfolio experiments

Work through these in order. The first question in each row is the decision to make. The last column describes the comparison that can support it.

| Order | Question | First comparison |
| --- | --- | --- |
| [01](01-workers/README.md) | When do more workers slow a system down? | Hold the batch fixed. Sweep concurrency for CPU, HTTP, PostgreSQL and mixed workloads separately. |
| [02](02-judge/README.md) | Can you trust an LLM judge? | Compare blind human preferences with a judge on the same pairs, then swap the answers. Track flips, ties and agreement. |
| 03 | Can retries bring down a system? | Inject the same downstream slowdown into each run. Compare no retries, immediate retries and bounded backoff with jitter. Count attempts per original request and time to recover. |
| 04 | Is a new prompt actually better? | Compare prompts on identical inputs, repeat generation and judging separately, then estimate the uncertainty of the paired difference. |
| 05 | How much context is too much? | Keep the question and evidence fixed. Vary the amount of unrelated text and the evidence position. Measure answer accuracy, latency and cost. |
| 06 | Can Redis make a service slower? | Replay a fixed request trace against direct database reads and cache-aside reads at different hit rates and payload sizes. Compare p95 latency and database load. |
| 07 | Who should control an agent’s next step? | Give a workflow and a model-driven agent the same tools, tasks and budget. Check final state, failed actions, latency and cost. |
| 08 | How can workers preserve event order? | Replay a stream with uneven key frequencies. Compare serial, unordered and partitioned workers. Count per-key inversions, throughput and lag. |

Keep raw measurements alongside the runner and a short account of the setup. Record a prediction before the next run and separate observations from explanations. Only finished pieces go in the public writing list.
