import { Link } from "../links.jsx";
export default function Work() {
	return (
		<main>
			<div id="stage"></div>
			<h1>Work</h1>
			<p>
				At Siemens I helped engineers work out what had gone wrong inside
				a medical scanner. These days I’m more likely to be figuring out
				why a tutor is pointing at an empty whiteboard.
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
				start of the sentence you interrupted. We throw away the next
				explanation and write it again with your question in mind. Sometimes
				we pay for a paragraph nobody hears. That buys you a shorter pause
				when you let the tutor finish.
			</p>
			<p>
				<Link href="/writing/tutor-talks-and-draws/short">
					How I keep the voice and whiteboard in sync →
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
				jobs and made about 300,000 model calls. Try looking at the bill and
				working out what it cost to write one lesson. I added cost and timing
				measurements to our shared model clients so I can see what each step
				costs, including those paragraphs nobody hears.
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
				I joined the Molecular Imaging Data Analytics team as an intern.
				My job was to work out what the data coming back from PET and SPECT
				scanners could tell engineers about the machines.
				In June 2023 I joined Design &amp; Development full-time to build
				diagnostic tools and automate software testing.
			</p>
			<p>
				One system picked which tests to run
				after a code change. The idea was to save time. Loading the data
				it needed to make that decision took six hours. I put a Kafka queue
				between the ingestion server and a pool of parallel workers, each
				taking several files at a time, processing them and writing them to
				the database. Loading dropped to 30 minutes, and we spent much less
				on the servers running the workers.
			</p>
			<p>
				It was finally fast enough for our rolling and nightly builds. Each
				build could run only the tests its changes needed, instead of the
				full suite, which took 12 hours in one of our repositories.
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
