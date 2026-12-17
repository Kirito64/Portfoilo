import { posts } from "../content/index.js";
import { Link } from "../links.jsx";
import Cube from "./Cube.jsx";
import Status from "./Status.jsx";

export default function Introduction() {
	return (
		<div className="hello">
			<div className="card">
				<h1 aria-label="Jatin Chhangani">
					<Cube />
					jatin
				</h1>
				<dl className="roles">
					<dt>now</dt>
					<dd>
						Co-founder, engineering @ <a href="https://curohq.com">Curo</a>
						<small>
							Built the backend for a learning companion used by 1,000 people.
						</small>
					</dd>
					<dt>prev</dt>
					<dd>
						Senior engineer @ Siemens Healthineers
						<small>Cut data ingestion from 6 hours to 30 minutes.</small>
					</dd>
				</dl>
				<p>
					Backend engineer, 4 years in. Most recently I built AI systems end
					to end: LLM pipelines, agents, retrieval and real-time voice.
				</p>
				<nav className="index" aria-label="On this page">
					<h2 id="writing">writing</h2>
					{posts.map(({ slug, hash, title, short, stat }) => (
						<Link key={slug} href={hash}>
							{short ?? title}
							<b>{stat[0]}</b>
						</Link>
					))}
					<h2>more</h2>
					<Link href="#about">
						Experience <span aria-hidden="true">↓</span>
					</Link>
					<Link href="#stack">
						What I build with <span aria-hidden="true">↓</span>
					</Link>
					<Link href="#cv">
						Résumé <span aria-hidden="true">→</span>
					</Link>
					<a href="mailto:jatinchhangani@gmail.com">
						Say hi <span aria-hidden="true">@</span>
					</a>
				</nav>
				<Status />
			</div>
		</div>
	);
}
