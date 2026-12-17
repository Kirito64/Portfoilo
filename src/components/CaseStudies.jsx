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
				{posts.map(({ slug, hash, title, summary, stat, tools }) => (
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
							<p className="stat">
								<strong>{stat[0]}</strong> {stat[1]}
							</p>
							<small>{tools.slice(0, 4).join(" · ")}</small>
						</Link>
					</article>
				))}
			</div>
		</section>
	);
}
