<script>
	import { onDestroy, onMount } from 'svelte';
	import { fly } from 'svelte/transition';
	import { questions } from './questions.js';
	import {
		BET_BLOCK,
		canReveal as canRevealAllocation,
		equalAllocation,
		settleAllocation,
		STARTING_MONEY,
		selectQuestions,
		totalAllocation
	} from './quiz.js';

	const letters = ['A', 'B', 'C', 'D'];
	const optionIndexes = [0, 1, 2, 3];

	/** @typedef {{ id: number, location: number }} MoneyBlock */

	let nextBlockId = 1;

	/** @param {number} amount @returns {MoneyBlock[]} */
	function createBlocks(amount) {
		return Array.from({ length: Math.floor(amount / BET_BLOCK) }, () => ({
			id: nextBlockId++,
			location: -1
		}));
	}

	let gameQuestions = questions.slice(0, 10);
	let questionIndex = 0;
	let money = STARTING_MONEY;
	let blocks = createBlocks(STARTING_MONEY);
	let revealed = false;
	let finished = false;
	let lastResult = /** @type {{ correctIndex: number, kept: number, lost: number } | null} */ (null);
	let returnOrigins = /** @type {Record<number, { x: number, y: number }>} */ ({});
	let draggedBlockId = /** @type {number | null} */ (null);
	let selectedBlockId = /** @type {number | null} */ (null);
	let dragOverLocation = /** @type {number | null} */ (null);
	let eliminatedOptions = /** @type {number[]} */ ([]);
	let eliminationTimer = /** @type {ReturnType<typeof setTimeout> | null} */ (null);

	$: question = gameQuestions[questionIndex];
	$: difficultyLabel = question.difficulty === 1 ? 'Fácil' : question.difficulty === 2 ? 'Media' : 'Difícil';
	$: centralBlocks = blocks.filter((block) => block.location === -1);
	$: optionBlocks = optionIndexes.map((index) => blocks.filter((block) => block.location === index));
	$: activeOptions = optionIndexes.filter((index) => !eliminatedOptions.includes(index));
	$: allocations = optionBlocks.map((option) => option.length * BET_BLOCK);
	$: totalAllocated = totalAllocation(allocations);
	$: centralAmount = centralBlocks.length * BET_BLOCK;
	$: canReveal = canRevealAllocation(allocations, money);
	$: allocationMessage =
		totalAllocated === money
			? 'Reparto completo'
			: totalAllocated > money
				? `Has repartido ${totalAllocated - money} € de más`
				: `Te faltan ${money - totalAllocated} € por repartir`;
	$: progress = ((questionIndex + (revealed ? 1 : 0)) / gameQuestions.length) * 100;
	$: eliminationComplete = question.difficulty !== 3 || eliminatedOptions.length === 3;
	$: statusLabel = `Pregunta ${questionIndex + 1} de ${gameQuestions.length} · ${difficultyLabel}${
		question.difficulty === 3 && revealed ? ` · Tensión ${eliminatedOptions.length}/3` : ''
	}`;

	onMount(() => {
		gameQuestions = selectQuestions(questions);
	});

	onDestroy(stopEliminationSequence);

	function stopEliminationSequence() {
		if (eliminationTimer !== null) {
			clearTimeout(eliminationTimer);
			eliminationTimer = null;
		}
	}

	function scheduleEliminationSequence() {
		stopEliminationSequence();
		if (question.difficulty !== 3 || !revealed || finished) return;
		eliminationTimer = setTimeout(eliminateNextIncorrect, 700);
	}

	function eliminateNextIncorrect() {
		eliminationTimer = null;
		if (!revealed || finished || question.difficulty !== 3) return;

		const candidates = optionIndexes.filter(
			(index) => index !== question.correct && !eliminatedOptions.includes(index)
		);
		if (candidates.length === 0) return;

		const index = candidates[0];
		if (index === undefined) return;
		eliminatedOptions = [...eliminatedOptions, index];

		if (candidates.length > 1) {
			eliminationTimer = setTimeout(eliminateNextIncorrect, 700);
		}
	}

	function setEqualAllocation() {
		if (revealed || finished) return;

		const targets = equalAllocation(money, activeOptions).map((amount) => amount / BET_BLOCK);
		const counts = [0, 0, 0, 0];

		blocks = blocks.map((block) => {
			const location = targets.findIndex((target, index) => counts[index] < target);
			if (location !== -1) counts[location] += 1;
			return { ...block, location };
		});
	}

	/** @param {number} index */
	function betAll(index) {
		if (!revealed && !finished && !eliminatedOptions.includes(index)) {
			blocks = blocks.map((block) => ({ ...block, location: index }));
		}
	}

	/**
	 * @param {number} id
	 * @param {number} location
	 */
	function moveBlock(id, location) {
		if (revealed || finished || (location >= 0 && eliminatedOptions.includes(location))) return;
		blocks = blocks.map((block) => (block.id === id ? { ...block, location } : block));
	}

	/** @param {number} id */
	function selectBlock(id) {
		if (revealed || finished) return;
		selectedBlockId = selectedBlockId === id ? null : id;
	}

	/** @param {number} location */
	function placeSelected(location) {
		if (selectedBlockId === null) return;
		moveBlock(selectedBlockId, location);
		selectedBlockId = null;
	}

	/** @param {DragEvent} event */
	function allowDrop(event) {
		event.preventDefault();
	}

	/**
	 * @param {DragEvent} event
	 * @param {number} id
	 */
	function dragStart(event, id) {
		draggedBlockId = id;
		selectedBlockId = id;
		if (event.dataTransfer) {
			event.dataTransfer.effectAllowed = 'move';
			event.dataTransfer.setData('text/plain', String(id));
		}
	}

	function dragEnd() {
		draggedBlockId = null;
		dragOverLocation = null;
	}

	/**
	 * @param {DragEvent} event
	 * @param {number} location
	 */
	function dropBlock(event, location) {
		event.preventDefault();
		const transferred = event.dataTransfer?.getData('text/plain');
		const id = draggedBlockId ?? (transferred ? Number(transferred) : null);
		if (id !== null && Number.isInteger(id)) moveBlock(id, location);
		draggedBlockId = null;
		dragOverLocation = null;
	}

	/** @param {MoneyBlock} block */
	function flyParams(block) {
		const origin = returnOrigins[block.id];
		return origin ? { x: origin.x, y: origin.y, duration: 500 } : { duration: 0 };
	}

	function revealAnswer() {
		if (!canReveal || revealed || finished) return;

		stopEliminationSequence();
		const result = settleAllocation(allocations, money, question.correct);
		const central = document.querySelector('.central-pool');
		const centralRect = central?.getBoundingClientRect();
		/** @type {Record<number, { x: number, y: number }>} */
		const origins = {};

		if (centralRect) {
			blocks
				.filter((block) => block.location === question.correct)
				.forEach((block) => {
					const element = document.querySelector(`[data-block-id="${block.id}"]`);
					if (!element) return;
					const rect = element.getBoundingClientRect();
					origins[block.id] = { x: rect.left - centralRect.left, y: rect.top - centralRect.top };
				});
		}

		returnOrigins = origins;
		lastResult = { correctIndex: question.correct, ...result };
		money = result.kept;
		blocks = blocks.map((block) =>
			block.location === question.correct ? { ...block, location: -1 } : block
		);
		revealed = true;
		if (question.difficulty === 3) {
			eliminatedOptions = [];
			scheduleEliminationSequence();
		} else {
			eliminatedOptions = optionIndexes.filter((index) => index !== question.correct);
		}
		selectedBlockId = null;
		draggedBlockId = null;
	}

	function nextQuestion() {
		if (!revealed || (question.difficulty === 3 && eliminatedOptions.length < 3)) return;

		stopEliminationSequence();
		if (money <= 0 || questionIndex === gameQuestions.length - 1) {
			finished = true;
			return;
		}

		questionIndex += 1;
		revealed = false;
		lastResult = null;
		eliminatedOptions = [];
		blocks = createBlocks(money);
		returnOrigins = {};
		selectedBlockId = null;
		draggedBlockId = null;
		dragOverLocation = null;
	}

	function restart() {
		stopEliminationSequence();
		gameQuestions = selectQuestions(questions);
		questionIndex = 0;
		money = STARTING_MONEY;
		nextBlockId = 1;
		blocks = createBlocks(STARTING_MONEY);
		revealed = false;
		finished = false;
		lastResult = null;
		eliminatedOptions = [];
		returnOrigins = {};
		selectedBlockId = null;
		draggedBlockId = null;
		dragOverLocation = null;
	}
</script>

<svelte:head>
	<title>Al Tú: reto del dinero · Svelte</title>
	<meta name="description" content="Juego de preguntas con un plato circular y bloques de dinero arrastrables." />
</svelte:head>

<div class="quiz-page">
	<header class="game-header">
		<div>
			<span class="eyebrow">Al Tú · Reto del dinero</span>
			<h1>¿Cuánto dinero te llevas?</h1>
		</div>
		<a href="/" aria-label="Volver al inicio">← Volver</a>
	</header>

	{#if finished}
		<section class="final-card" aria-live="polite">
			<span class="eyebrow">Partida terminada</span>
			<h2>Te llevas {money} €</h2>
			<p>Has llegado a la pregunta {questionIndex + 1} de {gameQuestions.length}.</p>
			{#if lastResult}
				<p>La última respuesta correcta fue “{question.options[question.correct]}”.</p>
			{/if}
			<button class="primary" type="button" on:click={restart}>Jugar otra vez</button>
		</section>
	{:else}
		<div class="game-status">
			<span>{statusLabel}</span>
			<strong>{money} €</strong>
		</div>
		<div class="progress" aria-hidden="true"><span style="width: {progress}%"></span></div>
		<div class="question-banner"><h2>{question.question}</h2></div>

		<div class="plate">
			<div
				class="central-pool"
				class:drag-over={dragOverLocation === -1}
				role="group"
				aria-label="Banca central"
				on:dragover={allowDrop}
				on:dragenter={() => (dragOverLocation = -1)}
				on:dragleave={() => (dragOverLocation = null)}
				on:drop={(event) => dropBlock(event, -1)}
			>
				<div class="pool-header">
					<div>
						<h3>Banca central</h3>
						<p>{centralAmount} € sin apostar</p>
					</div>
					<button
						class="secondary"
						type="button"
						on:click={() => placeSelected(-1)}
						disabled={selectedBlockId === null || revealed || finished}
					>
						Soltar
					</button>
				</div>
				<div class="central-blocks">
					{#each centralBlocks as block (block.id)}
						<button
							type="button"
							class="money-block"
							class:selected={selectedBlockId === block.id}
							data-block-id={block.id}
							draggable={!revealed && !finished}
							aria-label={`Bloque de ${BET_BLOCK} euros`}
							aria-pressed={selectedBlockId === block.id}
							on:dragstart={(event) => dragStart(event, block.id)}
							on:dragend={dragEnd}
							on:click={() => selectBlock(block.id)}
							transition:fly={flyParams(block)}
						>
							{BET_BLOCK}€
						</button>
					{:else}
						<p class="empty-pool">Arrastra aquí los bloques.</p>
					{/each}
				</div>
			</div>

			<div class="options">
				{#each question.options as option, index}
					<div
						class="option"
						class:correct={revealed && index === question.correct}
						class:incorrect={revealed && index !== question.correct}
						class:eliminated={eliminatedOptions.includes(index)}
					>
						<div class="option-text">
							<span class="letter">{letters[index]}</span>
							<p>{option}</p>
						</div>

						<div class="option-play">
							<div
								class="option-blocks"
								class:drag-over={dragOverLocation === index}
								role="group"
								aria-label={`Opción ${letters[index]}`}
								on:dragover={allowDrop}
								on:dragenter={() => (dragOverLocation = index)}
								on:dragleave={() => (dragOverLocation = null)}
								on:drop={(event) => dropBlock(event, index)}
							>
								{#each optionBlocks[index] as block (block.id)}
									<button
										type="button"
										class="money-block"
										class:selected={selectedBlockId === block.id}
										class:disappearing={eliminatedOptions.includes(index)}
										data-block-id={block.id}
										draggable={!revealed && !finished}
										aria-label={`Bloque de ${BET_BLOCK} euros`}
										aria-pressed={selectedBlockId === block.id}
										on:dragstart={(event) => dragStart(event, block.id)}
										on:dragend={dragEnd}
										on:click={() => selectBlock(block.id)}
									>
										{BET_BLOCK}€
									</button>
								{:else}
									<span class="empty-zone">
										{revealed ? 'Recuperados' : `Suelta ${BET_BLOCK} €`}
									</span>
								{/each}
							</div>

							{#if eliminatedOptions.includes(index)}
								<span class="option-result eliminated-text">Eliminada · bloques desaparecen</span>
							{:else if !revealed}
								<div class="option-actions">
									<span>{optionBlocks[index].length * BET_BLOCK} €</span>
									<button type="button" on:click={() => betAll(index)}>Todo</button>
									<button
										type="button"
										on:click={() => placeSelected(index)}
										disabled={selectedBlockId === null}
									>
										Colocar
									</button>
								</div>
							{:else if index === question.correct}
								<span class="option-result correct-text">Correcta · vuelven al centro</span>
							{:else}
								<span class="option-result">Incorrecta · se eliminará</span>
							{/if}
						</div>
					</div>
				{/each}
			</div>
		</div>

		<div class="game-controls">
			{#if !revealed}
				<button class="secondary" type="button" on:click={setEqualAllocation}>Reparto equitativo</button>
				<p class:error={totalAllocated !== money}>{allocationMessage}</p>
				<button class="primary reveal" type="button" on:click={revealAnswer} disabled={!canReveal}>
					Revelar respuesta
				</button>
			{:else if lastResult}
				<div class="result-panel" aria-live="polite">
					<p>
						<strong>{question.options[question.correct]}</strong> · Te quedas con
						<strong>{lastResult.kept} €</strong> y pierdes {lastResult.lost} €.
					</p>
					<button class="primary" type="button" on:click={nextQuestion} disabled={!eliminationComplete}>
						{!eliminationComplete
							? 'Eliminando opciones...'
							: money <= 0 || questionIndex === gameQuestions.length - 1
								? 'Ver resultado final'
								: 'Siguiente pregunta'}
					</button>
				</div>
			{/if}
		</div>
	{/if}
</div>

<style>
	.quiz-page {
		display: flex;
		flex-direction: column;
		width: 100%;
		min-height: 100dvh;
		overflow: visible;
		padding: 0.75rem 1rem;
		box-sizing: border-box;
		background: radial-gradient(circle at 50% 20%, #1e3a8a 0%, #020617 70%);
		color: white;
	}

	.game-header {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: 0.75rem;
		flex-shrink: 0;
	}

	.eyebrow {
		color: #93c5fd;
		font-size: 0.65rem;
		font-weight: 800;
		letter-spacing: 0.08em;
		text-transform: uppercase;
	}

	h1 {
		margin: 0.15rem 0 0;
		font-size: clamp(1.15rem, 2.5vw, 1.8rem);
		letter-spacing: -0.03em;
	}

	.game-header a {
		color: #cbd5e1;
		font-size: 0.8rem;
		font-weight: 700;
		text-decoration: none;
	}

	.game-status {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: 1rem;
		flex-shrink: 0;
		margin-top: 0.35rem;
		color: #cbd5e1;
		font-size: 0.78rem;
		font-weight: 700;
	}

	.game-status strong {
		color: #fbbf24;
		font-size: 1rem;
	}

	.progress {
		height: 0.3rem;
		flex-shrink: 0;
		overflow: hidden;
		border-radius: 999px;
		background: #1e293b;
	}

	.progress span {
		display: block;
		height: 100%;
		border-radius: inherit;
		background: #ff3e00;
		transition: width 200ms ease;
	}

	.question-banner {
		flex-shrink: 0;
		margin: 0.45rem 0;
		text-align: center;
	}

	.question-banner h2 {
		margin: 0;
		font-size: clamp(0.95rem, 2vw, 1.35rem);
		line-height: 1.25;
	}

	.plate {
		position: relative;
		display: grid;
		grid-template-columns: repeat(2, minmax(0, 1fr));
		gap: 1rem;
		flex: none;
		padding: 1rem;
		overflow: visible;
		border: 2px solid rgba(96, 165, 250, 0.55);
		border-radius: 1.5rem;
		background: radial-gradient(circle at 50% 45%, #1e3a8a 0%, #1e1b4b 45%, #020617 100%);
		box-shadow: inset 0 0 60px rgba(59, 130, 246, 0.25), 0 0 30px rgba(0, 0, 0, 0.4);
	}

	.plate::before {
		content: '';
		position: absolute;
		inset: 4%;
		border: 1px solid rgba(147, 197, 253, 0.25);
		border-radius: inherit;
		pointer-events: none;
	}

	.central-pool {
		position: static;
		grid-column: 1 / -1;
		width: auto;
		padding: 0.55rem;
		border: 2px dashed #60a5fa;
		border-radius: 0.75rem;
		background: rgba(2, 6, 23, 0.92);
		box-shadow: 0 0 25px rgba(59, 130, 246, 0.35);
	}

	.central-pool.drag-over,
	.option-blocks.drag-over {
		border-color: #fbbf24;
		background: #1e3a8a;
	}

	.pool-header {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: 0.35rem;
		margin-bottom: 0.4rem;
	}

	.pool-header h3 {
		margin: 0;
		font-size: 0.75rem;
	}

	.pool-header p {
		margin: 0.1rem 0 0;
		color: #93c5fd;
		font-size: 0.65rem;
	}

	.central-blocks,
	.option-blocks {
		display: flex;
		flex-wrap: wrap;
		gap: 0.25rem;
	}

	.central-blocks {
		min-height: 2.5rem;
	}

	.money-block {
		width: clamp(1.4rem, 3vw, 3.5rem);
		height: clamp(1rem, 2vw, 2.25rem);
		padding: 0;
		border: 1px solid #d97706;
		border-radius: 0.35rem;
		background: linear-gradient(135deg, #fbbf24, #f59e0b);
		box-shadow: 0 3px 8px rgba(0, 0, 0, 0.25);
		color: #422006;
		font: inherit;
		font-size: clamp(0.5rem, 1vw, 0.8rem);
		font-weight: 900;
		cursor: grab;
		transition: transform 160ms ease;
	}

	.money-block:hover {
		transform: translateY(-2px);
	}

	.money-block:active {
		cursor: grabbing;
	}

	.money-block.selected {
		outline: 2px solid #ff3e00;
		outline-offset: 1px;
	}

	.money-block.disappearing {
		pointer-events: none;
		animation: block-disappear 450ms ease forwards;
	}

	@keyframes block-disappear {
		to {
			opacity: 0;
			transform: scale(0.35) translateY(1rem) rotate(8deg);
		}
	}

	.empty-pool,
	.empty-zone {
		color: #93c5fd;
		font-size: 0.65rem;
	}

	.options {
		display: contents;
	}

	.option {
		position: static;
		display: flex;
		flex-direction: column;
		gap: 0.35rem;
		width: auto;
		height: auto;
		padding: 0.5rem;
		box-sizing: border-box;
		border: 1px solid #3b82f6;
		border-radius: 0.65rem;
		background: linear-gradient(145deg, rgba(30, 64, 175, 0.96), rgba(15, 23, 42, 0.96));
		box-shadow: 0 8px 20px rgba(0, 0, 0, 0.3);
		pointer-events: auto;
	}

	.option:nth-child(1) {
		grid-column: 1;
		grid-row: 2;
	}

	.option:nth-child(2) {
		grid-column: 2;
		grid-row: 2;
	}

	.option:nth-child(3) {
		grid-column: 1;
		grid-row: 3;
	}

	.option:nth-child(4) {
		grid-column: 2;
		grid-row: 3;
	}

	.option.correct {
		border-color: #34d399;
		background: linear-gradient(145deg, rgba(6, 78, 59, 0.96), rgba(15, 23, 42, 0.96));
	}

	.option.incorrect {
		border-color: #475569;
		opacity: 0.65;
	}

	.option.eliminated {
		border-color: #475569;
		opacity: 0.35;
	}

	.option.eliminated .option-blocks {
		pointer-events: none;
	}

	.option-text {
		display: flex;
		align-items: center;
		flex-shrink: 0;
		gap: 0.35rem;
	}

	.option-text p {
		margin: 0;
		font-size: clamp(0.65rem, 1.2vw, 0.9rem);
		font-weight: 700;
		line-height: 1.2;
	}

	.letter {
		display: inline-flex;
		align-items: center;
		justify-content: center;
		flex-shrink: 0;
		width: 1.5rem;
		height: 1.5rem;
		border-radius: 0.35rem;
		background: #dbeafe;
		color: #1e3a8a;
		font-size: 0.7rem;
		font-weight: 800;
	}

	.option-play {
		display: grid;
		flex-shrink: 0;
		gap: 0.35rem;
	}

	.option-blocks {
		min-height: 2.5rem;
		padding: 0.35rem;
		border: 1px dashed #60a5fa;
		border-radius: 0.45rem;
		background: rgba(2, 6, 23, 0.45);
	}

	.option-actions {
		display: flex;
		align-items: center;
		flex-wrap: wrap;
		gap: 0.25rem;
	}

	.option-actions > span {
		margin-right: auto;
		color: #fbbf24;
		font-size: 0.65rem;
		font-weight: 700;
	}

	.option-actions button,
	.secondary {
		padding: 0.25rem 0.4rem;
		border: 1px solid #60a5fa;
		border-radius: 0.35rem;
		background: #1e3a8a;
		color: white;
		font: inherit;
		font-size: 0.6rem;
		font-weight: 700;
		cursor: pointer;
	}

	.option-actions button:disabled,
	.secondary:disabled {
		cursor: default;
		opacity: 0.4;
	}

	.option-result {
		color: #cbd5e1;
		font-size: 0.62rem;
		font-weight: 700;
	}

	.correct-text {
		color: #34d399;
	}

	.eliminated-text {
		color: #fca5a5;
	}

	.game-controls {
		display: flex;
		align-items: center;
		justify-content: center;
		gap: 0.5rem;
		flex-shrink: 0;
		min-height: 2.5rem;
		margin-top: 0.5rem;
	}

	.game-controls p {
		margin: 0;
		color: #cbd5e1;
		font-size: 0.7rem;
		text-align: center;
	}

	.game-controls p.error {
		color: #fca5a5;
		font-weight: 700;
	}

	.primary {
		padding: 0.5rem 0.8rem;
		border: 0;
		border-radius: 0.45rem;
		background: #ff3e00;
		color: white;
		font: inherit;
		font-size: 0.75rem;
		font-weight: 800;
		cursor: pointer;
	}

	.primary:disabled {
		cursor: default;
		opacity: 0.4;
	}

	.reveal {
		white-space: nowrap;
	}

	.result-panel {
		display: flex;
		align-items: center;
		justify-content: center;
		gap: 0.6rem;
		padding: 0.4rem 0.6rem;
		border-radius: 0.5rem;
		background: rgba(30, 58, 138, 0.8);
	}

	.result-panel p {
		margin: 0;
	}

	.result-panel strong {
		color: #fbbf24;
	}

	.final-card {
		width: min(90%, 32rem);
		margin: auto;
		padding: 1.5rem;
		border: 1px solid #3b82f6;
		border-radius: 1rem;
		background: rgba(15, 23, 42, 0.9);
		text-align: center;
	}

	.final-card h2 {
		margin: 0.4rem 0;
		color: #fbbf24;
		font-size: clamp(2rem, 6vw, 3.5rem);
	}

	.final-card p {
		color: #cbd5e1;
	}

	.final-card .primary {
		margin-top: 0.75rem;
	}

	@media (max-width: 700px) {
		.quiz-page {
			padding: 0.5rem;
		}

		.game-header .eyebrow {
			display: none;
		}

		.plate {
			grid-template-columns: 1fr;
		}

		.central-pool {
			grid-column: 1;
			padding: 0.35rem;
		}

		.option:nth-child(1) {
			grid-column: 1;
			grid-row: 2;
		}

		.option:nth-child(2) {
			grid-column: 1;
			grid-row: 3;
		}

		.option:nth-child(3) {
			grid-column: 1;
			grid-row: 4;
		}

		.option:nth-child(4) {
			grid-column: 1;
			grid-row: 5;
		}

		.option {
			padding: 0.35rem;
		}

		.pool-header {
			flex-direction: column;
			align-items: flex-start;
		}

		.option-actions button:nth-of-type(2) {
			display: none;
		}

		.game-controls {
			flex-wrap: wrap;
		}
	}

	@media (max-height: 600px) {
		.game-header h1 {
			font-size: 1rem;
		}

		.question-banner {
			margin: 0.25rem 0;
		}

		.question-banner h2 {
			font-size: 0.9rem;
		}

		.game-controls {
			min-height: 2rem;
			margin-top: 0.25rem;
		}
	}
</style>
