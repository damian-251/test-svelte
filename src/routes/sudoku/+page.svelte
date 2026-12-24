<script>
	import { createBoard, getConflicts, isSolved, puzzles } from './sudoku.js';

	const numbers = [1, 2, 3, 4, 5, 6, 7, 8, 9];

	let puzzleIndex = 0;
	let board = createBoard(puzzles[0].puzzle);
	let solution = createBoard(puzzles[0].solution);
	let given = board.map((value) => value !== 0);
	let selected = board.findIndex((value) => value === 0);

	$: conflicts = getConflicts(board);
	$: solved = isSolved(board, solution);

	/** @param {number} index */
	function loadPuzzle(index) {
		const puzzle = puzzles[index];
		if (!puzzle) return;

		puzzleIndex = index;
		board = createBoard(puzzle.puzzle);
		solution = createBoard(puzzle.solution);
		given = board.map((value) => value !== 0);
		selected = board.findIndex((value) => value === 0);
	}

	/** @param {number} index */
	function selectCell(index) {
		selected = index;
	}

	/** @param {number} value */
	function setValue(value) {
		if (selected < 0 || given[selected] || solved) return;
		board = board.map((cell, index) => (index === selected ? value : cell));
	}

	function erase() {
		setValue(0);
	}

	function restart() {
		loadPuzzle(puzzleIndex);
	}

	function nextPuzzle() {
		loadPuzzle((puzzleIndex + 1) % puzzles.length);
	}

	/** @param {KeyboardEvent} event */
	function keydown(event) {
		if (event.metaKey || event.ctrlKey || event.altKey) return;

		if (/^[1-9]$/.test(event.key)) {
			event.preventDefault();
			setValue(Number(event.key));
			return;
		}

		if (event.key === 'Backspace' || event.key === 'Delete' || event.key === '0') {
			event.preventDefault();
			erase();
			return;
		}

		const row = Math.floor(selected / 9);
		const column = selected % 9;

		if (event.key === 'ArrowUp') {
			event.preventDefault();
			selected = ((row + 8) % 9) * 9 + column;
		} else if (event.key === 'ArrowDown') {
			event.preventDefault();
			selected = ((row + 1) % 9) * 9 + column;
		} else if (event.key === 'ArrowLeft') {
			event.preventDefault();
			selected = row * 9 + ((column + 8) % 9);
		} else if (event.key === 'ArrowRight') {
			event.preventDefault();
			selected = row * 9 + ((column + 1) % 9);
		}
	}
</script>

<svelte:window on:keydown={keydown} />

<svelte:head>
	<title>Sudoku · Svelte</title>
	<meta name="description" content="Sudoku interactivo con tres dificultades y detección reactiva de conflicts." />
</svelte:head>

<div class="sudoku-page">
	<header class="game-header">
		<div>
			<span class="eyebrow">Sudoku interactivo</span>
			<h1>Completa el tablero</h1>
			<p>Cada fila, columna y cuadrado 3×3 debe contener del 1 al 9.</p>
		</div>
		<a href="/">← Volver</a>
	</header>

	<div class="difficulty" aria-label="Dificultad">
		{#each puzzles as puzzle, index}
			<button type="button" class:active={puzzleIndex === index} on:click={() => loadPuzzle(index)}>
				{puzzle.name}
			</button>
		{/each}
	</div>

	<div class="game-layout">
		<div>
			<div class="sudoku-grid" role="grid" aria-label="Tablero de Sudoku">
				{#each board as value, index}
					<button
						type="button"
						role="gridcell"
						class="cell"
						class:given={given[index]}
						class:selected={selected === index}
						class:conflict={conflicts.has(index)}
						class:box-right={index % 9 % 3 === 2 && index % 9 !== 8}
						class:box-bottom={Math.floor(index / 9) % 3 === 2 && Math.floor(index / 9) !== 8}
						on:click={() => selectCell(index)}
						aria-label={`Fila ${Math.floor(index / 9) + 1}, columna ${index % 9 + 1}${value ? `, valor ${value}` : ', vacía'}`}
					>
						{value || ''}
					</button>
				{/each}
			</div>

			<p class="status" aria-live="polite">
				{#if solved}
					¡Sudoku completado!
				{:else if conflicts.size > 0}
					Hay {conflicts.size} celdas en conflicto.
				{:else}
					Selecciona una casilla y escribe un número.
				{/if}
			</p>
		</div>

		<div class="controls">
			<div class="number-pad" aria-label="Panel de números">
				{#each numbers as number}
					<button type="button" on:click={() => setValue(number)} disabled={given[selected] || solved}>
						{number}
					</button>
				{/each}
				<button type="button" on:click={erase} disabled={given[selected] || solved}>Borrar</button>
			</div>

			<div class="actions">
				<button type="button" on:click={restart}>Reiniciar</button>
				<button type="button" on:click={nextPuzzle}>Siguiente tablero</button>
			</div>

			<p class="hint">Usa las flechas para moverte, los números 1–9 para escribir y Backspace para borrar.</p>
		</div>
	</div>
</div>

<style>
	.sudoku-page {
		width: 100%;
		max-width: 62rem;
		margin: 0 auto;
		padding: 2rem 0 4rem;
		color: #172033;
	}

	.game-header {
		display: flex;
		align-items: flex-start;
		justify-content: space-between;
		gap: 1rem;
		margin-bottom: 1.5rem;
	}

	.eyebrow {
		color: #ff3e00;
		font-size: 0.75rem;
		font-weight: 800;
		letter-spacing: 0.08em;
		text-transform: uppercase;
	}

	h1 {
		margin: 0.4rem 0;
		font-size: clamp(2rem, 6vw, 3rem);
		letter-spacing: -0.04em;
		text-align: left;
	}

	.game-header p {
		margin: 0;
		color: #536078;
	}

	.game-header a {
		flex-shrink: 0;
		font-weight: 700;
	}

	.difficulty {
		display: flex;
		flex-wrap: wrap;
		gap: 0.5rem;
		margin-bottom: 1.5rem;
	}

	.difficulty button,
	.actions button {
		padding: 0.55rem 0.9rem;
		border: 1px solid #cbd5e1;
		border-radius: 0.55rem;
		background: rgba(255, 255, 255, 0.65);
		color: #172033;
		font-weight: 700;
		cursor: pointer;
	}

	.difficulty button.active {
		border-color: #ff3e00;
		background: #ff3e00;
		color: white;
	}

	.game-layout {
		display: grid;
		grid-template-columns: minmax(0, 1fr) 15rem;
		gap: 2rem;
		align-items: start;
	}

	.sudoku-grid {
		display: grid;
		grid-template-columns: repeat(9, 1fr);
		width: min(100%, 32rem);
		overflow: hidden;
		border: 2px solid #172033;
		border-radius: 0.4rem;
		background: white;
	}

	.cell {
		display: flex;
		align-items: center;
		justify-content: center;
		aspect-ratio: 1;
		padding: 0;
		border: 1px solid #cbd5e1;
		background: white;
		color: #2563eb;
		font-size: clamp(1rem, 3vw, 1.5rem);
		font-weight: 600;
		cursor: pointer;
	}

	.cell.given {
		background: #f1f5f9;
		color: #172033;
		font-weight: 800;
	}

	.cell.selected {
		background: #ffedd5;
		box-shadow: inset 0 0 0 2px #ff3e00;
	}

	.cell.conflict {
		background: #fee2e2;
		color: #b91c1c;
	}

	.cell.box-right {
		border-right: 2px solid #172033;
	}

	.cell.box-bottom {
		border-bottom: 2px solid #172033;
	}

	.status {
		min-height: 1.5rem;
		margin: 1rem 0 0;
		color: #b83200;
		font-weight: 700;
	}

	.controls {
		display: grid;
		gap: 1rem;
	}

	.number-pad {
		display: grid;
		grid-template-columns: repeat(5, 1fr);
		gap: 0.4rem;
	}

	.number-pad button {
		aspect-ratio: 1;
		border: 1px solid #cbd5e1;
		border-radius: 0.5rem;
		background: white;
		color: #172033;
		font-size: 1.2rem;
		font-weight: 800;
		cursor: pointer;
	}

	.number-pad button:hover:not(:disabled) {
		border-color: #ff3e00;
		background: #fff7ed;
	}

	.number-pad button:disabled {
		cursor: default;
		opacity: 0.45;
	}

	.number-pad button:last-child {
		grid-column: span 5;
		aspect-ratio: auto;
		padding: 0.65rem;
		font-size: 0.85rem;
	}

	.actions {
		display: grid;
		gap: 0.5rem;
	}

	.hint {
		margin: 0;
		color: #6b7280;
		font-size: 0.78rem;
		line-height: 1.5;
	}

	@media (max-width: 760px) {
		.game-header {
			flex-direction: column;
		}

		.game-layout {
			grid-template-columns: 1fr;
		}

		.controls {
			max-width: 32rem;
		}
	}
</style>
