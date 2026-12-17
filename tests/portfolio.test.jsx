import { expect, test } from "bun:test";
import { renderToStaticMarkup } from "react-dom/server";
import App from "../src/App";
import { inkTiming } from "../src/components/InkDemo.jsx";
import { posts } from "../src/content/index.js";
import { fill } from "../src/site.js";

const home = renderToStaticMarkup(<App />);
const main = home.split("</main>")[0];
const address = (slug) => `writing/${slug}/`;
const page = (slug) =>
	renderToStaticMarkup(<App page={address(slug)} root="../../" />);

// Follows every link the way a browser would: it must reach a page we build,
// and a section link must match exactly one element on that page.
const built = { "": home };
for (const { slug } of posts) built[address(slug)] = page(slug);
const checkLinks = (html, from) => {
	const origin = "https://example.com/some/folder/";
	for (const [, href] of html.matchAll(/<a\b[^>]* href="([^"]+)"/g)) {
		const url = new URL(href, origin + from);
		if (url.origin !== "https://example.com") continue;
		expect(url.href).toStartWith(origin);
		const target = built[url.pathname.slice("/some/folder/".length)];
		expect(target, href).toBeDefined();
		if (url.hash)
			expect(target.split(` id="${url.hash.slice(1)}"`)).toHaveLength(2);
	}
};

test("navigation resolves and the résumé renders", () => {
	expect(home).toContain('id="cv"');
	expect(home).toContain("Reduced data ingestion time.");
	checkLinks(home, "");
});

test("experience covers both roles and leaves ingestion details in the résumé", () => {
	expect(main).toContain("AI learning companion");
	expect(main).toContain("Molecular Imaging Data Analytics");
	expect(main).not.toMatch(/ingestion|PRISM/i);
});

test("the home page shows experience, then case studies, stack and education", () => {
	expect(main).toMatch(
		/experience-heading.*Curo’s home feed.*writing-heading.*method-heading.*stack-heading.*education-heading/s,
	);
});

test.each(posts)("$slug is linked from home and complete", (post) => {
	expect(home).toContain(`href="./writing/${post.slug}/"`);
	for (const field of ["title", "summary", "problem", "approach", "result"])
		expect(post[field]).toBeTruthy();
	expect(post.tools.length).toBeGreaterThan(0);
	const html = page(post.slug);
	expect(html).toContain(post.title);
	expect(html).toContain(post.problem);
	expect(html).toContain('href="../../#writing"');
	checkLinks(html, address(post.slug));
});

test("the offline copy keeps every address inside one file", () => {
	const single = renderToStaticMarkup(<App single />);
	for (const { hash } of posts) expect(single).toContain(`href="${hash}"`);
	expect(single).not.toContain('href="./');
});

test("each page gets its own title and preview, with a full address once there is a site", () => {
	const template = '<!--head--><div id="root"></div>';
	const info = { page: "writing/a/", title: 'A "$&" <b>', description: "d", type: "article" };
	const html = fill(template, info, { root: "../../", site: "https://example.com/", body: "<p>$1</p>" });
	expect(html).toContain("<title>A &quot;$&amp;&quot; &lt;b></title>");
	expect(html).toContain('href="https://example.com/writing/a/"');
	expect(html).toContain('data-page="writing/a/" data-root="../../"><p>$1</p></div>');
	expect(fill(template, info, { root: "./" })).not.toContain("canonical");
});

test("case studies keep their interactive examples", () => {
	expect(page("teaching-execution-graph")).toContain("Seven buckets");
	expect(page("speech-and-whiteboard")).toContain('id="row-count"');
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
