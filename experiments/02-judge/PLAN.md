# 02 · Can you trust an LLM judge?

## Before the pilot

If I use a model to select a better lesson, will it pick the same explanation when I swap the two answers? I expect fewer reversals on clear factual errors than on close calls. I expect the judge to pick the longer paraphrase more often than the shorter one. I expect deterministic decoding to give repeatable decisions even if those decisions are wrong.

Use 60 authored pairs, 20 each of factual checks, editorial tradeoffs and length controls. Cross the two answer orders with two ways of assigning the letters A and B. Keep C for ties. Use ten repeats per normal order and one pass per reversed lettering. Compare the underlying winners, track changes involving ties separately, and check factual accuracy against the authored key. Keep human labels and judge predictions separate until review is complete. A stable answer can still be wrong.

The offline baseline is google/flan-t5-small with the first token restricted to A, B or C. Timing excludes model load and includes tokenization. No paid provider calls. Authored answers have no model provenance. A self-preference study needs new answers from two identifiable generators.
