import { Link } from "../links.jsx";

export default function Introduction() {
	return (
		<div className="hello">
			<h1>Hey, I’m Jatin.</h1>
			<div
				className="roles"
				aria-label="Backend engineer, applied AI engineer and co-founder"
			>
				<span aria-hidden="true">Backend Engineer</span>
				<span aria-hidden="true">Applied AI Engineer</span>
				<span aria-hidden="true">Co-founder at Curo</span>
			</div>
			<p>
				I’m a software engineer in Bangalore. For about four years I’ve built
				backend systems, first for medical scanners at Siemens Healthineers
				and now at <a href="https://curohq.com">Curo</a>, a learning product I
				co-founded.
			</p>
			<p>
				I like owning a problem end to end: designing it, running it in
				production, and measuring whether it actually got better.
			</p>
			<p>
				Away from the keyboard, I’m chasing a sub-10 solve on my{" "}
				<span className="puzzle">Rubik’s Cube</span>.
			</p>
			<div className="actions">
				<Link href="#cv">
					<i aria-hidden="true" />
					View résumé
				</Link>
				<a href="mailto:jatinchhangani@gmail.com">
					<b aria-hidden="true">@</b> Let’s talk{" "}
					<span aria-hidden="true">→</span>
				</a>
			</div>
		</div>
	);
}
