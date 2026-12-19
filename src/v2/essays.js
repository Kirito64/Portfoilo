export const fullEssay = slug => `/writing/${slug}`;

export const essays = [
	{
		slug: "how-curo-learned-to-teach",
		title: "I only wanted the podcast",
		summary: "What exactly are you swapping when you tap “Swap”?",
		more: "Can you abandon a lesson you never opened?",
		intro: [
			"Say you’re halfway through a reading on database indexes. Your bus turns up. You put your earphones in, swap the reading for a podcast and get a lovely introduction to joins.",
			"Same database, I suppose.",
		],
		alt: "Curo’s daily plan with a whiteboard lesson, a podcast and a reading.",
		caption: "Look at the two decisions on each card. What am I learning today? And do I need my earphones?",
		sections: [
			{
				heading: "One button, two requests",
				paragraphs: [
					"In an early version of Curo, the planner picked a topic and a format and bundled them into a task. The swap button did exactly what we’d built it to do. It swapped the task.",
					"Try writing the label for that button. “Give me something else to learn” and “Could you read this to me?” both fit.",
					"Now the topic stays put. You can read about indexes, listen to a podcast on indexes or have the tutor draw one on a whiteboard.",
				],
			},
			{
				heading: "Did any of it stick?",
				paragraphs: [
					"If you pick audio every morning, I’m happy to offer it first. I’d still like to know how much of the lesson you remember.",
					"An early version of our tutor could quiz you and change course depending on your answer. We put that aside to work on the explanations. Besides, I’m an excellent student when the answer is still on the board.",
					"I’d like to come back a few days later with a slow query and ask where you’d put the index.",
					"Preferably after you’ve got off the bus.",
				],
			},
		],
	},
	{
		slug: "research-pipeline",
		title: "The prerequisite is in tomorrow’s lesson",
		summary: "I’d like to know what a pod is before the Kubernetes course asks me how many I need.",
		more: "How four attempts could send twelve requests",
		intro: [
			"Imagine getting stuck in chapter two of a textbook, flipping to the back and finding a perfectly good explanation of the thing you’re stuck on. In chapter six.",
			"We checked 20 of Curo’s research boards and found 38 sections that came before something you needed to know to read them.",
		],
		alt: "A Curo board about Kubernetes autoscaling with a list of sections beside the current lesson.",
		caption: "The bit I’m interested in here is the little list on the left. That’s the syllabus.",
		sections: [
			{
				heading: "After you. No, after you.",
				paragraphs: [
					"We ask a model which ideas depend on which others. Then we sort the sections in code. Occasionally, to understand A you need to know B, and to understand B you should really start with A.",
					"We put everyone caught in that polite little standoff into one group. Then we sort the groups. In graph terms, we find the strongly connected components and do a topological sort.",
					"On the same 20 boards, the count went down to zero. Inside a group, somebody still has to go first. And if the model forgets to list a prerequisite altogether, our test will give us full marks for getting it wrong.",
				],
			},
			{
				heading: "A much easier exam",
				paragraphs: [
					"While we’re on the subject of putting things in the wrong place, a blind review of 48 sections turned up 31 quizzes with a bad answer key.",
					"We’d asked the model to write four choices and tell us which letter was correct. Now it writes the correct answer separately. Code shuffles the choices and keeps track of where that answer lands.",
					"On another pass, two of the 48 keys were still wrong. It turns out you can shuffle a wrong answer into exactly the right place.",
				],
			},
		],
	},
	{
		slug: "graph-models-write-code-trusts",
		title: "The case of the eleventh node",
		summary: "Two services agreed on the contents of a tree. I’d written both of them, which narrowed down the list of suspects.",
		more: "How much of a lesson does one bad pointer cost?",
		intro: [
			"Here’s the trouble with losing the last five nodes of a tree. What’s left looks an awful lot like a tree.",
			"Then the tutor points at a branch and you’re left wondering whether you’ve missed something. You have. So has the whiteboard.",
		],
		alt: "A comparison table on a Curo whiteboard with thumbnails of earlier pages on the right.",
		caption: "The tutor can point at a single cell in this table. Imagine trying to follow along if the last row went missing.",
		sections: [
			{
				heading: "Fifteen in",
				paragraphs: [
					"Curo’s lesson planner, written in TypeScript, could send a tree with up to 15 nodes. Our Python tutor could read all 15 and send them right back. We had a passing test to prove it.",
					"That’s where the test ended. The lesson, unfortunately, carried on.",
				],
			},
			{
				heading: "Ten out",
				paragraphs: [
					"A helper in the drawing code kept the first ten nodes. By the time the tutor needed node eleven, it was long gone.",
					"Once we started checking the finished drawings, I got curious about what else might be getting shorter.",
					"An equation, for one. We sent 204 characters and got back 148, ending halfway through a symbol.",
					"I followed it all the way to a helper with a 150-character limit. Apparently I’d classified an equation as a short note.",
				],
			},
		],
	},
	{
		slug: "tutor-talks-and-draws",
		title: "As you can see…",
		summary: "Our voice tutor had a lot to say about a diagram it hadn’t drawn.",
		more: "What happens when you interrupt a voice tutor?",
		intro: [
			"You know that moment on a video call when somebody finally says, “Jatin, are you sharing your screen?”",
			"I built a voice tutor that could get itself into much the same situation.",
		],
		alt: "The tutor drawing a hash function with arrows connecting a key to a rule on the whiteboard.",
		caption: "The arrow on its way across the board. I’m quite happy for the tutor to talk while it travels.",
		sections: [
			{
				heading: "Perhaps a ninth reminder?",
				paragraphs: [
					"We’d given the voice model a tool to show an image. I looked through one trace and counted eight instructions to show it. Then I counted the tool calls.",
					"Zero.",
					"I’d been thinking about how to get the model to call the tool at exactly the right moment. We were still having trouble with “at all”.",
				],
			},
			{
				heading: "A stage direction",
				paragraphs: [
					"Now the model puts stage directions in the script. The tutor knows when to start drawing the arrow. What took me a while to figure out was whether it should wait for the arrow to finish.",
					"Try drawing a long arrow on a piece of paper while saying “and this goes over here”.",
					"Now draw the whole arrow in silence, put your pen down and say it again.",
					"That pause is why we let the tutor talk with its pen out.",
				],
			},
		],
	},
];
