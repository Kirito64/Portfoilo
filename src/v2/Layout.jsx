import { Link, resumePdf } from "../links.jsx";
const nav = {
	index: "Home",
	work: "Work",
	projects: "Projects",
	writing: "Writing",
};

function Contacts() {
	return (
		<div className="contacts">
			<Link href="mailto:jatinchhangani@gmail.com">Email</Link>
			<Link href="https://github.com/Kirito64">GitHub</Link>
			<Link href="https://linkedin.com/in/jatinchhangani/">LinkedIn</Link>
			<Link href={resumePdf}>Résumé</Link>
			<Link className="top" href="#top">
				Back to top ↑
			</Link>
		</div>
	);
}

function Companion({ active }) {
	const tagline = `Bangalore · ${active === "projects" ? "Side projects" : "Curo"} · Jatin Chhangani`;
	return (
		<>
			<footer id="world">
				<div className="scriptLines" aria-hidden="true">
					<div>
						Ink pens · Rubik’s cubes · Whiteboards · Ink pens · Rubik’s cubes ·
						Whiteboards
					</div>
					<div>{tagline} · {tagline}</div>
				</div>
				<svg id="globe" viewBox="-205 -205 410 410" aria-hidden="true"></svg>
				<Link className="place" href="mailto:jatinchhangani@gmail.com">
					Bangalore, India · Say hello ↗
				</Link>
			</footer>
			<nav id="index" aria-label="On this page"></nav>
			<div id="companion" hidden>
				<canvas
					id="jatin"
					tabIndex="0"
					aria-label="Jatin in 3D. Rotate by dragging or using the arrow keys. Tap or press Enter to wave. Press 1 to inspect the cube."
				></canvas>
			</div>
			<a id="note" hidden></a>
			<div id="inspectBar" hidden>
				<span>Pastel · 2 × 2</span>
				<span>Drag to rotate</span>
				<button id="back">Return to belt</button>
			</div>
		</>
	);
}

export default function Layout({ active, children }) {
	return (
		<>
			<div id="paper">
				<nav aria-label="Portfolio">
					{Object.entries(nav).map(([name, label]) => (
						<Link
							key={name}
							href={name === "index" ? "/" : "/" + name}
							aria-current={name === active ? "page" : undefined}
						>
							{label}
						</Link>
					))}
					<button type="button" className="motion" hidden>
						Pause motion
					</button>
				</nav>
				{children}
				<Contacts />
			</div>
			<Companion active={active} />
		</>
	);
}
