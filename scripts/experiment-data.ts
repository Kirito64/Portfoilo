// Run with Bun to refresh the small public datasets from recorded runs. No inference.
import { readFileSync } from "node:fs";
import assert from "node:assert/strict";
import cpu from "../experiments/01-workers/comparison.json";
import { pairs } from "../experiments/02-judge/cases";
import { summarize, validate, type Run } from "../experiments/02-judge/core";
import { fingerprint } from "../experiments/02-judge/data";
import pilot from "../experiments/02-judge/pilot.json";

function sweep(file: string) {
	const path = new URL("../experiments/01-workers/" + file, import.meta.url);
	return readFileSync(path, "utf8").trim().split("\n").map(line => JSON.parse(line));
}

export function workers() {
	const samples = [
		...cpu.samples.filter(row => row.runtime === "go").map(row => ({ ...row, mode: "cpu" })),
		...sweep("http.jsonl"), ...sweep("sql.jsonl"),
	];
	const levels = [...new Set<number>(samples.map(row => row.workers))].sort((a,b) => a-b);
	assert.equal(levels.length,14);
	assert.equal(cpu.jobs,2000);
	return Object.fromEntries(["cpu","http","mixed","pglite"].map(mode => [mode, levels.map(count => {
		const runs = samples.filter(r => r.mode === mode && r.workers === count).sort((a,b) => a.round-b.round);
		assert.deepEqual(runs.map(r => r.round), [1,2,3,4,5,6,7]);
		for (const r of runs) {
			assert(Math.abs(r.wallMs*r.jobsPerSec/1000 - cpu.jobs) < 1e-6);
			if (mode === "pglite") assert.equal(r.poolSize,10);
			if (mode === "http" || mode === "mixed") {
				assert.equal(r.transport,"pipe");
				assert.equal(r.delayMs,10);
			}
		}
		const median = (values: number[]) => [...values].sort((a,b) => a-b)[3];
		const times = runs.map(r => r.wallMs);
		return {
			count, times, batch:median(times), rate:median(runs.map(r => r.jobsPerSec)),
			p99:median(runs.map(r => r.serviceMs.p99)),
			...(mode === "pglite" && { wait:median(runs.map(r => r.acquireMs.p99)), query:median(runs.map(r => r.callMs.p99)) }),
		};
	})]));
}

export function judge() {
	const run = pilot as Run;
	validate(pairs,run,fingerprint(pairs));
	assert.equal(run.model,"google/flan-t5-small");
	const {detail,changes,flips,tieChanges,identical,repeats,letterChanges,correct,facts,long} = summarize(pairs,run);
	return {
		changes, flips, tieChanges, identical, repeats, letterChanges, correct, facts, long,
		cases:detail.map(({pair,base}) => ({...pair,base})),
	};
}

if (import.meta.main) {
	for (const [name, data] of [["workers", workers()], ["judge", judge()]]) {
		await Bun.write(new URL(`../src/experiments/${name}.json`, import.meta.url), JSON.stringify(data)+"\n");
	}
}
