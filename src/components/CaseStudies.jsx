import { posts } from "../content/index.js";
import { Link } from "../links.jsx";
import { arrow, box, head, line, ring } from "./sketch.jsx";

// One small marker drawing per case study, keyed by slug.
// A new post without one still lists fine; it just has no picture.
const sketches = {
	"teaching-execution-graph": (
		<>
			<circle className="fill" cx="112" cy="84" r="19" />
			<path
				d={[
					ring(48, 84, 19), ring(112, 84, 19), ring(176, 84, 19), ring(240, 84, 19),
					arrow(69, 84, 90, 84, 8), arrow(133, 84, 154, 84, 8), arrow(197, 84, 218, 84, 8),
				].join("")}
			/>
			<path className="point" d={"M112 148C84 148 84 118 100 108" + head(102, 106, -42, 9)} />
			<text className="point" x="122" y="153">again</text>
		</>
	),
	"the-rewritten-prompt-lost": (
		<>
			<path className="fill" d="M62 46H112V134H62Z" />
			<path d={[box(62, 46, 50, 88), box(124, 60, 50, 74), box(186, 76, 50, 58), line(44, 136, 254, 136)].join("")} />
			<text x="87" y="158">old</text>
			<text x="149" y="158">plain</text>
			<text x="211" y="158">new</text>
			<path className="point" d="M192 46L230 62M230 44L193 64" />
		</>
	),
	"moving-from-gcp-to-aws": (
		<>
			<path className="fill" d="M196 62H258V124H196Z" />
			<path d={[box(30, 62, 62, 62), box(196, 62, 62, 62), arrow(102, 82, 184, 82, 9), line(30, 82, 92, 82), line(30, 103, 92, 103), line(196, 82, 258, 82), line(196, 103, 258, 103)].join("")} />
			<path className="point" strokeDasharray="7 7" d="M184 108H108" />
			<path className="point" d={head(104, 108, 180, 9)} />
			<text className="point" x="144" y="138">way back</text>
		</>
	),
	"speech-and-whiteboard": (
		<>
			<path className="fill" d="M130 106H158V134H130Z" />
			<path d={[box(46, 106, 196, 28), ...[1, 2, 3, 4, 5, 6].map((n) => line(46 + n * 28, 106, 46 + n * 28, 134))].join("")} />
			<text x="76" y="56">CAT</text>
			<text x="214" y="56">ACT</text>
			<path d={"M84 64Q94 92 134 100" + head(136, 101, 16, 9)} />
			<path className="point" d={"M206 64Q194 92 154 100" + head(152, 101, 164, 9)} />
		</>
	),
};

export default function CaseStudies() {
	return (
		<section id="writing" aria-labelledby="writing-heading">
			<h2 id="writing-heading">Case studies</h2>
			<p className="lead">
				How parts of Curo work, what we tried and what we measured.
			</p>
			<div className="studies">
				{posts.map(({ slug, hash, title, summary }) => (
					<article key={slug}>
						<Link href={hash}>
							<svg className="sketch" viewBox="0 0 288 176" aria-hidden="true">
								{sketches[slug]}
							</svg>
							<h3>{title}</h3>
						</Link>
						<p>{summary}</p>
					</article>
				))}
			</div>
		</section>
	);
}
