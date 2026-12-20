import { Link } from "../links.jsx";
import Blinky from "./Blinky.jsx";
import { projects } from "../components/Projects.jsx";
import CubeDrill from "./CubeDrill.jsx";
import { fullEssay } from "./essays.js";

export default function Projects() {
	return (
		<main>
			<div id="stage"></div>
			<h1>Projects</h1>
			<p>
				I built a trainer to get faster at cubing. The emulator, neural
				network and chess engine were excuses to find out how those things
				work inside.
			</p>
			<h2 id="side">Things I built for myself</h2>
			{projects.map(({ id, name, repo, description, demo }) => (
				<div key={repo}>
					<h3 id={id} data-label={name}>
						<Link href={`https://github.com/Kirito64/${repo}`}>{name} ↗</Link>
					</h3>
					<p>{description}</p>
					{id === "chip-8" && (
						<>
							<p>
								When I loaded Blinky, a maze game with ghosts, my test said the
								maze looked good. I’d love to know how it expected me to get
								around.
							</p>
							<Blinky />
							<p>
								I’d asked the test to check whether more than 700 pixels
								were lit. In my defence, it did exactly what I asked.
							</p>
							<p>
								Two versions of CHIP-8 disagree about which register to read
								when shifting bits. Blinky expects the CHIP-48 version.
								I switched the emulator to use that rule and the corridors
								turned up.
							</p>
							<p>
								Now the test reads the map straight from the game file and
								checks every pixel against it before the ghosts get a chance
								to move.
							</p>
						</>
					)}
					{id === "chess" && demo && (
						<p>
							<Link href={demo}>Play against it ↗</Link>
						</p>
					)}
					{id === "cfop" && (
						<>
							<p>
								There’s a step near the end where I need to get all nine yellow
								stickers facing up. There are 57 patterns to recognise.
								Two of them are called Sune and Anti-Sune, which gives you
								some idea of how helpful the names are.
							</p>
							<p>
								I built a drill that shows me a pattern and times how long
								I take to recognise it. Here’s a twist on it for anyone who
								doesn’t speak fluent cube. I’ll spare you the clock.
							</p>
							<CubeDrill />
							<p>
								The fun bit to code was picking the wrong answers. A random
								pattern is usually too easy to rule out. So the trainer looks
								for shapes in the same family, then for ones with the same
								number of yellow edges facing up.
							</p>
							<p>
								<Link href={demo}>Try CFOP Trainer ↗</Link> or{" "}
								<Link href={fullEssay("cube-practice")}>see where the 13 seconds go</Link>.
							</p>
						</>
					)}
				</div>
			))}
			<aside className="continue">
				<Link href="/writing">Read the essays →</Link>
			</aside>
		</main>
	);
}
