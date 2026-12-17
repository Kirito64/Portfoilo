import { useState, useEffect } from "react";
import { Link } from "../links.jsx";

export default function SiteHeader() {
	const [light, setLight] = useState(false);
	useEffect(() => {
		try {
			setLight(localStorage.getItem("portfolio-theme") === "light");
		} catch {}
	}, []);
	useEffect(() => {
		document.documentElement.dataset.theme = light ? "light" : "dark";
		document
			.querySelector('meta[name="theme-color"]')
			?.setAttribute("content", light ? "#fafafa" : "#1a1a1a");
	}, [light]);
	function toggle() {
		setLight(!light);
		try {
			localStorage.setItem("portfolio-theme", light ? "dark" : "light");
		} catch {}
	}
	return (
		<header className="site" id="top">
			<Link href="#top" aria-label="Jatin Chhangani, home">
				Jatin<span>.</span>
			</Link>
			<nav aria-label="Main">
				<Link href="#about">experience</Link>
				<Link href="#writing">writing</Link>
				<Link href="#stack">stack</Link>
				<a href="#contact">contact</a>
			</nav>
			<button
				type="button"
				aria-label={light ? "Switch to dark theme" : "Switch to light theme"}
				onClick={toggle}
			>
				<svg
					width="18"
					height="18"
					viewBox="0 0 24 24"
					fill="none"
					stroke="currentColor"
					strokeWidth="1.7"
					strokeLinecap="round"
					strokeLinejoin="round"
					aria-hidden="true"
				>
					{light ? (
						<>
							<circle cx="12" cy="12" r="4" />
							<path d="M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.5 1.5m11 11L19 19M5 19l1.5-1.5m11-11L19 5" />
						</>
					) : (
						<path d="M21 14a9 9 0 0 1-11-11 9 9 0 1 0 11 11Z" />
					)}
				</svg>
			</button>
		</header>
	);
}
