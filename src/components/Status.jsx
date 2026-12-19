import { useEffect, useState } from "react";
import { ago, useBangalore } from "../bangalore.js";

// One quiet line under the name: availability, the time where I am, and how
// recently I was active on GitHub. The live parts appear once the page is running.
export default function Status() {
	const here = useBangalore();
	const [active, setActive] = useState(null);
	useEffect(() => {
		fetch("https://api.github.com/users/Kirito64/events/public?per_page=1")
			.then((res) => (res.ok ? res.json() : []))
			.then(([event]) => event && setActive(event.created_at))
			.catch(() => {});
	}, []);
	return (
		<p className="status">
			<i aria-hidden="true" />
			<span>open to backend and applied AI roles</span>
			<span>Bangalore{here && `, ${here.time}`}</span>
			{active && <span>on GitHub {ago(active)}</span>}
		</p>
	);
}
