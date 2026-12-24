export const STARTING_MONEY = 1000;

/** @param {number} money */
export function equalAllocation(money) {
	const safeMoney = Math.max(0, Math.floor(money));
	const base = Math.floor(safeMoney / 4);
	const remainder = safeMoney % 4;

	return [0, 1, 2, 3].map((index) => base + (index < remainder ? 1 : 0));
}

/** @param {number[]} allocations */
export function totalAllocation(allocations) {
	return allocations.reduce((total, value) => total + (Number(value) || 0), 0);
}

/**
 * @param {number[]} allocations
 * @param {number} money
 */
export function canReveal(allocations, money) {
	return (
		totalAllocation(allocations) === money &&
		allocations.every((value) => Number.isInteger(value) && value >= 0)
	);
}

/**
 * @param {number[]} allocations
 * @param {number} money
 * @param {number} correctIndex
 */
export function settleAllocation(allocations, money, correctIndex) {
	const kept = Number(allocations[correctIndex]) || 0;

	return { kept, lost: money - kept };
}
