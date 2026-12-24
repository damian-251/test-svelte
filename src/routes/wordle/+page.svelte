<script>
	import WordleTile from './WordleTile.svelte';
	import { evaluateGuess, isValidWord, MAX_GUESSES, WORD_LENGTH } from './game.js';
	import { words } from './words.js';

	const rows = [0, 1, 2, 3, 4, 5];
	const columns = [0, 1, 2, 3, 4];
	const keyboardRows = ['qwertyuiop', 'asdfghjklñ', 'zxcvbnm'];

	let answer = words[Math.floor(Math.random() * words.length)];
	let guesses = /** @type {Array<{ word: string, result: string[] }>} */ ([]);
	let current = '';
	let message = '';

	$: won = guesses.some((guess) => guess.word === answer);
	$: lost = !won && guesses.length >= MAX_GUESSES;
	$: gameOver = won || lost;
	$: letterStates = getLetterStates(guesses);

	/**
	 * @param {Array<{ word: string, result: string[] }>} entries
	 * @returns {Record<string, string>}
	 */
	function getLetterStates(entries) {
		/** @type {Record<string, string>} */
		const states = {};

		entries.forEach((entry) => {
			for (let i = 0; i < WORD_LENGTH; i += 1) {
				const letter = entry.word[i];
				const state = entry.result[i];
				const previous = states[letter];

				if (
					state === 'exact' ||
					(state === 'present' && previous !== 'exact') ||
					(state === 'missing' && !previous)
				) {
					states[letter] = state;
				}
			}
		});

		return states;
	}

	/** @param {string} letter */
	function addLetter(letter) {
		if (!gameOver && current.length < WORD_LENGTH) {
			current += letter;
			message = '';
		}
	}

	function removeLetter() {
		if (!gameOver) {
			current = current.slice(0, -1);
			message = '';
		}
	}

	function submitGuess() {
		if (gameOver) return;

		if (current.length !== WORD_LENGTH) {
			message = 'La palabra debe tener 5 letras.';
			return;
		}

		if (!isValidWord(current)) {
			message = 'Esa palabra no está en el diccionario de demostración.';
			return;
		}

		guesses = [...guesses, { word: current, result: evaluateGuess(current, answer) }];
		current = '';
		message = '';
	}

	function restart() {
		answer = words[Math.floor(Math.random() * words.length)];
		guesses = [];
		current = '';
		message = '';
	}

	/** @param {KeyboardEvent} event */
	function keydown(event) {
		if (event.metaKey || event.ctrlKey || event.altKey) return;

		const key = event.key.toLowerCase();

		if (/^[a-zñ]$/.test(key)) {
			event.preventDefault();
			addLetter(key);
		} else if (key === 'enter') {
			event.preventDefault();
			submitGuess();
		} else if (key === 'backspace') {
			event.preventDefault();
			removeLetter();
		}
	}
</script>

<svelte:window on:keydown={keydown} />

<svelte:head>
	<title>Wordle en castellano · Svelte</title>
	<meta name="description" content="Wordle en español con palabras de cinco letras y teclado interactivo." />
</svelte:head>

<div class="wordle-page">
	<header class="game-header">
		<div>
			<span class="eyebrow">Wordle en castellano</span>
			<h1>Adivina la palabra</h1>
			<p>Tienes seis intentos para descubrir una palabra de cinco letras.</p>
		</div>
		<a href="/">← Volver</a>
	</header>

	<div class="legend" aria-label="Leyenda">
		<span><i class="exact"></i> Correcta</span>
		<span><i class="present"></i> Presente</span>
		<span><i class="missing"></i> Ausente</span>
	</div>

	<div class="board" aria-label="Tablero de Wordle">
		{#each rows as row}
			<div class="row">
				{#each columns as column}
					{@const guess = guesses[row]}
					{@const letter = guess ? guess.word[column] : row === guesses.length ? current[column] || '' : ''}
					{@const state = guess ? guess.result[column] : 'empty'}
					<WordleTile
						{letter}
						{state}
						selected={row === guesses.length && !gameOver && column === current.length}
					/>
				{/each}
			</div>
		{/each}
	</div>

	<p class="message" aria-live="polite">
		{#if won}
			¡Has ganado! La palabra era “{answer}”.
		{:else if lost}
			Fin de la partida. La palabra era “{answer}”.
		{:else}
			{message}
		{/if}
	</p>

	{#if gameOver}
		<button class="restart" type="button" on:click={restart}>Jugar otra vez</button>
	{/if}

	<div class="keyboard" aria-label="Teclado de Wordle">
		{#each keyboardRows as keyboardRow}
			<div class="keyboard-row">
				{#each keyboardRow as letter}
					<button
						type="button"
						class={letterStates[letter] || ''}
						on:click={() => addLetter(letter)}
						disabled={gameOver || current.length >= WORD_LENGTH}
						aria-label={letter}
					>
						{letter}
					</button>
				{/each}
				{#if keyboardRow === 'zxcvbnm'}
					<button class="wide" type="button" on:click={removeLetter} disabled={gameOver}>Borrar</button>
				{/if}
			</div>
		{/each}
		<button
			class="enter"
			type="button"
			on:click={submitGuess}
			disabled={gameOver || current.length !== WORD_LENGTH}
		>
			Enter
		</button>
	</div>

	<p class="hint">También puedes usar el teclado físico. El diccionario es una selección de demostración.</p>
</div>

<style>
	.wordle-page {
		width: 100%;
		max-width: 34rem;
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

	.legend {
		display: flex;
		flex-wrap: wrap;
		gap: 1rem;
		margin-bottom: 1.25rem;
		color: #536078;
		font-size: 0.8rem;
	}

	.legend span {
		display: inline-flex;
		align-items: center;
		gap: 0.35rem;
	}

	.legend i {
		width: 0.75rem;
		height: 0.75rem;
		border-radius: 0.2rem;
	}

	.legend i.exact {
		background: #16a34a;
	}

	.legend i.present {
		background: #d97706;
	}

	.legend i.missing {
		background: #6b7280;
	}

	.board {
		display: grid;
		gap: 0.35rem;
		max-width: 20rem;
		margin: 0 auto;
	}

	.row {
		display: grid;
		grid-template-columns: repeat(5, 1fr);
		gap: 0.35rem;
	}

	.message {
		min-height: 1.5rem;
		margin: 1rem 0;
		color: #b83200;
		font-weight: 700;
		text-align: center;
	}

	.restart,
	.enter {
		border: 0;
		border-radius: 0.65rem;
		background: #ff3e00;
		color: white;
		font-weight: 800;
		cursor: pointer;
	}

	.restart {
		display: block;
		margin: 0 auto 1rem;
		padding: 0.75rem 1.25rem;
	}

	.keyboard {
		display: grid;
		gap: 0.35rem;
	}

	.keyboard-row {
		display: flex;
		justify-content: center;
		gap: 0.25rem;
	}

	.keyboard button {
		min-width: 2rem;
		height: 2.8rem;
		padding: 0 0.45rem;
		border: 0;
		border-radius: 0.4rem;
		background: #e5e7eb;
		color: #172033;
		font-weight: 800;
		text-transform: uppercase;
		cursor: pointer;
	}

	.keyboard button:hover:not(:disabled) {
		background: #d1d5db;
	}

	.keyboard button:disabled {
		cursor: default;
		opacity: 0.65;
	}

	.keyboard button.exact {
		background: #16a34a;
		color: white;
	}

	.keyboard button.present {
		background: #d97706;
		color: white;
	}

	.keyboard button.missing {
		background: #6b7280;
		color: white;
	}

	.keyboard button.wide {
		min-width: 4.5rem;
		font-size: 0.75rem;
	}

	.keyboard button.enter {
		width: 100%;
		height: 3rem;
		margin-top: 0.25rem;
		text-transform: uppercase;
	}

	.keyboard button.enter:disabled {
		background: #ff3e00;
		opacity: 0.4;
	}

	.hint {
		margin: 1rem 0 0;
		color: #6b7280;
		font-size: 0.78rem;
		text-align: center;
	}

	@media (max-width: 480px) {
		.game-header {
			flex-direction: column;
		}

		.keyboard button {
			min-width: 1.65rem;
			padding: 0 0.3rem;
		}

		.keyboard button.wide {
			min-width: 3.8rem;
		}
	}
</style>
