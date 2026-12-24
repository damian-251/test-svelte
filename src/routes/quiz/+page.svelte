<script>
	import { onMount } from 'svelte';
	import { questions } from './questions.js';
	import {
		BET_BLOCK,
		canReveal as canRevealAllocation,
		equalAllocation,
		isValidAllocation,
		settleAllocation,
		STARTING_MONEY,
		selectQuestions,
		totalAllocation
	} from './quiz.js';

	const letters = ['A', 'B', 'C', 'D'];

	let gameQuestions = questions.slice(0, 10);
	let questionIndex = 0;
	let money = STARTING_MONEY;
	let allocations = equalAllocation(money);
	let revealed = false;
	let finished = false;
	let lastResult = /** @type {{ correctIndex: number, kept: number, lost: number } | null} */ (null);

	$: question = gameQuestions[questionIndex];
	$: difficultyLabel = question.difficulty === 1 ? 'Fácil' : question.difficulty === 2 ? 'Media' : 'Difícil';
	$: totalAllocated = totalAllocation(allocations);
	$: canReveal = canRevealAllocation(allocations, money);
	$: invalidAllocation = allocations.some((value) => !isValidAllocation(value));
	$: allocationMessage = invalidAllocation
		? `Usa bloques de ${BET_BLOCK} €: 0 para no apostar o un mínimo de ${BET_BLOCK} €.`
		: totalAllocated === money
			? 'Reparto completo. Ya puedes revelar la respuesta.'
			: totalAllocated > money
				? `Has repartido ${totalAllocated - money} € de más.`
				: `Te faltan ${money - totalAllocated} € por repartir.`;
	$: progress = ((questionIndex + (revealed ? 1 : 0)) / gameQuestions.length) * 100;

	onMount(() => {
		gameQuestions = selectQuestions(questions);
	});

	function setEqualAllocation() {
		if (!revealed && !finished) allocations = equalAllocation(money);
	}

	/** @param {number} index */
	function betAll(index) {
		if (!revealed && !finished) {
			allocations = [0, 1, 2, 3].map((optionIndex) => (optionIndex === index ? money : 0));
		}
	}

	function revealAnswer() {
		if (!canReveal || revealed || finished) return;

		const result = settleAllocation(allocations, money, question.correct);
		lastResult = { correctIndex: question.correct, ...result };
		money = result.kept;
		revealed = true;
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
		allocations = equalAllocation(money);
	}

	function restart() {
		gameQuestions = selectQuestions(questions);
		questionIndex = 0;
		money = STARTING_MONEY;
		allocations = equalAllocation(money);
		revealed = false;
		finished = false;
		lastResult = null;
	}
</script>

<svelte:head>
	<title>Al Tú: reto del dinero · Svelte</title>
	<meta name="description" content="Juego de preguntas en castellano: reparte tu dinero entre cuatro opciones y completa 10 preguntas." />
</svelte:head>

<div class="quiz-page">
	<header class="game-header">
		<div>
			<span class="eyebrow">Al Tú · Reto del dinero</span>
			<h1>¿Cuánto dinero te llevas?</h1>
			<p>
				Empiezas con {STARTING_MONEY} €. Reparte todo entre las cuatro opciones: solo conservas lo
				apostado en la respuesta correcta. Las apuestas son en bloques de {BET_BLOCK} €: 0 para no apostar o un mínimo de {BET_BLOCK} €. Después de {gameQuestions.length} preguntas, te llevas lo que quede.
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

						{#if !revealed}
							<div class="allocation-control">
								<label for={`allocation-${index}`}>Apuesta</label>
								<div class="money-input">
									<input
										id={`allocation-${index}`}
										type="number"
										min="0"
										max={money}
										step={BET_BLOCK}
										bind:value={allocations[index]}
									/>
									<span>€</span>
								</div>
								<button type="button" on:click={() => betAll(index)}>Todo</button>
							</div>
						{:else if index === question.correct}
							<span class="option-result correct-text">Respuesta correcta</span>
						{:else}
							<span class="option-result">Opción incorrecta</span>
						{/if}
					</div>
				{/each}
			</div>

			{#if !revealed}
				<div class="allocation-actions">
					<button class="secondary" type="button" on:click={setEqualAllocation}>
						Reparto equitativo
					</button>
					<p class:error={totalAllocated !== money || invalidAllocation}>{allocationMessage}</p>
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
		max-width: 52rem;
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
		max-width: 42rem;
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

	.options {
		display: grid;
		gap: 0.75rem;
	}

	.option {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: 1rem;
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

	.allocation-control {
		display: flex;
		align-items: center;
		gap: 0.5rem;
	}

	.allocation-control label {
		color: #6b7280;
		font-size: 0.75rem;
		font-weight: 700;
	}

	.money-input {
		display: flex;
		align-items: center;
		gap: 0.25rem;
	}

	.money-input input {
		width: 6.5rem;
		padding: 0.55rem 0.6rem;
		border: 1px solid #cbd5e1;
		border-radius: 0.45rem;
		color: #172033;
		font: inherit;
		font-weight: 700;
	}

	.money-input input:focus {
		border-color: #ff3e00;
		outline: 3px solid rgba(255, 62, 0, 0.15);
	}

	.money-input span {
		color: #6b7280;
		font-weight: 700;
	}

	.allocation-control button,
	.secondary {
		padding: 0.55rem 0.7rem;
		border: 1px solid #cbd5e1;
		border-radius: 0.45rem;
		background: #f8fafc;
		color: #172033;
		font: inherit;
		font-size: 0.78rem;
		font-weight: 700;
		cursor: pointer;
	}

	.option-result {
		flex-shrink: 0;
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
		.allocation-actions {
			flex-direction: column;
		}

		.option {
			align-items: flex-start;
			flex-direction: column;
		}

		.allocation-control {
			width: 100%;
			flex-wrap: wrap;
		}

		.allocation-actions p {
			text-align: left;
		}
	}
</style>
