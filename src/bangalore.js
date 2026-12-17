import { useEffect, useState } from "react";

// The clock in Bangalore, refreshed each minute. Null until the page is live,
// so the prerendered HTML never carries a stale time.
export function useBangalore() {
	const [now, setNow] = useState(null);
	useEffect(() => {
		const tick = () => setNow(new Date());
		tick();
		const timer = setInterval(tick, 60_000);
		return () => clearInterval(timer);
	}, []);
	if (!now) return null;
	const zone = { timeZone: "Asia/Kolkata" };
	const hour = Number(
		now.toLocaleString("en-GB", { ...zone, hour: "numeric", hour12: false }),
	);
	const time = now
		.toLocaleString("en-GB", { ...zone, hour: "numeric", minute: "2-digit", hour12: true })
		.toLowerCase();
	const part =
		hour < 5 ? "night" : hour < 12 ? "morning" : hour < 17 ? "afternoon" : hour < 21 ? "evening" : "night";
	return { time, greeting: `good ${part} from Bangalore` };
}

export function ago(iso, now = Date.now()) {
	const minutes = Math.max(1, Math.round((now - new Date(iso)) / 60_000));
	if (minutes < 60) return `${minutes} min ago`;
	const hours = Math.round(minutes / 60);
	if (hours < 24) return `${hours} h ago`;
	const days = Math.round(hours / 24);
	return days === 1 ? "yesterday" : `${days} days ago`;
}
