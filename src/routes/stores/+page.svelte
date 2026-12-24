<script>
	import { onMount } from 'svelte';
	import { completedCount, pendingCount, todos } from './stores.js';

	let newTodo = '';
	let filter = 'all';

	$: filteredTodos = $todos.filter((todo) => {
		if (filter === 'pending') return !todo.done;
		if (filter === 'completed') return todo.done;
		return true;
	});

	onMount(() => {
		const saved = localStorage.getItem('svelte-demo-todos');

		if (saved) {
			try {
				const parsed = JSON.parse(saved);
				if (Array.isArray(parsed)) todos.set(parsed);
			} catch {
				localStorage.removeItem('svelte-demo-todos');
			}
		}

		return todos.subscribe((value) => {
			localStorage.setItem('svelte-demo-todos', JSON.stringify(value));
		});
	});

	function addTodo() {
		const text = newTodo.trim();
		if (!text) return;

		todos.update((items) => [...items, { id: Date.now(), text, done: false }]);
		newTodo = '';
	}

	/** @param {number} id */
	function toggleTodo(id) {
		todos.update((items) =>
			items.map((todo) => (todo.id === id ? { ...todo, done: !todo.done } : todo))
		);
	}

	/** @param {number} id */
	function removeTodo(id) {
		todos.update((items) => items.filter((todo) => todo.id !== id));
	}

	function clearCompleted() {
		todos.update((items) => items.filter((todo) => !todo.done));
	}
</script>

<svelte:head>
	<title>Stores reactivos · Svelte</title>
	<meta name="description" content="Lista de tareas con stores reactivos de Svelte y persistencia local." />
</svelte:head>

<div class="stores-page">
	<header class="game-header">
		<div>
			<span class="eyebrow">Stores reactivos</span>
			<h1>Lista de tareas</h1>
			<p>Una demo de stores, deriva de estado y persistencia en el navegador.</p>
		</div>
		<a href="/">← Volver</a>
	</header>

	<div class="stats" aria-live="polite">
		<span><strong>{$pendingCount}</strong> pendientes</span>
		<span><strong>{$completedCount}</strong> completadas</span>
	</div>

	<form on:submit|preventDefault={addTodo}>
		<label for="new-todo">Nueva tarea</label>
		<div class="input-row">
			<input id="new-todo" bind:value={newTodo} placeholder="¿Qué tienes que hacer?" />
			<button type="submit" disabled={!newTodo.trim()}>Añadir</button>
		</div>
	</form>

	<div class="filters" aria-label="Filtrar tareas">
		<button type="button" class:active={filter === 'all'} on:click={() => (filter = 'all')}>Todas</button>
		<button type="button" class:active={filter === 'pending'} on:click={() => (filter = 'pending')}>
			Pendientes
		</button>
		<button type="button" class:active={filter === 'completed'} on:click={() => (filter = 'completed')}>
			Completadas
		</button>
	</div>

	<ul class="todo-list">
		{#each filteredTodos as todo (todo.id)}
			<li class:done={todo.done}>
				<label>
					<input type="checkbox" checked={todo.done} on:change={() => toggleTodo(todo.id)} />
					<span>{todo.text}</span>
				</label>
				<button type="button" on:click={() => removeTodo(todo.id)} aria-label={`Eliminar ${todo.text}`}>×</button>
			</li>
		{:else}
			<li class="empty">No hay tareas en esta vista.</li>
		{/each}
	</ul>

	{#if $completedCount > 0}
		<button class="clear" type="button" on:click={clearCompleted}>Limpiar completadas</button>
	{/if}

	<p class="hint">Los cambios se guardan automáticamente en este navegador.</p>
</div>

<style>
	.stores-page {
		width: 100%;
		max-width: 42rem;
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

	.stats {
		display: flex;
		gap: 1rem;
		margin-bottom: 1.5rem;
	}

	.stats span {
		padding: 0.65rem 0.9rem;
		border-radius: 0.65rem;
		background: rgba(255, 255, 255, 0.65);
		color: #536078;
		font-size: 0.85rem;
	}

	.stats strong {
		color: #ff3e00;
		font-size: 1.2rem;
	}

	form {
		padding: 1.25rem;
		border: 1px solid rgba(23, 32, 51, 0.08);
		border-radius: 1rem;
		background: rgba(255, 255, 255, 0.65);
	}

	label {
		display: block;
		margin-bottom: 0.5rem;
		font-size: 0.85rem;
		font-weight: 700;
	}

	.input-row {
		display: flex;
		gap: 0.5rem;
	}

	input {
		min-width: 0;
		flex: 1;
		padding: 0.75rem 0.9rem;
		border: 1px solid #cbd5e1;
		border-radius: 0.55rem;
		background: white;
		color: #172033;
		font: inherit;
	}

	input:focus {
		border-color: #ff3e00;
		outline: 3px solid rgba(255, 62, 0, 0.15);
	}

	button {
		border: 0;
		border-radius: 0.55rem;
		font: inherit;
		font-weight: 700;
		cursor: pointer;
	}

	.input-row button {
		padding: 0 1rem;
		background: #ff3e00;
		color: white;
	}

	.input-row button:disabled {
		cursor: default;
		opacity: 0.4;
	}

	.filters {
		display: flex;
		flex-wrap: wrap;
		gap: 0.5rem;
		margin: 1.25rem 0;
	}

	.filters button {
		padding: 0.5rem 0.8rem;
		border: 1px solid #cbd5e1;
		background: rgba(255, 255, 255, 0.65);
		color: #172033;
	}

	.filters button.active {
		border-color: #ff3e00;
		background: #ff3e00;
		color: white;
	}

	.todo-list {
		display: grid;
		gap: 0.5rem;
		margin: 0;
		padding: 0;
		list-style: none;
	}

	.todo-list li {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: 0.75rem;
		padding: 0.75rem 0.9rem;
		border: 1px solid rgba(23, 32, 51, 0.08);
		border-radius: 0.65rem;
		background: rgba(255, 255, 255, 0.65);
	}

	.todo-list li label {
		display: flex;
		align-items: center;
		gap: 0.65rem;
		margin: 0;
		cursor: pointer;
	}

	.todo-list li input {
		flex: none;
		width: 1.1rem;
		height: 1.1rem;
		accent-color: #ff3e00;
	}

	.todo-list li.done span {
		color: #6b7280;
		text-decoration: line-through;
	}

	.todo-list li > button {
		width: 2rem;
		height: 2rem;
		background: transparent;
		color: #6b7280;
		font-size: 1.3rem;
	}

	.todo-list li > button:hover {
		background: #fee2e2;
		color: #b91c1c;
	}

	.todo-list li.empty {
		justify-content: center;
		color: #6b7280;
	}

	.clear {
		margin-top: 1rem;
		padding: 0.6rem 0.9rem;
		background: #e5e7eb;
		color: #172033;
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

		.input-row {
			flex-direction: column;
		}

		.input-row button {
			padding: 0.75rem;
		}
	}
</style>
