# 02 · Can you trust an LLM judge?

[Start the blind review](review.html) · [Inspect the pilot](results.html) · [Read the original predictions](PLAN.md)

To take part, open the review in a browser before looking at the judge’s individual choices. Pick the answer you would give a learner. Use A, B or T for a tie. Skip leaves the pair open. The progress bar counts completed votes. You can close and reopen the same file in the same browser if it permits local storage. Export votes for a portable backup, particularly when opening a local file. Import replaces the current review after confirmation.

At the end, choose **Compare verdicts**. The dashboard compares each vote against both answer orders and counts an exact tie match as agreement. No votes leave the browser. The results file can import an export from the review file. Browsers may keep their local storage separate. The two files embed all the data and work offline. Blinding here means the review interface hides the provenance and scores. Anyone inspecting the HTML source can see them.

## Offline pilot

The judge was google/flan-t5-small on CPU. It had to choose among three labels. For each question, I compared the first decision with the decision on the same two texts in the opposite order.

| Pair type | Different winner | Change involving a tie | Same decision | Pairs |
| --- | ---: | ---: | ---: | ---: |
| Factual checks | 4 | 1 | 15 | 20 |
| Close calls | 9 | 3 | 8 | 20 |
| Length controls | 7 | 0 | 13 | 20 |
| Total | 20 | 4 | 36 | 60 |

Every one of the 1,080 repeat calls matched its initial decision. Yet changing answer order changed 24 of the 60 decisions. Factual checks changed less often than close calls, as predicted. That stability included consistently wrong answers. Across 40 factual presentations, the judge picked the correct answer 10 times, the wrong answer 15 times and a tie 15 times. I would not let this judge decide which prompt ships.

The length controls were human-readable paraphrases written for this experiment. The judge preferred the longer version in 31 of 40 presentations. Wording and readability also differ, so this is suggestive evidence only.

Keeping both texts in place and switching their A and B labels changed 65 of 120 decisions. The judge chose A 56 times when A appeared first and 102 times when A appeared second. A simple swap changes both position and letter assignments. Calling every reversal a position bias would overstate what we learned.

The sample contains 60 distinct questions. Repeats and reversed orders are paired measurements of the same questions. Performance here describes one small model, one prompt and a restricted first-token decision. It cannot establish how other models judge production lessons. The author key is a factual control, separate from a reviewer's preferences. No human votes are bundled. This pilot cannot measure model self-preference because the two answers have no independent model authors.

## Reproduce

Run from this directory with Bun and the portfolio dependencies installed. The saved pilot needs no inference to rebuild.

```sh
bun test judge.test.ts
bun build.ts
```

The [case set](cases.ts) contains 20 factual questions with one correct answer, 20 editorial choices and 20 length controls. The reviewer sees a seeded shuffle with the underlying first text on each side exactly 30 times. All reviewers see the same layout. The judge never sees categories, answer keys, author fields or human votes. The runner shuffles the trial sequence. It tests both text orders ten times with A then B, and both orders once with B then A. C always means tie. This gives 60 × (2 × 10 + 2) = 1,320 decisions. The first standard trial per order is defined by round index zero. Extra repetitions only contribute to repeatability, timing and cost.

[Raw pilot](pilot.json) stores the model revision, versions, trial IDs, order, labels, token counts, latency and the unnormalized logits in A, B, C order. The [offline adapter](local.py) uses four CPU threads, evaluation mode, a warm-up and a single decoder step. It chooses the maximum of the three label logits. Timing includes tokenization and model computation, excluding load and warm-up. Median was 13.38 ms and p95 was 14.97 ms. API fees were zero. Local compute and power are excluded.

For a fresh run, use a Python environment with PyTorch 2.9.0, Transformers 4.36.0 and google/flan-t5-small already cached. The adapter only reads local weights. The saved revision is 0fc9ddf78a1e988dac52e2dac162b0ede4fd74ab.

```sh
PYTHON=python3 bun run.ts local repeat.json
OUT_DIR=repeat-report bun build.ts pilot.json repeat.json
```

## Additional judges

The remote mode sends the dataset to a configured Chat Completions endpoint and may incur fees. Set JUDGE_URL to the full HTTPS endpoint or a loopback URL. Set JUDGE_KEY in the environment if required. Use model IDs supported by that endpoint. It must accept temperature zero and max_tokens and return prompt and completion usage. The runner rejects invalid verdicts and incomplete runs. With REPEATS=1, each judge makes 240 calls. Ten rounds would be 1,320 per judge. JUDGE_RATES optionally accepts comma-separated input and output USD per million tokens. Estimates exclude discounts and other charges.

```sh
JUDGE_MODEL=model-one bun run.ts remote one.json
JUDGE_MODEL=model-two bun run.ts remote two.json
OUT_DIR=comparison bun build.ts pilot.json one.json two.json
```

Use the dashboard selector to change judges or restrict analysis to one category. Remote timing includes network time, so direct timing comparisons with the local adapter have limited meaning.

## Self-preference follow-up

To create a separate model-authored set, use two different models on one configured endpoint. This requires 120 generation calls plus 480 judge calls at one round. Use the same model IDs for generation and judging. Compare each model's win rate as judged by itself, by the other judge, and in a fresh blind review. A high own-answer win rate alone could reflect better answers. Inspect pairs where each judge chose itself. Version changes and style cues in generated text can complicate interpretation.

```sh
bun generate.ts model-one model-two answers.json
PAIRS=answers.json JUDGE_MODEL=model-one bun run.ts remote judge-one.json
PAIRS=answers.json JUDGE_MODEL=model-two bun run.ts remote judge-two.json
PAIRS=answers.json OUT_DIR=authors bun build.ts judge-one.json judge-two.json
```

The remote integration was exercised with a simulated endpoint only. No generated sample verdicts are included in the study. Keep these experimental files separate from the public writing list.
