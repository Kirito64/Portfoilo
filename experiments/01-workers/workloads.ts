// Combine the checked Go CPU baseline and two newline-delimited sweep files.
// Run from experiments/01-workers. Stream the self-contained HTML to stdout.
import assert from "node:assert/strict";
import baseline from "./comparison.json";
import { jobs, size } from "./workload";

const levels = [1, 2, 4, 6, 8, 10, 12, 16, 24, 32, 64, 128, 256, 512];
const read = async (path: string) =>
	(await Bun.file(path).text()).trim().split("\n").map(line => JSON.parse(line));
const cpu: typeof baseline = process.argv[4] ? await Bun.file(process.argv[4]).json() : baseline;
const http = await read(process.argv[2] || "http.jsonl");
const sql = await read(process.argv[3] || "sql.jsonl");
const engine = sql[0].mode;
const transport = http[0].transport;
assert(["postgres","pglite"].includes(engine));
assert(["pipe","tcp"].includes(transport));
assert.equal(cpu.jobs, jobs);
assert.equal(cpu.size, size);
const modes = ["cpu", "http", "mixed", engine];
const cpuRows = cpu.samples.filter(r => r.runtime === "go").map(r => ({...r, mode:"cpu"}));
const all = [...cpuRows, ...http, ...sql];
assert.equal(all.length, levels.length * cpu.rounds * modes.length);
for (const r of [...http, ...sql]) {
	assert.equal(r.go, cpu.host.go);
	assert.equal(r.gomaxprocs, cpu.host.gomaxprocs);
	assert.equal(r.completed, jobs);
	if (r.mode === engine) {
		assert.equal(r.poolSize, 10);
		assert.equal(r.tableRows, 100_000);
		assert.equal(r.serverVersion, sql[0].serverVersion);
	} else {
		assert.equal(r.status200, jobs);
		assert.equal(r.maxConns, 512);
		assert.equal(r.delayMs, 10);
		assert.equal(r.transport, transport);
	}
}
const metrics = ["jobsPerSec","wallMs","queueMs","serviceMs","completionMs","acquireMs","callMs"];
const series = Object.fromEntries(modes.map(mode => [mode, levels.map(workers => {
	const runs = all.filter(r=>r.mode===mode && r.workers===workers).sort((a,b)=>a.round-b.round);
	assert.deepEqual(runs.map(r=>r.round),[1,2,3,4,5,6,7]);
	for (const r of runs) {
		assert(Math.abs(r.wallMs*r.jobsPerSec/1000 - jobs) < 1e-6);
		assert(r.completionMs.p99 <= r.wallMs);
		for (const k of metrics.slice(2)) {
			if (k==="acquireMs" && mode!==engine || k==="callMs" && mode==="cpu") continue;
			const {p50,p95,p99} = r[k];
			assert(0 <= p50 && p50 <= p95 && p95 <= p99 && p99 <= r.wallMs);
		}
	}
	const values = Object.fromEntries(metrics.filter(k=>k in runs[0]).map(k=>[
		k,runs.map(r=>Number((typeof r[k]==="number"?r[k]:r[k].p99).toFixed(5)))
	]));
	return values;
})]));
const payload = {
	host:cpu.host, levels, series, engine, transport,
	version:sql[0].serverVersion,
};
const template = await Bun.file(import.meta.dir+"/workloads.template.html").text();
console.log(template.replace("/*DATA*/",()=>JSON.stringify(payload).replaceAll("<","\\u003c")));
