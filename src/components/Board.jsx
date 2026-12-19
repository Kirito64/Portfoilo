import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { Link } from "../links.jsx";
import { arrow, box, head, line, ring } from "./sketch.jsx";

// A short lesson about Curo's tutor, taught the way the tutor teaches:
// one drawing step per sentence. Interrupting keeps the drawing and
// restarts only the sentence.
const sentences = [
	"Say you want to know how a hash table finds a value.",
	"The planner breaks the explanation into steps.",
	"The tutor starts speaking while it prepares the next step.",
	"When it mentions bucket 3, an arrow points there.",
	"Ask a question and the drawing stays. The tutor answers, then repeats the interrupted sentence.",
];

const questions = [
	{
		ask: "Why bucket 3?",
		answer:
			"In this example we add the letters’ positions. C, A and T give us 3 + 1 + 20 = 24. Divide by 7 and the remainder is 3.",
		href: "#writing/tutor-talks-and-draws",
		link: "Step through the example",
	},
	{
		ask: "What if I disconnect?",
		answer:
			"The session saves your place and the version of the lesson you started. Even if we rebuild it, you come back to the same step.",
		href: "#writing/graph-models-write-code-trusts",
		link: "How the lesson plan works",
	},
	{
		ask: "How does it know when to draw?",
		answer:
			"The model puts drawing cues in the script. When a sentence starts, the tutor runs its cues.",
		href: "#writing/tutor-talks-and-draws",
		link: "See the script",
	},
];

const last = sentences.length - 1;
const readingTime = (text) => 900 + text.split(" ").length * 270;

// [beat, kind, ...]: strokes are drawn, words fade in, fills sit behind.
function buckets(x, y, w, beat) {
	const row = [[beat, "stroke", box(x, y, w * 7, w)]];
	for (let n = 0; n < 7; n++) {
		if (n) row.push([beat, "stroke", line(x + n * w, y, x + n * w, y + w)]);
		row.push([beat, "small", x + (n + 0.5) * w, y + w + 17, String(n)]);
	}
	return row;
}

function person(x, y, beat) {
	return [
		[beat, "stroke", ring(x, y, 20)],
		[beat, "stroke", `M${x - 36} ${y + 62}Q${x} ${y - 4} ${x + 36} ${y + 62}`],
	];
}

function chain(x, y, gap, beat) {
	const out = [[beat + 1, "fill", x + gap, y, 12]];
	for (let n = 0; n < 5; n++) {
		if (n)
			out.push([beat, "stroke", line(x + (n - 1) * gap + 13, y, x + n * gap - 13, y)]);
		out.push([beat, "stroke", ring(x + n * gap, y, 12)]);
	}
	return out;
}

const wide = {
	view: "0 34 1000 372",
	marks: [
		...person(86, 176, 0),
		[0, "start", 30, 84, "How does a hash"],
		[0, "start", 30, 110, "table find a value?"],
		[1, "stroke", arrow(146, 186, 238, 184)],
		[1, "stroke", box(250, 144, 158, 80)],
		[1, "word", 329, 178, "Planner"],
		[1, "small", 329, 204, "TypeScript"],
		[1, "stroke", arrow(329, 234, 329, 264)],
		...chain(253, 290, 38, 1),
		[1, "small", 329, 331, "small steps"],
		[2, "stroke", "M424 290Q500 288 520 240" + head(520, 238, -66)],
		[2, "stroke", box(470, 144, 158, 80)],
		[2, "word", 549, 178, "Voice agent"],
		[2, "small", 549, 204, "Python"],
		[2, "stroke", "M538 128Q549 119 560 128M529 115Q549 99 569 115"],
		[3, "stroke", arrow(640, 184, 700, 184)],
		[3, "stroke", box(714, 72, 256, 212)],
		[3, "word", 762, 118, "CAT"],
		[3, "stroke", "M788 112Q846 116 842 182" + head(842, 184, 92)],
		...buckets(730, 194, 32, 3),
		[4, "point", "M86 252C110 400 520 400 562 238" + head(563, 235, -74)],
		[4, "pointWord", 200, 388, "Wait. Why bucket 3?"],
		[4, "point", ring(291, 290, 19)],
	],
};

const narrow = {
	view: "0 0 360 560",
	marks: [
		...person(52, 54, 0),
		[0, "start", 108, 50, "How does a hash"],
		[0, "start", 108, 76, "table find a value?"],
		[1, "stroke", arrow(54, 128, 66, 160)],
		[1, "stroke", box(16, 172, 142, 76)],
		[1, "word", 87, 206, "Planner"],
		[1, "small", 87, 231, "TypeScript"],
		[1, "stroke", arrow(87, 256, 87, 280)],
		...chain(27, 305, 30, 1),
		[1, "small", 87, 344, "small steps"],
		[2, "stroke", "M164 305Q226 304 246 262" + head(247, 259, -66)],
		[2, "stroke", box(200, 172, 142, 76)],
		[2, "word", 271, 206, "Voice agent"],
		[2, "small", 271, 231, "Python"],
		[3, "stroke", arrow(290, 258, 290, 360)],
		[3, "stroke", box(30, 374, 304, 168)],
		[3, "word", 84, 414, "CAT"],
		[3, "stroke", "M112 408Q186 410 182 458" + head(182, 460, 92)],
		...buckets(52, 470, 37, 3),
		[4, "point", "M96 98C150 128 262 88 290 156" + head(291, 159, 70)],
		[4, "pointWord", 98, 150, "Wait. Why 3?"],
		[4, "point", ring(57, 305, 18)],
	],
};

function Drawing({ scene, beat, className }) {
	const order = {};
	return (
		<svg className={className} viewBox={scene.view} aria-hidden="true">
			{scene.marks.map(([at, kind, ...rest], i) => {
				if (at > beat) return null;
				order[at] = (order[at] ?? -1) + 1;
				const style = { "--i": order[at] };
				if (kind === "stroke" || kind === "point")
					return (
						<path key={i} className={kind} d={rest[0]} pathLength="1" style={style} />
					);
				if (kind === "fill")
					return (
						<circle key={i} className="fill" cx={rest[0]} cy={rest[1]} r={rest[2]} style={style} />
					);
				return (
					<text key={i} className={kind} x={rest[0]} y={rest[1]} style={style}>
						{rest[2]}
					</text>
				);
			})}
		</svg>
	);
}

// True while at least a third of the element is on screen in the front tab.
function useSeen(ref) {
	const [seen, setSeen] = useState(false);
	useEffect(() => {
		let onScreen = false;
		const update = () => setSeen(onScreen && !document.hidden);
		const observer = new IntersectionObserver(
			([entry]) => {
				onScreen = entry.isIntersecting;
				update();
			},
			{ threshold: 0.33 },
		);
		observer.observe(ref.current);
		document.addEventListener("visibilitychange", update);
		return () => {
			observer.disconnect();
			document.removeEventListener("visibilitychange", update);
		};
	}, [ref]);
	return seen;
}

export default function Board() {
	const board = useRef(null);
	const seen = useSeen(board);
	// phase: teaching → (asking → answered → teaching) → done
	const [still, setStill] = useState(false);
	const [beat, setBeat] = useState(0);
	const [phase, setPhase] = useState("teaching");
	const [attempt, setAttempt] = useState(0);
	const [reply, setReply] = useState(null);

	// With reduced motion, show the finished drawing. This waits for the first
	// render because the built page is written without knowing the preference.
	useLayoutEffect(() => {
		if (!window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
		setStill(true);
		setBeat(last);
		setPhase("done");
	}, []);

	useEffect(() => {
		if (phase !== "teaching" || !seen) return;
		const timer = setTimeout(() => {
			if (beat === last) setPhase("done");
			else setBeat(beat + 1);
		}, readingTime(sentences[beat]));
		return () => clearTimeout(timer);
	}, [phase, beat, attempt, seen]);

	const finished = beat === last && reply?.after;
	const interrupt = () => {
		setReply({ after: phase === "done" });
		setPhase("asking");
	};
	const carryOn = () => {
		if (finished) return setPhase("done");
		setAttempt(attempt + 1);
		setPhase("teaching");
	};
	const replay = () => {
		setBeat(0);
		setAttempt(attempt + 1);
		setPhase("teaching");
	};

	return (
		<section
			ref={board}
			className={seen ? "board" : "board waiting"}
			aria-label="How Curo’s tutor works, drawn on a whiteboard"
		>
			<div className="surface">
				<p className="hidden">
					A drawing in five steps. {sentences.join(" ")}
				</p>
				<Drawing scene={wide} beat={beat} className="wide" />
				<Drawing scene={narrow} beat={beat} className="narrow" />
			</div>
			<div className="voice">
				{phase === "answered" ? (
					<p className="caption" role="status">
						{reply.answer} <Link href={reply.href}>{reply.link}</Link>
					</p>
				) : phase === "asking" ? (
					<p className="caption">Go on, what would you like to know?</p>
				) : (
					<p className="caption" key={beat + "-" + attempt}>
						{sentences[beat].split(" ").map((word, i) => (
							<span key={i} style={{ "--w": i }}>
								{word}{" "}
							</span>
						))}
					</p>
				)}
				<div className="controls">
					{phase === "teaching" && (
						<button className="solid" onClick={interrupt}>
							Interrupt
						</button>
					)}
					{phase === "asking" &&
						questions.map((q) => (
							<button
								key={q.ask}
								onClick={() => {
									setReply({ ...q, after: reply.after });
									setPhase("answered");
								}}
							>
								{q.ask}
							</button>
						))}
					{phase === "answered" && (
						<>
							<button className="solid" onClick={carryOn}>
								{finished ? "Done" : "Carry on"}
							</button>
							<button onClick={() => setPhase("asking")}>Ask another</button>
						</>
					)}
					{phase === "done" && (
						<>
							<button className="solid" onClick={interrupt}>
								Ask a question
							</button>
							{!still && <button onClick={replay}>Play again</button>}
						</>
					)}
				</div>
			</div>
		</section>
	);
}
