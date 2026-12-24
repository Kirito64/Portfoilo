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
				<b>Full-Stack AI Engineer</b>
			</p>
			<p>
				Bangalore or remote ·{" "}
				<Link href="https://jatinchhangani.com">jatinchhangani.com</Link> ·{" "}
				<Link href="mailto:jatinchhangani@gmail.com">jatinchhangani@gmail.com</Link> ·{" "}
				<Link href="https://www.linkedin.com/in/jatinchhangani/">
					linkedin.com/in/jatinchhangani
				</Link>{" "}
				· <Link href="https://github.com/Kirito64">github.com/Kirito64</Link>
			</p>
			<h2>Summary</h2>
			<p>
				Full-stack AI engineer with about four years across Siemens
				Healthineers and Curo, an AI learning product I co-founded. I build
				voice agents and LLM products from the model calls to the interface,
				and the evals that show whether they work.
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
				AI learning companion with 1,000 users and a paid enterprise pilot. I
				work across AI, backend, web and mobile.
			</p>
			<ul>
				<li>
					<b>Voice tutor:</b> built a real-time tutor (LiveKit, ElevenLabs,
					Python) that talks while it draws on a whiteboard. Cut the time to
					prepare a lesson’s opening from 107–114 seconds to 26–34 in 7 of 8
					test runs.
				</li>
				<li>
					<b>Natural conversation:</b> learners can interrupt at any time; the
					tutor answers, then resumes from the same sentence with the drawing
					intact. It plans pauses and tone, and writes the next explanation
					while speaking to avoid long silences.
				</li>
				<li>
					<b>Built for retention:</b> lessons teach prerequisites first, follow
					one running example, and tie each idea back to it.
				</li>
				<li>
					<b>Self-improving tutor:</b> built a loop where an LLM judge scores
					each teaching step, a second pass rejects unfair critiques, and the
					lessons learned feed the tutor’s next prompt, with a 15% holdout to
					measure the effect.
				</li>
				<li>
					<b>Generation evals:</b> one system judges tutoring, readings, notes
					and podcasts; blind A/B tests and replays gate releases.
				</li>
				<li>
					<b>Lesson pipeline:</b> cut out-of-order sections from 38 to 0 across
					20 lessons, and wrong quiz answers from 31 to 2 of 48.
				</li>
				<li>
					<b>Agent runtime:</b> built a Python agent loop with typed tools, token
					budgets, stuck-loop detection, context compaction and saved runs for
					replay.
				</li>
				<li>
					<b>RAG and MCP:</b> pgvector search over memory and documents, and an
					MCP server for Claude and ChatGPT with OAuth scopes and access checks.
				</li>
				<li>
					<b>Model calls:</b> one shared client with a single retry policy and
					token usage per step; parallel writers are paced by the token budget
					they share.
				</li>
				<li>
					<b>Full stack:</b> React web and React Native apps on 12+ TypeScript
					and Python services, with payments and B2B teams.
				</li>
				<li>
					<b>Production:</b> 1.5M jobs and 300K model calls in 30 days on AWS,
					cost tracking per feature, zero-loss move from GCP.
				</li>
			</ul>
			<h3>Siemens Healthineers, Molecular Imaging — Senior Engineer</h3>
			<p>
				<em>Jul 2022 – Feb 2026 · Bangalore</em>
			</p>
			<ul>
				<li>
					<b>Test selection:</b> cut call-graph ingestion from 6 hours to 30 minutes
					(92%) with Kafka, parallel batching workers and faster log parsing,
					so rolling and nightly builds ran only the tests a change needed,
					not a 12-hour suite.
				</li>
				<li>
					<b>Diagnostics:</b> worked on PET and SPECT scanner diagnostic software.
					Owned observability for its cloud offering and several defects, and
					migrated test cases from Ranorex to an in-house Selenium framework.
				</li>
				<li>
					<b>Knowledge graph search (Intern, 2022–2023):</b> built a search engine over a domain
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
				<li>
					Final-year research: explainable AI for breast cancer detection and
					segmentation in histopathology images.
				</li>
				<li>
					JEE Main 99.4 percentile. Co-founded three tech clubs and ran 10+
					workshops for 500+ students.
				</li>
			</ul>
			<h2>Skills</h2>
			<p>
				<b>AI:</b> voice agents, LLM agents, tool calling, LLM evals, RAG,
				pgvector, MCP, embeddings, OpenAI and Azure OpenAI, LiveKit, ElevenLabs,
				Blazegraph, Neptune
			</p>
			<p>
				<b>Languages and frontend:</b> TypeScript, JavaScript, Python, C#, Go,
				C++, SQL, React, React Native, Angular, Tailwind CSS
			</p>
			<p>
				<b>Backend:</b> Bun, Node.js, Express, FastAPI, Pydantic, .NET, Kafka,
				PostgreSQL, MSSQL, Redis, BullMQ, REST, OAuth 2.0 / JWT
			</p>
			<p>
				<b>Infrastructure:</b> AWS (EC2, RDS, S3, CloudFront, Secrets Manager),
				GCP, Docker, Terraform, OpenTelemetry, ClickHouse, PostHog
			</p>
		</div>
	);
}
