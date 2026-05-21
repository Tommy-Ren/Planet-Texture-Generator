import "./styles/main.css";

import { createPlanetApp } from "./app/create-planet-app.js";
import { downloadTexture, drawPlanetTextureToCanvas } from "./three/texture-preview.js";

const app = createPlanetApp({
  initialState: {
    seed: 1337,
    width: 768,
    height: 384,
    planetType: "earthlike",
  },
});

const worker = new Worker(new URL("./workers/planet-worker.js", import.meta.url), { type: "module" });
const pendingJobs = new Map();

worker.onmessage = (event) => {
  const { id, ok, result, error } = event.data ?? {};
  const handlers = pendingJobs.get(id);
  if (!handlers) return;

  pendingJobs.delete(id);
  if (ok) {
    handlers.resolve(result);
  } else {
    handlers.reject(new Error(error || "Planet generation failed."));
  }
};

function renderApp() {
  const root = document.querySelector("#app");
  if (!root) {
    throw new Error("Missing app root element.");
  }

  root.innerHTML = `
    <main class="app-shell">
      <header class="app-header">
        <h1>Seed-Based Random Planet Texture Generator</h1>
        <p>
          Generate deterministic equirectangular planet textures directly in the browser. Change the seed,
          switch planet recipes, preview diffuse and cloud maps, then export the result as PNG.
        </p>
      </header>

      <section class="app-layout">
        <aside class="panel controls-panel">
          <div class="control-group">
            <label for="seed-input">Seed</label>
            <input id="seed-input" name="seed" type="text" value="1337" />
          </div>

          <div class="control-group">
            <label for="planet-type-select">Planet type</label>
            <select id="planet-type-select" name="planetType">
              ${app
                .listPlanetTypes()
                .map((planetType) => `<option value="${planetType}">${formatPlanetType(planetType)}</option>`)
                .join("")}
            </select>
          </div>

          <div class="control-row">
            <div class="control-group">
              <label for="width-input">Width</label>
              <input id="width-input" name="width" type="number" min="128" max="4096" step="128" value="768" />
            </div>

            <div class="control-group">
              <label for="height-input">Height</label>
              <input id="height-input" name="height" type="number" min="64" max="2048" step="64" value="384" />
            </div>
          </div>

          <div class="actions">
            <button class="button button-primary" id="generate-button" type="button">Generate planet</button>
            <button class="button button-secondary" id="randomize-button" type="button">Randomize seed</button>
            <button class="button button-secondary" id="download-diffuse-button" type="button" disabled>Download diffuse</button>
            <button class="button button-secondary" id="download-clouds-button" type="button" disabled>Download clouds</button>
          </div>

          <div class="status-bar" id="status-bar">Ready to generate a preview.</div>

          <ul class="help-list">
            <li>Same seed + same settings always produces the same planet.</li>
            <li>Use preview resolutions for fast iteration, then increase toward export sizes.</li>
            <li>Cloud textures are generated separately so they can be layered in 3D engines.</li>
          </ul>
        </aside>

        <section class="panel preview-panel">
          <div class="preview-grid">
            <article class="preview-card">
              <h2>Diffuse texture</h2>
              <canvas id="diffuse-canvas"></canvas>
            </article>

            <article class="preview-card">
              <h2>Cloud texture</h2>
              <canvas id="cloud-canvas"></canvas>
            </article>
          </div>

          <div class="meta-grid">
            <div class="meta-item">
              <span>Biome sample</span>
              <strong id="biome-meta">—</strong>
            </div>
            <div class="meta-item">
              <span>Resolution</span>
              <strong id="resolution-meta">—</strong>
            </div>
            <div class="meta-item">
              <span>Planet type</span>
              <strong id="type-meta">—</strong>
            </div>
          </div>
        </section>
      </section>
    </main>
  `;

  bindUi(root);
}

function bindUi(root) {
  const seedInput = root.querySelector("#seed-input");
  const planetTypeSelect = root.querySelector("#planet-type-select");
  const widthInput = root.querySelector("#width-input");
  const heightInput = root.querySelector("#height-input");
  const generateButton = root.querySelector("#generate-button");
  const randomizeButton = root.querySelector("#randomize-button");
  const downloadDiffuseButton = root.querySelector("#download-diffuse-button");
  const downloadCloudsButton = root.querySelector("#download-clouds-button");
  const statusBar = root.querySelector("#status-bar");
  const diffuseCanvas = root.querySelector("#diffuse-canvas");
  const cloudCanvas = root.querySelector("#cloud-canvas");
  const biomeMeta = root.querySelector("#biome-meta");
  const resolutionMeta = root.querySelector("#resolution-meta");
  const typeMeta = root.querySelector("#type-meta");

  let latestResult = null;
  let jobCounter = 0;

  const setBusy = (busy, message) => {
    generateButton.disabled = busy;
    randomizeButton.disabled = busy;
    statusBar.textContent = message;
  };

  const syncStateFromControls = () => {
    app.update({
      seed: seedInput.value.trim() || "1337",
      planetType: planetTypeSelect.value,
      width: sanitizeDimension(widthInput.value, 768),
      height: sanitizeDimension(heightInput.value, 384),
    });
  };

  const renderPreview = (result) => {
    const diffuseImageData = { data: new Uint8ClampedArray(result.diffuse), width: result.width, height: result.height };
    const cloudImageData = { data: new Uint8ClampedArray(result.clouds), width: result.width, height: result.height };

    drawPlanetTextureToCanvas(diffuseCanvas, diffuseImageData);
    drawPlanetTextureToCanvas(cloudCanvas, cloudImageData);

    latestResult = {
      diffuseImageData,
      cloudImageData,
      config: result.config,
      firstBiome: result.biomeMap.find(Boolean) || "unknown",
      width: result.width,
      height: result.height,
    };

    biomeMeta.textContent = formatPlanetType(latestResult.firstBiome);
    resolutionMeta.textContent = `${result.width} × ${result.height}`;
    typeMeta.textContent = formatPlanetType(result.config.planetType);
    downloadDiffuseButton.disabled = false;
    downloadCloudsButton.disabled = false;
    statusBar.textContent = `Generated seed ${result.config.seed} (${formatPlanetType(result.config.planetType)}).`;
  };

  const generate = async () => {
    syncStateFromControls();
    const config = app.buildConfig();
    const id = ++jobCounter;

    setBusy(true, "Generating planet texture in worker...");

    try {
      const result = await requestGeneration(id, config);
      renderPreview(result);
    } catch (error) {
      statusBar.textContent = error instanceof Error ? error.message : String(error);
    } finally {
      setBusy(false, statusBar.textContent);
    }
  };

  generateButton.addEventListener("click", generate);
  randomizeButton.addEventListener("click", () => {
    seedInput.value = String(Math.floor(Math.random() * 1000000));
    generate();
  });

  downloadDiffuseButton.addEventListener("click", () => {
    if (!latestResult) return;
    downloadTexture(latestResult.diffuseImageData, `planet-${latestResult.config.seed}-diffuse.png`);
  });

  downloadCloudsButton.addEventListener("click", () => {
    if (!latestResult) return;
    downloadTexture(latestResult.cloudImageData, `planet-${latestResult.config.seed}-clouds.png`);
  });

  generate();
}

function requestGeneration(id, config) {
  return new Promise((resolve, reject) => {
    pendingJobs.set(id, { resolve, reject });
    worker.postMessage({ id, config });
  });
}

function sanitizeDimension(value, fallback) {
  const numeric = Number.parseInt(value, 10);
  if (!Number.isFinite(numeric) || numeric <= 0) {
    return fallback;
  }
  return numeric;
}

function formatPlanetType(value) {
  return String(value)
    .split("_")
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(" ");
}

renderApp();
