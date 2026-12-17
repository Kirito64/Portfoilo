// Used at build time to write each page as finished HTML.
import { renderToString } from "react-dom/server";
import App from "./App.jsx";
import { posts } from "./content/index.js";
import { home } from "./site.js";

export const pages = [
	home,
	...posts.map(({ slug, title, summary }) => ({
		page: `writing/${slug}/`,
		title: title + " · Jatin Chhangani",
		heading: title,
		description: summary,
		type: "article",
	})),
];

export const render = (page, root) =>
	renderToString(<App page={page} root={root} />);
