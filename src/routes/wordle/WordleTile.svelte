<script>
	export let letter = '';
	export let state = 'empty';
	export let selected = false;
</script>

<div
	class="tile"
	class:exact={state === 'exact'}
	class:present={state === 'present'}
	class:missing={state === 'missing'}
	class:selected
>
	<span>{letter}</span>
	<span class="visually-hidden">
		{state === 'exact' ? 'letra correcta' : state === 'present' ? 'letra presente' : state === 'missing' ? 'letra ausente' : 'casilla vacía'}
	</span>
</div>

<style>
	.tile {
		display: flex;
		align-items: center;
		justify-content: center;
		aspect-ratio: 1;
		border: 2px solid #d1d5db;
		border-radius: 0.45rem;
		background: rgba(255, 255, 255, 0.75);
		color: #172033;
		font-size: clamp(1.25rem, 5vw, 2rem);
		font-weight: 800;
		text-transform: uppercase;
		transition: background 160ms ease, border-color 160ms ease, color 160ms ease;
	}

	.tile.selected {
		border-color: #ff3e00;
		box-shadow: 0 0 0 2px rgba(255, 62, 0, 0.15);
	}

	.tile.exact {
		border-color: #16a34a;
		background: #16a34a;
		color: white;
	}

	.tile.present {
		border-color: #d97706;
		background: #d97706;
		color: white;
	}

	.tile.missing {
		border-color: #6b7280;
		background: #6b7280;
		color: white;
	}
</style>
