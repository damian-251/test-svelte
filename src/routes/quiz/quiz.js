export const STARTING_MONEY = 1000;
export const BET_BLOCK = 50;

/**
 * @param {number} money
 * @param {number[]} allowedIndexes
 */
export function equalAllocation(money, allowedIndexes = [0, 1, 2, 3]) {
	const totalBlocks = Math.floor(Math.max(0, money) / BET_BLOCK);
	const base = Math.floor(totalBlocks / allowedIndexes.length);
	const remainder = totalBlocks % allowedIndexes.length;
	const allocations = [0, 0, 0, 0];

	allowedIndexes.forEach((option, index) => {
		allocations[option] = (base + (index < remainder ? 1 : 0)) * BET_BLOCK;
	});

	return allocations;
}

/** @param {number} value */
export function isValidAllocation(value) {
	return Number.isInteger(value) && value >= 0 && value % BET_BLOCK === 0;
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
		allocations.every((value) => isValidAllocation(value))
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

/**
 * @typedef {{ id: string, question: string, options: string[], correct: number, difficulty: number }} QuizQuestion
 */

/**
 * @param {QuizQuestion[]} bank
 * @param {number} count
 * @returns {QuizQuestion[]}
 */
export function selectQuestions(bank, count = 10) {
	const plan = Array.from({ length: count }, (_, index) => {
		const progress = index / count;
		return progress < 0.3 ? 1 : progress < 0.7 ? 2 : 3;
	});
	/** @type {QuizQuestion[]} */
	const selected = [];
	/** @type {Set<string>} */
	const used = new Set();

	plan.forEach((difficulty) => {
		const candidates = bank.filter(
			(question) => question.difficulty === difficulty && !used.has(question.id)
		);
		if (candidates.length === 0) return;

		const question = candidates[Math.floor(Math.random() * candidates.length)];
		selected.push(question);
		used.add(question.id);
	});

	const remaining = bank.filter((question) => !used.has(question.id));
	while (selected.length < count && remaining.length > 0) {
		const index = Math.floor(Math.random() * remaining.length);
		const question = remaining.splice(index, 1)[0];
		if (!question) break;
		selected.push(question);
		used.add(question.id);
	}

	return selected;
}
