import { cellToBoundary, cellToLatLng, getResolution, gridDisk, latLngToCell } from 'h3-js';

export interface H3Cell {
	index: string;
	resolution: number;
	center: { lat: number; lng: number };
	boundary: { lat: number; lng: number }[];
}

export function computeKRing(lat: number, lng: number, resolution: number, k: number): {
	cells: H3Cell[];
	centerIndex: string;
} {
	const centerIndex = latLngToCell(lat, lng, resolution);
	const indices = gridDisk(centerIndex, k);

	const cells = indices.map((index) => {
		const [cellLat, cellLng] = cellToLatLng(index);
		const boundary = cellToBoundary(index).map(([boundaryLat, boundaryLng]) => ({
			lat: boundaryLat,
			lng: boundaryLng
		}));

		return {
			index,
			resolution: getResolution(index),
			center: { lat: cellLat, lng: cellLng },
			boundary
		};
	});

	return { cells, centerIndex };
}
