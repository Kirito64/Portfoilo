import { useState } from "react";
import results from "./workers.json";

const labels = {
	cpu: "Primes",
	http: "HTTP",
	mixed: "Primes + HTTP",
	pglite: "SQL",
};
const descriptions = {
	cpu: "Each worker counts primes in a different range of 5,000 integers.",
	http: "Each request waits 10 ms in an HTTP handler over an in-memory pipe.",
	mixed: "Each job counts primes first, then makes the same HTTP request.",
	pglite: "An indexed lookup needs one of ten available PGlite slots.",
};
const ms = n => n < 0.001 ? "<0.001 ms" : n.toFixed(2) + " ms";
const rate = n => Math.round(n).toLocaleString("en-US");

export default function Workers() {
	const [mode, setMode] = useState("cpu");
	const [index, setIndex] = useState(results.cpu.findIndex(r => r.count === 16));
	const rows = results[mode];
	const row = rows[index];
	const best = rows.reduce((a,b) => a.batch < b.batch ? a : b);
	return (
		<section className="lab" aria-label="Explore worker counts">
			<div className="lab-tabs" role="group" aria-label="Workload">
				{Object.entries(labels).map(([key,label]) => (
					<button key={key} aria-pressed={mode === key} onClick={() => setMode(key)}>{label}</button>
				))}
			</div>
			<div className="lab-context">{descriptions[mode]}</div>
			<div className="lab-line"><strong>Jobs per second</strong><span>Peak {rate(best.rate)}</span></div>
			<div className="lab-bars" role="group" aria-label="Throughput by worker count">
				{rows.map(({count,rate: value},i) => (
					<button key={count} aria-pressed={i === index}
						aria-label={`${count} workers, ${rate(value)} jobs per second`}
						title={`${count} workers · ${rate(value)} jobs/s`} onClick={() => setIndex(i)}>
						<span style={{height:(value / best.rate * 100) + "%"}} />
					</button>
				))}
			</div>
			<div className="lab-axis" aria-hidden="true">
				{rows.map(({count},i) => <span key={count}>{i % 2 === 0 && i !== rows.length - 2 || i === rows.length-1 ? count : ""}</span>)}
			</div>
			<label className="lab-line" htmlFor="workers"><b>{row.count} {row.count === 1 ? "worker" : "workers"}</b><span>2,000 jobs</span></label>
			<input id="workers" aria-label="Worker count" aria-valuetext={String(row.count)}
				type="range" min="0" max={rows.length-1} value={index} onChange={e => setIndex(Number(e.target.value))} />
			<div className="lab-metrics" aria-live="polite">
				<span>Batch time<b>{ms(row.batch)}</b></span>
				<span>Jobs/sec<b>{rate(row.rate)}</b></span>
				<span>Job p99<b>{ms(row.p99)}</b></span>
				{mode === "pglite" && <>
					<span>Slot wait p99<b>{ms(row.wait)}</b></span>
					<span>Query p99<b>{ms(row.query)}</b></span>
				</>}
			</div>
			<details>
				<summary>See the seven batch times</summary>
				<div>{row.times.map(ms).join(" · ")}</div>
			</details>
		</section>
	);
}
