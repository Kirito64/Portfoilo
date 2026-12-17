import Board from "./Board.jsx";

export default function Introduction() {
	return (
		<>
			<div className="intro">
				<h1>I build the backend for an AI tutor you can interrupt.</h1>
				<div>
					<p>
						I’m Jatin, a software engineer in Bangalore and co-founder of{" "}
						<a href="https://curohq.com">Curo</a>. I work on backend systems,
						real-time voice, and ways to measure how well AI teaches.
					</p>
					<nav className="social" aria-label="Contact">
						<a href="mailto:jatinchhangani@gmail.com">Email</a>
						<a href="https://github.com/Kirito64">GitHub</a>
						<a href="https://www.linkedin.com/in/jatinchhangani/">LinkedIn</a>
					</nav>
				</div>
			</div>
			<Board />
		</>
	);
}
