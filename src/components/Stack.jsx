import {
	siAngular,
	siApachekafka,
	siBrave,
	siBun,
	siClickhouse,
	siDocker,
	siDotnet,
	siElevenlabs,
	siExpress,
	siGo,
	siGooglecloud,
	siLivekit,
	siNodedotjs,
	siOpentelemetry,
	siPosthog,
	siPostgresql,
	siPydantic,
	siPython,
	siReact,
	siRedis,
	siTailwindcss,
	siTerraform,
	siTypescript,
	siZod,
} from "simple-icons";

// Logos by tool name. A tool without one here still gets its box, with the name alone.
const logos = {
	TypeScript: siTypescript,
	Bun: siBun,
	"Node.js": siNodedotjs,
	Express: siExpress,
	Python: siPython,
	".NET": siDotnet,
	Go: siGo,
	PostgreSQL: siPostgresql,
	Redis: siRedis,
	Kafka: siApachekafka,
	ClickHouse: siClickhouse,
	LiveKit: siLivekit,
	ElevenLabs: siElevenlabs,
	"Brave Search": siBrave,
	Zod: siZod,
	Pydantic: siPydantic,
	GCP: siGooglecloud,
	Terraform: siTerraform,
	Docker: siDocker,
	OpenTelemetry: siOpentelemetry,
	PostHog: siPosthog,
	React: siReact,
	"React Native": siReact,
	Angular: siAngular,
	"Tailwind CSS": siTailwindcss,
};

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
		tools: ["OpenAI API", "LiveKit", "ElevenLabs", "Brave Search", "Zod", "Pydantic"],
		use: "LLM pipelines, agents, retrieval and ranking, and embeddings behind research boards, generated lessons and a voice tutor. Blind evaluations decide what ships.",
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
								<li key={tool}>
									{logos[tool] && (
										<svg viewBox="0 0 24 24" aria-hidden="true">
											<path d={logos[tool].path} />
										</svg>
									)}
									{tool}
								</li>
							))}
						</ul>
						<p>{use}</p>
					</div>
				))}
			</div>
		</section>
	);
}
