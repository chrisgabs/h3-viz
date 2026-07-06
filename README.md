# H3 Cell Visualizer

A [SvelteKit](https://kit.svelte.dev/) web app for visualizing [Uber H3](https://h3geo.org/) hexagonal cells on Google Maps. Enter coordinates, an H3 resolution, and a k-ring size to render a disk of cells. Click any cell to inspect its index, resolution, and center coordinates.

## Setup

1. Install dependencies:

```bash
npm install
```

2. Start the dev server:

```bash
npm run dev
```

3. Enter your Google Maps API key in the app sidebar. Enable the **Maps JavaScript API** in [Google Cloud Console](https://console.cloud.google.com/google/maps-apis).

## Deploy to Vercel

1. Push this repo to GitHub/GitLab and import it in [Vercel](https://vercel.com).
2. Deploy. No environment variables are required — users provide their API key in the app.

## Usage

- **Google Maps API key** — enter your key in the sidebar (masked input). The map loads automatically after you stop typing.
- **Latitude / Longitude** — point to index (defaults to Manila).
- **Resolution** — H3 resolution from 0 (coarse) to 15 (fine).
- **K-ring** — number of hex rings around the center cell (0 = single cell).
- Click a hexagon on the map to view its H3 index, resolution, and center lat/lng.
