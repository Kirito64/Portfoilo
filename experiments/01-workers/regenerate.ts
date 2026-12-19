// A new directory keeps the recorded runs intact. Run from the experiment folder.
import { cpus } from "node:os";
import { mkdirSync, mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import baseline from "./comparison.json";

const [transport, database, dest] = process.argv.slice(2);
if (!["tcp","pipe"].includes(transport) || !["postgres","pglite"].includes(database) || !dest)
	throw new Error("Usage: bun regenerate.ts tcp|pipe postgres|pglite NEW_DIRECTORY");
if (database === "postgres" && !process.env.BENCH_DATABASE_URL)
	throw new Error("Set BENCH_DATABASE_URL to a disposable local PostgreSQL database");
if (database === "pglite") await import(process.env.PGLITE_MODULE ?? "@electric-sql/pglite");
const out = resolve(dest);
mkdirSync(out);
const scratch=mkdtempSync(join(tmpdir(),"portfolio-worker-"));

function run(args: string[], stdout?: string, cwd = import.meta.dir) {
	const child = Bun.spawnSync(args, {
		cwd, stderr: "inherit", stdout: stdout ? Bun.file(join(out,stdout)) : "inherit",
	});
	if (!child.success) throw new Error("Failed: "+args.join(" "));
}
try {
	const exe=join(scratch,"workers");
	run(["go","build","-o",exe,"."], undefined, join(import.meta.dir,"go"));
	const probe = Bun.spawnSync([exe,"1"]);
	if (!probe.success) throw new Error("CPU trial failed");
	const host = JSON.parse(probe.stdout.toString());
	let cpuFile = join(import.meta.dir,"comparison.json");
	if (cpus()[0].model !== baseline.host.cpu || host.go !== baseline.host.go ||
		host.gomaxprocs !== baseline.host.gomaxprocs) {
		run(["bun","run.ts",exe],"comparison.json");
		cpuFile=join(out,"comparison.json");
	}
	run([exe,"db",database,"7"],"sql.jsonl");
	run([exe,"http",transport,"7"],"http.jsonl");
	run(["bun","workloads.ts",join(out,"http.jsonl"),join(out,"sql.jsonl"),cpuFile],"workloads.html");
	console.log(join(out,"workloads.html"));
} finally {
	rmSync(scratch,{recursive:true,force:true});
}
