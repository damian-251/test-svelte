<script>
	const features = [
		{
			icon: '⚡',
			title: 'Reactividad',
			text: 'La interfaz se actualiza automáticamente cuando cambia el estado.'
		},
		{
			icon: '🧩',
			title: 'Componentes',
			text: 'Piezas reutilizables que mantienen cada parte de la web organizada.'
		},
		{
			icon: '✍️',
			title: 'Bindings',
			text: 'Conecta los inputs con el estado con una sintaxis muy directa.'
		}
	];

	const demos = [
		{
			href: '/productivity',
			icon: '⏱️',
			title: 'Pomodoro, tareas y compra',
			text: 'Un panel sencillo con temporizador, lista de tareas y lista de la compra.'
		},
		{
			href: '/wordle',
			icon: '🌍',
			title: 'Wordle en castellano',
			text: 'Seis intentos, teclado físico y virtual, y un diccionario de demostración.'
		},
		{
			href: '/sudoku',
			icon: '🧠',
			title: 'Sudoku interactivo',
			text: 'Tres dificultades, conflictos reactivos y control con teclado.'
		},
		{
			href: '/stores',
			icon: '✅',
			title: 'Stores reactivos',
			text: 'Una lista de tareas con stores, filtros y persistencia local.'
		},
		{
			href: '/quiz',
			icon: '💰',
			title: 'Al Tú: reto del dinero',
			text: '500 preguntas, incluidos 200 de videojuegos: arrastra bloques de 50 € y conserva lo que aciertes.'
		}
	];

	let name = '';
	let count = 0;

	$: cleanName = name.trim();
	$: greeting = cleanName ? `Hola, ${cleanName}. La web ya te conoce.` : 'Escribe tu nombre y verás la magia.';
</script>

<svelte:head>
	<title>Svelte en acción</title>
	<meta name="description" content="Una demo interactiva para descubrir las cualidades de Svelte." />
</svelte:head>

<div class="page">
	<section class="hero">
		<div class="hero-copy">
			<span class="eyebrow"><span class="pulse"></span> Demo interactiva · SvelteKit</span>
			<h1>Web sencilla.<br /><span>Svelte potentísima.</span></h1>
			<p>
				Descubre cómo Svelte convierte el estado y la interacción en una interfaz dinámica con
				muy poco código.
			</p>
			<div class="actions">
				<a class="primary" href="#playground">Probar la demo</a>
				<a class="secondary" href="https://svelte.dev" target="_blank" rel="noreferrer">
					Descubrir Svelte ↗
				</a>
			</div>
		</div>

		<div class="playground" id="playground">
			<div class="playground-header">
				<span>playground.svelte</span>
				<span class="live"><span></span> en vivo</span>
			</div>

			<div class="playground-body">
				<label for="name">Tu nombre</label>
				<input id="name" bind:value={name} placeholder="Escribe tu nombre" autocomplete="off" />
				<p class="greeting" aria-live="polite">{greeting}</p>

				<div class="counter-row">
					<div>
						<span class="control-label">Contador reactivo</span>
						<p>Pulsa y observa el resultado.</p>
					</div>
					<div class="counter-controls">
						<button type="button" on:click={() => (count -= 1)} aria-label="Restar uno">−</button>
						<output aria-live="polite">{count}</output>
						<button type="button" on:click={() => (count += 1)} aria-label="Sumar uno">+</button>
					</div>
				</div>

				<div class="reactive-result">
					<span>Resultado reactivo</span>
					<strong>El doble de {count} es {count * 2}</strong>
				</div>
			</div>
		</div>
	</section>

	<section class="features" aria-labelledby="features-title">
		<div class="section-heading">
			<span class="section-number">01</span>
			<div>
				<h2 id="features-title">Menos código. Más dinámica.</h2>
				<p>Tres ideas que hacen que crear interfaces se sienta natural.</p>
			</div>
		</div>

		<div class="feature-grid">
			{#each features as feature}
				<article class="feature-card">
					<span class="feature-icon" aria-hidden="true">{feature.icon}</span>
					<h3>{feature.title}</h3>
					<p>{feature.text}</p>
				</article>
			{/each}
		</div>
	</section>

	<section class="features" aria-labelledby="demos-title">
		<div class="section-heading">
			<span class="section-number">02</span>
			<div>
				<h2 id="demos-title">Juegos y demos</h2>
				<p>Prueba componentes, estado reactivo y stores en proyectos interactivos.</p>
			</div>
		</div>

		<div class="feature-grid">
			{#each demos as demo}
				<a class="feature-card demo-card" href={demo.href}>
					<span class="feature-icon" aria-hidden="true">{demo.icon}</span>
					<h3>{demo.title}</h3>
					<p>{demo.text}</p>
					<span class="demo-link">Abrir →</span>
				</a>
			{/each}
		</div>
	</section>

	<section class="code-section" aria-labelledby="code-title">
		<div class="code-copy">
			<span class="section-number">03</span>
			<h2 id="code-title">El estado manda. La UI sigue.</h2>
			<p>
				Esto es todo lo que necesitas para calcular el doble del contador. Svelte reacciona a
				cada cambio y actualiza la vista.
			</p>
		</div>
		<div class="code-window">
			<div class="code-window-bar">
				<span></span><span></span><span></span>
				<p>+page.svelte</p>
			</div>
			<pre><code><span class="keyword">let</span> count = <span class="number">0</span>;
<span class="keyword">$:</span> double = count * <span class="number">2</span>;

&lt;button on:click=&#123;() =&gt; count += 1&#125;&gt;
  Sumar
&lt;/button&gt;

&lt;p&gt;&#123;double&#125;&lt;/p&gt;</code></pre>
			<div class="code-result">
				<span>double actual</span>
				<strong>{count * 2}</strong>
			</div>
		</div>
	</section>
</div>

<style>
	.page {
		width: 100%;
		max-width: 70rem;
		margin: 0 auto;
		padding: 3rem 0 5rem;
		color: #172033;
	}

	.hero {
		display: grid;
		grid-template-columns: 1.05fr 0.95fr;
		gap: 4rem;
		align-items: center;
		min-height: 32rem;
	}

	.eyebrow {
		display: inline-flex;
		align-items: center;
		gap: 0.5rem;
		padding: 0.45rem 0.8rem;
		border: 1px solid rgba(255, 62, 0, 0.2);
		border-radius: 999px;
		background: rgba(255, 255, 255, 0.55);
		color: #b83200;
		font-size: 0.78rem;
		font-weight: 700;
		letter-spacing: 0.04em;
		text-transform: uppercase;
	}

	.pulse,
	.live span {
		width: 0.45rem;
		height: 0.45rem;
		border-radius: 50%;
		background: #ff3e00;
		box-shadow: 0 0 0 4px rgba(255, 62, 0, 0.12);
	}

	h1 {
		margin: 1.5rem 0 1rem;
		font-size: clamp(2.6rem, 6vw, 4.6rem);
		font-weight: 800;
		line-height: 1.02;
		letter-spacing: -0.055em;
		text-align: left;
	}

	h1 span {
		color: #ff3e00;
	}

	.hero-copy > p {
		max-width: 33rem;
		margin: 0;
		color: #536078;
		font-size: 1.08rem;
		line-height: 1.7;
	}

	.actions {
		display: flex;
		flex-wrap: wrap;
		gap: 0.8rem;
		margin-top: 2rem;
	}

	.actions a {
		display: inline-flex;
		align-items: center;
		justify-content: center;
		min-height: 2.8rem;
		padding: 0 1.2rem;
		border-radius: 0.7rem;
		font-weight: 700;
		text-decoration: none;
		transition: transform 160ms ease, box-shadow 160ms ease;
	}

	.actions a:hover {
		transform: translateY(-2px);
		text-decoration: none;
	}

	.primary {
		background: #ff3e00;
		color: white;
		box-shadow: 0 10px 24px rgba(255, 62, 0, 0.22);
	}

	.secondary {
		border: 1px solid rgba(23, 32, 51, 0.14);
		background: rgba(255, 255, 255, 0.5);
		color: #172033;
	}

	.playground {
		overflow: hidden;
		border: 1px solid rgba(255, 255, 255, 0.08);
		border-radius: 1.25rem;
		background: #111827;
		box-shadow: 0 24px 60px rgba(23, 32, 51, 0.2);
		color: white;
		scroll-margin-top: 2rem;
	}

	.playground-header {
		display: flex;
		align-items: center;
		justify-content: space-between;
		padding: 0.9rem 1.1rem;
		border-bottom: 1px solid rgba(255, 255, 255, 0.08);
		color: #9ca3af;
		font-family: var(--font-mono);
		font-size: 0.78rem;
	}

	.live {
		display: inline-flex;
		align-items: center;
		gap: 0.45rem;
		color: #6ee7b7;
		font-family: var(--font-body);
		font-size: 0.72rem;
		font-weight: 700;
		text-transform: uppercase;
	}

	.live span {
		background: #34d399;
		box-shadow: 0 0 0 4px rgba(52, 211, 153, 0.12);
	}

	.playground-body {
		padding: 1.5rem;
	}

	label,
	.control-label {
		display: block;
		margin-bottom: 0.55rem;
		color: #d1d5db;
		font-size: 0.82rem;
		font-weight: 700;
	}

	input {
		box-sizing: border-box;
		width: 100%;
		padding: 0.85rem 1rem;
		border: 1px solid #374151;
		border-radius: 0.7rem;
		outline: none;
		background: #1f2937;
		color: white;
		font-size: 1rem;
		transition: border-color 160ms ease, box-shadow 160ms ease;
	}

	input::placeholder {
		color: #6b7280;
	}

	input:focus {
		border-color: #ff3e00;
		box-shadow: 0 0 0 3px rgba(255, 62, 0, 0.18);
	}

	.greeting {
		min-height: 1.5rem;
		margin: 0.75rem 0 1.5rem;
		color: #9ca3af;
		font-size: 0.9rem;
	}

	.counter-row {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: 1rem;
		padding-top: 1.25rem;
		border-top: 1px solid rgba(255, 255, 255, 0.08);
	}

	.counter-row p {
		margin: 0;
		color: #6b7280;
		font-size: 0.78rem;
	}

	.counter-controls {
		display: flex;
		align-items: center;
		gap: 0.65rem;
	}

	.counter-controls button {
		display: inline-flex;
		align-items: center;
		justify-content: center;
		width: 2.4rem;
		height: 2.4rem;
		padding: 0;
		border: 1px solid #374151;
		border-radius: 0.65rem;
		background: #1f2937;
		color: white;
		font-size: 1.35rem;
		cursor: pointer;
		transition: background 160ms ease, border-color 160ms ease;
	}

	.counter-controls button:hover {
		border-color: #ff3e00;
		background: #ff3e00;
	}

	.counter-controls output {
		min-width: 2.5rem;
		color: white;
		font-size: 1.5rem;
		font-weight: 800;
		text-align: center;
	}

	.reactive-result {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: 1rem;
		margin-top: 1.5rem;
		padding: 0.9rem 1rem;
		border-radius: 0.7rem;
		background: rgba(255, 62, 0, 0.1);
	}

	.reactive-result span {
		color: #fca5a5;
		font-size: 0.75rem;
		font-weight: 700;
		text-transform: uppercase;
	}

	.reactive-result strong {
		color: #ffb4a2;
		font-size: 0.88rem;
		text-align: right;
	}

	.features {
		padding: 5rem 0;
	}

	.section-heading {
		display: flex;
		align-items: flex-start;
		gap: 1rem;
		margin-bottom: 2rem;
	}

	.section-number {
		color: #ff3e00;
		font-family: var(--font-mono);
		font-size: 0.8rem;
		font-weight: 700;
	}

	.section-heading h2,
	.code-copy h2 {
		margin: 0;
		font-size: clamp(1.7rem, 3vw, 2.3rem);
		font-weight: 800;
		letter-spacing: -0.035em;
		text-align: left;
	}

	.section-heading p,
	.code-copy p {
		margin: 0.55rem 0 0;
		color: #536078;
		line-height: 1.6;
	}

	.feature-grid {
		display: grid;
		grid-template-columns: repeat(3, 1fr);
		gap: 1rem;
	}

	.feature-card {
		padding: 1.5rem;
		border: 1px solid rgba(23, 32, 51, 0.08);
		border-radius: 1rem;
		background: rgba(255, 255, 255, 0.58);
		box-shadow: 0 10px 30px rgba(23, 32, 51, 0.04);
	}

	.feature-icon {
		display: inline-flex;
		align-items: center;
		justify-content: center;
		width: 2.7rem;
		height: 2.7rem;
		border-radius: 0.75rem;
		background: rgba(255, 62, 0, 0.1);
		font-size: 1.25rem;
	}

	.feature-card h3 {
		margin: 1.2rem 0 0.5rem;
		font-size: 1.1rem;
	}

	.feature-card p {
		margin: 0;
		color: #536078;
		font-size: 0.92rem;
		line-height: 1.6;
	}

	.demo-card {
		display: block;
		color: inherit;
		text-decoration: none;
		transition: transform 160ms ease, box-shadow 160ms ease;
	}

	.demo-card:hover {
		color: inherit;
		transform: translateY(-3px);
		box-shadow: 0 16px 36px rgba(23, 32, 51, 0.1);
		text-decoration: none;
	}

	.demo-link {
		display: inline-block;
		margin-top: 1rem;
		color: #ff3e00;
		font-size: 0.85rem;
		font-weight: 800;
	}

	.code-section {
		display: grid;
		grid-template-columns: 0.8fr 1.2fr;
		gap: 3rem;
		align-items: center;
		padding: 2.5rem;
		border-radius: 1.25rem;
		background: rgba(255, 255, 255, 0.58);
	}

	.code-copy .section-number {
		display: block;
		margin-bottom: 0.8rem;
	}

	.code-window {
		overflow: hidden;
		border-radius: 0.9rem;
		background: #111827;
		box-shadow: 0 18px 40px rgba(23, 32, 51, 0.16);
	}

	.code-window-bar {
		display: flex;
		align-items: center;
		gap: 0.4rem;
		padding: 0.75rem 1rem;
		border-bottom: 1px solid rgba(255, 255, 255, 0.08);
	}

	.code-window-bar > span {
		width: 0.55rem;
		height: 0.55rem;
		border-radius: 50%;
		background: #ff5f57;
	}

	.code-window-bar > span:nth-child(2) {
		background: #febc2e;
	}

	.code-window-bar > span:nth-child(3) {
		background: #28c840;
	}

	.code-window-bar p {
		margin: 0 0 0 0.5rem;
		color: #6b7280;
		font-family: var(--font-mono);
		font-size: 0.72rem;
	}

	pre {
		margin: 0;
		padding: 1.25rem;
		background: transparent;
		box-shadow: none;
		color: #d1d5db;
		font-size: 0.82rem;
		line-height: 1.65;
	}

	.keyword {
		color: #c4b5fd;
	}

	.number {
		color: #fdba74;
	}

	.code-result {
		display: flex;
		align-items: center;
		justify-content: space-between;
		padding: 0.85rem 1.25rem;
		border-top: 1px solid rgba(255, 255, 255, 0.08);
		color: #9ca3af;
		font-size: 0.78rem;
	}

	.code-result strong {
		color: #6ee7b7;
		font-size: 1.2rem;
	}

	@media (max-width: 800px) {
		.page {
			padding-top: 2rem;
		}

		.hero,
		.code-section {
			grid-template-columns: 1fr;
			gap: 2rem;
		}

		.hero {
			min-height: auto;
		}

		.feature-grid {
			grid-template-columns: 1fr;
		}

		.features {
			padding: 3.5rem 0;
		}

		.code-section {
			padding: 1.5rem;
		}
	}

	@media (max-width: 480px) {
		h1 {
			font-size: 2.6rem;
		}

		.counter-row,
		.reactive-result {
			align-items: flex-start;
			flex-direction: column;
		}

		.reactive-result strong {
			text-align: left;
		}
	}
</style>
