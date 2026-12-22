import { execFile } from "node:child_process";
import { copyFileSync, mkdtempSync, readFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { createServer } from "vite";

const chrome =
	process.env.CHROME || "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome";
const temp = mkdtempSync(join(tmpdir(), "resume-"));
const vite = await createServer({ server: { port: 5299 }, logLevel: "error" });
try {
	await vite.listen();
	const { resumePdf } = await vite.ssrLoadModule("/src/links.jsx");
	const pdf = join(temp, "resume.pdf");
	const { promise, resolve, reject } = Promise.withResolvers();
	execFile(
		chrome,
		[
			"--headless=new",
			"--disable-gpu",
			"--no-pdf-header-footer",
			"--virtual-time-budget=10000",
			"--user-data-dir=" + join(temp, "profile"),
			"--print-to-pdf=" + pdf,
			vite.resolvedUrls.local[0] + "resume",
		],
		(error) => (error ? reject(error) : resolve()),
	);
	await promise;
	const pages = readFileSync(pdf, "latin1").match(/\/Type\s*\/Page\b/g)?.length;
	if (pages !== 1) throw Error(`The résumé is ${pages} pages long. Shorten it to fit on one.`);
	copyFileSync(pdf, "public" + resumePdf);
	console.log("Wrote public" + resumePdf);
} finally {
	await vite.close();
	rmSync(temp, { recursive: true, force: true });
}
