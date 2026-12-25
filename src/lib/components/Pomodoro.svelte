<script lang="ts">
	import { onDestroy } from 'svelte';

	export let initialMinutes = 25;

	let minutes = initialMinutes;
	let seconds = 0;
	let duration = initialMinutes * 60;
	let running = false;
	let interval: ReturnType<typeof setInterval> | undefined;

	$: remaining = minutes * 60 + seconds;
	$: formattedMinutes = String(minutes).padStart(2, '0');
	$: formattedSeconds = String(seconds).padStart(2, '0');
	$: progress = duration === 0 ? 0 : Math.round(((duration - remaining) / duration) * 100);

	function clearTimer() {
		if (interval) {
			clearInterval(interval);
			interval = undefined;
		}
	}

	function stop() {
		running = false;
		clearTimer();
	}

	function tick() {
		if (minutes === 0 && seconds === 0) {
			stop();
			return;
		}

		if (seconds === 0) {
			minutes -= 1;
			seconds = 59;
		} else {
			seconds -= 1;
		}

		if (minutes === 0 && seconds === 0) stop();
	}

	function toggle() {
		if (running) {
			stop();
			return;
		}

		if (remaining === 0) return;
		running = true;
		interval = setInterval(tick, 1000);
	}

	function reset() {
		stop();
		minutes = initialMinutes;
		seconds = 0;
		duration = initialMinutes * 60;
	}

	function chooseDuration(value: number) {
		stop();
		minutes = value;
		seconds = 0;
		duration = value * 60;
	}

	onDestroy(clearTimer);
</script>

<section class="pomodoro" aria-labelledby="pomodoro-title">
	<div class="tool-heading">
		<span class="tool-icon" aria-hidden="true">⏱️</span>
		<div>
			<p class="eyebrow">Temporizador</p>
			<h2 id="pomodoro-title">Pomodoro</h2>
		</div>
	</div>

	<div class="timer" class:running aria-label="Tiempo restante">
		<span>{formattedMinutes}</span>
		<span class="separator">:</span>
		<span>{formattedSeconds}</span>
	</div>
	<p class="status" aria-live="polite">
		{running ? 'Concentración en curso' : remaining === 0 ? '¡Tiempo completado!' : 'Listo para empezar'}
	</p>

	<div class="progress" aria-hidden="true">
		<span style={`width: ${progress}%`}></span>
	</div>

	<div class="controls">
		<button class="primary" type="button" on:click={toggle} disabled={remaining === 0 && !running}>
			{running ? 'Pausar' : remaining === 0 ? 'Completado' : 'Iniciar'}
		</button>
		<button type="button" on:click={reset}>Reiniciar</button>
	</div>

	<div class="durations" aria-label="Duración del temporizador">
		{#each [15, 25, 50] as value}
			<button
				type="button"
				class:active={duration === value * 60}
				on:click={() => chooseDuration(value)}
			>
				{value} min
			</button>
		{/each}
	</div>
</section>

<style>
	.pomodoro {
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

	.timer {
		display: flex;
		align-items: center;
		justify-content: center;
		gap: 0.35rem;
		margin: 2rem 0 0.5rem;
		color: #172033;
		font-family: var(--font-mono);
		font-size: clamp(3.5rem, 10vw, 5.5rem);
		font-variant-numeric: tabular-nums;
		font-weight: 700;
		letter-spacing: -0.08em;
		line-height: 1;
	}

	.timer.running {
		color: #ff3e00;
	}

	.separator {
		opacity: 0.35;
	}

	.status {
		min-height: 1.5rem;
		margin: 0;
		color: #536078;
		text-align: center;
	}

	.progress {
		overflow: hidden;
		height: 0.45rem;
		margin: 1.5rem 0;
		border-radius: 999px;
		background: #e5e7eb;
	}

	.progress span {
		display: block;
		height: 100%;
		border-radius: inherit;
		background: #ff3e00;
		transition: width 300ms ease;
	}

	.controls,
	.durations {
		display: flex;
		flex-wrap: wrap;
		gap: 0.5rem;
	}

	.controls {
		justify-content: center;
	}

	button {
		padding: 0.65rem 0.9rem;
		border: 1px solid #cbd5e1;
		border-radius: 0.55rem;
		background: white;
		color: #172033;
		font: inherit;
		font-weight: 700;
		cursor: pointer;
	}

	button:hover:not(:disabled) {
		border-color: #ff3e00;
	}

	button.primary {
		border-color: #ff3e00;
		background: #ff3e00;
		color: white;
	}

	button:disabled {
		cursor: default;
		opacity: 0.45;
	}

	.durations {
		justify-content: center;
		margin-top: 1rem;
	}

	.durations button {
		padding: 0.45rem 0.65rem;
		background: transparent;
		color: #536078;
		font-size: 0.8rem;
	}

	.durations button.active {
		border-color: #ff3e00;
		background: rgba(255, 62, 0, 0.08);
		color: #ff3e00;
	}
</style>
