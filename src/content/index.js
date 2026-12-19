// Every article on the site, in the order the home page lists them.
// To add one: write src/content/<slug>.mdx with a `meta` export, then add it here.
import Workers, { meta as workers } from "./more-workers.mdx";
import Judge, { meta as judge } from "./llm-judge.mdx";
import Cube, { meta as cube } from "./cube-practice.mdx";
import Graph, { meta as graph } from "./graph-models-write-code-trusts.mdx";
import Planner, { meta as planner } from "./how-curo-learned-to-teach.mdx";
import Research, { meta as research } from "./research-pipeline.mdx";
import Tutor, { meta as tutor } from "./tutor-talks-and-draws.mdx";

const post = (slug, meta, Content) => ({
	...meta,
	slug,
	hash: "#writing/" + slug,
	Content,
});

export const posts = [
	post(workers.slug, workers, Workers),
	post(judge.slug, judge, Judge),
	post("tutor-talks-and-draws", tutor, Tutor),
	post("how-curo-learned-to-teach", planner, Planner),
	post("cube-practice", cube, Cube),
	post("graph-models-write-code-trusts", graph, Graph),
	post("research-pipeline", research, Research),
];
