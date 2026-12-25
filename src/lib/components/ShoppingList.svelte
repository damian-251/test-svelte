<script lang="ts">
	import { onMount } from 'svelte';

	interface ShoppingItem {
		id: number;
		name: string;
		quantity: string;
		bought: boolean;
	}

	let items: ShoppingItem[] = [];
	let name = '';
	let quantity = '1';
	let mounted = false;
	let pendingCount = 0;
	let boughtCount = 0;

	$: pendingCount = items.filter((item) => !item.bought).length;
	$: boughtCount = items.length - pendingCount;
	$: if (mounted) {
		localStorage.setItem('svelte-productivity-shopping', JSON.stringify(items));
	}

	onMount(() => {
		const saved = localStorage.getItem('svelte-productivity-shopping');

		if (saved) {
			try {
				const parsed: unknown = JSON.parse(saved);
				if (Array.isArray(parsed)) items = parsed as ShoppingItem[];
			} catch {
				localStorage.removeItem('svelte-productivity-shopping');
			}
		}

		mounted = true;
	});

	function addItem() {
		const itemName = name.trim();
		if (!itemName) return;

		items = [
			...items,
			{ id: Date.now(), name: itemName, quantity: quantity.trim() || '1', bought: false }
		];
		name = '';
		quantity = '1';
	}

	function toggleItem(id: number) {
		items = items.map((item) => (item.id === id ? { ...item, bought: !item.bought } : item));
	}

	function removeItem(id: number) {
		items = items.filter((item) => item.id !== id);
	}

	function clearBought() {
		items = items.filter((item) => !item.bought);
	}
</script>

<section class="shopping-list" aria-labelledby="shopping-title">
	<div class="tool-heading">
		<span class="tool-icon" aria-hidden="true">🛒</span>
		<div>
			<p class="eyebrow">Estado local</p>
			<h2 id="shopping-title">Lista de la compra</h2>
		</div>
	</div>

	<div class="stats" aria-live="polite">
		<span><strong>{pendingCount}</strong> por comprar</span>
		<span><strong>{boughtCount}</strong> en el carro</span>
	</div>

	<form on:submit|preventDefault={addItem}>
		<div class="input-row">
			<label class="sr-only" for="shopping-name">Producto</label>
			<input id="shopping-name" bind:value={name} placeholder="Producto" />
			<label class="sr-only" for="shopping-quantity">Cantidad</label>
			<input id="shopping-quantity" bind:value={quantity} placeholder="Cantidad" />
			<button type="submit" disabled={!name.trim()}>Añadir</button>
		</div>
	</form>

	<ul>
		{#each items as item (item.id)}
			<li class:bought={item.bought}>
				<label>
					<input type="checkbox" checked={item.bought} on:change={() => toggleItem(item.id)} />
					<span>{item.name}</span>
					<small>{item.quantity}</small>
				</label>
				<button type="button" on:click={() => removeItem(item.id)} aria-label={`Eliminar ${item.name}`}>
					×
				</button>
			</li>
		{:else}
			<li class="empty">La lista está vacía. ¡Añade tu primer producto!</li>
		{/each}
	</ul>

	{#if boughtCount > 0}
		<button class="clear" type="button" on:click={clearBought}>Quitar comprados</button>
	{/if}
	<p class="hint">Tus productos se conservan al recargar la página.</p>
</section>

<style>
	.shopping-list {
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

	.input-row {
		display: grid;
		grid-template-columns: 1fr 5rem auto;
		gap: 0.5rem;
	}

	input {
		min-width: 0;
		width: 100%;
		box-sizing: border-box;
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

	.sr-only {
		position: absolute;
		width: 1px;
		height: 1px;
		padding: 0;
		margin: -1px;
		overflow: hidden;
		clip: rect(0, 0, 0, 0);
		white-space: nowrap;
		border: 0;
	}

	ul {
		display: grid;
		gap: 0.45rem;
		max-height: 16rem;
		margin: 1rem 0 0;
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
		cursor: pointer;
	}

	li input {
		flex: none;
		width: 1rem;
		height: 1rem;
		accent-color: #ff3e00;
	}

	li small {
		color: #6b7280;
	}

	li.bought span,
	li.bought small {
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
		text-align: center;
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
			grid-template-columns: 1fr 5rem;
		}

		.input-row button {
			grid-column: 1 / -1;
			padding: 0.65rem;
		}
	}
</style>
