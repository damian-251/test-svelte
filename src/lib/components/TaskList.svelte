<script lang="ts">
	import { onMount } from 'svelte';
	import { derived, writable } from 'svelte/store';

	interface Todo {
		id: number;
		text: string;
		done: boolean;
	}

	const todos = writable<Todo[]>([]);
	const pendingCount = derived(todos, ($todos) => $todos.filter((todo) => !todo.done).length);
	const completedCount = derived(todos, ($todos) => $todos.filter((todo) => todo.done).length);

	let newTodo = '';
	let filter: 'all' | 'pending' | 'completed' = 'all';
	let filteredTodos: Todo[] = [];

	$: filteredTodos = $todos.filter((todo) => {
		if (filter === 'pending') return !todo.done;
		if (filter === 'completed') return todo.done;
		return true;
	});

	onMount(() => {
		const saved = localStorage.getItem('svelte-productivity-todos');

		if (saved) {
			try {
				const parsed: unknown = JSON.parse(saved);
				if (Array.isArray(parsed)) todos.set(parsed as Todo[]);
			} catch {
				localStorage.removeItem('svelte-productivity-todos');
			}
		}

		return todos.subscribe((value) => {
			localStorage.setItem('svelte-productivity-todos', JSON.stringify(value));
		});
	});

	function addTodo() {
		const text = newTodo.trim();
		if (!text) return;

		todos.update((items) => [...items, { id: Date.now(), text, done: false }]);
		newTodo = '';
	}

	function toggleTodo(id: number) {
		todos.update((items) =>
			items.map((todo) => (todo.id === id ? { ...todo, done: !todo.done } : todo))
		);
	}

	function removeTodo(id: number) {
		todos.update((items) => items.filter((todo) => todo.id !== id));
	}

	function clearCompleted() {
		todos.update((items) => items.filter((todo) => !todo.done));
	}
</script>

<section class="task-list" aria-labelledby="tasks-title">
	<div class="tool-heading">
		<span class="tool-icon" aria-hidden="true">✅</span>
		<div>
			<p class="eyebrow">Stores reactivos</p>
			<h2 id="tasks-title">Lista de tareas</h2>
		</div>
	</div>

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
		<button type="button" class:active={filter === 'all'} on:click={() => (filter = 'all')}>
			Todas
		</button>
		<button type="button" class:active={filter === 'pending'} on:click={() => (filter = 'pending')}>
			Pendientes
		</button>
		<button type="button" class:active={filter === 'completed'} on:click={() => (filter = 'completed')}>
			Completadas
		</button>
	</div>

	<ul>
		{#each filteredTodos as todo (todo.id)}
			<li class:done={todo.done}>
				<label>
					<input type="checkbox" checked={todo.done} on:change={() => toggleTodo(todo.id)} />
					<span>{todo.text}</span>
				</label>
				<button type="button" on:click={() => removeTodo(todo.id)} aria-label={`Eliminar ${todo.text}`}>
					×
				</button>
			</li>
		{:else}
			<li class="empty">No hay tareas en esta vista.</li>
		{/each}
	</ul>

	{#if $completedCount > 0}
		<button class="clear" type="button" on:click={clearCompleted}>Limpiar completadas</button>
	{/if}
	<p class="hint">Se guardan automáticamente en este navegador.</p>
</section>

<style>
	.task-list {
		height: 100%;
		padding: 1.5rem;
		border: 1px solid rgba(23, 32, 51, 0.08);
		border-radius: 1rem;
		background: rgba(255, 255, 255, 0.72);
		box-shadow: 0 10px 30px rgba(23, 32, 51, 0.04);
	}

	.tool-heading {
		display: flex;
		align-items: center;
		gap: 0.75rem;
	}

	.tool-icon {
		display: inline-flex;
		align-items: center;
		justify-content: center;
		width: 2.7rem;
		height: 2.7rem;
		border-radius: 0.75rem;
		background: rgba(255, 62, 0, 0.1);
		font-size: 1.25rem;
	}

	.eyebrow {
		margin: 0;
		color: #ff3e00;
		font-size: 0.7rem;
		font-weight: 800;
		letter-spacing: 0.08em;
		text-transform: uppercase;
	}

	h2 {
		margin: 0.15rem 0 0;
		font-size: 1.35rem;
		font-weight: 800;
	}

	.stats {
		display: flex;
		gap: 0.5rem;
		margin: 1.25rem 0;
	}

	.stats span {
		padding: 0.45rem 0.65rem;
		border-radius: 0.55rem;
		background: #f1f5f9;
		color: #536078;
		font-size: 0.78rem;
	}

	.stats strong {
		color: #ff3e00;
	}

	form {
		padding: 1rem;
		border-radius: 0.75rem;
		background: #f8fafc;
	}

	label {
		display: block;
		margin-bottom: 0.45rem;
		font-size: 0.8rem;
		font-weight: 700;
	}

	.input-row {
		display: flex;
		gap: 0.5rem;
	}

	input {
		min-width: 0;
		flex: 1;
		padding: 0.65rem 0.75rem;
		border: 1px solid #cbd5e1;
		border-radius: 0.5rem;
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
		border-radius: 0.5rem;
		font: inherit;
		font-weight: 700;
		cursor: pointer;
	}

	.input-row button {
		padding: 0 0.85rem;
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
		gap: 0.4rem;
		margin: 1rem 0;
	}

	.filters button {
		padding: 0.45rem 0.65rem;
		border: 1px solid #cbd5e1;
		background: transparent;
		color: #536078;
		font-size: 0.78rem;
	}

	.filters button.active {
		border-color: #ff3e00;
		background: #ff3e00;
		color: white;
	}

	ul {
		display: grid;
		gap: 0.45rem;
		max-height: 16rem;
		margin: 0;
		padding: 0;
		overflow-y: auto;
		list-style: none;
	}

	li {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: 0.5rem;
		padding: 0.6rem 0.7rem;
		border: 1px solid #e2e8f0;
		border-radius: 0.55rem;
		background: white;
	}

	li label {
		display: flex;
		align-items: center;
		gap: 0.55rem;
		margin: 0;
		cursor: pointer;
	}

	li input {
		flex: none;
		width: 1rem;
		height: 1rem;
		accent-color: #ff3e00;
	}

	li.done span {
		color: #6b7280;
		text-decoration: line-through;
	}

	li > button {
		width: 1.8rem;
		height: 1.8rem;
		background: transparent;
		color: #6b7280;
		font-size: 1.2rem;
	}

	li > button:hover {
		background: #fee2e2;
		color: #b91c1c;
	}

	li.empty {
		justify-content: center;
		color: #6b7280;
	}

	.clear {
		margin-top: 0.85rem;
		padding: 0.5rem 0.7rem;
		background: #e5e7eb;
		color: #172033;
		font-size: 0.8rem;
	}

	.hint {
		margin: 0.85rem 0 0;
		color: #6b7280;
		font-size: 0.75rem;
		text-align: center;
	}

	@media (max-width: 480px) {
		.input-row {
			flex-direction: column;
		}

		.input-row button {
			padding: 0.65rem;
		}
	}
</style>
