import {
  PLANET_TYPES,
  createImageDataLike,
  createPlanetConfig,
  generatePlanetTexture,
} from "../generator/planet-generator.js";

const DEFAULT_STATE = {
  seed: 1337,
  width: 512,
  height: 256,
  planetType: PLANET_TYPES.EARTHLIKE,
};

export function createPlanetApp(options = {}) {
  const state = {
    ...DEFAULT_STATE,
    ...options.initialState,
  };

  return {
    getState() {
      return { ...state };
    },

    update(patch = {}) {
      Object.assign(state, patch);
      return this.getState();
    },

    buildConfig(overrides = {}) {
      return createPlanetConfig({
        ...state,
        ...overrides,
      });
    },

    generate(overrides = {}) {
      const config = this.buildConfig(overrides);
      const result = generatePlanetTexture(config);

      return {
        ...result,
        diffuseImageData: createImageDataLike(result.diffuse, result.width, result.height),
        cloudImageData: createImageDataLike(result.clouds, result.width, result.height),
      };
    },

    listPlanetTypes() {
      return Object.values(PLANET_TYPES);
    },
  };
}
