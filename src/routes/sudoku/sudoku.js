export const puzzles = [
	{
		name: 'Fácil',
		puzzle: ['183504276', '004320059', '025006001', '060000100', '007608023', '019037008', '832009000', '500200000', '000100390'],
		solution: ['183594276', '674321859', '925876431', '368952147', '457618923', '219437568', '832749615', '591263784', '746185392']
	},
	{
		name: 'Medio',
		puzzle: ['700009102', '900000058', '430200000', '047090500', '090760030', '010000090', '280000915', '000508073', '500010000'],
		solution: ['758639142', '926147358', '431285769', '647392581', '895761234', '312854697', '283476915', '169528473', '574913826']
	},
	{
		name: 'Difícil',
		puzzle: ['060052000', '000604010', '000300008', '010060009', '208093000', '005000700', '004020003', '906030140', '080001000'],
		solution: ['869152374', '732684915', '541379628', '413267589', '278593461', '695418732', '154726893', '926835147', '387941256']
	}
];

/** @param {string[]} puzzle */
export function createBoard(puzzle) {
	return puzzle.join('').split('').map(Number);
}

/** @param {number[]} board */
export function getConflicts(board) {
	const conflicts = new Set();
	const units = [];

	for (let i = 0; i < 9; i += 1) {
		units.push(Array.from({ length: 9 }, (_, column) => i * 9 + column));
		units.push(Array.from({ length: 9 }, (_, row) => row * 9 + i));
	}

	for (let box = 0; box < 9; box += 1) {
		const row = Math.floor(box / 3) * 3;
		const column = (box % 3) * 3;
		const indices = [];

		for (let r = 0; r < 3; r += 1) {
			for (let c = 0; c < 3; c += 1) {
				indices.push((row + r) * 9 + column + c);
			}
		}

		units.push(indices);
	}

	units.forEach((unit) => {
		unit.forEach((index, position) => {
			const value = board[index];
			if (value === 0) return;

			const duplicate = unit.findIndex(
				(otherIndex, otherPosition) => otherPosition !== position && board[otherIndex] === value
			);

			if (duplicate !== -1) {
				conflicts.add(index);
				conflicts.add(duplicate);
			}
		});
	});

	return conflicts;
}

/**
 * @param {number[]} board
 * @param {number[]} solution
 */
export function isSolved(board, solution) {
	return board.every((value, index) => value === solution[index]);
}
