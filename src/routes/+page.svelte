<script lang="ts">
	import H3Map from '$lib/components/H3Map.svelte';
	import { computeKRing, type H3Cell } from '$lib/h3';

	let latitude = $state('14.5995');
	let longitude = $state('120.9842');
	let resolution = $state(9);
	let kRing = $state(2);
	let apiKey = $state('');
	let error = $state<string | null>(null);

	let cells = $state<H3Cell[]>([]);
	let centerIndex = $state<string | null>(null);
	let selectedIndex = $state<string | null>(null);

	const selectedCell = $derived(cells.find((cell) => cell.index === selectedIndex) ?? null);

	function visualize() {
		error = null;
		selectedIndex = null;

		const lat = Number.parseFloat(latitude);
		const lng = Number.parseFloat(longitude);

		if (Number.isNaN(lat) || lat < -90 || lat > 90) {
			error = 'Latitude must be a number between -90 and 90.';
			return;
		}

		if (Number.isNaN(lng) || lng < -180 || lng > 180) {
			error = 'Longitude must be a number between -180 and 180.';
			return;
		}

		if (!Number.isInteger(resolution) || resolution < 0 || resolution > 15) {
			error = 'Resolution must be an integer between 0 and 15.';
			return;
		}

		if (!Number.isInteger(kRing) || kRing < 0 || kRing > 20) {
			error = 'K-ring must be an integer between 0 and 20.';
			return;
		}

		try {
			const result = computeKRing(lat, lng, resolution, kRing);
			cells = result.cells;
			centerIndex = result.centerIndex;
		} catch (visualizeError) {
			error =
				visualizeError instanceof Error
					? visualizeError.message
					: 'Failed to compute H3 cells.';
			cells = [];
			centerIndex = null;
		}
	}

	function selectCell(index: string) {
		selectedIndex = index;
	}

	function copyIndex() {
		if (!selectedCell) return;
		navigator.clipboard.writeText(selectedCell.index);
	}

	function copyCoordinates() {
		if (!selectedCell) return;
		const text = `${selectedCell.center.lat.toFixed(6)}, ${selectedCell.center.lng.toFixed(6)}`;
		navigator.clipboard.writeText(text);
	}
</script>

<svelte:head>
	<title>H3 Cell Visualizer</title>
</svelte:head>

<div class="app">
	<aside class="sidebar">
		<header class="header">
			<h1>H3 Visualizer</h1>
			<p>Explore Uber <a href="https://h3geo.org/" target="_blank" rel="noreferrer">H3</a> cells with k-ring disks on a map.</p>
		</header>

		<label class="api-key-field">
			<span>Google Maps API key</span>
			<input
				type="password"
				bind:value={apiKey}
				autocomplete="off"
				spellcheck="false"
				placeholder="Enter your API key"
			/>
		</label>

		<form
			class="controls"
			onsubmit={(event) => {
				event.preventDefault();
				visualize();
			}}
		>
			<label>
				<span>Latitude</span>
				<input type="text" bind:value={latitude} placeholder="14.5995" />
			</label>

			<label>
				<span>Longitude</span>
				<input type="text" bind:value={longitude} placeholder="120.9842" />
			</label>

			<label>
				<span>Resolution (0–15)</span>
				<input type="number" min="0" max="15" bind:value={resolution} />
			</label>

			<label>
				<span>K-ring</span>
				<input type="number" min="0" max="20" bind:value={kRing} />
			</label>

			<button type="submit">Visualize</button>
		</form>

		{#if error}
			<div class="message error">{error}</div>
		{/if}

		{#if cells.length > 0}
			<div class="stats">
				<strong>{cells.length}</strong> cells · center <code>{centerIndex}</code>
			</div>
		{/if}

		<section class="cell-info">
			<h2>Selected cell</h2>
			{#if selectedCell}
				<dl>
					<div>
						<dt>Resolution</dt>
						<dd>{selectedCell.resolution}</dd>
					</div>
					<div>
						<dt>H3 index</dt>
						<dd class="mono">
							{selectedCell.index}
							<button type="button" class="copy" onclick={copyIndex}>Copy</button>
						</dd>
					</div>
					<div>
						<dt>Center coordinates</dt>
						<dd class="mono">
							{selectedCell.center.lat.toFixed(6)}, {selectedCell.center.lng.toFixed(6)}
							<button type="button" class="copy" onclick={copyCoordinates}>Copy</button>
						</dd>
					</div>
				</dl>
			{:else}
				<p class="hint">Click a hexagon on the map to inspect its H3 index and coordinates.</p>
			{/if}
		</section>

		<footer class="legend">
			<span><i class="swatch center"></i> Center cell</span>
			<span><i class="swatch ring"></i> K-ring cells</span>
			<span><i class="swatch selected"></i> Selected</span>
		</footer>
	</aside>

	<H3Map
		{apiKey}
		{cells}
		{centerIndex}
		{selectedIndex}
		centerLat={Number.parseFloat(latitude) || 14.5995}
		centerLng={Number.parseFloat(longitude) || 120.9842}
		onSelect={selectCell}
	/>
</div>

<style>
	.app {
		display: flex;
		height: 100vh;
		background: #0f172a;
		color: #e2e8f0;
	}

	.sidebar {
		width: min(360px, 100%);
		flex-shrink: 0;
		display: flex;
		flex-direction: column;
		gap: 1rem;
		padding: 1.25rem;
		background: #111827;
		border-right: 1px solid #1f2937;
		overflow-y: auto;
	}

	.header h1 {
		margin: 0 0 0.35rem;
		font-size: 1.35rem;
	}

	.header p {
		margin: 0;
		font-size: 0.9rem;
		color: #94a3b8;
		line-height: 1.45;
	}

	.header a {
		color: #60a5fa;
	}

	.controls {
		display: grid;
		gap: 0.85rem;
	}

	.api-key-field {
		display: grid;
		gap: 0.35rem;
		font-size: 0.85rem;
		color: #cbd5e1;
	}

	label {
		display: grid;
		gap: 0.35rem;
		font-size: 0.85rem;
		color: #cbd5e1;
	}

	input {
		width: 100%;
		padding: 0.55rem 0.65rem;
		border: 1px solid #334155;
		border-radius: 0.5rem;
		background: #0f172a;
		color: #f8fafc;
		font: inherit;
	}

	input:focus {
		outline: 2px solid #3b82f6;
		outline-offset: 1px;
	}

	button[type='submit'] {
		margin-top: 0.25rem;
		padding: 0.65rem 1rem;
		border: none;
		border-radius: 0.5rem;
		background: #2563eb;
		color: white;
		font-weight: 600;
		cursor: pointer;
	}

	button[type='submit']:hover {
		background: #1d4ed8;
	}

	.message {
		padding: 0.75rem;
		border-radius: 0.5rem;
		font-size: 0.85rem;
	}

	.message.error {
		background: #450a0a;
		color: #fecaca;
		border: 1px solid #7f1d1d;
	}

	.stats {
		font-size: 0.85rem;
		color: #94a3b8;
	}

	.stats code {
		font-size: 0.75rem;
		word-break: break-all;
	}

	.cell-info {
		flex: 1;
		padding: 1rem;
		border-radius: 0.75rem;
		background: #0f172a;
		border: 1px solid #1e293b;
	}

	.cell-info h2 {
		margin: 0 0 0.75rem;
		font-size: 0.95rem;
	}

	dl {
		margin: 0;
		display: grid;
		gap: 0.85rem;
	}

	dt {
		font-size: 0.75rem;
		text-transform: uppercase;
		letter-spacing: 0.04em;
		color: #64748b;
		margin-bottom: 0.2rem;
	}

	dd {
		margin: 0;
		font-size: 0.9rem;
	}

	.mono {
		font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
		font-size: 0.8rem;
		word-break: break-all;
	}

	.copy {
		display: inline-block;
		margin-top: 0.35rem;
		padding: 0.2rem 0.5rem;
		border: 1px solid #334155;
		border-radius: 0.35rem;
		background: transparent;
		color: #cbd5e1;
		font-size: 0.75rem;
		cursor: pointer;
	}

	.hint {
		margin: 0;
		font-size: 0.85rem;
		color: #64748b;
		line-height: 1.5;
	}

	.legend {
		display: flex;
		flex-wrap: wrap;
		gap: 0.65rem 1rem;
		font-size: 0.75rem;
		color: #94a3b8;
	}

	.swatch {
		display: inline-block;
		width: 0.75rem;
		height: 0.75rem;
		border-radius: 0.15rem;
		margin-right: 0.35rem;
		vertical-align: middle;
	}

	.swatch.center {
		background: #3b82f6;
	}

	.swatch.ring {
		background: #22c55e;
	}

	.swatch.selected {
		background: #f59e0b;
	}

	@media (max-width: 768px) {
		.app {
			flex-direction: column;
		}

		.sidebar {
			width: 100%;
			max-height: 45vh;
		}
	}
</style>
