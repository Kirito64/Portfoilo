import { Link } from "../links.jsx";
import { studies } from "../experiments/series.js";
import IllustrationZoom from "./IllustrationZoom.jsx";

import { Fragment } from "react";
import { essays, fullEssay } from "./essays.js";

export function Writing() {
	return (
		<main>
			<div id="stage"></div>
			<h1>Writing</h1>
			<p>
				You can play with the first two experiments. Then there are four
				short stories from building Curo. Each one pairs with a longer read
				about a different problem in the same part of the system. The last
				one is about my ongoing disagreement with a stopwatch.
			</p>
			<dl>
				{studies.map(({ slug, title, summary, topic }) => (
					<Fragment key={slug}>
						<dt data-label={topic}>{topic}</dt>
						<dd>
							<Link href={fullEssay(slug)}>{title}</Link>
							<p>{summary}</p>
						</dd>
					</Fragment>
				))}
				{essays.map(({ slug, title, summary, more }, i) => (
					<Fragment key={slug}>
						<dt data-label={["Study plans", "Research", "Diagrams", "The tutor"][i]}>Building Curo · {i + 1} of {essays.length}</dt>
						<dd>
							<Link href={`/writing/${slug}/short`}>{title}</Link>
							<p>{summary}</p>
							<p>
								Long read · <Link href={fullEssay(slug)}>{more}</Link>
							</p>
						</dd>
					</Fragment>
				))}
				<dt>Speedcubing</dt>
				<dd>
					<Link href={fullEssay("cube-practice")}>Where do the 13 seconds go?</Link>
					<p>
						Sometimes my hands know all the moves and have to wait for
						the rest of me to work out which ones to do.
					</p>
				</dd>
			</dl>
		</main>
	);
}

export function Essay({ essay }) {
	const { slug, title, intro, sections, caption, alt } = essay;
	const index = essays.indexOf(essay);
	const previous = essays[index - 1],
		next = essays[index + 1];
	const image = `/illustrations/${slug}.png`;
	return (
		<main>
			<div id="stage"></div>
			<article>
				<h1>{title}</h1>
				<small>
					<Link href="/writing">Writing</Link> · Jatin Chhangani · Curo ·{" "}
					{index + 1} of {essays.length}
				</small>
				{intro.map((text, i) => (
					<p key={text} className={i === 0 ? "lead" : undefined}>
						{text}
					</p>
				))}
				<figure>
					<IllustrationZoom label="Enlarge illustration">
						<img src={globalThis.offlineAssets?.[image] ?? image} alt={alt} />
					</IllustrationZoom>
					<figcaption>{caption}</figcaption>
				</figure>
				{sections.map(({ heading, paragraphs }) => (
					<section key={heading}>
						<h2>{heading}</h2>
						{paragraphs.map((text) => (
							<p key={text}>{text}</p>
						))}
					</section>
				))}
			</article>
			<aside className="continue" aria-label="Essay navigation">
				<Link href={fullEssay(slug)}>
					Long read · {essay.more} →
				</Link>
				<div className="sequence">
					{previous && <Link href={`/writing/${previous.slug}/short`}>← {previous.title}</Link>}
					{next ? (
						<Link href={`/writing/${next.slug}/short`}>{next.title} →</Link>
					) : (
						<Link href="/work#replay">
							How I compare two versions of the tutor →
						</Link>
					)}
				</div>
				<Link href="/writing">All writing</Link>
			</aside>
		</main>
	);
}
