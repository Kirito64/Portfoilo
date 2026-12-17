import { useLayoutEffect, useSyncExternalStore } from "react";
import Article from "./components/Article.jsx";
import CaseStudies from "./components/CaseStudies.jsx";
import Education from "./components/Education.jsx";
import Experience from "./components/Experience.jsx";
import Introduction from "./components/Introduction.jsx";
import Method from "./components/Method.jsx";
import Resume from "./components/Resume.jsx";
import Stack from "./components/Stack.jsx";
import { posts } from "./content/index.js";
import { Link, Place } from "./links.jsx";

function subscribe(onChange) {
	window.addEventListener("hashchange", onChange);
	return () => window.removeEventListener("hashchange", onChange);
}

export default function App({ page = "", root = "./", single = false }) {
	const hash = useSyncExternalStore(
		subscribe,
		() => window.location.hash,
		() => "",
	);
	const reading = posts.find((post) =>
		single ? post.hash === hash : page === `writing/${post.slug}/`,
	);
	const resume = !reading && hash === "#cv";
	useLayoutEffect(() => {
		// Pages with their own address already have a title and a scroll position.
		if (reading && !single) return;
		if (reading) {
			const homeTitle = document.title;
			document.title = reading.title + " · Jatin Chhangani";
			window.scrollTo(0, 0);
			return () => {
				document.title = homeTitle;
			};
		}
		if (resume) {
			window.scrollTo(0, 0);
			return;
		}
		const id = hash.slice(1);
		if (id) document.getElementById(id)?.scrollIntoView();
	}, [hash, reading, resume, single]);

	return (
		<Place value={{ page, root, single }}>
			<div className={resume ? "show-resume" : undefined}>
				<header className="site" id="top">
					<Link href="#top">Jatin Chhangani</Link>
					<nav aria-label="Main">
						<Link href="#writing">Case studies</Link>
						<Link href="#about">Experience</Link>
						<Link href="#stack">Stack</Link>
						<Link href="#cv">Résumé</Link>
					</nav>
				</header>
				{reading ? (
					<Article post={reading} />
				) : (
					<main>
						<Introduction />
						<CaseStudies />
						<Method />
						<Experience />
						<Stack />
						<Education />
					</main>
				)}
				<footer className="site">
					<p>
						Hiring, or stuck on something similar? Write to me at{" "}
						<a href="mailto:jatinchhangani@gmail.com">jatinchhangani@gmail.com</a>
						.
					</p>
					{!reading && <a href="#top">Back to top</a>}
				</footer>
				{!reading && <Resume />}
			</div>
		</Place>
	);
}
