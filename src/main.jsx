import { useInsertionEffect } from "react";
import { createRoot, hydrateRoot } from "react-dom/client";
import { BrowserRouter, HashRouter, useLocation } from "react-router-dom";
import App, { pages, canonicalPath } from "./App.jsx";
import { metadata, styles } from "./site.js";
import resumeBase from "./styles.css?inline";
import resumeTheme from "./portfolio.css?inline";

function DocumentHead() {
	const { pathname } = useLocation();
	useInsertionEffect(() => {
		const page = pages.find((p) => p.path === pathname) || {
			path: pathname,
			title: "Page not found",
		};
		const site = document.querySelector('meta[name="site"]')?.content;
		const head = document.createElement("template");
		head.innerHTML = metadata(page, site);
		document.head.querySelectorAll("[data-meta]").forEach((el) => el.remove());
		document.head.append(head.content);
		if (pathname !== "/resume") document.querySelector("#resume-css")?.remove();
		const next = styles(page);
		for (const sheet of document.querySelectorAll("link[data-page-css]")) {
			if (!next.includes(sheet.dataset.pageCss)) sheet.remove();
		}
		for (const href of next) {
			if (document.querySelector(`link[data-page-css="${href}"]`)) continue;
			const sheet = document.createElement("link");
			sheet.rel = "stylesheet";
			sheet.href = window.offlineAssets?.[href] ?? href;
			sheet.dataset.pageCss = href;
			sheet.onload = () => {
				if (!sheet.isConnected) return;
				window.dispatchEvent(new Event("resize"));
				document.getElementById(window.location.hash.split("#").at(-1))?.scrollIntoView();
			};
			document.head.append(sheet);
		}
		if (pathname === "/resume") {
			const css = document.querySelector("#resume-css") || document.createElement("style");
			css.id = "resume-css";
			css.textContent = resumeBase + resumeTheme;
			document.head.append(css);
			return () => css.remove();
		}
	}, [pathname]);
	return null;
}

history.scrollRestoration = "manual";
const Router = import.meta.env.MODE === "standalone" ? HashRouter : BrowserRouter;
const app = (
	<Router>
		<DocumentHead />
		<App />
	</Router>
);
const root = document.getElementById("root");
if (Router === BrowserRouter) {
	const [pathname, hash] = canonicalPath(location).split("#");
	const url = pathname + location.search + (hash ? "#" + hash : "");
	if (url !== location.pathname + location.search + location.hash)
		history.replaceState(history.state, "", url);
}
if (root.dataset.route === location.pathname) hydrateRoot(root, app);
else createRoot(root).render(app);
