import assert from "node:assert/strict";
import { jobs, expectedCounts } from "./workload";

const workers = Number(process.argv[2]);
assert(Number.isInteger(workers) && workers >= 1 && workers <= 32);
const expected = expectedCounts();
assert.equal(expected.reduce((a, b) => a + b), 664_579);
const shared = {
	cursor: new Int32Array(new SharedArrayBuffer(4)),
	counts: new Int32Array(new SharedArrayBuffer(jobs * 4)),
	starts: new Float64Array(new SharedArrayBuffer(jobs * 8)),
	ends: new Float64Array(new SharedArrayBuffer(jobs * 8)),
};

function waitFor(worker: Worker, event: string) {
	return new Promise<void>((resolve, reject) => {
		worker.onerror = reject;
		worker.onmessage = ({ data }) =>
			data === event ? resolve() : reject(new Error("Unexpected worker message"));
	});
}

function percentiles(ms: number[]) {
	ms.sort((a, b) => a - b);
	const at = (p: number) => ms[Math.ceil(ms.length * p) - 1];
	return { p50: at(.5), p95: at(.95), p99: at(.99) };
}

const pool = Array.from({ length: workers }, () => new Worker(new URL("./worker.ts", import.meta.url).href));
async function batch() {
	shared.cursor[0] = 0;
	shared.counts.fill(-1);
	const done = Promise.all(pool.map(worker => waitFor(worker, "done")));
	const cpu = process.cpuUsage();
	const origin = performance.timeOrigin;
	const start = performance.now();
	for (const worker of pool) worker.postMessage(shared);
	await done;
	const wallMs = performance.now() - start;
	const { user, system } = process.cpuUsage(cpu);
	const rssMiB = process.memoryUsage.rss() / 2 ** 20;
	const wait = [], service = [], latency = [];
	for (let i = 0; i < jobs; i++) {
		assert.equal(shared.counts[i], expected[i], "Mismatch in job " + i);
		const first = shared.starts[i] - (origin + start);
		const last = shared.ends[i] - (origin + start);
		assert(first >= 0 && last >= first && last <= wallMs + 0.1, "Inconsistent worker clock");
		wait.push(first);
		service.push(last - first);
		latency.push(last);
	}
	return {
		workers, wallMs, jobsPerSec: jobs * 1000 / wallMs,
		cpuMs: (user + system) / 1000, rssMiB,
		queueMs: percentiles(wait), serviceMs: percentiles(service),
		completionMs: percentiles(latency),
	};
}

try {
	await Promise.all(pool.map(worker => waitFor(worker, "ready")));
	await batch(); // warm every pool on the same full input
	console.log(JSON.stringify(await batch()));
} finally {
	for (const worker of pool) worker.terminate();
}
