import { posts } from "../content/index.js";
import { Link } from "../links.jsx";
import Cube from "./Cube.jsx";
import Status from "./Status.jsx";

export default function Introduction() {
	return (
		<div className="hello">
			<div className="card">
				<h1>
					<Cube />
					Jatin Chhangani
				</h1>
				<p>
					I’m a backend engineer and co-founder of{" "}
					<a href="https://curohq.com">Curo</a>, an AI learning companion.
					I built its voice tutor. You can stop it halfway through drawing
					a diagram, ask what an arrow means and pick up where you left off.
				</p>
				<p>
					Before Curo, I worked on tools for diagnosing PET and SPECT
					scanner problems at Siemens Healthineers.
				</p>
				<p>
					I’m also trying to solve a Rubik’s Cube in under 10 seconds.
					I built a <Link href="#projects">trainer</Link> to figure out
					where I’m losing time.
				</p>
				<Status />
				<nav className="index" aria-label="On this page">
					<h2 id="writing">Writing</h2>
					{posts.map(({ slug, hash, title, summary }) => (
						<Link key={slug} className="story" href={hash}>
							{title}
							<span>{summary}</span>
						</Link>
					))}
					<h2>More</h2>
					<Link href="#about">
						Experience <span aria-hidden="true">↓</span>
					</Link>
					<Link href="#projects">
						Side projects <span aria-hidden="true">↓</span>
					</Link>
					<Link href="#cv">
						Résumé <span aria-hidden="true">→</span>
					</Link>
					<a href="mailto:jatinchhangani@gmail.com">
						Say hi <span aria-hidden="true">@</span>
					</a>
				</nav>
			</div>
		</div>
	);
}
