// Bundle the same routes with hash navigation for a single file:// document.
import { build } from "vite";
import { readFileSync, writeFileSync, readdirSync } from "node:fs";
const output = await build({
	mode: "standalone",
	build: {
		write: false,
		manifest: false,
		assetsInlineLimit: Infinity,
		rolldownOptions: { output: { codeSplitting: false } },
	},
});
const chunks = output.output.filter((item) => item.type === "chunk");
if (chunks.length !== 1) throw Error("Expected one offline script");
const data = (file, mime) => `data:${mime};base64,${readFileSync("public/" + file, "base64")}`;
const assets = {};
for (const file of readdirSync("public/illustrations"))
	assets["/illustrations/" + file] = data("illustrations/" + file, "image/png");
for (const file of ["style.css", "article.css", "welcome.css"]) {
	const css = readFileSync("public/" + file, "utf8").replace(
		/url\("([^"]+)"\)/g,
		(_, path) => `url("${data(path, path.endsWith(".woff2") ? "font/woff2" : "image/webp")}")`,
	);
	assets["/" + file] = "data:text/css;base64," + Buffer.from(css).toString("base64");
}
const script = chunks[0].code.replaceAll(/<\/script/gi, "<\\/script");
writeFileSync(
	"dist/portfolio.html",
	`<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"></head><body id="top"><div id="root"></div><script>window.offlineAssets=${JSON.stringify(assets)}</script><script type="module">${script}</script></body></html>`,
);
