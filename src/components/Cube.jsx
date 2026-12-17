import { useState } from "react";

const colours = ["#f2f2f3", "#f6cf2f", "#d8362b", "#2456c8", "#1f9d57", "#f08a1c"];
const start = [0, 1, 2, 3, 1, 4, 5, 0, 3];

// A cube face beside the name. Click it to scramble; every fifth click solves it.
export default function Cube() {
	const [face, setFace] = useState(start);
	const [turns, setTurns] = useState(0);
	const scramble = () => {
		const next = turns + 1;
		setTurns(next);
		setFace(
			next % 5 === 0
				? Array(9).fill(next % 6)
				: start.map(() => Math.floor(Math.random() * 6)),
		);
	};
	return (
		<button
			className="cube"
			onClick={scramble}
			aria-label="Scramble the cube"
			title="Scramble"
		>
			{face.map((colour, i) => (
				<i key={i} style={{ background: colours[colour] }} />
			))}
		</button>
	);
}
