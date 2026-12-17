// Refreshes src/data/contributions.json from the public GitHub profile.
// Run with `bun run contributions`, then commit the file. No token needed.
import { writeFileSync } from "node:fs";

const user = "Kirito64";
const res = await fetch(`https://github.com/users/${user}/contributions`);
if (!res.ok) throw new Error(`GitHub answered ${res.status}`);
const html = await res.text();

const total = html.match(/([\d,]+)\s+contributions?\s+in the last year/);
const days = [...html.matchAll(/<td[^>]*ContributionCalendar-day[^>]*>/g)]
	.map(([cell]) => [
		cell.match(/data-date="([\d-]+)"/)?.[1],
		cell.match(/data-level="(\d)"/)?.[1],
	])
	.filter(([date, level]) => date && level)
	.sort(([a], [b]) => a.localeCompare(b));
if (!total || days.length < 300)
	throw new Error("The contributions page no longer looks as expected");

const data = {
	user,
	total: Number(total[1].replaceAll(",", "")),
	from: days[0][0],
	to: days.at(-1)[0],
	// One digit per day from `from` to `to`: 0 is no activity, 4 is the most.
	levels: days.map(([, level]) => level).join(""),
};
writeFileSync(
	new URL("../src/data/contributions.json", import.meta.url),
	JSON.stringify(data, null, "\t") + "\n",
);
console.log(`${data.total} contributions, ${data.from} to ${data.to}`);
