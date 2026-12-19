import { expect, test } from "bun:test";
import { countPrimes, expectedCounts, jobs, size } from "./workload";
import pilot from "./pilot.json";
import comparison from "./comparison.json";

test("boundaries include the start and exclude the end", () => {
	expect(countPrimes(0, 2)).toBe(0);
	expect(countPrimes(2, 3)).toBe(1);
	expect(countPrimes(3, 5)).toBe(1);
	expect(countPrimes(5, 5)).toBe(0);
	expect(countPrimes(0, 100)).toBe(25);
});

test("all ranges match the independent sieve", () => {
	const counts = expectedCounts();
	expect(counts.reduce((a, b) => a + b, 0)).toBe(664_579);
	for (let i = 0; i < jobs; i++)
		expect(countPrimes(i * size, (i + 1) * size)).toBe(counts[i]);
});

test("the recorded sweep has one correct measurement per configuration per round", () => {
	expect(pilot.jobs * pilot.size).toBe(10_000_000);
	for (let round = 1; round <= pilot.rounds; round++) {
		const samples = pilot.samples.filter(s => s.round === round);
		expect(samples.map(s => s.workers).sort((a,b) => a-b))
			.toEqual([1, 2, 4, 6, 8, 10, 12, 16, 24, 32]);
		for (const s of samples) {
			expect(s.jobsPerSec * s.wallMs / 1000).toBeCloseTo(pilot.jobs, 5);
			expect(s.completionMs.p99).toBeLessThanOrEqual(s.wallMs);
			expect(s.completionMs.p99).toBeGreaterThanOrEqual(s.queueMs.p99);
			for (const metric of [s.queueMs, s.serviceMs, s.completionMs]) {
				expect(metric.p99).toBeGreaterThanOrEqual(metric.p95);
				expect(metric.p95).toBeGreaterThanOrEqual(metric.p50);
			}
		}
	}
});


test("Go and Bun use the pilot schedule with extra Go-only counts", () => {
	expect(comparison.jobs).toBe(jobs);
	expect(comparison.size).toBe(size);
	expect(comparison.rounds).toBe(7);
	expect(comparison.samples).toHaveLength(168);
	for (const round of [1, 2, 3, 4, 5, 6, 7]) {
		const rows = comparison.samples.filter(s => s.round === round);
		const common = pilot.samples.filter(s => s.round === round).map(s => s.workers);
		for (const [i, count] of common.entries()) {
			const pair = rows.slice(i * 2, i * 2 + 2);
			expect(pair.map(s => s.workers)).toEqual([count, count]);
			expect(pair.map(s => s.runtime).sort()).toEqual(["bun", "go"]);
		}
		const extra = rows.slice(common.length * 2);
		expect(extra.every(s => s.runtime === "go")).toBe(true);
		expect(extra.map(s => s.workers).sort((a,b) => a-b)).toEqual([64,128,256,512]);
	}
	for (const s of comparison.samples) {
		expect(s.jobsPerSec * s.wallMs / 1000).toBeCloseTo(jobs, 5);
		expect(s.queueMs.p99).toBeLessThanOrEqual(s.completionMs.p99);
		expect(s.serviceMs.p99).toBeLessThanOrEqual(s.completionMs.p99);
		expect(s.completionMs.p99).toBeLessThanOrEqual(s.wallMs);
		expect(s.cpuMs).toBeGreaterThan(0);
	}
});
