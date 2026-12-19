// One long-lived SQL session per Go pool slot. Only the temporary tables change.
import { createInterface } from "node:readline";
import { SQL } from "bun";

async function open() {
	if (process.argv[2] === "pglite") {
		const { PGlite } = await import(process.env.PGLITE_MODULE ?? "@electric-sql/pglite");
		const db = await PGlite.create();
		return {
			query: async (text: string, args: number[] = []) => (await db.query(text, args)).rows,
			close: () => db.close(),
		};
	}
	const url = new URL(process.env.BENCH_DATABASE_URL ?? "");
	if (process.argv[2] !== "postgres" || !["localhost", "127.0.0.1", "[::1]"].includes(url.hostname)
		|| !["postgres:", "postgresql:"].includes(url.protocol))
		throw new Error("Use a dedicated local PostgreSQL benchmark database");
	const db = new SQL(url.toString(), { max: 1 });
	const session = await db.reserve();
	return {
		query: async (text: string, args: number[] = []) => await session.unsafe(text, args),
		close: async () => { session.release(); await db.close(); },
	};
}

const db = await open();
try {
	await db.query("CREATE TEMPORARY TABLE bench_items (id integer PRIMARY KEY, payload integer NOT NULL)");
	await db.query("INSERT INTO bench_items SELECT i, i*3+7 FROM generate_series(0,99999) AS g(i)");
	await db.query("ANALYZE bench_items");
	const select = "SELECT payload FROM bench_items WHERE id = $1";
	const plan = await db.query("EXPLAIN " + select, [42]);
	if (!JSON.stringify(plan).includes("Index Scan")) throw new Error("Expected a primary-key index scan");
	const [{ server_version: version }] = await db.query("SHOW server_version");
	console.log("ready", version);
	const reader = createInterface({ input: process.stdin });
	for await (const line of reader) {
		const id = Number(line);
		if (!Number.isInteger(id) || id < 0 || id >= 100_000) throw new Error("Invalid key");
		const [row] = await db.query(select, [id]);
		console.log(row.payload);
	}
} finally {
	await db.close();
}
