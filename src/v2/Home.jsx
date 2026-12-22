import { Link, resumePdf } from "../links.jsx";
import { projects } from "../components/Projects.jsx";
import { studies } from "../experiments/series.js";
import { essays, fullEssay } from "./essays.js";
function Introduction() {
	return (
		<>
			<p>
				I’m a full-stack AI engineer. For the last year and a half I’ve
				been building Curo, the startup I co-founded to turn any topic into
				a daily study plan.
			</p>
			<p>
				When I have a hunch about how something works, I write just enough
				code to see if I’m right.
			</p>
			<p>
				I’m looking for my next role in full-stack or applied AI, in
				Bangalore or remote. <Link href={resumePdf}>Here’s my résumé.</Link>
			</p>
		</>
	);
}
export default function Home({ baseline }) {
	return (
		<main id="intro">
			{baseline ? (
				<>
					<div id="stage"></div>
					<h1>Jatin Chhangani</h1>
					<Introduction />
				</>
			) : (
				<header className="welcome">
					<div id="stage"></div>
					<h1>Hi, I’m Jatin Chhangani.</h1>
					<Introduction />
					<Link className="enter" href="#work">
						See my work <span aria-hidden="true">↓</span>
					</Link>
				</header>
			)}
			<section id="work" className="chapter">
				<h2>Work</h2>
				<h3>
					<Link href="/work#curo">Curo</Link> <span>May 2025 – present</span>
				</h3>
				<p>
					I built a voice tutor that talks while it draws on a whiteboard, and
					a loop that lets it learn from its own lessons. The same eval system
					reviews the readings, notes and podcasts Curo writes. I work on
					everything around them too, from the web and mobile apps to more than
					a dozen services on AWS. We’ve reached 1,000 users and started a paid
					pilot with an enterprise customer.
				</p>
				<h3>
					<Link href="/work#siemens">Siemens Healthineers</Link>{" "}
					<span>July 2022 – February 2026</span>
				</h3>
				<p>
					I went from building search over a knowledge graph as an intern to
					working on PET and SPECT scanner diagnostics as a senior engineer.
					In between, I cut our test selection tool’s data loading from six
					hours to 30 minutes, fast enough that rolling and nightly builds
					could run only the tests a change needed instead of a 12-hour
					suite.
				</p>
				<Link className="more" href="/work">
					Work history and education →
				</Link>
			</section>
			<section id="projects" className="chapter">
				<h2>Projects</h2>
				<ol className="questions">
					{projects.map(({ id, headline, name }) => (
						<li key={id}>
							<Link href={`/projects#${id}`}>{headline}</Link>
							<span>{name}</span>
						</li>
					))}
				</ol>
				<Link className="more" href="/projects">
					All projects →
				</Link>
			</section>
			<section id="writing" className="chapter">
				<h2>Writing</h2>
				<p>
					I’ve been running a couple of experiments on my laptop. You can
					change the worker count in one and take the judge’s seat in the other.
				</p>
				<ol className="series">
					{studies.map(({ slug, title }) => (
						<li key={slug}>
							<Link href={fullEssay(slug)}>{title}</Link>
						</li>
					))}
				</ol>
				<p>
					Four short stories from building Curo. One is about tracking down
					five missing nodes between TypeScript and Python.
				</p>
				<ol className="series">
					{essays.map(({ slug, title }) => (
						<li key={slug}>
							<Link href={`/writing/${slug}/short`}>{title}</Link>
						</li>
					))}
				</ol>
				<p>
					One more, about the cube.{" "}
					<Link href={fullEssay("cube-practice")}>Where do the 13 seconds go?</Link>
				</p>
				<Link className="more" href="/writing">
					All writing →
				</Link>
			</section>
			<section className="chapter" id="contact">
				<h2>Get in touch</h2>
				<p>
					I’m looking for full-stack and applied AI roles, in Bangalore or
					remote. If you’re hiring, or if you
					know how to shave three seconds off a cube solve, email me at{" "}
					<Link href="mailto:jatinchhangani@gmail.com">jatinchhangani@gmail.com</Link>.
				</p>
			</section>
		</main>
	);
}
