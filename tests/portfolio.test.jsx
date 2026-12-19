import { expect, test } from "bun:test";
import { inkTiming } from "../src/components/InkDemo.jsx";
import { posts } from "../src/content/index.js";
import { render } from "../src/render.jsx";
import { metadata, styles } from "../src/site.js";
const page = (slug) => render("/writing/" + slug);

test("work covers both roles and keeps private project names out", () => {
	const work = render("/work");
	expect(work).toContain("Curo");
	expect(work).toContain("Siemens Healthineers");
	expect(work).not.toMatch(/PRISM/i);
	const home = render("/");
	expect(home.indexOf('id="work"')).toBeLessThan(home.indexOf('id="writing"'));
});

test.each(posts)("$slug is reachable and complete", (post) => {
	const html = page(post.slug);
	const listing = render("/writing");
	expect(listing).toContain('href="/writing/' + post.slug + '"');
	expect(post.summary).toBeTruthy();
	expect(html).toContain(post.title);
	expect(html).toMatch(/class="prose"><p>.+<h2>/s);
	expect(html).toContain("<article><h1>");
	expect(styles({ path: "/writing/" + post.slug, article: true })).toEqual([
		"/style.css",
		"/article.css",
	]);
});
test("metadata escapes titles and uses the public address", () => {
	const info = { path: "/writing/a", title: 'A "$&" <b>', article: true };
	expect(metadata(info)).toContain("A &quot;$&amp;&quot; &lt;b>");
	expect(metadata(info)).not.toContain("canonical");
	expect(metadata(info, "https://example.com/")).toContain('href="https://example.com/writing/a"');
});

test("the tutor walkthrough and demo prompts lead to the right examples", () => {
	expect(page("tutor-talks-and-draws")).toContain('aria-label="Interactive lesson example"');
	expect(page("graph-models-write-code-trusts")).toContain("15 nodes");
	expect(page("how-curo-learned-to-teach")).toContain("918 had never been opened");
	expect(page("research-pipeline")).toContain("twelve requests");
});

test("personal projects link to the source and stay separate from the résumé", () => {
	for (const repo of ["CFOP-Trainer", "CHIP-8-Emulator", "CPPNN", "AI-Project-Chess-Engine"]) {
		const url = `https://github.com/Kirito64/${repo}`;
		expect(render("/projects")).toContain(url);
		expect(render("/resume")).not.toContain(url);
	}
});

test("case studies publish no internal addresses or account ids", () => {
	for (const { slug } of posts)
		expect(page(slug)).not.toMatch(
			/\b\d{1,3}(\.\d{1,3}){3}\b|\b\d{12}\b|amazonaws|arn:|\bi-[0-9a-f]{8,}/,
		);
});

test("traced elements keep natural timing below the budget", () => {
	expect(inkTiming(1).natural).toBeCloseTo(3.564, 3);
	expect(inkTiming(1).factor).toBe(1);
	expect(inkTiming(4).natural).toBeCloseTo(10.20267, 4);
	expect(inkTiming(8).paced).toBeCloseTo(8);
});
