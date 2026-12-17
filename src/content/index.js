// Every case study on the site, in the order the home page lists them.
// To add one: write src/content/<slug>.mdx with a `meta` export, then add it here.
import Graph, { meta as graph } from "./graph-models-write-code-trusts.mdx";
import Overview, { meta as overview } from "./how-curo-learned-to-teach.mdx";
import Research, { meta as research } from "./research-pipeline.mdx";
import Tutor, { meta as tutor } from "./tutor-talks-and-draws.mdx";

const post = (slug, meta, Content) => ({
	...meta,
	slug,
	hash: "#writing/" + slug,
	Content,
});

export const posts = [
	post("graph-models-write-code-trusts", graph, Graph),
	post("tutor-talks-and-draws", tutor, Tutor),
	post("research-pipeline", research, Research),
	post("how-curo-learned-to-teach", overview, Overview),
];
