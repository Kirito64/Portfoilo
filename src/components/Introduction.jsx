import { Link } from "../links.jsx";

export default function Introduction() {
	return (
		<div className="hello">
			<h1 aria-label="Jatin Chhangani">jatin</h1>
			<p className="tagline">
				backend engineer · LLM systems in TypeScript, Python &amp; PostgreSQL
			</p>
			<p>
				I’ve spent 4 years in backend engineering, most recently building AI
				systems end to end: LLM pipelines, agents, retrieval and real-time
				voice.
			</p>
			<p>
				I did that at <a href="https://curohq.com">Curo</a>, a learning
				companion for fast-moving teams that I co-founded. Before that I was a
				senior engineer at Siemens Healthineers.
			</p>
			<p className="open">
				<i aria-hidden="true" />
				Open to backend and applied AI roles.
			</p>
			<div className="actions">
				<Link href="#cv">
					<i aria-hidden="true" />
					View résumé
				</Link>
				<a href="mailto:jatinchhangani@gmail.com">
					<b aria-hidden="true">@</b> Let’s talk{" "}
					<span aria-hidden="true">→</span>
				</a>
			</div>
		</div>
	);
}
