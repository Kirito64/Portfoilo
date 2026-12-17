import { useEffect, useRef } from "react";

// A night sky behind the page. The stars turn slowly about one fixed point,
// the way the real sky turns about the pole star, and they move out of the
// way of the cursor.
function sky(count) {
	let seed = 64;
	const next = () => {
		seed = (seed * 1664525 + 1013904223) % 4294967296;
		return seed / 4294967296;
	};
	return Array.from({ length: count }, () => ({
		// Spread evenly over a disc centred on the pole.
		distance: Math.sqrt(next()),
		angle: next() * Math.PI * 2,
		// Two rolls averaged, so most stars land in the middle of the range.
		radius: 0.8 + ((next() + next()) / 2) * 0.8,
		glow: [0.3, 0.4, 0.5, 0.6][Math.floor(next() * 4)],
		// About one star in twenty is a bright one: it glows, twinkles and has rays.
		bright: next() < 0.05,
		tint: Math.floor(next() * tints.length),
		beat: next() * Math.PI * 2,
		pace: 0.6 + next() * 1.4,
		// How far the cursor has pushed this star, eased each frame.
		pushX: 0,
		pushY: 0,
	}));
}

// Real stars are not all white: some run blue, some warm.
const tints = ["#ffffff", "#ffffff", "#cfe3ff", "#a9c8ff", "#ffe9c4", "#ffd2a1"];

const pole = { x: 0.68, y: 0.22 }; // where the sky turns about, as a share of the window
const turn = (Math.PI * 2) / 360; // one full turn every six minutes, in radians a second
const reach = 150; // how close the cursor gets before a star moves, in px
const shove = 46; // how far a star right under the cursor is pushed, in px

export default function Stars() {
	const canvas = useRef(null);

	useEffect(() => {
		const el = canvas.current;
		const pen = el?.getContext("2d");
		if (!pen) return;
		const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
		const stars = sky(320);

		let width = 0;
		let height = 0;
		let radius = 0;
		let ink = "#fff";
		let dark = true;
		let frame = 0;
		let last = 0;
		let angle = 0;
		const cursor = { x: -9999, y: -9999 };

		const measure = () => {
			const ratio = devicePixelRatio || 1;
			width = innerWidth;
			height = innerHeight;
			el.width = width * ratio;
			el.height = height * ratio;
			pen.setTransform(ratio, 0, 0, ratio, 0, 0);
			// The disc has to reach the corner furthest from the pole.
			const px = pole.x * width;
			const py = pole.y * height;
			radius = Math.hypot(Math.max(px, width - px), Math.max(py, height - py));
			ink = getComputedStyle(document.documentElement).getPropertyValue("--ink").trim() || ink;
			dark = document.documentElement.dataset.theme !== "light";
			if (calm) draw(0);
		};

		const draw = (now) => {
			const passed = last ? Math.min(0.1, (now - last) / 1000) : 0;
			last = now;
			angle += turn * passed;
			const px = pole.x * width;
			const py = pole.y * height;

			pen.clearRect(0, 0, width, height);
			for (const star of stars) {
				const homeX = px + Math.cos(star.angle + angle) * star.distance * radius;
				const homeY = py + Math.sin(star.angle + angle) * star.distance * radius;
				if (homeX < -60 || homeX > width + 60 || homeY < -60 || homeY > height + 60) continue;

				const dx = homeX - cursor.x;
				const dy = homeY - cursor.y;
				const far = Math.hypot(dx, dy);
				const near = far < reach ? 1 - far / reach : 0;
				const goalX = near ? (dx / (far || 1)) * near * shove : 0;
				const goalY = near ? (dy / (far || 1)) * near * shove : 0;
				star.pushX += (goalX - star.pushX) * 0.12;
				star.pushY += (goalY - star.pushY) * 0.12;

				const x = homeX + star.pushX;
				const y = homeY + star.pushY;
				const colour = dark ? tints[star.tint] : ink;
				pen.fillStyle = colour;
				if (!star.bright) {
					pen.globalAlpha = Math.min(1, star.glow + near * 0.5);
					pen.beginPath();
					pen.arc(x, y, star.radius, 0, Math.PI * 2);
					pen.fill();
					continue;
				}
				// A bright star: a soft halo, a hard core and four thin rays,
				// all breathing a little so it twinkles.
				const pulse = calm ? 0.85 : 0.7 + 0.3 * Math.sin(now / 1000 * star.pace + star.beat);
				const core = star.radius + 0.3;
				const halo = pen.createRadialGradient(x, y, 0, x, y, core * 5);
				halo.addColorStop(0, colour);
				halo.addColorStop(1, "transparent");
				pen.globalAlpha = 0.22 * pulse;
				pen.fillStyle = halo;
				pen.beginPath();
				pen.arc(x, y, core * 5, 0, Math.PI * 2);
				pen.fill();
				pen.fillStyle = colour;
				pen.globalAlpha = 0.55 * pulse;
				const ray = core * 3.5 * pulse;
				pen.fillRect(x - ray, y - 0.4, ray * 2, 0.8);
				pen.fillRect(x - 0.4, y - ray, 0.8, ray * 2);
				pen.globalAlpha = Math.min(1, 0.75 + near * 0.25) * pulse;
				pen.beginPath();
				pen.arc(x, y, core, 0, Math.PI * 2);
				pen.fill();
			}
			if (!calm) frame = requestAnimationFrame(draw);
		};

		const move = (event) => {
			if (event.pointerType === "touch") return;
			cursor.x = event.clientX;
			cursor.y = event.clientY;
		};
		const leave = () => {
			cursor.x = cursor.y = -9999;
		};
		// A hidden tab stops drawing, and picks up where it left off.
		const rest = () => {
			cancelAnimationFrame(frame);
			last = 0;
			if (!document.hidden && !calm) frame = requestAnimationFrame(draw);
		};
		const theme = new MutationObserver(measure);
		theme.observe(document.documentElement, { attributeFilter: ["data-theme"] });
		addEventListener("resize", measure);
		addEventListener("pointermove", move);
		document.documentElement.addEventListener("pointerleave", leave);
		document.addEventListener("visibilitychange", rest);
		measure();
		if (!calm) frame = requestAnimationFrame(draw);
		return () => {
			cancelAnimationFrame(frame);
			theme.disconnect();
			removeEventListener("resize", measure);
			removeEventListener("pointermove", move);
			document.documentElement.removeEventListener("pointerleave", leave);
			document.removeEventListener("visibilitychange", rest);
		};
	}, []);

	return <canvas ref={canvas} className="sky" aria-hidden="true" />;
}
