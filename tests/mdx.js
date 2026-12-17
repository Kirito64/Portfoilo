// Lets `bun test` import the .mdx case studies the way Vite does.
import { compile } from "@mdx-js/mdx";
import { plugin } from "bun";
import remarkGfm from "remark-gfm";

plugin({
	name: "mdx",
	setup(build) {
		build.onLoad({ filter: /\.mdx$/ }, async ({ path }) => ({
			contents: String(
				await compile(await Bun.file(path).text(), {
					remarkPlugins: [remarkGfm],
				}),
			),
			loader: "js",
		}));
	},
});
