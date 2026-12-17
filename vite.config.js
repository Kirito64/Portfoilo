import mdx from "@mdx-js/rollup";
import react from "@vitejs/plugin-react";
import remarkGfm from "remark-gfm";
import { defineConfig } from "vite";
import { fill, home } from "./src/site.js";

// Gives each address its own title and description while developing.
// For the real build, scripts/prerender.js does this and writes the files.
const pageHead = (mode) => ({
	name: "page-head",
	async transformIndexHtml(html, { server, originalUrl = "/" }) {
		if (server) {
			const { pages } = await server.ssrLoadModule("/src/render.jsx");
			const path = originalUrl.replace(/[?#].*/, "").replace(/^\/|\/$/g, "");
			const info = pages.find((p) => p.page === path + "/") ?? home;
			return fill(html, info, { root: "/" });
		}
		if (mode === "standalone") return fill(html, home, { root: "./" });
		return html;
	},
});

export default defineConfig(({ mode }) => ({
	plugins: [
		{ enforce: "pre", ...mdx({ remarkPlugins: [remarkGfm] }) },
		react(),
		pageHead(mode),
	],
	base: "./",
	build: {
		manifest: mode !== "standalone",
		assetsInlineLimit: mode === "standalone" ? () => true : 4096,
	},
}));
