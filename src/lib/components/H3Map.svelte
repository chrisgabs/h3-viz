<script lang="ts">
	import { tick } from 'svelte';
	import { setOptions, importLibrary } from '@googlemaps/js-api-loader';
	import type { H3Cell } from '$lib/h3';

	interface Props {
		apiKey: string;
		cells: H3Cell[];
		centerIndex: string | null;
		selectedIndex: string | null;
		centerLat: number;
		centerLng: number;
		onSelect: (index: string) => void;
	}

	let {
		apiKey,
		cells,
		centerIndex,
		selectedIndex,
		centerLat,
		centerLng,
		onSelect
	}: Props = $props();

	let mapContainer = $state<HTMLDivElement | undefined>();
	let map = $state<google.maps.Map | null>(null);
	let mapReady = $state(false);
	let loadError = $state<string | null>(null);
	let initializedKey = $state('');

	const polygons = new Map<string, google.maps.Polygon>();

	function getPolygonStyle(index: string) {
		const isCenter = index === centerIndex;
		const isSelected = index === selectedIndex;

		if (isSelected) {
			return {
				fillColor: '#f59e0b',
				fillOpacity: 0.45,
				strokeColor: '#d97706',
				strokeWeight: 3
			};
		}

		if (isCenter) {
			return {
				fillColor: '#3b82f6',
				fillOpacity: 0.35,
				strokeColor: '#2563eb',
				strokeWeight: 2
			};
		}

		return {
			fillColor: '#22c55e',
			fillOpacity: 0.25,
			strokeColor: '#16a34a',
			strokeWeight: 1.5
		};
	}

	function clearPolygons() {
		for (const polygon of polygons.values()) {
			polygon.setMap(null);
		}
		polygons.clear();
	}

	function fitMapToCells(cellList: H3Cell[]) {
		if (!map || cellList.length === 0) return;

		const bounds = new google.maps.LatLngBounds();
		for (const cell of cellList) {
			for (const point of cell.boundary) {
				bounds.extend(point);
			}
		}
		map.fitBounds(bounds, 48);
	}

	function syncPolygons(cellList: H3Cell[]) {
		if (!map) return;

		const nextIndices = new Set(cellList.map((cell) => cell.index));

		for (const [index, polygon] of polygons) {
			if (!nextIndices.has(index)) {
				polygon.setMap(null);
				polygons.delete(index);
			}
		}

		for (const cell of cellList) {
			const style = getPolygonStyle(cell.index);
			const existing = polygons.get(cell.index);

			if (existing) {
				existing.setOptions({
					paths: cell.boundary,
					...style
				});
				continue;
			}

			const polygon = new google.maps.Polygon({
				paths: cell.boundary,
				map,
				clickable: true,
				...style
			});

			polygon.addListener('click', () => onSelect(cell.index));
			polygons.set(cell.index, polygon);
		}
	}

	function isValidMapContainer(
		container: HTMLDivElement | undefined
	): container is HTMLDivElement {
		return container instanceof HTMLElement && container.isConnected;
	}

	async function initializeMap(key: string) {
		if (!isValidMapContainer(mapContainer)) return;

		try {
			loadError = null;
			await tick();

			if (!isValidMapContainer(mapContainer)) return;

			setOptions({ key });
			const { Map } = await importLibrary('maps');

			if (!isValidMapContainer(mapContainer)) return;

			clearPolygons();
			map = new Map(mapContainer, {
				center: { lat: centerLat, lng: centerLng },
				zoom: 12,
				mapTypeControl: true,
				streetViewControl: false,
				fullscreenControl: true
			});

			initializedKey = key;
			mapReady = true;
		} catch (error) {
			map = null;
			mapReady = false;
			initializedKey = '';
			loadError = error instanceof Error ? error.message : 'Failed to load Google Maps.';
		}
	}

	$effect(() => {
		const key = apiKey.trim();
		const container = mapContainer;

		if (!key) {
			loadError = 'Enter your Google Maps API key to load the map.';
			mapReady = false;
			map = null;
			initializedKey = '';
			clearPolygons();
			return;
		}

		if (!isValidMapContainer(container)) return;

		if (key === initializedKey && map) return;

		const timeout = setTimeout(() => {
			void initializeMap(key);
		}, 300);

		return () => clearTimeout(timeout);
	});

	function updatePolygonStyles() {
		for (const [index, polygon] of polygons) {
			polygon.setOptions(getPolygonStyle(index));
		}
	}

	$effect(() => {
		if (!mapReady || !map) return;

		if (cells.length === 0) {
			clearPolygons();
			map.setCenter({ lat: centerLat, lng: centerLng });
			return;
		}

		syncPolygons(cells);
		fitMapToCells(cells);
	});

	$effect(() => {
		void selectedIndex;
		void centerIndex;
		if (!mapReady || polygons.size === 0) return;
		updatePolygonStyles();
	});
</script>

<div class="map-shell">
	{#if loadError}
		<div class="map-error">
			<p>{loadError}</p>
		</div>
	{/if}
	<div bind:this={mapContainer} class="map" class:hidden={Boolean(loadError)}></div>
</div>

<style>
	.map-shell {
		position: relative;
		flex: 1;
		min-height: 0;
	}

	.map {
		width: 100%;
		height: 100%;
	}

	.map.hidden {
		visibility: hidden;
	}

	.map-error {
		position: absolute;
		inset: 0;
		display: grid;
		place-items: center;
		padding: 2rem;
		text-align: center;
		background: #fef2f2;
		color: #991b1b;
	}
</style>
