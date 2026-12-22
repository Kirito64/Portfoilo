import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { createServer } from "vite";
import { metadata, styles } from "../src/site.js";

const site = process.env.SITE_URL?.replace(/\/$/, "");
if (site && !/^https?:\/\/[\w.-]+(:\d+)?$/.test(site))
	throw Error("Set SITE_URL to the public origin");
const template = readFileSync("dist/index.html", "utf8");
const manifest = JSON.parse(readFileSync("dist/.vite/manifest.json", "utf8"));
const vite = await createServer({
	server: { middlewareMode: true, hmr: false, watch: null },
	logLevel: "error",
});
try {
	const { pages, aliases, render } = await vite.ssrLoadModule("/src/render.jsx");
	const { resumePdf } = await vite.ssrLoadModule("/src/links.jsx");
	const rules = Object.entries(aliases).map(([old, path]) => `${old} ${path} 301`);
	for (const page of pages) {
		const { path, active } = page;
		const file = path === "/" ? "/index.html" : path + ".html";
		const dir = "dist" + file.slice(0, file.lastIndexOf("/"));
		mkdirSync(dir, { recursive: true });
		let head =
			metadata(page, site) +
			styles(page)
				.map((href) => `<link data-page-css="${href}" rel="stylesheet" href="${href}">`)
				.join("");
		if (site) head += `<meta name="site" content="${site}">`;
		if (path === "/resume") {
			const css = await Promise.all(
				["styles", "portfolio"].map(
					async (name) => (await vite.ssrLoadModule(`/src/${name}.css?inline`)).default,
				),
			);
			head += `<style id="resume-css">${css.join("\n")}</style>`;
		}
		const body = render(path);
		let html = template
			.replace("<!--head-->", () => head)
			.replace(
				'<body id="top">',
				`<body id="top" class="${active === "index" ? "home" : active ? "reader" : ""}">`,
			)
			.replace('<div id="root"></div>', () => `<div id="root" data-route="${path}">${body}</div>`);
		for (const [source, asset] of Object.entries(manifest)) {
			if (source.startsWith("src/assets/") || source.endsWith(".woff2"))
				html = html.replaceAll("/" + source, "/" + asset.file);
		}
		writeFileSync("dist" + file, html);
		if (path !== "/") rules.push(`${path}/ ${path} 301`);
		rules.push(path === "/resume" ? `${path} ${resumePdf} 302` : `${path} ${file} 200`);
	}
	writeFileSync("dist/_redirects", rules.join("\n") + "\n");
	if (site)
		writeFileSync(
			"dist/sitemap.xml",
			`<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${pages
				.filter((p) => p.path !== "/baseline" && p.path !== "/resume")
				.map((p) => `<url><loc>${site}${p.path}</loc></url>`)
				.join("")}</urlset>`,
		);
} finally {
	await vite.close();
}
