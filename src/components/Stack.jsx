const layers = [
	{
		name: "Services",
		tools: ["TypeScript", "Bun", "Node.js", "Express", "Python", "C#", ".NET", "Go"],
		use: "Curo’s backend is 12+ services in TypeScript and Python. C# and .NET come from my years at Siemens Healthineers.",
	},
	{
		name: "Data and queues",
		tools: ["PostgreSQL", "Redis", "BullMQ", "Kafka", "ClickHouse", "MSSQL", "Blazegraph", "Amazon Neptune"],
		use: "PostgreSQL is where Curo’s data lives. Redis holds live lessons and the job queues.",
	},
	{
		name: "Applied AI",
		tools: ["LLM pipelines", "Agents", "Evaluation", "Retrieval and ranking", "Embeddings", "LiveKit", "ElevenLabs"],
		use: "Research boards, generated lessons and a voice tutor, with the evaluations that decide what ships.",
	},
	{
		name: "Infrastructure",
		tools: ["AWS", "GCP", "Terraform", "Docker", "OpenTelemetry", "PostHog"],
		use: "I run Curo’s production on AWS, from deploys and secrets to tracing and alerts.",
	},
	{
		name: "Web and mobile",
		tools: ["React", "React Native", "Angular", "Tailwind CSS"],
		use: "For features that run all the way from the API to the screen.",
	},
];

export default function Stack() {
	return (
		<section id="stack" aria-labelledby="stack-heading">
			<h2 id="stack-heading">What I build with</h2>
			<div className="layers">
				{layers.map(({ name, tools, use }) => (
					<div key={name} className="layer">
						<h3>{name}</h3>
						<ul>
							{tools.map((tool) => (
								<li key={tool}>{tool}</li>
							))}
						</ul>
						<p>{use}</p>
					</div>
				))}
			</div>
		</section>
	);
}
