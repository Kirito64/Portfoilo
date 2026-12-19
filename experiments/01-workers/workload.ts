// Half-open ranges. Each odd candidate is tested against odd divisors.
export function countPrimes(start: number, end: number) {
	let total = start <= 2 && end > 2 ? 1 : 0;
	next: for (let n = Math.max(start | 1, 3); n < end; n += 2) {
		for (let d = 3; d * d <= n; d += 2) {
			if (n % d === 0) continue next;
		}
		total++;
	}
	return total;
}

export const jobs = 2_000;
export const size = 5_000;

// Independent check using a sieve, run outside the timed benchmark.
export function expectedCounts() {
	const composite = new Uint8Array(jobs * size);
	composite[0] = composite[1] = 1;
	for (let i = 2; i * i < composite.length; i++) {
		if (!composite[i]) {
			for (let k = i * i; k < composite.length; k += i) composite[k] = 1;
		}
	}
	return Array.from({ length: jobs }, (_, job) => {
		let count = 0;
		for (let i = job * size; i < (job + 1) * size; i++) count += 1 - composite[i];
		return count;
	});
}
