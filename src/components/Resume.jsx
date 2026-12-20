import { Link } from "../links.jsx";
export default function Resume({ back = "#top" }) {
	return (
		<div id="cv">
			<nav>
				<Link href={back}>Back to portfolio</Link>
				<button onClick={() => window.print()}>Print or save as PDF</button>
			</nav>
			<h1>Jatin Chhangani</h1>
			<p>
				<b>Software Engineer, Backend &amp; Applied AI</b>
			</p>
			<p>
				Bangalore, India · Open to remote ·{" "}
				<Link href="https://jatinchhangani.com">jatinchhangani.com</Link> ·{" "}
				<Link href="mailto:jatinchhangani@gmail.com">jatinchhangani@gmail.com</Link> ·{" "}
				<Link href="https://www.linkedin.com/in/jatinchhangani/">
					linkedin.com/in/jatinchhangani
				</Link>{" "}
				· <Link href="https://github.com/Kirito64">github.com/Kirito64</Link>
			</p>
			<h2>Summary</h2>
			<p>
				Software engineer with about four years across Siemens Healthineers and
				Curo, an AI learning product I co-founded. I build backend systems and
				LLM pipelines and measure them: cost per call, latency, and output
				quality.
			</p>
			<h2>Experience</h2>
			<h3>
				Curo (<Link href="https://curohq.com">curohq.com</Link>) — Co-founder,
				Engineering
			</h3>
			<p>
				<em>May 2025 – present (full-time since Feb 2026) · Bangalore</em>
			</p>
			<p>
				AI learning companion (web and mobile) with 1,000 users and a paid
				enterprise pilot. I own the backend end to end.
			</p>
			<ul>
				<li>
					Architected the backend from the first commit: 12+ services
					(TypeScript on Bun, Python) on PostgreSQL and Redis.
				</li>
				<li>
					Run production on AWS (1.5M background jobs and 300K model calls in
					a recent 30 days): staged releases, a deploy tool that restarts only
					changed services, and OpenTelemetry in ClickHouse with Slack alerts.
				</li>
				<li>
					Built the multi-stage LLM pipeline that turns a learning goal into a
					sourced, ordered board of lessons.
				</li>
				<li>
					Built a voice tutor (LiveKit, ElevenLabs) that talks and draws on a
					whiteboard in step and picks up after interruptions.
				</li>
				<li>
					Built eval harnesses (blind pairwise LLM judges, persona tests,
					session replays) gating every prompt and model change.
				</li>
				<li>
					Instrumented the shared model client once to get LLM cost and latency
					per feature and stage across about 50 call sites.
				</li>
				<li>
					Planned and ran the migration of production from GCP to AWS with no
					data loss: Cloud SQL to RDS, 84,000+ media objects to S3 behind
					CloudFront, 13,000 database rows rewritten, with a rehearsed rollback.
				</li>
				<li>
					Shipped subscription billing (Razorpay, server-side access gates) and
					multi-tenant organisations and seats for B2B.
				</li>
			</ul>
			<h3>Siemens Healthineers — Senior Engineer</h3>
			<p>
				<em>
					Jul 2022 – Feb 2026 · Bangalore · Intern, then Engineer (Jun 2023),
					then Senior Engineer
				</em>
			</p>
			<ul>
				<li>
					Diagnostics: worked on PET and SPECT scanner diagnostic software.
					Owned observability for its cloud offering and several defects, and
					migrated test cases from Ranorex to an in-house Selenium framework.
				</li>
				<li>
					Test selection: cut call-graph ingestion from 6 hours to 30 minutes
					(92%) with Kafka, parallel batching workers and faster log parsing,
					so rolling and nightly builds ran only the tests a change needed,
					not a 12-hour suite.
				</li>
				<li>
					Intern, Molecular Imaging: built a search engine over a domain
					knowledge graph with our own ranking on related nodes, and a
					learning platform where teams linked their content into that graph.
				</li>
			</ul>
			<h2>Education</h2>
			<p>
				<b>Indian Institute of Information Technology, Nagpur</b> — B.Tech,
				Computer Science and Engineering, 2019 – 2023
			</p>
			<ul>
				<li>JEE Main 99.4 percentile among 1.5 million candidates.</li>
				<li>
					Final-year research: explainable AI for breast cancer detection and
					segmentation in histopathology images.
				</li>
				<li>
					Co-founded IoT, game development and web development clubs; ran 10+
					workshops for 500+ students.
				</li>
			</ul>
			<h2>Skills</h2>
			<p>
				<b>Languages and frontend:</b> TypeScript, JavaScript, Python, C#, Go,
				C++, SQL, React, React Native, Angular
			</p>
			<p>
				<b>Backend:</b> Bun, Node.js, Express, .NET, Kafka, PostgreSQL, MSSQL,
				Redis, BullMQ, REST, OAuth 2.0 / JWT
			</p>
			<p>
				<b>AI:</b> LLM pipelines and agents, evals, retrieval and ranking,
				embeddings, LiveKit, ElevenLabs, Blazegraph, Neptune
			</p>
			<p>
				<b>Infrastructure:</b> AWS (EC2, RDS, S3, CloudFront, Secrets Manager),
				GCP, Docker, OpenTelemetry, ClickHouse, PostHog
			</p>
		</div>
	);
}
