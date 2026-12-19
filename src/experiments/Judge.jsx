import { useState } from "react";
import { cases } from "./judge.json";
import { shuffle } from "../../experiments/02-judge/core";

// Keep the first worked example fixed. Mix categories and hide the reference
// position with a reproducible ordering shared by server and browser.
const example = cases.find(c => c.id === "007");
const order = [example, ...shuffle(cases.filter(c => c !== example), 212)];
const swapped = new Set(shuffle(cases, 503).slice(0, 30).map(c => c.id));
const options = ["A", "B", "Tie"];
const names = {fact: "Factual check", close: "Close call", length: "Length control"};

export default function Judge() {
	const [index, setIndex] = useState(0);
	const [votes, setVotes] = useState({});
	const {id,question,answers,base,kind} = order[index];
	const first = swapped.has(id) ? 1 : 0;
	const label = n => options[n === 2 ? 2 : n === first ? 0 : 1];
	const verdicts = [label(base[first]), label(base[1-first])];
	const vote = votes[id];
	return (
		<section className="lab" aria-label="Compare your verdict">
			<div className="lab-line">
				<strong>Your call</strong>
				<span>{index+1} of {order.length}</span>
			</div>
			<div className="lab-question">{question}</div>
			<div className="lab-options" role="group" aria-label="Pick the better answer">
				{options.map((choice,i) => (
					<button key={choice} aria-pressed={choice === vote}
						onClick={() => setVotes({...votes,[id]:choice})}>
						<b>{choice}</b>{i < 2 ? answers[i ? 1-first : first] : "Both are equally good"}
					</button>
				))}
			</div>
			<div aria-live="polite">
				{vote && <div className="lab-verdict">
					<b>{names[kind]}</b> · You picked {vote}.
					<div>Shown A then B, the judge picked <b>{verdicts[0]}</b>.</div>
					<div>Shown B then A, the judge picked <b>{verdicts[1]}</b>.</div>
					{kind === "fact" && <div>Correct answer · {label(0)}</div>}
					<div className="lab-caption">A and B always refer to the answers above.</div>
				</div>}
			</div>
			<div className="lab-line">
				<button disabled={!index} onClick={() => setIndex(index-1)}>← Back</button>
				<button onClick={() => setIndex((index+1)%order.length)}>
					{index === order.length-1 ? "First pair" : vote ? "Next pair →" : "Skip →"}
				</button>
			</div>
		</section>
	);
}
