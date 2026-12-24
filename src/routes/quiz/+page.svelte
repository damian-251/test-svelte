<script>
	import { onMount } from 'svelte';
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

	$: question = gameQuestions[questionIndex];
	$: difficultyLabel = question.difficulty === 1 ? 'Fácil' : question.difficulty === 2 ? 'Media' : 'Difícil';
	$: centralBlocks = blocks.filter((block) => block.location === -1);
	$: optionBlocks = optionIndexes.map((index) => blocks.filter((block) => block.location === index));
	$: allocations = optionBlocks.map((option) => option.length * BET_BLOCK);
	$: totalAllocated = totalAllocation(allocations);
	$: centralAmount = centralBlocks.length * BET_BLOCK;
	$: canReveal = canRevealAllocation(allocations, money);
	$: allocationMessage =
		totalAllocated === money
			? 'Reparto completo. Ya puedes revelar la respuesta.'
			: totalAllocated > money
				? `Has repartido ${totalAllocated - money} € de más.`
				: `Te faltan ${money - totalAllocated} € por repartir.`;
	$: progress = ((questionIndex + (revealed ? 1 : 0)) / gameQuestions.length) * 100;

	onMount(() => {
		gameQuestions = selectQuestions(questions);
	});

	function setEqualAllocation() {
		if (revealed || finished) return;

		const targets = equalAllocation(money).map((amount) => amount / BET_BLOCK);
		const counts = [0, 0, 0, 0];

		blocks = blocks.map((block) => {
			const location = targets.findIndex((target, index) => counts[index] < target);
			if (location !== -1) counts[location] += 1;
			return { ...block, location };
		});
	}

	/** @param {number} index */
	function betAll(index) {
		if (!revealed && !finished) {
			blocks = blocks.map((block) => ({ ...block, location: index }));
		}
	}

	/**
	 * @param {number} id
	 * @param {number} location
	 */
	function moveBlock(id, location) {
		if (revealed || finished) return;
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
		selectedBlockId = null;
		draggedBlockId = null;
	}

	function nextQuestion() {
		if (!revealed) return;

		if (money <= 0 || questionIndex === gameQuestions.length - 1) {
			finished = true;
			return;
		}

		questionIndex += 1;
		revealed = false;
		lastResult = null;
		blocks = createBlocks(money);
		returnOrigins = {};
		selectedBlockId = null;
		draggedBlockId = null;
		dragOverLocation = null;
	}

	function restart() {
		gameQuestions = selectQuestions(questions);
		questionIndex = 0;
		money = STARTING_MONEY;
		nextBlockId = 1;
		blocks = createBlocks(STARTING_MONEY);
		revealed = false;
		finished = false;
		lastResult = null;
		returnOrigins = {};
		selectedBlockId = null;
		draggedBlockId = null;
		dragOverLocation = null;
	}
</script>

<svelte:head>
	<title>Al Tú: reto del dinero · Svelte</title>
	<meta name="description" content="Juego de preguntas en castellano con bloques de dinero arrastrables y animaciones." />
</svelte:head>

<div class="quiz-page">
	<header class="game-header">
		<div>
			<span class="eyebrow">Al Tú · Reto del dinero</span>
			<h1>¿Cuánto dinero te llevas?</h1>
			<p>
				Arrastra bloques de {BET_BLOCK} € desde la banca central a cada opción. Al revelar, las
				apuestas incorrectas desaparecen y las correctas vuelven al centro. Después de
				{gameQuestions.length} preguntas, te llevas lo que quede.
			</p>
		</div>
		<a href="/">← Volver</a>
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
			<span>Pregunta {questionIndex + 1} de {gameQuestions.length} · {difficultyLabel}</span>
			<strong>{money} €</strong>
		</div>
		<div class="progress" aria-hidden="true"><span style="width: {progress}%"></span></div>

		<section class="question-card">
			<h2>{question.question}</h2>

			<div
				role="group"
				aria-label="Banca central"
				class="central-pool"
				class:drag-over={dragOverLocation === -1}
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
						Soltar en el centro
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
						<p class="empty-pool">Arrastra aquí los bloques o usa “Soltar en el centro”.</p>
					{/each}
				</div>
			</div>

			<div class="options">
				{#each question.options as option, index}
					<div
						class="option"
						class:correct={revealed && index === question.correct}
						class:incorrect={revealed && index !== question.correct}
					>
						<div class="option-text">
							<span class="letter">{letters[index]}</span>
							<p>{option}</p>
						</div>

						<div class="option-play">
							<div
								role="group"
								aria-label={`Opción ${letters[index]}`}
								class="option-blocks"
								class:drag-over={dragOverLocation === index}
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
										class:disappearing={revealed && index !== question.correct}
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
										{revealed ? 'Bloques recuperados' : `Suelta aquí bloques de ${BET_BLOCK} €`}
									</span>
								{/each}
							</div>

							{#if !revealed}
								<div class="option-actions">
									<span>{optionBlocks[index].length * BET_BLOCK} € apostados</span>
									<button type="button" on:click={() => betAll(index)}>Todo aquí</button>
									<button
										type="button"
										on:click={() => placeSelected(index)}
										disabled={selectedBlockId === null}
									>
										Colocar
									</button>
								</div>
							{:else if index === question.correct}
								<span class="option-result correct-text">Respuesta correcta · los bloques vuelven al centro</span>
							{:else}
								<span class="option-result">Opción incorrecta · los bloques desaparecen</span>
							{/if}
						</div>
					</div>
				{/each}
			</div>

			{#if !revealed}
				<div class="allocation-actions">
					<button class="secondary" type="button" on:click={setEqualAllocation}>
						Reparto equitativo
					</button>
					<p class:error={totalAllocated !== money}>{allocationMessage}</p>
				</div>
				<button class="primary reveal" type="button" on:click={revealAnswer} disabled={!canReveal}>
					Revelar respuesta
				</button>
			{:else if lastResult}
				<div class="result-panel" aria-live="polite">
					<p>La respuesta correcta es <strong>{question.options[question.correct]}</strong>.</p>
					<p>
						Te quedas con <strong>{lastResult.kept} €</strong> y pierdes {lastResult.lost} €.
					</p>
					<button class="primary" type="button" on:click={nextQuestion}>
						{money <= 0 || questionIndex === gameQuestions.length - 1
							? 'Ver resultado final'
							: 'Siguiente pregunta'}
					</button>
				</div>
			{/if}
		</section>
	{/if}
</div>

<style>
	.quiz-page {
		width: 100%;
		max-width: 58rem;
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

	h1,
	.final-card h2 {
		margin: 0.4rem 0;
		font-size: clamp(2rem, 6vw, 3rem);
		letter-spacing: -0.04em;
		text-align: left;
	}

	.game-header p {
		max-width: 46rem;
		margin: 0;
		color: #536078;
		line-height: 1.6;
	}

	.game-header a {
		flex-shrink: 0;
		font-weight: 700;
	}

	.game-status {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: 1rem;
		margin-bottom: 0.65rem;
		color: #536078;
		font-weight: 700;
	}

	.game-status strong {
		color: #ff3e00;
		font-size: 1.35rem;
	}

	.progress {
		height: 0.45rem;
		overflow: hidden;
		border-radius: 999px;
		background: #e5e7eb;
	}

	.progress span {
		display: block;
		height: 100%;
		border-radius: inherit;
		background: #ff3e00;
		transition: width 200ms ease;
	}

	.question-card,
	.final-card {
		margin-top: 1.5rem;
		padding: 1.5rem;
		border: 1px solid rgba(23, 32, 51, 0.08);
		border-radius: 1rem;
		background: rgba(255, 255, 255, 0.65);
		box-shadow: 0 10px 30px rgba(23, 32, 51, 0.04);
	}

	.question-card h2 {
		margin: 0 0 1.25rem;
		font-size: clamp(1.35rem, 4vw, 2rem);
		line-height: 1.25;
		text-align: left;
	}

	.central-pool {
		margin-bottom: 1.25rem;
		padding: 1rem;
		border: 2px dashed #374151;
		border-radius: 0.85rem;
		background: #111827;
		color: white;
		transition: border-color 160ms ease, background 160ms ease;
	}

	.central-pool.drag-over,
	.option-blocks.drag-over {
		border-color: #ff3e00;
		background: #1f2937;
	}

	.pool-header {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: 1rem;
		margin-bottom: 0.75rem;
	}

	.pool-header h3 {
		margin: 0;
		font-size: 1rem;
	}

	.pool-header p {
		margin: 0.2rem 0 0;
		color: #9ca3af;
		font-size: 0.85rem;
	}

	.central-blocks,
	.option-blocks {
		display: flex;
		flex-wrap: wrap;
		gap: 0.45rem;
	}

	.central-blocks {
		min-height: 3.5rem;
	}

	.money-block {
		width: 3.5rem;
		height: 2.25rem;
		padding: 0;
		border: 1px solid #d97706;
		border-radius: 0.45rem;
		background: linear-gradient(135deg, #fbbf24, #f59e0b);
		box-shadow: 0 4px 10px rgba(0, 0, 0, 0.18);
		color: #422006;
		font: inherit;
		font-size: 0.8rem;
		font-weight: 900;
		cursor: grab;
		transition: transform 160ms ease, box-shadow 160ms ease;
	}

	.money-block:hover {
		transform: translateY(-2px);
		box-shadow: 0 7px 14px rgba(0, 0, 0, 0.22);
	}

	.money-block:active {
		cursor: grabbing;
	}

	.money-block.selected {
		outline: 3px solid #ff3e00;
		outline-offset: 2px;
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
		color: #9ca3af;
		font-size: 0.8rem;
	}

	.options {
		display: grid;
		gap: 0.75rem;
	}

	.option {
		display: flex;
		flex-direction: column;
		align-items: stretch;
		gap: 0.85rem;
		padding: 1rem;
		border: 1px solid #cbd5e1;
		border-radius: 0.75rem;
		background: white;
		transition: border-color 160ms ease, background 160ms ease;
	}

	.option.correct {
		border-color: #16a34a;
		background: #f0fdf4;
	}

	.option.incorrect {
		border-color: #e5e7eb;
		background: #f8fafc;
		opacity: 0.7;
	}

	.option-text {
		display: flex;
		align-items: center;
		gap: 0.75rem;
	}

	.option-text p {
		margin: 0;
		font-weight: 700;
	}

	.letter {
		display: inline-flex;
		align-items: center;
		justify-content: center;
		flex-shrink: 0;
		width: 2rem;
		height: 2rem;
		border-radius: 0.5rem;
		background: #ffedd5;
		color: #b83200;
		font-weight: 800;
	}

	.option-play {
		display: grid;
		gap: 0.65rem;
	}

	.option-blocks {
		min-height: 4rem;
		padding: 0.65rem;
		border: 2px dashed #cbd5e1;
		border-radius: 0.65rem;
		background: #f8fafc;
		transition: border-color 160ms ease, background 160ms ease;
	}

	.option-actions {
		display: flex;
		align-items: center;
		flex-wrap: wrap;
		gap: 0.5rem;
	}

	.option-actions > span {
		margin-right: auto;
		color: #536078;
		font-size: 0.8rem;
		font-weight: 700;
	}

	.option-actions button,
	.secondary {
		padding: 0.5rem 0.65rem;
		border: 1px solid #cbd5e1;
		border-radius: 0.45rem;
		background: #f8fafc;
		color: #172033;
		font: inherit;
		font-size: 0.75rem;
		font-weight: 700;
		cursor: pointer;
	}

	.option-actions button:disabled,
	.secondary:disabled {
		cursor: default;
		opacity: 0.4;
	}

	.option-result {
		color: #6b7280;
		font-size: 0.78rem;
		font-weight: 700;
	}

	.correct-text {
		color: #16a34a;
	}

	.allocation-actions {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: 1rem;
		margin-top: 1.25rem;
	}

	.allocation-actions p {
		margin: 0;
		color: #536078;
		font-size: 0.85rem;
		text-align: right;
	}

	.allocation-actions p.error {
		color: #b91c1c;
		font-weight: 700;
	}

	.primary {
		padding: 0.75rem 1.1rem;
		border: 0;
		border-radius: 0.6rem;
		background: #ff3e00;
		color: white;
		font: inherit;
		font-weight: 800;
		cursor: pointer;
	}

	.primary:disabled {
		cursor: default;
		opacity: 0.4;
	}

	.reveal {
		display: block;
		width: 100%;
		margin-top: 1rem;
	}

	.result-panel {
		margin-top: 1.25rem;
		padding: 1rem;
		border-radius: 0.75rem;
		background: #fff7ed;
	}

	.result-panel p {
		margin: 0 0 0.5rem;
		color: #536078;
	}

	.result-panel strong {
		color: #172033;
	}

	.result-panel .primary {
		margin-top: 0.5rem;
	}

	.final-card {
		text-align: center;
	}

	.final-card h2 {
		color: #ff3e00;
		font-size: clamp(2.5rem, 8vw, 4rem);
		text-align: center;
	}

	.final-card p {
		color: #536078;
	}

	.final-card .primary {
		margin-top: 1rem;
	}

	@media (max-width: 640px) {
		.game-header,
		.allocation-actions,
		.pool-header {
			flex-direction: column;
		}

		.allocation-actions p {
			text-align: left;
		}

		.money-block {
			width: 3.1rem;
		}
	}
</style>
