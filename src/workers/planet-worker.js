import { generatePlanetTexture } from "../generator/planet-generator.js";

self.onmessage = (event) => {
  const { id, config } = event.data ?? {};

  try {
    const result = generatePlanetTexture(config);
    self.postMessage({
      id,
      ok: true,
      result: {
        config: result.config,
        width: result.width,
        height: result.height,
        diffuse: result.diffuse,
        clouds: result.clouds,
        heightMap: result.heightMap,
        temperatureMap: result.temperatureMap,
        moistureMap: result.moistureMap,
        biomeMap: result.biomeMap,
      },
    });
  } catch (error) {
    self.postMessage({
      id,
      ok: false,
      error: error instanceof Error ? error.message : String(error),
    });
  }
};
