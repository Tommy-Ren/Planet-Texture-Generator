# Random Planet Texture Generator

A browser-based seed-driven procedural planet texture generator built with [`Vite`](vite.config.js), vanilla JavaScript, and Web Workers.

The app generates seamless equirectangular textures by sampling 3D procedural noise on a sphere, so the result can be wrapped onto a planet mesh in engines such as Three.js, Blender, Unity, or custom renderers.

## Features

- Deterministic seeded generation
- Multiple planet recipes:
  - Earth-like
  - Mars-like
  - Moon-like
  - Gas giant
  - Ice world
  - Lava world
  - Star
- Seam-safe spherical 3D noise sampling
- Diffuse texture preview
- Separate cloud texture preview
- Browser export to PNG
- Worker-based generation to keep the UI responsive

## Project Structure

- [`index.html`](index.html) — app entry HTML
- [`package.json`](package.json) — scripts and dev dependencies
- [`vite.config.js`](vite.config.js) — Vite development setup
- [`.gitignore`](.gitignore) — common ignored outputs
- [`src/main.js`](src/main.js) — web app bootstrap and UI wiring
- [`src/styles/main.css`](src/styles/main.css) — app styling
- [`src/app/create-planet-app.js`](src/app/create-planet-app.js) — app state/config wrapper
- [`src/generator/planet-generator.js`](src/generator/planet-generator.js) — core procedural generator
- [`src/three/texture-preview.js`](src/three/texture-preview.js) — canvas preview and download helpers
- [`src/workers/planet-worker.js`](src/workers/planet-worker.js) — background generation worker
- [`src/origins/`](src/origins/) — source reference planet images

## Requirements

- Node.js 18+
- npm 9+

## Getting Started

Install dependencies:

```bash
npm install
```

Start the development server:

```bash
npm run dev
```

Build for production:

```bash
npm run build
```

Preview the production build locally:

```bash
npm run preview
```

## How to Use the Web App

1. Start the app with [`npm run dev`](package.json).
2. Open the local Vite URL in your browser.
3. Enter a seed value.
4. Choose a planet type.
5. Set preview resolution.
6. Click **Generate planet**.
7. Export the diffuse or cloud texture with the download buttons.

### Deterministic Rule

Using the same seed with the same settings always produces the same result.

- Same seed + same type + same resolution = same texture
- Different seed = different texture

## Current MVP Output

The current implementation focuses on a practical MVP described by the original design goals:

- Seeded PRNG
- Spherical coordinate conversion
- 3D noise sampling
- Fractal terrain synthesis
- Domain warping
- Biome classification
- Diffuse texture generation
- Cloud texture generation
- Browser preview/export

## Generator Notes

The generator in [`src/generator/planet-generator.js`](src/generator/planet-generator.js) currently returns:

- diffuse RGBA pixels
- cloud RGBA pixels
- height map
- temperature map
- moisture map
- biome map
- resolved generation config

This makes it straightforward to extend the project with:

- normal map generation
- roughness map generation
- emission maps
- city lights
- better crater synthesis
- Three.js sphere rendering
- higher resolution offline export workflows

## Development Notes

### UI Layer

[`src/main.js`](src/main.js) renders a lightweight control panel and preview area. It sends generation requests to [`src/workers/planet-worker.js`](src/workers/planet-worker.js) and displays the returned textures on HTML canvases.

### Worker Layer

[`src/workers/planet-worker.js`](src/workers/planet-worker.js) runs generation off the main thread, preventing the interface from freezing during texture synthesis.

### Preview Utilities

[`src/three/texture-preview.js`](src/three/texture-preview.js) provides:

- drawing RGBA buffers to a canvas
- converting preview output into PNG data URLs
- download helpers for generated textures

## Next Recommended Improvements

1. Add normal, roughness, and emission map generation
2. Add a real sphere preview using Three.js
3. Add presets for export resolutions like 1024×512, 4096×2048, and 8192×4096
4. Add progressive generation and cancellation support in the worker
5. Add JSON import/export for generation configs
6. Add crater and gas storm controls to the UI

## License

This repository currently has no explicit license file.
