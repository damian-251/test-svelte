import { allowed } from './words.js';

export const WORD_LENGTH = 5;
export const MAX_GUESSES = 6;

/** @param {string} word */
export function isValidWord(word) {
	return allowed.has(word);
}

/**
 * @param {string} guess
 * @param {string} answer
 * @returns {string[]}
 */
export function evaluateGuess(guess, answer) {
	const result = Array(WORD_LENGTH).fill('missing');
	const remaining = Array.from(answer);

	for (let i = 0; i < WORD_LENGTH; i += 1) {
		if (guess[i] === answer[i]) {
			result[i] = 'exact';
			remaining[i] = '';
		}
	}

	for (let i = 0; i < WORD_LENGTH; i += 1) {
		if (result[i] === 'missing') {
			const index = remaining.indexOf(guess[i]);
			if (index !== -1) {
				result[i] = 'present';
				remaining[index] = '';
			}
		}
	}

	return result;
}
