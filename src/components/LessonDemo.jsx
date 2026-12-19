import { useState } from "react";

const steps = [
	[
		1,
		"Seven buckets",
		"We want to store definitions and find them again using their keys. Start counting at zero.",
	],
	[
		2,
		"CAT → 24 → bucket 3",
		"The tutor points at bucket 3 and starts explaining the remainder. Imagine interrupting now.",
	],
	[
		2,
		"“Where did twenty-four come from?”",
		"The board stays put. The tutor explains that C is 3, A is 1 and T is 20. It sets aside the explanation it had prepared for step 3.",
	],
	[
		2,
		"24 = 3 × 7 + 3",
		"The tutor repeats the sentence without a second pointer cue. CAT goes into bucket 3.",
	],
	[
		3,
		"ACT → 1 + 3 + 20 → 24",
		"The tutor can now show the arithmetic for ACT. Same sum, same bucket, different word.",
	],
	[
		4,
		"Bucket 3 holds two entries",
		"Store ACT alongside CAT. Each entry keeps both its original key and its definition.",
	],
	[
		5,
		"Find ACT",
		"Start in bucket 3. CAT is a different key, so keep looking. ACT matches the second entry.",
	],
	[
		5,
		"DOG → 4 + 15 + 7 → 26",
		"26 divided by 7 leaves 5. If we look up DOG now, bucket 5 is empty. We have never inserted DOG.",
	],
];

export default function LessonDemo() {
	return (
		<div id="lesson-demo">
			<LessonSteps />
		</div>
	);
}

export function LessonSteps() {
	const [index, setIndex] = useState(0);
	const [beat, title, explanation] = steps[index];
	const activeBucket = index === 0 ? null : index === 7 ? 5 : 3;
	return (
		<aside aria-label="Interactive lesson example">
			<div className="top">
				<b>Try the lesson</b>
				<span id="counter">
					{index + 1} / {steps.length}
				</span>
			</div>
			<div id="beats">
				{[1, 2, 3, 4, 5].map((n) => (
					<span
						key={n}
						aria-current={n === beat ? "step" : undefined}
						className={n === beat ? "on" : ""}
					>
						0{n}
					</span>
				))}
			</div>
			<div id="buckets">
				{[0, 1, 2, 3, 4, 5, 6].map((n) => (
					<div key={n} className={n === activeBucket ? "on" : ""}>
						{n}
						{n === 3 && index >= 3 && (
							<>
								<br />
								CAT
							</>
						)}
						{n === 3 && index >= 5 && (
							<>
								<br />
								ACT
							</>
						)}
					</div>
				))}
			</div>
			<div aria-live="polite" aria-atomic="true">
				<strong>{title}</strong>
				<p id="explain">{explanation}</p>
			</div>
			<div className="top">
				<button disabled={index === 0} onClick={() => setIndex(index - 1)}>
					← Back
				</button>
				<button onClick={() => setIndex((index + 1) % steps.length)}>
					{index === 1
						? "Interrupt"
						: index === 2
							? "Resume"
							: index === steps.length - 1
								? "Restart"
								: "Next →"}
				</button>
			</div>
		</aside>
	);
}
