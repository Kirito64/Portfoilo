import { useState, useRef } from "react";
// Top views from Kirito64/CFOP-Trainer, research/oll.json. The outside
// strips are folded out. OLL 26 is turned twice to line up with OLL 27.
export const patterns = {
	23: [" ... ", ".XXX.", ".XXX.", "..X..", " X.X "],
	25: [" ... ", ".XX.X", ".XXX.", "..XX.", " X.. "],
	19: [" .X. ", ".X.X.", "X.X.X", "X...X", " .X. "],
	18: [" .X. ", ".X.X.", "X.X.X", ".....", " XXX "],
	26: [" ..X ", "X.X..", ".XXX.", ".XX.X", " ... "],
	27: [" X.. ", "..X.X", ".XXX.", ".XX..", " ..X "],
};

export const rounds = [
	{
		cases: [23, 25, 23],
		turns: [0, 1, -1],
		clue: "Look at the two grey corners on top. In the matching pair they’re neighbours. In the odd one they’re diagonally opposite.",
	},
	{
		cases: [18, 19, 19],
		turns: [-1, 1, 0],
		clue: "The tops all match. Only one cube has a whole row of yellow on the side.",
	},
	{
		cases: [26, 26, 27],
		turns: [1, -1, 0],
		clue: "With the yellow corner at the bottom left, only one cube has a yellow strip below the grid. Cubers call it Sune. The other two are Anti-Sune.",
	},
];

function describe(rows, turns) {
	for (let i = 0; i < (turns + 4) % 4; i++) {
		rows = rows.map((_, x) =>
			rows
				.map((row) => row[x])
				.reverse()
				.join(""),
		);
	}
	return (
		"Yellow and grey stickers, row by row including side strips. " +
		rows
			.map((row) => [...row.trim()].map((s) => (s === "X" ? "yellow" : "grey")).join(", "))
			.join(". ")
	);
}

function Pattern({ rows }) {
	const start = [1, 13, 39, 65, 92];
	const size = [7, 22, 22, 22, 7];
	return (
		<svg viewBox="0 0 100 100" aria-hidden="true">
			<rect x="10" y="10" width="80" height="80" rx="8" fill="#303733" />
			{rows.map((row, y) =>
				[...row].map(
					(sticker, x) =>
						sticker !== " " && (
							<rect
								key={x}
								x={start[x]}
								y={start[y]}
								width={size[x]}
								height={size[y]}
								rx="3"
								fill={sticker === "X" ? "#ffda37" : "#89928f"}
							/>
						),
				),
			)}
		</svg>
	);
}

export default function CubeDrill() {
	const [current, setCurrent] = useState(0);
	const [pick, setPick] = useState(null);
	const first = useRef([]);
	const { cases, clue } = rounds[current];
	const odd = cases.findIndex((id) => cases.indexOf(id) === cases.lastIndexOf(id));
	const result = pick === odd ? "You got it. " : `You picked ${"ABC"[pick]}. It’s ${"ABC"[odd]}. `;
	function next() {
		const index = (current + 1) % rounds.length;
		setCurrent(index);
		setPick(null);
		requestAnimationFrame(() => first.current[index]?.focus({ preventScroll: true }));
	}
	return (
		<section id="cube-drill" aria-label="Cube recognition drill">
			<header>
				<strong>Spot the odd one out</strong>
				<small>
					{current + 1} of {rounds.length}
				</small>
			</header>
			<p>
				Two of these match if you rotate them. Tap the one that doesn’t. The little strips show the
				sides of the cube.
			</p>
			{rounds.map(({ cases, turns, clue }, index) => (
				<div
					key={index}
					data-round=""
					className={current === index && pick !== null ? "revealed" : undefined}
					hidden={index !== current}
					role="group"
					aria-label={`${index + 1} of ${rounds.length}`}
					data-clue={clue}
				>
					{cases.map((id, i) => (
						<button
							type="button"
							key={i}
							style={{ "--turn": turns[i] * 90 + "deg" }}
							data-odd={cases.indexOf(id) === cases.lastIndexOf(id) ? "" : undefined}
							ref={
								i === 0
									? (node) => {
											first.current[index] = node;
										}
									: undefined
							}
							onClick={() => pick === null && setPick(i)}
							aria-disabled={pick !== null || undefined}
							aria-description={describe(patterns[id], pick === null ? turns[i] : 0)}
						>
							<Pattern rows={patterns[id]} />
							{"ABC"[i]}
						</button>
					))}
				</div>
			))}
			<div role="status">{pick !== null && result + clue}</div>
			<button type="button" data-next="" onClick={next} hidden={pick === null}>
				{current === rounds.length - 1 ? "Try again ↻" : "Next round →"}
			</button>
		</section>
	);
}
