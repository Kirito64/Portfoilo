import activity from "../data/contributions.json";

const day = (iso) => new Date(iso + "T00:00:00Z");
const long = (iso) =>
	day(iso).toLocaleDateString("en-GB", {
		day: "numeric",
		month: "long",
		year: "numeric",
		timeZone: "UTC",
	});

export default function GitHub() {
	const { user, total, from, to, levels } = activity;
	const label = `${total.toLocaleString("en-GB")} contributions in the year to ${long(to)}`;
	// GitHub's weeks start on Sunday, so pad the first column to match.
	const blanks = day(from).getUTCDay();
	return (
		<section id="github" aria-labelledby="github-heading">
			<h2 id="github-heading">On GitHub</h2>
			<div className="github">
				<p>
					<strong>{total.toLocaleString("en-GB")}</strong> contributions in the
					year to {long(to)}, nearly all in private repositories.{" "}
					<a href={`https://github.com/${user}`}>github.com/{user}</a>
				</p>
				<div className="calendar" role="img" aria-label={label}>
					{Array.from({ length: blanks }, (_, i) => (
						<i key={"blank" + i} />
					))}
					{[...levels].map((level, i) => (
						<i key={i} data-level={level} />
					))}
				</div>
			</div>
		</section>
	);
}
