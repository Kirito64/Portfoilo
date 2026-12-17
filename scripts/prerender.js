// After `vite build`, writes every page into dist/ as finished HTML, so each
// case study has its own address, title and description.
// Set SITE_URL to the public address to add canonical links and a sitemap.
import { mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { createServer } from "vite";
import { fill } from "../src/site.js";

const site = process.env.SITE_URL;
if (site && !/^https?:\/\/[^/]/.test(site))
	throw Error("SITE_URL must start with https://, for example https://example.com");

const template = readFileSync("dist/index.html", "utf8");
const manifest = JSON.parse(readFileSync("dist/.vite/manifest.json", "utf8"));
const vite = await createServer({
	server: { middlewareMode: true, hmr: false, watch: null },
	appType: "custom",
	logLevel: "warn",
});

try {
	const { pages, render } = await vite.ssrLoadModule("/src/render.jsx");
	for (const info of pages) {
		const root = "../".repeat(info.page.split("/").length - 1) || "./";
		// Point source images at their built, hashed names.
		const body = render(info.page, root).replace(
			/"\/(src\/assets\/[^"?]+)[^"]*"/g,
			(_, source) => {
				if (!manifest[source]) throw Error("No built file for " + source);
				return '"' + root + manifest[source].file + '"';
			},
		);
		const html = fill(template.replaceAll('="./', '="' + root), info, {
			root,
			site,
			body,
		});
		if (html.includes('"/src/')) throw Error("Source path left in " + info.page);
		mkdirSync("dist/" + info.page, { recursive: true });
		writeFileSync("dist/" + info.page + "index.html", html);
		console.log("wrote /" + info.page);
	}
	if (site) {
		const base = site.replace(/\/+$/, "") + "/";
		writeFileSync(
			"dist/sitemap.xml",
			'<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' +
				pages.map((p) => `<url><loc>${base}${p.page}</loc></url>\n`).join("") +
				"</urlset>\n",
		);
	}
	rmSync("dist/.vite", { recursive: true });
} finally {
	await vite.close();
}
