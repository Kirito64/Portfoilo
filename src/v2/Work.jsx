import { Link } from "../links.jsx";
export default function Work() {
	return (
		<main>
			<div id="stage"></div>
			<h1>Work</h1>
			<p>
				At Siemens I helped engineers work out what had gone wrong inside
				a medical scanner. These days I’m teaching a tutor to talk and draw
				on a whiteboard at the same time.
			</p>
			<h2 id="curo">
				<Link href="https://curohq.com/">Curo</Link>
			</h2>
			<small>Co-founder · Engineering · May 2025 – present</small>
			<p>
				When we started Curo, you’d tell us what you wanted to learn and
				we’d give you a list of good links. I’m very good at opening twelve
				tabs. It’s deciding which one to read first that gets me.
			</p>
			<p>
				So I built a system that reads through the sources, works out which
				ideas depend on each other and puts the lessons in order. Each day,
				Curo gives you the next one. You can read about it, listen to a podcast or
				talk it through with a tutor on a whiteboard.
			</p>
			<p>
				I’ve owned the backend since the first commit. I went
				full-time in February 2026, the same month I left Siemens. We’ve
				reached 1,000 users and started a paid pilot with an enterprise customer.
			</p>
			<h3 id="tutor">Where were we?</h3>
			<p>
				Say you’re learning how a computer looks up a name in an address book.
				The tutor draws a row of boxes and starts putting names in them.
				You ask, “What if two names end up in the same box?”
			</p>
			<p>
				That was going to be the tutor’s next example. While you were
				listening, it had already written that part. If we answer your question and
				carry on with the script, you get to hear the answer twice.
			</p>
			<p>
				I built the tutor to keep the drawing, answer you and pick up at the
				start of the sentence you interrupted. Then it writes the next
				explanation again with your question in mind. Writing ahead is what
				keeps the pauses short when you let the tutor finish, so we’re happy
				to redo a paragraph when you don’t.
			</p>
			<p>
				<Link href="/writing/tutor-talks-and-draws">
					What happens when you interrupt a voice tutor? →
				</Link>
			</p>
			<h3 id="running">Running Curo</h3>
			<p>
				I run more than a dozen services on AWS, mostly TypeScript on Bun
				and Python. I wrote our deployment tool. It only restarts the
				services that changed, so I can leave the tutor alone when I’m
				working on podcasts.
			</p>
			<p>
				Before I moved production from Google Cloud to AWS, I rehearsed
				how to move it back. I moved our PostgreSQL database from Cloud SQL
				to RDS and copied more than 84,000 media files from Cloud Storage to
				S3, then rewrote 13,000 database rows so their links pointed at S3
				instead of Google Cloud. We made the switch
				without losing any data.
			</p>
			<p>
				In the 30 days ending 15 December 2026, we ran 1.5 million background
				jobs and made about 300,000 model calls. I added cost and timing
				measurements to our shared model clients, so I can see what each
				step of writing a lesson costs, down to a single rewritten
				paragraph.
			</p>
			<h3 id="evals">Who teaches the tutor?</h3>
			<p>
				I built a loop that lets the tutor learn from its own lessons. A
				judge model reads what it said and drew, then scores each step on
				things like accuracy, clarity and pacing. A second pass throws out
				any criticism that isn’t fair. What’s left becomes a short piece of
				advice, such as what to try next time, and the tutor gets it before
				it teaches again.
			</p>
			<p>
				Advice has to earn its place. It needs to come up in more than one
				lesson, and it fades when newer lessons disagree. The loop also keeps
				15% of sessions advice-free, so there’s always something to compare
				against. All of it runs in the background, so the learner never waits
				for the marking.
			</p>
			<p>
				Then I opened it up to the readings, notes and podcast scripts Curo
				writes. They go through the same system, each with its own marking
				scheme.
			</p>
			<p id="replay">
				The tutor sits exams too. I built a way to replay real sessions so I can give
				two versions the same awkward question. Another model compares the
				lessons without knowing which version wrote which one. We use that
				comparison to decide whether to ship a new prompt or model.
			</p>
			<h2 id="siemens">Siemens Healthineers</h2>
			<small>Intern to Senior Engineer · July 2022 – February 2026</small>
			<p>
				I joined the Molecular Imaging Data Analytics team as an intern and
				worked on knowledge graphs. We built a search engine over a graph of
				the team’s domain knowledge, using our own search algorithm built
				around related nodes. Then we built a learning platform where teams
				could add their own material and link it into that graph.
			</p>
			<p>
				In June 2023 I joined Design &amp; Development full-time, still in
				Molecular Imaging. One system
				there picked which tests to run after a code change. It read our
				test logs and built a graph of which function called which. The idea
				was to save time, but loading the data it needed took six hours.
			</p>
			<p>
				First I put a Kafka queue between the ingestion server and a pool of
				parallel workers, each taking several files at a time, processing
				them and writing them to the database. Then I changed how we read
				and extracted data from the logs, and simplified the graph so we
				stopped storing everything. Loading dropped to 30 minutes, and we
				spent much less on the servers running the workers.
			</p>
			<p>
				It was finally fast enough for our rolling and nightly builds. Each
				build ran only the tests its changes needed, so a small change got a
				short run instead of the full suite, which took 12 hours in one of
				our repositories.
			</p>
			<p>
				Later I moved to the diagnostics team, which builds the software that
				checks whether PET and SPECT scanners are working and finds what’s
				wrong when they aren’t. I owned observability for its cloud
				offering, took on several of its defects, and migrated test cases
				from Ranorex to our own Selenium-based framework. In February 2026 I
				left to work on Curo full-time.
			</p>
			<h2 id="education">IIIT Nagpur</h2>
			<small>B.Tech, Computer Science and Engineering · 2019 – 2023</small>
			<p>
				I spent my final year studying how to explain a model’s predictions in
				breast tissue images. Outside class, I co-founded clubs for IoT,
				game development and web development, and ran more than ten workshops
				and talks for over 500 students.
			</p>
			<aside className="continue">
				<Link href="/projects">See the projects →</Link>
			</aside>
		</main>
	);
}
