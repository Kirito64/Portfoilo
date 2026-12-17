import { posts } from "../content/index.js";
import { Link } from "../links.jsx";

const components = {
	a: Link,
	// Wide tables scroll inside the page instead of stretching it.
	table: (props) => (
		<div className="scroll" tabIndex={0} role="group" aria-label="Table">
			<table {...props} />
		</div>
	),
};

export default function Article({ post }) {
	const { title, problem, approach, result, tools, Content } = post;
	const next = posts[(posts.indexOf(post) + 1) % posts.length];
	return (
		<main className="essay">
			<header>
				<h1>{title}</h1>
				<p>By Jatin Chhangani, engineering at Curo</p>
			</header>
			<dl className="brief">
				<div>
					<dt>Problem</dt>
					<dd>{problem}</dd>
				</div>
				<div>
					<dt>Approach</dt>
					<dd>{approach}</dd>
				</div>
				<div>
					<dt>Result</dt>
					<dd>{result}</dd>
				</div>
				<div>
					<dt>Built with</dt>
					<dd>{tools.join(", ")}</dd>
				</div>
			</dl>
			<div className="prose">
				<Content components={components} />
			</div>
			<nav className="onward" aria-label="More case studies">
				<Link href={next.hash}>
					<span>Read next</span>
					{next.title}
				</Link>
				<Link href="#writing">All case studies</Link>
			</nav>
		</main>
	);
}
