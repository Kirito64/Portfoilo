import { expect, test } from "bun:test";
import { judge, workers } from "../scripts/experiment-data";
import recordedJudge from "../src/experiments/judge.json";
import recordedWorkers from "../src/experiments/workers.json";

test("all four worker series match the original seven-round sweeps", () => {
	expect(workers()).toEqual(recordedWorkers);
	const peaks = Object.values(recordedWorkers).map(rows =>
		rows.reduce((a,b) => a.batch < b.batch ? a : b).count);
	expect(peaks).toEqual([16,512,512,10]);
});

test("the judge quiz decodes the recorded texts in both orders", () => {
	expect(judge()).toEqual(recordedJudge);
	expect(recordedJudge).toMatchObject({
		changes:24, flips:20, tieChanges:4, identical:1080, repeats:1080,
		letterChanges:65, correct:10, facts:40,
	});
	expect(recordedJudge.cases.find(c => c.id === "007")?.base).toEqual([0,1]);
	expect(recordedJudge.cases.find(c => c.id === "006")?.base).toEqual([1,1]);
});
