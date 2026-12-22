const escape = (text) =>
	text.replaceAll("&", "&amp;").replaceAll('"', "&quot;").replaceAll("<", "&lt;");
export function metadata(page, site) {
	const title = escape(
		page.article ? page.title + " · Jatin Chhangani" : "Jatin Chhangani · " + page.title,
	);
	const description = escape(
		page.description ||
			"Full-stack AI engineer in Bangalore and co-founder of Curo. Projects, experiments and notes on building a voice tutor.",
	);
	const url = site && escape(site.replace(/\/$/, "") + page.path);
	return `<title data-meta>${title}</title>
<meta data-meta name="description" content="${description}">
<meta data-meta property="og:type" content="${page.article ? "article" : "website"}">
<meta data-meta property="og:site_name" content="Jatin Chhangani">
<meta data-meta property="og:title" content="${title}">
<meta data-meta property="og:description" content="${description}">
<meta data-meta name="twitter:card" content="summary">
${url ? `<link data-meta rel="canonical" href="${url}"><meta data-meta property="og:url" content="${url}">` : ""}`;
}

export function styles({ path, article }) {
	if (path === "/resume") return [];
	return [
		"/style.css",
		...(path === "/" ? ["/welcome.css"] : []),
		...(article ? ["/article.css"] : []),
	];
}
