import { posts } from "../content/index.js";
import { Link } from "../links.jsx";
import { essays } from "../v2/essays.js";

const components = {
	a: Link,
	table: (props) => (
		<div className="scroll" tabIndex={0} role="group" aria-label="Table">
			<table {...props} />
		</div>
	),
};

export default function Article({ post }) {
	const { title, Content } = post;
	const next = posts[(posts.indexOf(post) + 1) % posts.length];
	const short = essays.find(({ slug }) => slug === post.slug);
	const topic = short ? "Curo" : post.topic;
	const writing = "/writing";
	return (
		<main>
			<div id="stage"></div>
			<article>
				<h1>{title}</h1>
				<small>
					<Link href={writing}>Writing</Link> · Jatin Chhangani
					{topic && ` · ${topic}`}
				</small>
				<div className="prose">
					<Content components={components} />
				</div>
			</article>
			<aside className="continue" aria-label="Essay navigation">
				{short && (
					<Link href={`/writing/${post.slug}/short`}>
						← Short read · {short.title}
					</Link>
				)}
				<div className="sequence">
					<Link href={next.hash}>Read next · {next.title} →</Link>
				</div>
				<Link href={writing}>All writing</Link>
			</aside>
		</main>
	);
}
