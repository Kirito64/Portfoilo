// What search engines and link previews read. Plain JavaScript, so the build
// scripts can use it too.
export const home = {
	page: "",
	title: "Jatin Chhangani, backend and applied AI engineer",
	description:
		"Jatin Chhangani is an engineering co-founder at Curo in Bangalore. Case studies on real-time voice tutoring, LLM evaluation and running a backend in production.",
	type: "website",
};

const escape = (text) =>
	text
		.replaceAll("&", "&amp;")
		.replaceAll('"', "&quot;")
		.replaceAll("<", "&lt;");

// Fills index.html for one page. `root` is the way back to the home page, and
// `site` is the public address, once there is one.
export function fill(html, info, { root, site, body = "" }) {
	const tags = [
		`<title>${escape(info.title)}</title>`,
		`<meta name="description" content="${escape(info.description)}">`,
		`<meta property="og:type" content="${info.type}">`,
		`<meta property="og:site_name" content="Jatin Chhangani">`,
		`<meta property="og:title" content="${escape(info.heading ?? info.title)}">`,
		`<meta property="og:description" content="${escape(info.description)}">`,
		`<meta name="twitter:card" content="summary">`,
	];
	if (site) {
		const url = escape(site.replace(/\/+$/, "") + "/" + info.page);
		tags.push(`<link rel="canonical" href="${url}">`);
		tags.push(`<meta property="og:url" content="${url}">`);
	}
	// Functions, because `$` in the replacement text would be read as a pattern.
	return html
		.replace("<!--head-->", () => tags.join("\n"))
		.replace(
			'<div id="root"></div>',
			() =>
				`<div id="root" data-page="${info.page}" data-root="${root}">${body}</div>`,
		);
}
