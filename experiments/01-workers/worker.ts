import { countPrimes, size, jobs } from "./workload";

self.onmessage = ({ data }) => {
	const { cursor, counts, starts, ends } = data;
	for (;;) {
		const i = Atomics.add(cursor, 0, 1);
		if (i >= jobs) break;
		starts[i] = performance.timeOrigin + performance.now();
		counts[i] = countPrimes(i * size, (i + 1) * size);
		ends[i] = performance.timeOrigin + performance.now();
	}
	self.postMessage("done");
};
self.postMessage("ready");
