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
				Bangalore, India ·{" "}
				<Link href="mailto:jatinchhangani@gmail.com">jatinchhangani@gmail.com</Link> ·{" "}
				<Link href="https://www.linkedin.com/in/jatinchhangani/">
					linkedin.com/in/jatinchhangani
				</Link>{" "}
				· <Link href="https://github.com/Kirito64">github.com/Kirito64</Link>
			</p>
			<h2>Summary</h2>
			<p>
				Software engineer with about four years of experience across enterprise
				healthcare software at Siemens Healthineers and a live AI learning
				product I co-founded. I build backend systems and LLM pipelines, and I
				measure them: cost per call, latency, and output quality through
				evaluation harnesses.
			</p>
			<h2>Experience</h2>
			<h3>
				Curo (<Link href="https://curohq.com">curohq.com</Link>) — Co-Founder,
				Engineering
			</h3>
			<p>
				<em>Mid 2025 – present (full-time since Feb 2026) · Bangalore</em>
			</p>
			<p>
				AI learning companion on web and mobile. I own the backend end to end:
				architecture, deployment, and production operations. Curo offers
				research boards, personalised daily plans and feed, readings, podcasts,
				and a voice tutor that teaches on a whiteboard. 1,000 users and a paid
				pilot with an enterprise customer.
			</p>
			<ul>
				<li>
					Architected the backend from the first commit: 12+ services
					(TypeScript on Bun, Python) on PostgreSQL and Redis, covering search,
					planning, personalised feed, notifications, AI generation, and a
					real-time teaching agent.
				</li>
				<li>
					Deploy and operate production on AWS myself: a staging-to-main release
					flow, a deploy tool that restarts only the services that changed,
					secrets in AWS Secrets Manager, and OpenTelemetry traces, metrics, and
					logs in ClickHouse with alerts to Slack. Wrote custom OTLP exporters
					to work around a Bun HTTP client bug.
				</li>
				<li>
					Built the multi-stage LLM research pipeline that turns a learning goal
					into a sourced, structured board of lessons, with stages for query
					understanding, source discovery, ranking, and lesson writing.
				</li>
				<li>
					Built the voice tutor (Python, LiveKit, ElevenLabs) that speaks and
					draws on a whiteboard in step, driven by a Teaching Execution Graph
					held in Redis.
				</li>
				<li>
					Built evaluation harnesses for generated lessons, readings, and plans
					(blind pairwise LLM judges, persona tests, replays of production
					sessions) and used them to gate every prompt and model change before
					release.
				</li>
				<li>
					Added platform-wide LLM cost and latency telemetry by instrumenting
					the model client once at the connector layer (about 50 call sites,
					TypeScript and Python), giving cost per feature and per stage.
				</li>
				<li>
					Planned and ran the migration of production from GCP to AWS with no
					data loss: Cloud SQL to RDS, 84,000+ media objects to S3 behind
					CloudFront, 13,000 database rows rewritten, with a rehearsed rollback.
				</li>
				<li>
					Shipped subscription billing (7-day trial, Razorpay, server-side
					access gates) and a multi-tenant organisation and seat layer for B2B
					customers.
				</li>
			</ul>
			<h3>Siemens Healthineers — Senior Engineer, Design &amp; Development</h3>
			<p>
				<em>
					Jun 2023 – Feb 2026 · Bangalore · Engineer, then Senior Engineer
				</em>
			</p>
			<ul>
				<li>
					Cut data ingestion from 6 hours to 30 minutes (about 92%) for a
					graph-based system that selects the relevant tests for each code
					change in continuous integration builds.
				</li>
			</ul>
			<h3>Siemens Healthineers — Intern</h3>
			<p>Jul 2022 – Jun 2023 · Bangalore</p>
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
					Co-founded three technical clubs (IoT, game development, web
					development); ran 10+ workshops and talks for 500+ students.
				</li>
			</ul>
			<h2>Skills</h2>
			<p>
				<b>Languages:</b> TypeScript, JavaScript, Python, C#, Go, C++, SQL
			</p>
			<p>
				<b>Backend:</b> Bun, Node.js, Express, .NET, Kafka, PostgreSQL, MSSQL,
				Redis, BullMQ, REST, OAuth 2.0 / JWT
			</p>
			<p>
				<b>AI:</b> LLM pipelines and agents, evaluation harnesses, retrieval and
				ranking, embeddings, real-time voice (LiveKit, ElevenLabs), knowledge
				graphs (Blazegraph, Amazon Neptune)
			</p>
			<p>
				<b>Infrastructure:</b> AWS (EC2, RDS, S3, CloudFront, Secrets Manager),
				GCP, Docker, OpenTelemetry, ClickHouse, PostHog
			</p>
			<p>
				<b>Frontend and mobile:</b> React, React Native, Angular, Tailwind CSS
			</p>
		</div>
	);
}
