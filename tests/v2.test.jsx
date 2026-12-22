import { expect, test } from "bun:test";
import { existsSync, readFileSync } from "node:fs";
import { patterns, rounds } from "../src/v2/CubeDrill.jsx";
import { pages, aliases, canonicalPath, render } from "../src/render.jsx";
import { essays } from "../src/v2/essays.js";
import { resumePdf } from "../src/links.jsx";
const built = new Map(pages.map(({ path }) => [path, render(path)]));

test("the two home entrances share the same chapters", () => {
	const home = built.get("/");
	const baseline = built.get("/baseline").replaceAll("/baseline#top", "/#top");
	expect(home).toContain('class="welcome"');
	expect(baseline).not.toContain('class="welcome"');
	expect(home.slice(home.indexOf('<section id="work"'))).toBe(
		baseline.slice(baseline.indexOf('<section id="work"')),
	);
});

test.each(["/", "/baseline"])("%s leads with Curo and keeps Siemens in the work chapter", (path) => {
	const [intro, work] = built.get(path).split('<section id="work"');
	expect(intro).not.toMatch(/Siemens|software engineer/i);
	expect(intro).toContain("full-stack AI engineer");
	expect(intro).toContain("Curo");
	expect(intro).not.toMatch(/ink pens|Rubik’s Cube|AI tutor/i);
	expect(work).toContain("Siemens Healthineers");
	expect(work).toContain("Curo");
});

test.each(pages)("$path has clean links and valid targets", ({ path }) => {
	const html = built.get(path);
	expect(html).not.toMatch(/href="[^"]*\.html|<script/);
	if (path !== "/resume") {
		expect(html.match(/aria-current="page"/g)).toHaveLength(1);
		for (const id of [
			"paper",
			"stage",
			"world",
			"globe",
			"index",
			"companion",
			"jatin",
			"note",
			"inspectBar",
			"back",
		])
			expect(html.split(' id="' + id + '"')).toHaveLength(2);
	}
	for (const [, href] of html.matchAll(/<a\b[^>]* href="([^"]+)"/g)) {
		const url = new URL(href, "https://example.org" + path);
		if (url.origin !== "https://example.org") continue;
		if (url.pathname === resumePdf) continue;
		const target = built.get(url.pathname);
		expect(target, href).toBeDefined();
		if (url.hash && url.hash !== "#top")
			expect(target.split(' id="' + url.hash.slice(1) + '"'), href).toHaveLength(2);
	}
});

test("résumé links open a one-page PDF", () => {
	const pdf = readFileSync("public" + resumePdf, "latin1");
	expect(pdf.match(/\/Type\s*\/Page\b/g)).toHaveLength(1);
	for (const { path } of pages) expect(built.get(path)).not.toContain('href="/resume"');
	expect(built.get("/")).toContain('href="' + resumePdf + '"');
});

test("legacy bookmarks keep the right article and fragment", () => {
	for (const [pathname, target] of Object.entries(aliases)) {
		expect(built.has(target)).toBe(true);
		expect(canonicalPath({ pathname, hash: "#test" })).toBe(target + "#test");
	}
	expect(canonicalPath({ pathname: "/projects.html", hash: "#chip-8" })).toBe("/projects#chip-8");
	expect(canonicalPath({ pathname: "/", hash: "#cv" })).toBe("/resume");
	expect(built.get("/resume")).toContain("Print or save as PDF");
});

test("short and long reads are separate and cross-linked", () => {
	for (const { slug, title, more } of essays) {
		const full = "/writing/" + slug;
		const short = full + "/short";
		expect(aliases[full + ".html"]).toBe(short);
		expect(built.get("/writing")).toContain('href="' + short + '"');
		expect(built.get(short)).toContain('href="' + full + '"');
		expect(built.get(short)).toContain(title);
		expect(built.get(short)).toContain('aria-haspopup="dialog"');
		expect(existsSync("public/illustrations/" + slug + ".png")).toBe(true);
		expect(built.get(full)).toContain(more);
		expect(built.get(full)).toContain('href="' + short + '"');
	}
});

test("both experiments are interactive articles", () => {
	for (const slug of ["more-workers", "llm-judge"]) {
		const path = "/writing/" + slug;
		for (const from of ["/", "/writing"]) expect(built.get(from)).toContain('href="' + path + '"');
		expect(built.get(path)).toContain('class="lab"');
	}
});

test("home and Projects feature only the four personal projects", () => {
	const section = built.get("/").split('<section id="projects"')[1].split("</section>")[0];
	const page = built.get("/projects");
	const ids = ["cfop", "chip-8", "neural-networks", "chess"];
	expect([...section.matchAll(/href="\/projects#([^"]+)"/g)].map((match) => match[1])).toEqual(ids);
	expect([...page.matchAll(/<h3 id="([^"]+)"/g)].map((match) => match[1])).toEqual(ids);
	expect(section + page).not.toMatch(/Curo|Siemens|IIIT Nagpur/i);
});

test("the cube drill offers one distinct pattern per round, even after turning the cubes", () => {
	const page = built.get("/projects");
	expect(page.match(/data-odd=""/g)).toHaveLength(rounds.length);
	expect(page).toContain('href="https://cfop.jatinchhangani.com/"');
	const rotate = (rows) =>
		rows.map((_, x) =>
			rows
				.map((row) => row[x])
				.reverse()
				.join(""),
		);
	for (const { cases, turns } of rounds) {
		const orientations = cases.map((id) => {
			const rows = patterns[id];
			expect(rows.join("").match(/X/g)).toHaveLength(9);
			const variants = [rows];
			for (let i = 1; i < 4; i++) variants.push(rotate(variants[i - 1]));
			return variants.map((variant) => variant.join(""));
		});
		const shown = orientations.map((views, i) => views[(turns[i] + 4) % 4]);
		expect(new Set(shown).size).toBe(3);
		expect(
			orientations.map((views) => shown.filter((s) => views.includes(s)).length).sort(),
		).toEqual([1, 2, 2]);
	}
});

test("Blinky shows two different layouts with the same 776 lit pixels", () => {
	const page = built.get("/projects").split('class="blinky"')[1].split("</div>")[0];
	const paths = [...page.matchAll(/<path d="([^"]+)"/g)].map((match) => match[1]);
	expect(paths).toHaveLength(2);
	expect(paths[0]).not.toBe(paths[1]);
	for (const path of paths) {
		const runs = [...path.matchAll(/h(\d+)v1/g)];
		expect(runs.reduce((sum, run) => sum + Number(run[1]), 0)).toBe(776);
	}
});
