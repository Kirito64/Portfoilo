import { cpus } from "node:os";
import assert from "node:assert/strict";
import { jobs, size } from "./workload";

const levels = [1, 2, 4, 6, 8, 10, 12, 16, 24, 32];
const rounds = 7;
const seed = 4567;
let state = seed;
function shuffled() {
	const order = [...levels];
	for (let i = order.length - 1; i > 0; i--) {
		state = (Math.imul(state, 1664525) + 1013904223) >>> 0;
		const j = Math.floor(state / 2 ** 32 * (i + 1));
		[order[i], order[j]] = [order[j], order[i]];
	}
	return order;
}

// Pass a compiled Go executable to run both pools back to back.
const goBinary = process.argv[2];
const samples = [];
let goHost;
function trial(runtime: "bun" | "go", round: number, workers: number) {
	const command = runtime === "bun" ? [process.execPath, "trial.ts"] : [goBinary];
	const child = Bun.spawnSync([...command, String(workers)], {
		cwd: import.meta.dir, stdout: "pipe", stderr: "inherit",
	});
	if (!child.success) throw new Error(runtime + " trial failed at " + workers + " workers");
	const result = JSON.parse(child.stdout.toString());
	assert.equal(result.workers, workers);
	if (runtime === "go") {
		assert.equal(result.jobs, jobs);
		assert.equal(result.size, size);
		const host = { go: result.go, gomaxprocs: result.gomaxprocs };
		goHost ??= host;
		assert.deepEqual(goHost, host);
		for (const key of ["go", "gomaxprocs", "jobs", "size"]) delete result[key];
	}
	samples.push({ round, ...(goBinary && { runtime }), ...result });
	console.error("Round", round, runtime, workers, "workers", result.wallMs.toFixed(2), "ms");
}

for (let round = 1; round <= rounds; round++) {
	for (const count of shuffled()) {
		const goFirst = (round + levels.indexOf(count)) % 2 === 0;
		if (goBinary && goFirst) trial("go", round, count);
		trial("bun", round, count);
		if (goBinary && !goFirst) trial("go", round, count);
	}
	if (goBinary) {
		const extra = [64, 128, 256, 512];
		for (const count of round % 2 ? extra : extra.reverse()) trial("go", round, count);
	}
}
const cpu = cpus();
console.log(JSON.stringify({
	host: { cpu: cpu[0].model, logicalCpus: cpu.length, platform: process.platform,
		arch: process.arch, bun: Bun.version, ...goHost },
	jobs, size, rounds, seed, samples,
}, null, 2));
