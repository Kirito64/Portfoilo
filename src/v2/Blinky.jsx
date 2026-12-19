import frames from "./blinky.json";

// Captured with the VIP profile, shifting VY then VX. Both runs used
// 1,200 ticks at 720 Hz with Math.random fixed at 0.5. Each row is 64 bits.
function screen(rows) {
	return rows.map((row, y) => {
		const bits = BigInt("0x" + row).toString(2).padStart(64, "0");
		return Array.from(bits.matchAll(/1+/g), run =>
			`M${run.index} ${y}h${run[0].length}v1h-${run[0].length}Z`
		).join("");
	}).join("");
}

export default function Blinky() {
	return (
		<div className="blinky">
			{["Before", "After"].map((label, i) => (
				<figure key={label}>
					<svg viewBox="0 0 64 32" shapeRendering="crispEdges" role="img"
						aria-label={i ? "Blinky’s maze with paths and dots" : "Blinky’s maze scrambled into stripes"}>
						<path d={screen(frames[i])} fill="currentColor" />
					</svg>
					<figcaption><strong>{label}</strong>776 pixels</figcaption>
				</figure>
			))}
		</div>
	);
}
