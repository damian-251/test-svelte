<script lang="ts">
	import Pomodoro from '$lib/components/Pomodoro.svelte';
	import ShoppingList from '$lib/components/ShoppingList.svelte';
	import TaskList from '$lib/components/TaskList.svelte';

	const features = [
		{
			icon: '⚡',
			title: 'Reactividad',
			text: 'El temporizador, los contadores y las listas se actualizan solos.'
		},
		{
			icon: '🧩',
			title: 'Componentes',
			text: 'Cada herramienta es una pieza reutilizable e independiente.'
		},
		{
			icon: '✍️',
			title: 'Bindings',
			text: 'Los formularios conectan los inputs con el estado con poco código.'
		},
		{
			icon: '💾',
			title: 'Persistencia',
			text: 'Tareas y productos se guardan en el navegador entre visitas.'
		}
	];
</script>

<svelte:head>
	<title>Panel de productividad · Svelte</title>
	<meta
		name="description"
		content="Pomodoro, lista de tareas y lista de la compra con SvelteKit."
	/>
</svelte:head>

<div class="dashboard">
	<header class="hero">
		<div>
			<span class="eyebrow">Demo interactiva · SvelteKit</span>
			<h1>Tu día, <span>en orden.</span></h1>
			<p>Un panel sencillo para concentrarte, organizar tareas y no olvidar la compra.</p>
		</div>
		<nav aria-label="Herramientas">
			<a href="#pomodoro">Pomodoro</a>
			<a href="#tareas">Tareas</a>
			<a href="#compra">Compra</a>
		</nav>
	</header>

	<section class="features" aria-label="Features de Svelte">
		{#each features as feature}
			<article>
				<span aria-hidden="true">{feature.icon}</span>
				<div>
					<h2>{feature.title}</h2>
					<p>{feature.text}</p>
				</div>
			</article>
		{/each}
	</section>

	<div class="tools">
		<div id="pomodoro" class="tool tool-wide">
			<Pomodoro />
		</div>
		<div id="tareas" class="tool">
			<TaskList />
		</div>
		<div id="compra" class="tool">
			<ShoppingList />
		</div>
	</div>

	<a class="back" href="/">← Volver a las demos</a>
</div>

<style>
	.dashboard {
		width: 100%;
		max-width: 70rem;
		margin: 0 auto;
		padding: 2rem 0 4rem;
		color: #172033;
	}

	.hero {
		display: flex;
		align-items: flex-end;
		justify-content: space-between;
		gap: 2rem;
		padding: 2rem 0 3rem;
	}

	.eyebrow {
		color: #ff3e00;
		font-size: 0.75rem;
		font-weight: 800;
		letter-spacing: 0.08em;
		text-transform: uppercase;
	}

	h1 {
		margin: 0.75rem 0;
		font-size: clamp(2.5rem, 7vw, 4.5rem);
		font-weight: 800;
		letter-spacing: -0.055em;
		line-height: 1;
		text-align: left;
	}

	h1 span {
		color: #ff3e00;
	}

	.hero p {
		max-width: 36rem;
		margin: 0;
		color: #536078;
		font-size: 1.05rem;
	}

	nav {
		display: flex;
		flex-wrap: wrap;
		gap: 0.5rem;
	}

	nav a {
		padding: 0.55rem 0.75rem;
		border: 1px solid rgba(23, 32, 51, 0.12);
		border-radius: 999px;
		background: rgba(255, 255, 255, 0.55);
		color: #172033;
		font-size: 0.8rem;
		font-weight: 700;
	}

	nav a:hover {
		border-color: #ff3e00;
		color: #ff3e00;
		text-decoration: none;
	}

	.features {
		display: grid;
		grid-template-columns: repeat(4, 1fr);
		gap: 0.75rem;
		margin-bottom: 2rem;
	}

	.features article {
		display: flex;
		gap: 0.65rem;
		padding: 1rem;
		border: 1px solid rgba(23, 32, 51, 0.08);
		border-radius: 0.8rem;
		background: rgba(255, 255, 255, 0.5);
	}

	.features article > span {
		font-size: 1.2rem;
	}

	.features h2 {
		margin: 0;
		font-size: 0.9rem;
		font-weight: 800;
	}

	.features p {
		margin: 0.3rem 0 0;
		color: #536078;
		font-size: 0.78rem;
		line-height: 1.45;
	}

	.tools {
		display: grid;
		grid-template-columns: repeat(2, minmax(0, 1fr));
		gap: 1rem;
		align-items: start;
	}

	.tool {
		scroll-margin-top: 1rem;
	}

	.tool-wide {
		grid-column: 1 / -1;
	}

	.back {
		display: inline-block;
		margin-top: 2rem;
		font-weight: 700;
	}

	@media (max-width: 900px) {
		.features {
			grid-template-columns: repeat(2, 1fr);
		}
	}

	@media (max-width: 700px) {
		.hero {
			align-items: flex-start;
			flex-direction: column;
			gap: 1.5rem;
		}

		.tools {
			grid-template-columns: 1fr;
		}

		.tool-wide {
			grid-column: auto;
		}
	}

	@media (max-width: 480px) {
		.features {
			grid-template-columns: 1fr;
		}
	}
</style>
