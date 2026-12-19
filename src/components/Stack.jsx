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
		use: "I write Curo’s services in TypeScript on Bun and the voice agent in Python. At Siemens I worked in C# and .NET.",
	},
	{
		name: "Data and queues",
		tools: ["PostgreSQL", "Redis", "BullMQ", "Kafka", "ClickHouse", "MSSQL", "Blazegraph", "Amazon Neptune"],
		use: "I use PostgreSQL for saved lessons and Redis for live sessions and background jobs.",
	},
	{
		name: "Applied AI",
		tools: ["OpenAI API", "LiveKit", "ElevenLabs", "Brave Search", "Zod", "Pydantic"],
		use: "A TypeScript service plans each lesson. I use Zod and Pydantic to check that the Python tutor can read the same plan.",
	},
	{
		name: "Infrastructure",
		tools: ["AWS", "GCP", "Terraform", "Docker", "OpenTelemetry", "PostHog"],
		use: "I moved Curo from GCP to AWS, including the database and over 84,000 media files. I wrote the deploy tool to restart only the services that changed.",
	},
	{
		name: "Web and mobile",
		tools: ["React", "React Native", "Angular", "Tailwind CSS"],
		use: "This site runs on React. The articles are MDX, so I can put a working example right next to the explanation.",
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
