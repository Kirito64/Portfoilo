// Marker-pen drawing helpers. Lines bow slightly so they look drawn by hand,
// and the bow depends only on the coordinates, so a drawing never changes.
const bow = (a, b, c, d) => (((a * 7 + b * 13 + c * 3 + d * 5) % 9) - 4) * 0.5;

export function line(x1, y1, x2, y2) {
	const k = bow(x1, y1, x2, y2);
	const length = Math.hypot(x2 - x1, y2 - y1) || 1;
	const mx = (x1 + x2) / 2 - ((y2 - y1) / length) * k;
	const my = (y1 + y2) / 2 + ((x2 - x1) / length) * k;
	return `M${x1} ${y1}Q${mx.toFixed(1)} ${my.toFixed(1)} ${x2} ${y2}`;
}

export function box(x, y, w, h) {
	return [
		line(x - 2, y, x + w + 2, y + 1),
		line(x + w, y - 2, x + w - 1, y + h + 2),
		line(x + w + 2, y + h, x - 1, y + h - 1),
		line(x, y + h + 2, x + 1, y - 1),
	].join("");
}

// An arrowhead at (x, y), pointing along `angle` in degrees.
export function head(x, y, angle, size = 11) {
	const at = (turn) => {
		const r = ((angle + 180 + turn) * Math.PI) / 180;
		return `${(x + Math.cos(r) * size).toFixed(1)} ${(y + Math.sin(r) * size).toFixed(1)}`;
	};
	return `M${at(28)}L${x} ${y}L${at(-28)}`;
}

export function arrow(x1, y1, x2, y2, size) {
	const angle = (Math.atan2(y2 - y1, x2 - x1) * 180) / Math.PI;
	return line(x1, y1, x2, y2) + head(x2, y2, angle, size);
}

export function ring(cx, cy, r) {
	return `M${cx - r} ${cy + 1}C${cx - r} ${cy - r * 1.3} ${cx + r} ${cy - r * 1.35} ${cx + r} ${cy}C${cx + r} ${cy + r * 1.35} ${cx - r - 1} ${cy + r * 1.3} ${cx - r + 1} ${cy - 2}`;
}
