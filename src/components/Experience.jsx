import Board from "./Board.jsx";
import curoHome from "../assets/curo-home.png";

// Curo in production over the 30 days to 15 December 2026.
const month = [
	["Model calls", "about 300,000"],
	["Background jobs", "1.5 million"],
	["Typical API response", "7 ms, with 95% under 40 ms"],
	["Typical time to build a research board", "7.9 minutes"],
	["Typical wait for the tutor’s model to start replying", "1.3 seconds"],
];

export default function Experience() {
	return (
		<section id="about" aria-labelledby="experience-heading">
			<h2 id="experience-heading">Experience</h2>
			<article className="position">
				<div className="position-heading">
					<h3>
						<a href="https://curohq.com">Curo</a>
					</h3>
					<p>Co-founder, Engineering</p>
					<p>Mid 2025 – present</p>
				</div>
				<p>
					I built and run the backend for an AI learning companion used by 1,000
					people, from research and lesson planning to live voice sessions.
				</p>
				<details open>
					<summary>Engineering at Curo</summary>
					<div className="position-body">
						<p>
							Curo is an AI learning companion for web and mobile. Tell it what
							you want to learn and it builds a research board with sources and
							lessons. Each day, you get a personalised plan. You can read a
							lesson, listen to it as a podcast or work through it with the
							whiteboard tutor.
						</p>
						<p>
							I joined full-time in February 2026. I built the backend from the
							first commit and run it on AWS. Our 12+ services use TypeScript on
							Bun, Python, PostgreSQL and Redis. We’ve reached 1,000 users and
							started a paid enterprise pilot.
						</p>
						<p>
							Before we change a prompt or model, I want to know whether the
							lessons actually improve. I built a system that replays real
							sessions and asks an AI judge to compare two lessons without
							knowing which version produced each one.
						</p>
					</div>
					<a className="product-preview" href="https://curohq.com">
						<img
							src={curoHome}
							alt="Curo’s home feed with daily insights, recommended reading and learning topics"
							width="2880"
							height="1800"
						/>
					</a>
					<table className="month">
						<caption>One month in production, to 15 December 2026</caption>
						<tbody>
							{month.map(([name, value]) => (
								<tr key={name}>
									<th scope="row">{name}</th>
									<td>{value}</td>
								</tr>
							))}
						</tbody>
					</table>
					<h4>Try interrupting the tutor</h4>
					<Board />
				</details>
			</article>
			<article className="position">
				<div className="position-heading">
					<h3>Siemens Healthineers</h3>
					<p>Senior Engineer, Design &amp; Development</p>
					<p>2022 to February 2026</p>
				</div>
				<p>
					I built diagnostic tools for PET and SPECT scanners, and cut the data
					ingestion behind a test-selection system from 6 hours to 30 minutes.
				</p>
				<details open>
					<summary>My time at Siemens</summary>
					<div className="position-body">
						<p>
							I joined the Molecular Imaging Data Analytics team as an intern in
							2022. I worked with data from PET and SPECT scanners, exploring
							how engineers could use it to understand equipment behaviour.
						</p>
						<p>
							In 2023 I moved into Design &amp; Development as an engineer and
							later became a senior engineer. I built software for diagnosing
							scanner issues and tools that helped engineers interpret device
							telemetry and test software changes.
						</p>
						<p>
							One of those was a graph-based system that picks the tests
							relevant to each code change in continuous integration builds.
							Its data ingestion took about 6 hours, too slow to keep up with
							the builds. I brought it down to 30 minutes, a cut of about 92%.
						</p>
					</div>
				</details>
			</article>
		</section>
	);
}
