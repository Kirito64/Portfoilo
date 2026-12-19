import Board from "./Board.jsx";
import curoHome from "../assets/curo-home.png";

const month = [
	["Model calls", "About 300,000"],
	["Background jobs", "1.5 million"],
	["API gateway latency", "7 ms median, 40 ms p95"],
	["Time to build a research board", "Typically 7.9 minutes"],
	["Time for the tutor’s model to start replying", "Typically 1.3 seconds"],
];

export default function Experience() {
	return (
		<section id="about" aria-labelledby="experience-heading">
			<h2 id="experience-heading">Experience</h2>
			<article className="position">
				<div className="position-heading">
					<h3><a href="https://curohq.com">Curo</a></h3>
					<p>Co-founder, Engineering</p>
					<p>Mid 2025 – present</p>
				</div>
				<div className="position-body">
					<p>
						Curo is an AI learning companion. Give it a topic and it finds
						sources, puts lessons in order and picks what to work on each day.
						We’ve reached 1,000 users and started a paid enterprise pilot.
					</p>
					<p>
						I built the backend and run it on AWS. I went full-time in
						February 2026. My work ranges from deciding which sources a lesson
						should use to keeping the whiteboard in sync with the tutor’s voice.
					</p>
					<p>
						One question I keep coming back to is how to tell if a new model
						teaches better. I built a way to replay real sessions and have a
						model compare two lessons without knowing which version wrote each
						one. I use those comparisons to decide which changes to ship.
					</p>
				</div>
				<h4>What happens when you interrupt the tutor?</h4>
				<p>Try it in this text demo. Watch what stays on the board when you ask a question.</p>
				<Board />
				<details>
					<summary>Curo’s home screen and production numbers</summary>
					<a className="product-preview" href="https://curohq.com">
						<img
							src={curoHome}
							alt="Curo’s home feed with daily insights, recommended reading and learning topics"
							width="2880"
							height="1800"
						/>
					</a>
					<table className="month">
						<caption>30 days ending 15 December 2026</caption>
						<tbody>
							{month.map(([name, value]) => (
								<tr key={name}>
									<th scope="row">{name}</th>
									<td>{value}</td>
								</tr>
							))}
						</tbody>
					</table>
				</details>
			</article>
			<article className="position">
				<div className="position-heading">
					<h3>Siemens Healthineers</h3>
					<p>Senior Engineer</p>
					<p>Jul 2022 – Feb 2026</p>
				</div>
				<div className="position-body">
					<p>
						I started as an intern on the Molecular Imaging Data Analytics
						team, working with data from PET and SPECT scanners. In June 2023
						I joined Design &amp; Development full-time, where I built tools
						that helped engineers diagnose faults and test software changes.
					</p>
					<p>
						One system picked which tests to run for each code change.
						By the time it finished ingesting data, the builds had moved on.
						I cut ingestion time from 6 hours to 30 minutes.
					</p>
				</div>
			</article>
		</section>
	);
}
