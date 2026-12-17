// Bundle the standalone build into dist/portfolio.html, which works without a server.
import { readFileSync, writeFileSync } from "node:fs";
const read = (name) => readFileSync("node_modules/.standalone/" + name, "utf8");
const html = read("index.html")
	.replace(
		/<script type="module" crossorigin src="([^"]+)"><\/script>/,
		(_, js) => {
			const code = read(js);
			return (
				'<script type="module">' +
				code.replaceAll("</script", "<\\/script") +
				"</script>"
			);
		},
	)
	.replace(
		/<link rel="stylesheet" crossorigin href="([^"]+)">/,
		(_, css) => "<style>" + read(css) + "</style>",
	)
	.replace(
		/(<link rel="icon"[^>]* href=")([^"]+)"/,
		(_, tag, icon) =>
			tag + "data:image/svg+xml," + encodeURIComponent(read(icon)) + '"',
	);
if (!html.includes("data:image/png;base64,"))
	throw Error("Missing embedded Curo home screenshot");
writeFileSync("dist/portfolio.html", html);
