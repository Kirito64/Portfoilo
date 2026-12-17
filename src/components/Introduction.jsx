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
				I’m a software engineer in Bangalore and co-founder of{" "}
				<a href="https://curohq.com">Curo</a>, where I build the systems behind
				an AI tutor that talks, draws and listens.
			</p>
			<p>
				I write about <Link href="#writing">engineering at Curo</Link>, from
				real-time voice to evaluating what our models teach.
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
