import { useState } from "react";

// Simplified tracePacing model for straight paths and equal-length labels.
export function inkTiming(rows) {
	const horizontal = ((rows + 1) * 600) / 750;
	const vertical = 4 * Math.max(0.08, (rows * 50) / 750);
	const letters = rows * 3 * 6 * 0.038;
	const pauses = (rows + 1 + 4 + rows * 3 - 1) * 0.12;
	const natural = horizontal + vertical + letters + pauses;
	const factor = Math.max(1, natural / 8);
	return { natural, factor, paced: natural / factor, pauses };
}

export default function InkDemo() {
	const [rows, setRows] = useState(4);
	const { natural, factor, paced, pauses } = inkTiming(rows);
	return (
		<aside className="ink-demo" aria-label="Whiteboard timing calculator">
			<label htmlFor="row-count">
				Rows in the table <b>{rows}</b>
			</label>
			<input
				id="row-count"
				type="range"
				min="1"
				max="8"
				value={rows}
				onChange={(e) => setRows(e.target.valueAsNumber)}
			/>
			<div aria-live="polite">
				{[
					["Natural pace", natural],
					["Adjusted pace", paced],
				].map(([label, seconds]) => (
					<div key={label}>
						<div className="ink-label">
							{label}
							<b>{seconds.toFixed(2)} s</b>
						</div>
						<div className="ink-track">
							<div style={{ width: (seconds / 20) * 100 + "%" }} />
						</div>
					</div>
				))}
				<p>
					At the natural pace, the pen spends {pauses.toFixed(2)} seconds
					between commands.{" "}
					{factor === 1
						? "Everything fits within eight seconds at normal speed."
						: "The board speeds up the entire element by a factor of " +
							factor.toFixed(2) +
							"."}
				</p>
			</div>
		</aside>
	);
}
