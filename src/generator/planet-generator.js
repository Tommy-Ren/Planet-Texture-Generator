export const PLANET_TYPES = {
  EARTHLIKE: "earthlike",
  MARSLIKE: "marslike",
  MOONLIKE: "moonlike",
  GAS_GIANT: "gas_giant",
  ICE_WORLD: "ice_world",
  LAVA_WORLD: "lava_world",
  STAR: "star",
};

export const BIOMES = {
  DEEP_OCEAN: "deep_ocean",
  SHALLOW_OCEAN: "shallow_ocean",
  BEACH: "beach",
  GRASSLAND: "grassland",
  FOREST: "forest",
  DESERT: "desert",
  DRY_PLAIN: "dry_plain",
  ROCKY_MOUNTAIN: "rocky_mountain",
  SNOW_MOUNTAIN: "snow_mountain",
  ICE: "ice",
  LAVA: "lava",
  BARREN_ROCK: "barren_rock",
  GAS_BAND: "gas_band",
  STAR_PLASMA: "star_plasma",
};

const DEFAULT_WIDTH = 512;
const DEFAULT_HEIGHT = 256;
const TAU = Math.PI * 2;
const EPSILON = 1e-6;

const PLANET_TYPE_LIST = Object.values(PLANET_TYPES);

const BIOME_COLORS = {
  [BIOMES.DEEP_OCEAN]: [16, 52, 110],
  [BIOMES.SHALLOW_OCEAN]: [38, 110, 184],
  [BIOMES.BEACH]: [213, 196, 140],
  [BIOMES.GRASSLAND]: [90, 154, 78],
  [BIOMES.FOREST]: [47, 102, 56],
  [BIOMES.DESERT]: [210, 177, 98],
  [BIOMES.DRY_PLAIN]: [157, 133, 86],
  [BIOMES.ROCKY_MOUNTAIN]: [118, 111, 108],
  [BIOMES.SNOW_MOUNTAIN]: [229, 236, 242],
  [BIOMES.ICE]: [191, 223, 240],
  [BIOMES.LAVA]: [225, 97, 38],
  [BIOMES.BARREN_ROCK]: [132, 121, 115],
  [BIOMES.GAS_BAND]: [196, 151, 103],
  [BIOMES.STAR_PLASMA]: [255, 188, 64],
};

const PLANET_PRESETS = {
  [PLANET_TYPES.EARTHLIKE]: {
    noise: {
      octaves: 5,
      lacunarity: 2,
      persistence: 0.5,
      continentScale: 1.65,
      mountainScale: 4.2,
      detailScale: 13,
      warpStrength: 0.22,
      warpScale: 2.1,
      temperatureScale: 2.3,
      moistureScale: 2.8,
      cloudScale: 3.4,
    },
    climate: {
      oceanLevel: 0.47,
      beachSize: 0.03,
      mountainLevel: 0.72,
      iceStart: 0.74,
      iceEnd: 0.94,
      altitudeCooling: 0.35,
      temperatureVariation: 0.16,
      drynessFactor: 0.12,
    },
    clouds: {
      enabled: true,
      amount: 0.52,
      softness: 0.14,
      scale: 3.4,
    },
  },
  [PLANET_TYPES.MARSLIKE]: {
    noise: {
      octaves: 5,
      lacunarity: 2.15,
      persistence: 0.5,
      continentScale: 1.25,
      mountainScale: 3.5,
      detailScale: 11,
      warpStrength: 0.1,
      warpScale: 1.7,
      temperatureScale: 1.8,
      moistureScale: 1.4,
      cloudScale: 2.4,
    },
    climate: {
      oceanLevel: 0.2,
      beachSize: 0.015,
      mountainLevel: 0.67,
      iceStart: 0.83,
      iceEnd: 0.97,
      altitudeCooling: 0.24,
      temperatureVariation: 0.1,
      drynessFactor: 0.24,
    },
    clouds: {
      enabled: false,
      amount: 0,
      softness: 0.14,
      scale: 2.4,
    },
  },
  [PLANET_TYPES.MOONLIKE]: {
    noise: {
      octaves: 4,
      lacunarity: 2,
      persistence: 0.5,
      continentScale: 1.05,
      mountainScale: 3.2,
      detailScale: 9,
      warpStrength: 0.04,
      warpScale: 1.6,
      temperatureScale: 1,
      moistureScale: 1,
      cloudScale: 1.5,
    },
    climate: {
      oceanLevel: 0,
      beachSize: 0,
      mountainLevel: 0.7,
      iceStart: 0.95,
      iceEnd: 1,
      altitudeCooling: 0,
      temperatureVariation: 0.04,
      drynessFactor: 0,
    },
    clouds: {
      enabled: false,
      amount: 0,
      softness: 0.14,
      scale: 1.5,
    },
  },
  [PLANET_TYPES.GAS_GIANT]: {
    noise: {
      octaves: 5,
      lacunarity: 2,
      persistence: 0.56,
      continentScale: 0.8,
      mountainScale: 1,
      detailScale: 5,
      warpStrength: 0.5,
      warpScale: 3.8,
      temperatureScale: 2.2,
      moistureScale: 2.2,
      cloudScale: 4.8,
    },
    climate: {
      oceanLevel: 0,
      beachSize: 0,
      mountainLevel: 1,
      iceStart: 1,
      iceEnd: 1,
      altitudeCooling: 0,
      temperatureVariation: 0.12,
      drynessFactor: 0,
    },
    clouds: {
      enabled: true,
      amount: 0.78,
      softness: 0.2,
      scale: 4.8,
    },
  },
  [PLANET_TYPES.ICE_WORLD]: {
    noise: {
      octaves: 5,
      lacunarity: 2,
      persistence: 0.52,
      continentScale: 1.5,
      mountainScale: 3,
      detailScale: 12,
      warpStrength: 0.14,
      warpScale: 2.2,
      temperatureScale: 1.6,
      moistureScale: 2,
      cloudScale: 2.8,
    },
    climate: {
      oceanLevel: 0.42,
      beachSize: 0.02,
      mountainLevel: 0.69,
      iceStart: 0.42,
      iceEnd: 0.78,
      altitudeCooling: 0.22,
      temperatureVariation: 0.08,
      drynessFactor: 0.02,
    },
    clouds: {
      enabled: true,
      amount: 0.36,
      softness: 0.1,
      scale: 2.8,
    },
  },
  [PLANET_TYPES.LAVA_WORLD]: {
    noise: {
      octaves: 5,
      lacunarity: 2.2,
      persistence: 0.55,
      continentScale: 1.35,
      mountainScale: 4.8,
      detailScale: 15,
      warpStrength: 0.3,
      warpScale: 2.8,
      temperatureScale: 3,
      moistureScale: 1.3,
      cloudScale: 2,
    },
    climate: {
      oceanLevel: 0,
      beachSize: 0,
      mountainLevel: 0.7,
      iceStart: 1,
      iceEnd: 1,
      altitudeCooling: -0.08,
      temperatureVariation: 0.12,
      drynessFactor: 0.28,
    },
    clouds: {
      enabled: false,
      amount: 0,
      softness: 0.15,
      scale: 2,
    },
  },
  [PLANET_TYPES.STAR]: {
    noise: {
      octaves: 6,
      lacunarity: 2.1,
      persistence: 0.58,
      continentScale: 2,
      mountainScale: 1,
      detailScale: 8,
      warpStrength: 0.42,
      warpScale: 3.6,
      temperatureScale: 4,
      moistureScale: 1,
      cloudScale: 4,
    },
    climate: {
      oceanLevel: 0,
      beachSize: 0,
      mountainLevel: 1,
      iceStart: 1,
      iceEnd: 1,
      altitudeCooling: -0.2,
      temperatureVariation: 0.2,
      drynessFactor: 0,
    },
    clouds: {
      enabled: false,
      amount: 0,
      softness: 0.15,
      scale: 4,
    },
  },
};

export function createPlanetConfig(options = {}) {
  const seed = toSeedNumber(options.seed ?? 1337);
  const rng = createSeededRng(seed);
  const planetType = options.planetType ?? rng.pick(PLANET_TYPE_LIST);
  const preset = PLANET_PRESETS[planetType] ?? PLANET_PRESETS[PLANET_TYPES.EARTHLIKE];

  return {
    seed,
    width: options.width ?? DEFAULT_WIDTH,
    height: options.height ?? DEFAULT_HEIGHT,
    planetType,
    noise: mergeDeep(preset.noise, options.noise),
    climate: mergeDeep(preset.climate, options.climate),
    clouds: mergeDeep(preset.clouds, options.clouds),
    output: {
      diffuse: true,
      height: true,
      clouds: true,
      ...options.output,
    },
  };
}

export function generatePlanetTexture(inputConfig = {}) {
  const config = createPlanetConfig(inputConfig);
  const rng = createSeededRng(config.seed);
  const width = config.width;
  const height = config.height;
  const pixelCount = width * height;

  const diffuse = new Uint8ClampedArray(pixelCount * 4);
  const clouds = new Uint8ClampedArray(pixelCount * 4);
  const heightMap = new Float32Array(pixelCount);
  const temperatureMap = new Float32Array(pixelCount);
  const moistureMap = new Float32Array(pixelCount);
  const biomeMap = new Array(pixelCount);

  const noiseContext = createNoiseContext(config.seed);
  const randomized = derivePlanetParameters(config, rng);

  for (let y = 0; y < height; y += 1) {
    for (let x = 0; x < width; x += 1) {
      const index = y * width + x;
      const spherePoint = pixelToSpherePoint(x, y, width, height);
      const warpedPoint = domainWarp(spherePoint, noiseContext, config.noise);
      const sample = samplePlanetPoint({
        config,
        randomized,
        noiseContext,
        spherePoint,
        warpedPoint,
      });

      heightMap[index] = sample.height;
      temperatureMap[index] = sample.temperature;
      moistureMap[index] = sample.moisture;
      biomeMap[index] = sample.biome;

      writeColor(diffuse, index * 4, sample.color, 255);
      writeColor(clouds, index * 4, sample.cloudColor, sample.cloudAlpha);
    }
  }

  return {
    config,
    diffuse,
    clouds,
    heightMap,
    temperatureMap,
    moistureMap,
    biomeMap,
    width,
    height,
  };
}

export function pixelToSpherePoint(x, y, width, height) {
  const u = x / width;
  const v = y / height;
  const longitude = u * TAU - Math.PI;
  const latitude = v * Math.PI - Math.PI / 2;
  const cosLatitude = Math.cos(latitude);

  return {
    u,
    v,
    longitude,
    latitude,
    latitudeNormalized: latitude / (Math.PI / 2),
    x: cosLatitude * Math.cos(longitude),
    y: Math.sin(latitude),
    z: cosLatitude * Math.sin(longitude),
  };
}

export function createSeededRng(seed) {
  let state = toSeedNumber(seed) >>> 0;

  return {
    next() {
      state = (state + 0x6d2b79f5) >>> 0;
      let t = Math.imul(state ^ (state >>> 15), 1 | state);
      t ^= t + Math.imul(t ^ (t >>> 7), 61 | t);
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    },
    range(min, max) {
      return min + (max - min) * this.next();
    },
    int(min, max) {
      return Math.floor(this.range(min, max + 1));
    },
    pick(values) {
      return values[Math.floor(this.next() * values.length)] ?? values[0];
    },
  };
}

export function createImageDataLike(pixels, width, height) {
  return { data: pixels, width, height };
}

function samplePlanetPoint({ config, randomized, noiseContext, spherePoint, warpedPoint }) {
  switch (config.planetType) {
    case PLANET_TYPES.GAS_GIANT:
      return sampleGasGiantPoint(config, randomized, noiseContext, spherePoint, warpedPoint);
    case PLANET_TYPES.STAR:
      return sampleStarPoint(config, randomized, noiseContext, spherePoint, warpedPoint);
    case PLANET_TYPES.LAVA_WORLD:
      return sampleLavaWorldPoint(config, randomized, noiseContext, spherePoint, warpedPoint);
    case PLANET_TYPES.MARSLIKE:
      return sampleMarsLikePoint(config, randomized, noiseContext, spherePoint, warpedPoint);
    case PLANET_TYPES.MOONLIKE:
      return sampleMoonLikePoint(config, randomized, noiseContext, spherePoint, warpedPoint);
    case PLANET_TYPES.ICE_WORLD:
      return sampleIceWorldPoint(config, randomized, noiseContext, spherePoint, warpedPoint);
    case PLANET_TYPES.EARTHLIKE:
    default:
      return sampleEarthLikePoint(config, randomized, noiseContext, spherePoint, warpedPoint);
  }
}

function sampleEarthLikePoint(config, randomized, noiseContext, spherePoint, warpedPoint) {
  const height = generateTerrainHeight(warpedPoint, noiseContext, config.noise);
  const temperature = generateTemperature(spherePoint, height, noiseContext, config);
  const moisture = generateMoisture(warpedPoint, temperature, noiseContext, config);
  const iceMask = generateIceMask(spherePoint, noiseContext, config);
  const biome = classifyEarthBiome(height, temperature, moisture, iceMask, config.climate);
  const detail = sampleFractal(noiseContext, warpedPoint, config.noise.detailScale * 1.4, 3, 2.2, 0.45);
  const color = shadeBiomeColor(biome, height, temperature, moisture, detail, randomized.paletteShift);
  const cloud = generateCloudSample(warpedPoint, noiseContext, config);

  return {
    height,
    temperature,
    moisture,
    biome,
    color,
    cloudAlpha: cloud.alpha,
    cloudColor: cloud.color,
  };
}

function sampleMarsLikePoint(config, randomized, noiseContext, spherePoint, warpedPoint) {
  const baseHeight = generateTerrainHeight(warpedPoint, noiseContext, config.noise) * 0.82 + 0.08;
  const craterNoise = ridgedNoise(noiseContext, warpedPoint, config.noise.mountainScale * 0.8);
  const dust = sampleFractal(noiseContext, warpedPoint, config.noise.detailScale * 0.9, 4, 2, 0.5);
  const height = clamp(baseHeight * 0.78 + craterNoise * 0.16 + dust * 0.06, 0, 1);
  const temperature = clamp(0.46 - Math.abs(spherePoint.latitudeNormalized) * 0.3 - height * 0.15, 0, 1);
  const moisture = clamp(0.1 + dust * 0.08, 0, 1);
  const iceMask = smoothstep(config.climate.iceStart, config.climate.iceEnd, Math.abs(spherePoint.latitudeNormalized));
  const biome = iceMask > 0.6 ? BIOMES.ICE : height > config.climate.mountainLevel ? BIOMES.ROCKY_MOUNTAIN : BIOMES.BARREN_ROCK;
  const baseColor = mixColor([173, 92, 58], [205, 125, 81], dust);
  const iceColor = BIOME_COLORS[BIOMES.ICE];
  const color = mixColor(baseColor, iceColor, iceMask * 0.9);

  return {
    height,
    temperature,
    moisture,
    biome,
    color,
    cloudAlpha: 0,
    cloudColor: [255, 255, 255],
  };
}

function sampleMoonLikePoint(config, randomized, noiseContext, spherePoint, warpedPoint) {
  const rock = sampleFractal(noiseContext, warpedPoint, config.noise.continentScale, 4, 2, 0.52);
  const crater = ridgedNoise(noiseContext, warpedPoint, config.noise.mountainScale);
  const grain = sampleFractal(noiseContext, warpedPoint, config.noise.detailScale, 3, 2.1, 0.4);
  const height = clamp(rock * 0.4 + crater * 0.45 + grain * 0.15, 0, 1);
  const temperature = clamp(0.25 + (1 - Math.abs(spherePoint.latitudeNormalized)) * 0.08, 0, 1);
  const moisture = 0;
  const biome = height > config.climate.mountainLevel ? BIOMES.ROCKY_MOUNTAIN : BIOMES.BARREN_ROCK;
  const gray = 110 + Math.round(height * 80 + grain * 20 + randomized.paletteShift * 8);
  const color = [gray, gray, gray + 3];

  return {
    height,
    temperature,
    moisture,
    biome,
    color,
    cloudAlpha: 0,
    cloudColor: [255, 255, 255],
  };
}

function sampleGasGiantPoint(config, randomized, noiseContext, spherePoint, warpedPoint) {
  const turbulence = sampleFractal(noiseContext, warpedPoint, config.noise.warpScale, 4, 2.2, 0.54);
  const distortedLatitude = spherePoint.latitude + (turbulence - 0.5) * config.noise.warpStrength;
  const band = Math.sin(distortedLatitude * randomized.bandFrequency + randomized.bandOffset) * 0.5 + 0.5;
  const detail = sampleFractal(noiseContext, warpedPoint, config.noise.detailScale * 0.45, 4, 2, 0.55);
  const storm = Math.exp(-Math.pow(spherePoint.latitude * 1.2, 2)) * smoothstep(0.7, 1, detail);
  const colorA = [227, 181, 127];
  const colorB = [160, 108, 78];
  const colorC = [244, 221, 183];
  let color = mixColor(colorA, colorB, band);
  color = mixColor(color, colorC, detail * 0.35 + storm * 0.25);

  return {
    height: band,
    temperature: clamp(0.7 + detail * 0.2, 0, 1),
    moisture: clamp(0.65 + turbulence * 0.2, 0, 1),
    biome: BIOMES.GAS_BAND,
    color,
    cloudAlpha: Math.round(clamp(120 + detail * 90, 0, 255)),
    cloudColor: [255, 248, 236],
  };
}

function sampleIceWorldPoint(config, randomized, noiseContext, spherePoint, warpedPoint) {
  const height = generateTerrainHeight(warpedPoint, noiseContext, config.noise);
  const temperature = clamp(0.22 - height * 0.08 + sampleFractal(noiseContext, warpedPoint, 1.8, 3, 2, 0.5) * 0.06, 0, 1);
  const moisture = clamp(0.5 + sampleFractal(noiseContext, warpedPoint, config.noise.moistureScale, 4, 2, 0.5) * 0.15, 0, 1);
  const cracks = 1 - ridgedNoise(noiseContext, warpedPoint, config.noise.detailScale * 0.35);
  const iceMask = clamp(0.72 + smoothstep(config.climate.iceStart, config.climate.iceEnd, 1 - temperature) * 0.28, 0, 1);
  const exposedRock = mixColor([121, 131, 140], [91, 99, 109], cracks);
  const iceColor = mixColor([198, 224, 238], [235, 244, 252], moisture);
  const color = mixColor(exposedRock, iceColor, iceMask);
  const biome = iceMask > 0.58 ? BIOMES.ICE : BIOMES.BARREN_ROCK;
  const cloud = generateCloudSample(warpedPoint, noiseContext, config);

  return {
    height,
    temperature,
    moisture,
    biome,
    color,
    cloudAlpha: cloud.alpha,
    cloudColor: cloud.color,
  };
}

function sampleLavaWorldPoint(config, randomized, noiseContext, spherePoint, warpedPoint) {
  const heat = sampleFractal(noiseContext, warpedPoint, config.noise.continentScale * 1.4, 5, 2.2, 0.55);
  const ridge = ridgedNoise(noiseContext, warpedPoint, config.noise.mountainScale);
  const height = clamp(heat * 0.5 + ridge * 0.5, 0, 1);
  const temperature = clamp(0.76 + heat * 0.24, 0, 1);
  const moisture = 0;
  const crackMask = smoothstep(0.58, 0.88, heat);
  const darkRock = mixColor([40, 35, 37], [78, 61, 57], ridge * 0.35);
  const lava = mixColor([214, 80, 24], [255, 183, 66], crackMask);
  const color = mixColor(darkRock, lava, crackMask * 0.86);
  const biome = crackMask > 0.46 ? BIOMES.LAVA : BIOMES.BARREN_ROCK;

  return {
    height,
    temperature,
    moisture,
    biome,
    color,
    cloudAlpha: 0,
    cloudColor: [255, 255, 255],
  };
}

function sampleStarPoint(config, randomized, noiseContext, spherePoint, warpedPoint) {
  const plasma = sampleFractal(noiseContext, warpedPoint, config.noise.continentScale * 1.8, 6, 2.1, 0.58);
  const flare = ridgedNoise(noiseContext, warpedPoint, config.noise.detailScale * 0.42);
  const glow = clamp(plasma * 0.68 + flare * 0.32, 0, 1);
  const color = mixColor([255, 125, 40], [255, 229, 122], glow);

  return {
    height: glow,
    temperature: 1,
    moisture: 0,
    biome: BIOMES.STAR_PLASMA,
    color,
    cloudAlpha: 0,
    cloudColor: [255, 255, 255],
  };
}

function generateTerrainHeight(point, noiseContext, noiseConfig) {
  const continentNoise = sampleFractal(noiseContext, point, noiseConfig.continentScale, noiseConfig.octaves, noiseConfig.lacunarity, noiseConfig.persistence);
  const mountainNoise = ridgedNoise(noiseContext, point, noiseConfig.mountainScale);
  const detailNoise = sampleFractal(noiseContext, point, noiseConfig.detailScale, 3, 2.1, 0.45);

  return clamp(continentNoise * 0.65 + mountainNoise * 0.25 + detailNoise * 0.1, 0, 1);
}

function generateTemperature(spherePoint, height, noiseContext, config) {
  const latitudeTemperature = 1 - Math.abs(spherePoint.latitudeNormalized);
  const temperatureNoise = sampleFractal(noiseContext, spherePoint, config.noise.temperatureScale, 3, 2, 0.5) - 0.5;
  return clamp(
    latitudeTemperature + temperatureNoise * config.climate.temperatureVariation - height * config.climate.altitudeCooling,
    0,
    1,
  );
}

function generateMoisture(point, temperature, noiseContext, config) {
  const wetness = sampleFractal(noiseContext, point, config.noise.moistureScale, 4, 2, 0.5);
  return clamp(wetness - temperature * config.climate.drynessFactor, 0, 1);
}

function generateIceMask(spherePoint, noiseContext, config) {
  const polarFactor = Math.abs(spherePoint.latitudeNormalized);
  const iceNoise = (sampleFractal(noiseContext, spherePoint, 3.2, 3, 2, 0.5) - 0.5) * 0.08;
  return smoothstep(config.climate.iceStart, config.climate.iceEnd, polarFactor + iceNoise);
}

function classifyEarthBiome(height, temperature, moisture, iceMask, climate) {
  if (height < climate.oceanLevel * 0.7) return BIOMES.DEEP_OCEAN;
  if (height < climate.oceanLevel) return BIOMES.SHALLOW_OCEAN;
  if (height < climate.oceanLevel + climate.beachSize) return BIOMES.BEACH;
  if (height > climate.mountainLevel && temperature < 0.35) return BIOMES.SNOW_MOUNTAIN;
  if (height > climate.mountainLevel) return BIOMES.ROCKY_MOUNTAIN;
  if (iceMask > 0.55 || temperature < 0.18) return BIOMES.ICE;
  if (temperature > 0.75 && moisture < 0.25) return BIOMES.DESERT;
  if (moisture > 0.7 && temperature > 0.45) return BIOMES.FOREST;
  if (moisture > 0.45) return BIOMES.GRASSLAND;
  return BIOMES.DRY_PLAIN;
}

function shadeBiomeColor(biome, height, temperature, moisture, detail, paletteShift) {
  const baseColor = BIOME_COLORS[biome] ?? [255, 0, 255];
  const normalizedDetail = (detail - 0.5) * 2;
  const brightness = clamp(0.92 + normalizedDetail * 0.12 + (height - 0.5) * 0.08, 0.72, 1.22);
  const warmth = clamp((temperature - 0.5) * 18 + paletteShift * 6, -20, 20);
  const vegetationBoost = biome === BIOMES.FOREST || biome === BIOMES.GRASSLAND ? moisture * 12 : 0;

  return [
    clampChannel(baseColor[0] * brightness + warmth * 0.4),
    clampChannel(baseColor[1] * brightness + vegetationBoost),
    clampChannel(baseColor[2] * brightness - warmth * 0.6),
  ];
}

function generateCloudSample(point, noiseContext, config) {
  if (!config.clouds.enabled || config.clouds.amount <= 0) {
    return { alpha: 0, color: [255, 255, 255] };
  }

  const cloudNoise = sampleFractal(noiseContext, point, config.clouds.scale, 5, 2, 0.55);
  const threshold = 1 - config.clouds.amount;
  const alpha = smoothstep(threshold, threshold + config.clouds.softness, cloudNoise);

  return {
    alpha: Math.round(clamp(alpha * 255, 0, 255)),
    color: [255, 255, 255],
  };
}

function domainWarp(point, noiseContext, noiseConfig) {
  const scale = noiseConfig.warpScale;
  const strength = noiseConfig.warpStrength;

  if (strength <= EPSILON) {
    return point;
  }

  const warpX = baseNoise(noiseContext, point.x * scale + 11.1, point.y * scale, point.z * scale);
  const warpY = baseNoise(noiseContext, point.x * scale, point.y * scale + 27.3, point.z * scale);
  const warpZ = baseNoise(noiseContext, point.x * scale, point.y * scale, point.z * scale + 53.7);

  return {
    ...point,
    x: point.x + (warpX - 0.5) * 2 * strength,
    y: point.y + (warpY - 0.5) * 2 * strength,
    z: point.z + (warpZ - 0.5) * 2 * strength,
  };
}

function sampleFractal(noiseContext, point, baseScale, octaves, lacunarity, persistence) {
  let amplitude = 1;
  let frequency = baseScale;
  let total = 0;
  let normalization = 0;

  for (let i = 0; i < octaves; i += 1) {
    total += baseNoise(noiseContext, point.x * frequency, point.y * frequency, point.z * frequency) * amplitude;
    normalization += amplitude;
    frequency *= lacunarity;
    amplitude *= persistence;
  }

  return normalization > EPSILON ? total / normalization : 0;
}

function ridgedNoise(noiseContext, point, scale) {
  const value = baseNoise(noiseContext, point.x * scale, point.y * scale, point.z * scale);
  const ridge = 1 - Math.abs(value * 2 - 1);
  return ridge * ridge;
}

function createNoiseContext(seed) {
  const permutation = new Uint8Array(512);
  const source = new Uint8Array(256);
  for (let i = 0; i < 256; i += 1) source[i] = i;

  const rng = createSeededRng(seed ^ 0xa53a9d21);
  for (let i = 255; i >= 0; i -= 1) {
    const j = Math.floor(rng.next() * (i + 1));
    const temp = source[i];
    source[i] = source[j];
    source[j] = temp;
  }

  for (let i = 0; i < 512; i += 1) {
    permutation[i] = source[i & 255];
  }

  return { permutation };
}

function baseNoise(noiseContext, x, y, z) {
  const X = Math.floor(x) & 255;
  const Y = Math.floor(y) & 255;
  const Z = Math.floor(z) & 255;

  const xf = x - Math.floor(x);
  const yf = y - Math.floor(y);
  const zf = z - Math.floor(z);

  const u = fade(xf);
  const v = fade(yf);
  const w = fade(zf);
  const p = noiseContext.permutation;

  const aaa = p[p[p[X] + Y] + Z];
  const aba = p[p[p[X] + Y + 1] + Z];
  const aab = p[p[p[X] + Y] + Z + 1];
  const abb = p[p[p[X] + Y + 1] + Z + 1];
  const baa = p[p[p[X + 1] + Y] + Z];
  const bba = p[p[p[X + 1] + Y + 1] + Z];
  const bab = p[p[p[X + 1] + Y] + Z + 1];
  const bbb = p[p[p[X + 1] + Y + 1] + Z + 1];

  const x1 = lerp(grad(aaa, xf, yf, zf), grad(baa, xf - 1, yf, zf), u);
  const x2 = lerp(grad(aba, xf, yf - 1, zf), grad(bba, xf - 1, yf - 1, zf), u);
  const y1 = lerp(x1, x2, v);

  const x3 = lerp(grad(aab, xf, yf, zf - 1), grad(bab, xf - 1, yf, zf - 1), u);
  const x4 = lerp(grad(abb, xf, yf - 1, zf - 1), grad(bbb, xf - 1, yf - 1, zf - 1), u);
  const y2 = lerp(x3, x4, v);

  return (lerp(y1, y2, w) + 1) * 0.5;
}

function derivePlanetParameters(config, rng) {
  return {
    paletteShift: rng.range(-1, 1),
    bandFrequency: rng.range(8, 18),
    bandOffset: rng.range(-Math.PI, Math.PI),
    seed: config.seed,
  };
}

function writeColor(target, offset, color, alpha) {
  target[offset] = clampChannel(color[0]);
  target[offset + 1] = clampChannel(color[1]);
  target[offset + 2] = clampChannel(color[2]);
  target[offset + 3] = clampChannel(alpha);
}

function fade(t) {
  return t * t * t * (t * (t * 6 - 15) + 10);
}

function lerp(a, b, t) {
  return a + (b - a) * t;
}

function grad(hash, x, y, z) {
  const h = hash & 15;
  const u = h < 8 ? x : y;
  const v = h < 4 ? y : h === 12 || h === 14 ? x : z;
  return ((h & 1) === 0 ? u : -u) + ((h & 2) === 0 ? v : -v);
}

function smoothstep(edge0, edge1, value) {
  if (Math.abs(edge1 - edge0) < EPSILON) {
    return value >= edge1 ? 1 : 0;
  }

  const t = clamp((value - edge0) / (edge1 - edge0), 0, 1);
  return t * t * (3 - 2 * t);
}

function mixColor(colorA, colorB, t) {
  return [
    clampChannel(lerp(colorA[0], colorB[0], t)),
    clampChannel(lerp(colorA[1], colorB[1], t)),
    clampChannel(lerp(colorA[2], colorB[2], t)),
  ];
}

function clamp(value, min, max) {
  return Math.min(max, Math.max(min, value));
}

function clampChannel(value) {
  return Math.round(clamp(value, 0, 255));
}

function toSeedNumber(seed) {
  if (typeof seed === "number" && Number.isFinite(seed)) {
    return seed >>> 0;
  }

  const input = String(seed);
  let hash = 2166136261;
  for (let i = 0; i < input.length; i += 1) {
    hash ^= input.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  return hash >>> 0;
}

function mergeDeep(base, overrides = {}) {
  return {
    ...base,
    ...overrides,
  };
}
