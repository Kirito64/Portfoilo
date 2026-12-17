import { useState } from "react";
import { posts } from "../content/index.js";
import { Link } from "../links.jsx";
import { arrow, box, head, line, ring } from "./sketch.jsx";

// One small marker drawing per case study, keyed by slug.
// A new post without one still lists fine; it just has no picture.
const sketches = {
	"graph-models-write-code-trusts": (
		<>
			<path className="fill" d="M118 52H170V88H118Z" />
			<path
				d={[
					box(34, 52, 52, 36),
					box(118, 52, 52, 36),
					box(202, 52, 52, 36),
					arrow(90, 70, 114, 70, 8),
					arrow(174, 70, 198, 70, 8),
				].join("")}
			/>
			<path
				className="point"
				d={"M228 92C228 132 144 132 144 96" + head(144, 92, -90, 9)}
			/>
			<text className="point" x="186" y="148">
				repair
			</text>
		</>
	),
	"tutor-talks-and-draws": (
		<>
			<path className="fill" d="M168 44H258V112H168Z" />
			<path
				d={[
					box(168, 44, 90, 68),
					line(34, 62, 120, 62),
					line(34, 84, 104, 84),
					line(34, 106, 120, 106),
					line(182, 96, 204, 70),
					line(204, 70, 222, 86),
					line(222, 86, 244, 58),
				].join("")}
			/>
			<path className="point" d={arrow(126, 84, 160, 84, 9)} />
			<text className="point" x="143" y="136">
				cue
			</text>
		</>
	),
	"research-pipeline": (
		<>
			<path className="fill" d="M196 62H258V124H196Z" />
			<path
				d={[
					box(30, 44, 44, 26),
					box(30, 80, 44, 26),
					box(30, 116, 44, 26),
					box(196, 62, 62, 62),
					line(196, 82, 258, 82),
					line(196, 103, 258, 103),
					arrow(80, 57, 124, 86, 8),
					arrow(80, 93, 124, 93, 8),
					arrow(80, 129, 124, 100, 8),
					ring(142, 93, 14),
				].join("")}
			/>
			<path className="point" d={arrow(160, 93, 190, 93, 9)} />
		</>
	),
	"how-curo-learned-to-teach": (
		<>
			<path className="fill" d="M214 40H254V134H214Z" />
			<path
				d={[
					box(34, 112, 40, 22),
					box(94, 92, 40, 42),
					box(154, 68, 40, 66),
					box(214, 40, 40, 94),
					line(24, 136, 264, 136),
				].join("")}
			/>
			<path className="point" d={arrow(44, 96, 206, 30, 9)} />
		</>
	),
	"teaching-execution-graph": (
		<>
			<circle className="fill" cx="112" cy="84" r="19" />
			<path
				d={[
					ring(48, 84, 19),
					ring(112, 84, 19),
					ring(176, 84, 19),
					ring(240, 84, 19),
					arrow(69, 84, 90, 84, 8),
					arrow(133, 84, 154, 84, 8),
					arrow(197, 84, 218, 84, 8),
				].join("")}
			/>
			<path
				className="point"
				d={"M112 148C84 148 84 118 100 108" + head(102, 106, -42, 9)}
			/>
			<text className="point" x="122" y="153">
				again
			</text>
		</>
	),
	"the-rewritten-prompt-lost": (
		<>
			<path className="fill" d="M62 46H112V134H62Z" />
			<path
				d={[
					box(62, 46, 50, 88),
					box(124, 60, 50, 74),
					box(186, 76, 50, 58),
					line(44, 136, 254, 136),
				].join("")}
			/>
			<text x="87" y="158">
				old
			</text>
			<text x="149" y="158">
				plain
			</text>
			<text x="211" y="158">
				new
			</text>
			<path className="point" d="M192 46L230 62M230 44L193 64" />
		</>
	),
	"moving-from-gcp-to-aws": (
		<>
			<path className="fill" d="M196 62H258V124H196Z" />
			<path
				d={[
					box(30, 62, 62, 62),
					box(196, 62, 62, 62),
					arrow(102, 82, 184, 82, 9),
					line(30, 82, 92, 82),
					line(30, 103, 92, 103),
					line(196, 82, 258, 82),
					line(196, 103, 258, 103),
				].join("")}
			/>
			<path className="point" strokeDasharray="7 7" d="M184 108H108" />
			<path className="point" d={head(104, 108, 180, 9)} />
			<text className="point" x="144" y="138">
				way back
			</text>
		</>
	),
	"speech-and-whiteboard": (
		<>
			<path className="fill" d="M130 106H158V134H130Z" />
			<path
				d={[
					box(46, 106, 196, 28),
					...[1, 2, 3, 4, 5, 6].map((n) =>
						line(46 + n * 28, 106, 46 + n * 28, 134),
					),
				].join("")}
			/>
			<text x="76" y="56">
				CAT
			</text>
			<text x="214" y="56">
				ACT
			</text>
			<path d={"M84 64Q94 92 134 100" + head(136, 101, 16, 9)} />
			<path
				className="point"
				d={"M206 64Q194 92 154 100" + head(152, 101, 164, 9)}
			/>
		</>
	),
};

export default function CaseStudies() {
	const [grid, setGrid] = useState(false);
	return (
		<section id="writing" aria-labelledby="writing-heading">
			<div className="writing-heading">
				<h2 id="writing-heading">Things I’ve written</h2>
				<div role="group" aria-label="Writing layout">
					{["List", "Showcase"].map((label, i) => (
						<button
							key={label}
							title={label}
							aria-label={label}
							aria-pressed={grid === Boolean(i)}
							onClick={() => setGrid(Boolean(i))}
						>
							<svg
								width="16"
								height="16"
								viewBox="0 0 16 16"
								fill="none"
								stroke="currentColor"
								strokeWidth="1.4"
								aria-hidden="true"
							>
								<path
									d={
										i
											? "M2 2h4v4H2zM10 2h4v4h-4zM2 10h4v4H2zM10 10h4v4h-4z"
											: "M2 3h12M2 8h12M2 13h12"
									}
								/>
							</svg>
						</button>
					))}
				</div>
			</div>
			<div className={grid ? "posts showcase" : "posts"}>
				{posts.map(({ slug, hash, title, summary, tools }) => (
					<article key={slug}>
						<Link href={hash}>
							{grid && (
								<svg
									className="sketch"
									viewBox="0 0 288 176"
									aria-hidden="true"
								>
									{sketches[slug]}
								</svg>
							)}
							<h3>
								{title} <span aria-hidden="true">↗</span>
							</h3>
							<p>{summary}</p>
							<small>{tools.slice(0, 4).join(" · ")}</small>
						</Link>
					</article>
				))}
			</div>
		</section>
	);
}
