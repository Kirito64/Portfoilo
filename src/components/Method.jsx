import { Link } from "../links.jsx";

const habits = [
	{
		name: "Compare before shipping",
		text: "A new prompt or model has to beat the current one in a blind test on the same inputs. Reading it and liking it doesn’t count.",
		href: "#writing/the-rewritten-prompt-lost",
		link: "A rewrite that lost",
	},
	{
		name: "Build it switched off",
		text: "New behaviour goes out behind a switch that starts off. We can deploy it, test it on real data and turn it back off without a release.",
	},
	{
		name: "Write the way back first",
		text: "Before a risky change, I write down how to undo it and how long that stays possible.",
		href: "#writing/moving-from-gcp-to-aws",
		link: "How that shaped our AWS move",
	},
	{
		name: "Measure in one place",
		text: "Cost and speed are recorded where every model call is made, so a new feature is measured from the day it’s written.",
	},
];

export default function Method() {
	return (
		<section id="method" aria-labelledby="method-heading">
			<h2 id="method-heading">How I work</h2>
			<dl className="habits">
				{habits.map(({ name, text, href, link }) => (
					<div key={name}>
						<dt>{name}</dt>
						<dd>
							{text} {href && <Link href={href}>{link}</Link>}
						</dd>
					</div>
				))}
			</dl>
		</section>
	);
}
