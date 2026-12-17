import SiteHeader from "./components/SiteHeader.jsx";
import { useLayoutEffect, useSyncExternalStore } from "react";
import Article from "./components/Article.jsx";
import CaseStudies from "./components/CaseStudies.jsx";
import Education from "./components/Education.jsx";
import GitHub from "./components/GitHub.jsx";
import Experience from "./components/Experience.jsx";
import Introduction from "./components/Introduction.jsx";
import Resume from "./components/Resume.jsx";
import Stars from "./components/Stars.jsx";
import Stack from "./components/Stack.jsx";
import { posts } from "./content/index.js";
import { Link, Place } from "./links.jsx";
import { useBangalore } from "./bangalore.js";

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
	const here = useBangalore();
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
				<Stars />
				<SiteHeader />
				{reading ? (
					<Article post={reading} />
				) : (
					<main>
						<Introduction />
						<Experience />
						<CaseStudies />
						<Stack />
						<GitHub />
						<Education />
					</main>
				)}
				<footer className="site" id="contact">
					<p>{here ? here.greeting : "Bangalore, India"}</p>
					<nav aria-label="Contact">
						<a href="mailto:jatinchhangani@gmail.com">Email</a>
						<a href="https://github.com/Kirito64">GitHub</a>
						<a href="https://www.linkedin.com/in/jatinchhangani/">LinkedIn</a>
						<Link href="#top">Back to top ↑</Link>
					</nav>
				</footer>
				{!reading && <Resume />}
			</div>
		</Place>
	);
}
