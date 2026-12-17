// Every case study on the site, in the order the home page lists them.
// To add one: write src/content/<slug>.mdx with a `meta` export, then add it here.
import Graph, { meta as graph } from "./graph-models-write-code-trusts.mdx";
import Overview, { meta as overview } from "./how-curo-learned-to-teach.mdx";
import Aws, { meta as aws } from "./moving-from-gcp-to-aws.mdx";
import Prompt, { meta as prompt } from "./the-rewritten-prompt-lost.mdx";
import Research, { meta as research } from "./research-pipeline.mdx";
import Speech, { meta as speech } from "./speech-and-whiteboard.mdx";
import Teaching, { meta as teaching } from "./teaching-execution-graph.mdx";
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
	post("teaching-execution-graph", teaching, Teaching),
	post("the-rewritten-prompt-lost", prompt, Prompt),
	post("moving-from-gcp-to-aws", aws, Aws),
	post("speech-and-whiteboard", speech, Speech),
];
