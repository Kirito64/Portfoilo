import { useLayoutEffect, useRef } from "react";
import {
	Routes,
	Route,
	Link,
	Navigate,
	useLocation,
	useNavigationType,
	useNavigate,
} from "react-router-dom";
import Layout from "./v2/Layout.jsx";
import Home from "./v2/Home.jsx";
import Projects from "./v2/Projects.jsx";
import Work from "./v2/Work.jsx";
import { Writing, Essay } from "./v2/Writing.jsx";
import { essays } from "./v2/essays.js";
import { mountCompanion } from "./v2/companion.js";
import Article from "./components/Article.jsx";
import Resume from "./components/Resume.jsx";
import { posts } from "./content/index.js";

const home = {
	active: "index",
	title: "Full-stack AI engineer",
	description: "I’m a full-stack AI engineer. For the last year and a half I’ve been building Curo, the startup I co-founded to turn any topic into a daily study plan. I’m looking for my next role in full-stack or applied AI, in Bangalore or remote.",
	element: <Home />,
};
export const pages = [
	{ ...home, path: "/" },
	{ ...home, path: "/baseline", element: <Home baseline /> },
	{ path: "/work", active: "work", title: "Work", element: <Work /> },
	{ path: "/projects", active: "projects", title: "Projects", element: <Projects /> },
	{ path: "/writing", active: "writing", title: "Writing", element: <Writing /> },
	{
		path: "/resume",
		title: "Résumé",
		element: (
			<div className="home show-resume">
				<Resume back="/" />
			</div>
		),
	},
	...essays.map((essay) => ({
		path: `/writing/${essay.slug}/short`,
		active: "writing",
		title: essay.title,
		description: essay.summary,
		element: <Essay essay={essay} />,
	})),
	...posts.map((post) => ({
		path: `/writing/${post.slug}`,
		active: "writing",
		title: post.title,
		description: post.summary,
		article: true,
		element: <Article post={post} />,
	})),
];

export const aliases = Object.fromEntries(
	pages
		.filter(page => !page.article)
		.map(({ path }) => [(path === "/" ? "/index" : path.replace(/\/short$/, "")) + ".html", path]),
);
const bookmarks = { "#cv": "/resume", "#about": "/work", "#stack": "/work#running" };

export function canonicalPath({ pathname, hash }) {
	const path = pathname.replace(/\/+$/, "") || "/";
	const clean = aliases[path] || path;
	if (clean === "/" && Object.hasOwn(bookmarks, hash)) return bookmarks[hash];
	return clean + hash;
}

function Page({ page }) {
	const navigate = useNavigate();
	const navigation = useRef(navigate);
	navigation.current = navigate;
	const { path, active, element } = page;
	useLayoutEffect(() => {
		document.body.className = active === "index" ? "home" : active ? "reader" : "";
		if (active) return mountCompanion(path, (to) => navigation.current(to));
	}, [path, active]);
	return active ? <Layout active={active}>{element}</Layout> : element;
}

const positions = new Map();
function Scroll() {
	const { hash, key, pathname } = useLocation();
	const action = useNavigationType();
	useLayoutEffect(() => {
		const target = document.getElementById(hash.slice(1));
		const smooth =
			pathname === "/" &&
			hash === "#work" &&
			action === "PUSH" &&
			!document.body.classList.contains("still") &&
			!matchMedia("(prefers-reduced-motion: reduce)").matches;
		if (action === "POP" && positions.has(key)) window.scrollTo(0, positions.get(key));
		else if (target && hash !== "#top") {
			target.scrollIntoView({ behavior: smooth ? "smooth" : "instant" });
			if (smooth) {
				target.tabIndex = -1;
				target.focus({ preventScroll: true });
			}
		} else window.scrollTo(0, 0);
		return () => {
			positions.set(key, window.scrollY);
			if (positions.size > 100) positions.delete(positions.keys().next().value);
		};
	}, [key, hash, pathname, action]);
	return null;
}

export default function App() {
	const location = useLocation();
	const clean = canonicalPath(location);
	if (clean !== location.pathname + location.hash) {
		const [pathname, hash] = clean.split("#");
		return <Navigate replace to={{ pathname, search: location.search, hash }} />;
	}
	return (
		<>
			<Routes>
				{pages.map((page) => (
					<Route key={page.path} path={page.path} element={<Page key={page.path} page={page} />} />
				))}
				<Route
					path="*"
					element={
						<main id="paper">
							<h1>Page not found</h1>
							<Link to="/">Back home</Link>
						</main>
					}
				/>
			</Routes>
			<Scroll />
		</>
	);
}
