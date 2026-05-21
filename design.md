# Seed-Based Random Planet Texture Generator

## 1. Project Goal

This project aims to build a **seed-based procedural planet texture generator** that can create completely different planet textures from different seed values.

The system should work similarly to Minecraft-style procedural generation:

```text
Same seed  → same planet texture
New seed   → different planet texture
```

The generator should support high-resolution planet textures such as:

```text
4096 × 2048
8192 × 4096
```

These textures are usually stored as **equirectangular maps**, which can be wrapped around a sphere in Three.js, WebGPU, Unity, Blender, or other 3D engines.

---

## 2. Core Generation Pipeline

```text
Input Seed
    ↓
Seeded Random Parameter Generation
    ↓
Spherical Coordinate Mapping
    ↓
Procedural Noise Sampling
    ↓
Height / Temperature / Moisture / Crater / Cloud Maps
    ↓
Biome Classification
    ↓
Color Mapping
    ↓
Detail Layering
    ↓
Final Planet Texture
```

A complete generator may output multiple maps:

```text
planet_diffuse_4096x2048.jpg
planet_normal_4096x2048.jpg
planet_roughness_4096x2048.jpg
planet_clouds_4096x2048.png
planet_lights_4096x2048.jpg
planet_height_4096x2048.png
```

---

## 3. Seeded Random Generation

### 3.1 Purpose

A seed controls all randomness in the generator. Every planet parameter should be derived from the seed.

Examples:

```text
Planet type
Ocean level
Cloud amount
Crater density
Color palette
Mountain strength
Ice cap size
Atmosphere color
Storm amount
```

### 3.2 Deterministic Rule

```text
random(seed) = same result every time
```

Example:

```text
Seed 1024 → Earth-like planet
Seed 8842 → Mars-like dry planet
Seed 3911 → Gas giant
Seed 5502 → Frozen moon
```

### 3.3 Basic Pseudocode

```js
const rng = seededRandom(seed);

const planetType = rng.pick([
  "earthlike",
  "marslike",
  "moonlike",
  "gas_giant",
  "ice_world",
  "lava_world"
]);

const oceanLevel = rng.range(0.35, 0.58);
const mountainStrength = rng.range(0.1, 0.4);
const cloudAmount = rng.range(0.2, 0.8);
const craterDensity = rng.range(0.0, 1.0);
```

---

## 4. Texture Coordinates and Spherical Mapping

Planet textures should be generated as 2D equirectangular images, but noise should be sampled in 3D spherical space to avoid seams.

### 4.1 Pixel to UV Coordinates

For each pixel:

```text
u = x / width
v = y / height
```

Where:

```text
x = horizontal pixel coordinate
y = vertical pixel coordinate
width = texture width
height = texture height
```

For a 4096 × 2048 texture:

```text
width = 4096
height = 2048
```

### 4.2 UV to Longitude and Latitude

```text
longitude = u × 2π - π
latitude  = v × π - π / 2
```

Where:

```text
longitude ∈ [-π, π]
latitude  ∈ [-π/2, π/2]
```

### 4.3 Latitude/Longitude to 3D Sphere Position

```text
px = cos(latitude) × cos(longitude)
py = sin(latitude)
pz = cos(latitude) × sin(longitude)
```

This gives a normalized 3D point:

```text
p = (px, py, pz)
```

The point lies on the surface of a unit sphere.

### 4.4 Why Use 3D Noise?

Avoid this:

```text
Noise(x, y)
```

This can create visible seams at the left and right edges of the texture.

Use this instead:

```text
Noise(px, py, pz)
```

Because the left and right edges represent the same longitude seam on the sphere, 3D spherical sampling wraps naturally.

---

## 5. Noise Functions

Procedural noise is the foundation of random planet generation.

### 5.1 Perlin Noise

Good for:

```text
Continents
Soft terrain
Organic patterns
Clouds
Temperature variation
```

Formula-style representation:

```text
n = Perlin3D(px × scale, py × scale, pz × scale)
```

### 5.2 Simplex Noise

Good for:

```text
Fast 3D terrain noise
Natural terrain variation
Less directional artifacting than classic Perlin noise
```

Formula:

```text
n = Simplex3D(p × scale + offset)
```

### 5.3 Value Noise

Good for:

```text
Simple smooth random fields
Low-cost procedural textures
Basic terrain variation
```

### 5.4 Worley / Cellular Noise

Good for:

```text
Craters
Cells
Alien terrain
Cracked surfaces
Rock patterns
```

Basic idea:

```text
distance = min(distance(p, featurePoint_i))
```

The nearest feature-point distance creates cellular patterns.

### 5.5 White Noise

Good for:

```text
Fine grain
Surface dust
Stars
Small scratches
Pixel-level roughness
```

Formula:

```text
n = random(hash(x, y, seed))
```

---

## 6. Fractal Brownian Motion

Fractal Brownian Motion, often called **fBM**, combines multiple layers of noise at different scales.

### 6.1 fBM Formula

```text
f(p) = Σ from i = 0 to n - 1 of amplitude_i × Noise(p × frequency_i)
```

More explicitly:

```text
f(p) =
a0 × Noise(p × f0) +
a1 × Noise(p × f1) +
a2 × Noise(p × f2) +
...
```

### 6.2 Common Frequency and Amplitude Rules

```text
frequency_i = baseFrequency × lacunarity^i
amplitude_i = baseAmplitude × persistence^i
```

Where:

```text
lacunarity  = how quickly frequency increases
persistence = how quickly amplitude decreases
octaves     = number of noise layers
```

Typical values:

```text
octaves = 4 to 8
lacunarity = 2.0
persistence = 0.5
```

### 6.3 Example

```text
heightNoise =
1.00 × Noise(p × 1.0) +
0.50 × Noise(p × 2.0) +
0.25 × Noise(p × 4.0) +
0.125 × Noise(p × 8.0)
```

### 6.4 Uses

```text
Large noise  → continents
Medium noise → mountains and valleys
Small noise  → surface details
Fine noise   → grain and texture variation
```

---

## 7. Domain Warping

Domain warping distorts the input position before sampling the final noise. It makes textures more organic and less obviously procedural.

### 7.1 Basic Formula

```text
q = p + warpStrength × NoiseVector(p × warpFrequency)
result = Noise(q × mainFrequency)
```

Where:

```text
p = original 3D sphere position
q = warped position
```

### 7.2 Vector Warp

```text
warpX = Noise(p × warpFrequency + offsetX)
warpY = Noise(p × warpFrequency + offsetY)
warpZ = Noise(p × warpFrequency + offsetZ)

q = p + warpStrength × (warpX, warpY, warpZ)
```

### 7.3 Uses

```text
Swirled gas giant bands
Natural continent shapes
Lava flows
Cloud turbulence
Alien terrain distortion
```

---

## 8. Height Map Generation

The height map controls land, ocean, mountains, valleys, and terrain elevation.

### 8.1 Basic Height Formula

```text
height =
continentNoise × 0.65 +
mountainNoise  × 0.25 +
detailNoise    × 0.10
```

### 8.2 Earth-like Height Formula

```text
continent = fBM(p, lowFrequency)
mountains = ridgedNoise(p, highFrequency)
detail = fBM(p, detailFrequency)

height = continent + mountains × mountainMask × mountainStrength + detail × detailStrength
```

### 8.3 Ocean Rule

```text
if height < oceanLevel:
    biome = ocean
else:
    biome = land
```

### 8.4 Normalized Height

To keep height values usable:

```text
normalizedHeight = clamp((height - minHeight) / (maxHeight - minHeight), 0, 1)
```

### 8.5 Ridged Noise for Mountains

Ridged noise can be made from ordinary noise:

```text
ridge = 1 - abs(Noise(p × scale))
```

Sharper mountain ridges:

```text
ridge = ridge × ridge
```

Use:

```text
mountainHeight = ridge × mountainMask
```

---

## 9. Temperature Map

Temperature is useful for deciding biomes such as desert, forest, snow, and ice.

### 9.1 Latitude-Based Temperature

```text
temperature = 1 - abs(latitudeNormalized)
```

Where:

```text
latitudeNormalized = latitude / (π / 2)
```

This creates:

```text
Equator → hot
Poles   → cold
```

### 9.2 Add Noise Variation

```text
temperature =
1 - abs(latitudeNormalized) +
temperatureNoise × temperatureVariation
```

Example:

```text
temperature =
1 - abs(latitudeNormalized) +
Noise(p × 2.0 + seedOffset) × 0.2
```

### 9.3 Height-Based Cooling

Higher altitude should be colder:

```text
temperature = temperature - height × altitudeCooling
```

Example:

```text
temperature = temperature - height × 0.35
```

### 9.4 Final Temperature Clamp

```text
temperature = clamp(temperature, 0, 1)
```

---

## 10. Moisture Map

Moisture helps separate deserts, grasslands, forests, and wetlands.

### 10.1 Basic Moisture Formula

```text
moisture = fBM(p × moistureScale + seedOffset)
```

### 10.2 Ocean Influence

Land near oceans can be wetter:

```text
moisture = moisture + oceanProximity × oceanMoistureBoost
```

### 10.3 Temperature Influence

Very hot areas may become drier:

```text
moisture = moisture - temperature × drynessFactor
```

### 10.4 Final Moisture Clamp

```text
moisture = clamp(moisture, 0, 1)
```

---

## 11. Biome Classification

Biome classification combines height, temperature, and moisture.

### 11.1 Core Inputs

```text
height
temperature
moisture
latitude
slope
```

### 11.2 Example Biome Rules

```text
if height < oceanLevel:
    biome = ocean

else if height > mountainLevel and temperature < 0.35:
    biome = snow_mountain

else if height > mountainLevel:
    biome = rocky_mountain

else if temperature < 0.18:
    biome = ice

else if temperature > 0.75 and moisture < 0.25:
    biome = desert

else if moisture > 0.7 and temperature > 0.45:
    biome = forest

else if moisture > 0.45:
    biome = grassland

else:
    biome = dry_plain
```

### 11.3 Biome Color Table

| Biome | Example Color Direction |
|---|---|
| Deep Ocean | Dark blue |
| Shallow Ocean | Blue / cyan |
| Beach | Sand |
| Grassland | Green |
| Forest | Dark green |
| Desert | Yellow / tan |
| Mountain | Gray / brown |
| Snow | White / blue-white |
| Ice | Pale blue |
| Lava | Orange / red |
| Barren Rock | Gray / brown |

---

## 12. Color Mapping

### 12.1 Gradient Mapping

Convert a value into a color using a gradient:

```text
color = gradient.sample(value)
```

Example:

```text
height → terrain color
temperature → climate tint
moisture → vegetation tint
```

### 12.2 Biome-Based Color

```text
baseColor = biomeColor[biome]
```

### 12.3 Add Noise Detail

```text
finalColor = baseColor + detailNoise × detailColorStrength
```

### 12.4 Blend Between Biomes

Hard biome boundaries can look unnatural. Use smooth blending:

```text
blend = smoothstep(edge0, edge1, value)
color = mix(colorA, colorB, blend)
```

### 12.5 Smoothstep Formula

```text
smoothstep(edge0, edge1, x):
    t = clamp((x - edge0) / (edge1 - edge0), 0, 1)
    return t × t × (3 - 2 × t)
```

### 12.6 Linear Interpolation

```text
mix(a, b, t) = a × (1 - t) + b × t
```

---

## 13. Crater Generation

Craters are important for moon-like, Mercury-like, and Mars-like planets.

### 13.1 Random Crater Centers on a Sphere

Generate random 3D normalized vectors:

```text
center = normalize(randomVector3(seed))
```

Each crater has:

```text
center
radius
depth
rimHeight
falloff
```

### 13.2 Angular Distance Formula

For a point `p` on the sphere and crater center `c`:

```text
d = arccos(dot(p, c))
```

Where:

```text
d = angular distance on the sphere
```

### 13.3 Crater Depression

```text
if d < radius:
    depression = -depth × (1 - d / radius)
```

### 13.4 Smooth Crater Bowl

```text
t = d / radius
bowl = -depth × (1 - t²)
```

### 13.5 Crater Rim

```text
rim = rimHeight × exp(-((d - radius)²) / rimWidth)
```

### 13.6 Final Crater Height

```text
craterHeight = bowl + rim
```

### 13.7 Combined Terrain Height

```text
height = baseHeight + craterHeight
```

### 13.8 Alternative: Worley Craters

Use Worley / cellular noise to approximate many impact-like structures:

```text
craterPattern = 1 - WorleyNoise(p × craterScale)
```

---

## 14. Gas Giant Generation

Gas giants such as Jupiter and Saturn are not terrain-based. They are usually generated from latitude bands and turbulence.

### 14.1 Latitude Band Formula

```text
band = sin(latitude × bandFrequency + noiseOffset)
```

### 14.2 Add Turbulence

```text
distortedLatitude = latitude + Noise(p × turbulenceScale) × turbulenceStrength
band = sin(distortedLatitude × bandFrequency)
```

### 14.3 Band Color Selection

```text
color = gradient.sample(band)
```

### 14.4 Horizontal Flow Noise

```text
flow = Noise(longitude × flowScale, latitude × bandScale)
```

### 14.5 Storm / Vortex Distortion

Choose a storm center:

```text
stormCenter = (stormLongitude, stormLatitude)
```

Distance to storm:

```text
d = sphericalDistance(p, stormCenter)
```

Vortex angle:

```text
angleOffset = vortexStrength × exp(-d² / stormRadius²)
```

Then distort longitude:

```text
longitude = longitude + angleOffset
```

Uses:

```text
Great Red Spot style storms
Large swirling cloud systems
Gas turbulence
```

---

## 15. Cloud Layer Generation

Clouds should usually be generated as a separate transparent texture.

### 15.1 Cloud Noise

```text
cloudNoise = fBM(p × cloudScale + cloudOffset)
```

### 15.2 Cloud Threshold

```text
cloudAlpha = smoothstep(cloudThreshold, cloudThreshold + softness, cloudNoise)
```

### 15.3 Cloud Color

```text
cloudColor = white × cloudAlpha
```

### 15.4 Cloud Coverage Control

```text
cloudThreshold = 1 - cloudAmount
```

Higher cloud amount means lower threshold.

### 15.5 Optional Cloud Rotation

In shader:

```text
cloudLongitude = longitude + time × cloudSpeed
```

---

## 16. Ice Caps

Ice caps can be based on latitude, temperature, and noise.

### 16.1 Latitude Ice Formula

```text
polarFactor = abs(latitudeNormalized)
```

```text
iceMask = smoothstep(iceStart, iceEnd, polarFactor)
```

### 16.2 Noisy Ice Edge

```text
iceEdge = polarFactor + Noise(p × iceNoiseScale) × iceNoiseStrength
iceMask = smoothstep(iceStart, iceEnd, iceEdge)
```

### 16.3 Temperature-Based Ice

```text
if temperature < iceTemperature:
    biome = ice
```

---

## 17. City Lights Map

For Earth-like or sci-fi planets, city lights can be generated from land, elevation, and noise.

### 17.1 Basic Rule

```text
if height > oceanLevel and temperature > minTemperature:
    possibleCity = true
```

### 17.2 City Probability

```text
cityNoise = fBM(p × cityScale + seedOffset)
cityMask = smoothstep(cityThreshold, 1, cityNoise)
```

### 17.3 Avoid Mountains and Ice

```text
cityMask = cityMask × landMask × (1 - mountainMask) × (1 - iceMask)
```

### 17.4 Final Light Color

```text
lightColor = cityMask × warmLightColor
```

---

## 18. Normal Map Generation

A normal map gives the planet surface lighting detail without changing the sphere geometry.

### 18.1 Height Sampling

For each pixel:

```text
hL = height(x - 1, y)
hR = height(x + 1, y)
hD = height(x, y - 1)
hU = height(x, y + 1)
```

### 18.2 Gradient

```text
dx = hR - hL
dy = hU - hD
```

### 18.3 Normal Vector

```text
normal = normalize((-dx × strength, -dy × strength, 1))
```

### 18.4 Convert Normal to RGB

```text
R = normal.x × 0.5 + 0.5
G = normal.y × 0.5 + 0.5
B = normal.z × 0.5 + 0.5
```

---

## 19. Roughness Map Generation

Roughness controls how shiny or matte the planet surface is.

### 19.1 Basic Rules

```text
Ocean → low roughness
Ice → medium-low roughness
Rock → high roughness
Desert → high roughness
Forest → medium roughness
Lava → low-to-medium roughness with emission
```

### 19.2 Formula

```text
roughness =
biomeRoughness[biome] +
detailNoise × roughnessVariation
```

```text
roughness = clamp(roughness, 0, 1)
```

---

## 20. Emission Map Generation

Emission maps are useful for:

```text
City lights
Lava planets
Stars
Glowing alien terrain
```

### 20.1 City Emission

```text
emission = cityMask × cityLightColor
```

### 20.2 Lava Emission

```text
lavaMask = smoothstep(lavaThreshold, 1, heatNoise)
emission = lavaMask × lavaColor
```

### 20.3 Star / Sun Emission

```text
emission = plasmaNoise × starColor
```

---

## 21. Planet Type Recipes

## 21.1 Earth-Like Planet

Required maps:

```text
Height
Temperature
Moisture
Biome
Clouds
Normal
Roughness
Optional city lights
```

Techniques:

```text
3D fBM
Biome classification
Latitude temperature
Moisture noise
Ocean threshold
Cloud threshold
Ice cap mask
```

Formula set:

```text
height = continentNoise × 0.65 + mountainNoise × 0.25 + detailNoise × 0.10
temperature = 1 - abs(latitudeNormalized) + temperatureNoise × 0.2 - height × 0.35
moisture = fBM(p × moistureScale) - temperature × drynessFactor
```

---

## 21.2 Mars-Like Planet

Required maps:

```text
Dry terrain color
Height
Craters
Dust variation
Polar ice
Normal
Roughness
```

Techniques:

```text
Red-orange palette
Crater generation
Low moisture
Dust noise
Sparse ice caps
```

Formula set:

```text
height = baseRockNoise + craterHeight + fineDustNoise
dust = fBM(p × dustScale)
iceMask = smoothstep(iceStart, iceEnd, abs(latitudeNormalized) + iceNoise)
```

---

## 21.3 Moon / Mercury-Like Planet

Required maps:

```text
Gray rocky terrain
Craters
Height
Normal
Roughness
```

Techniques:

```text
Worley noise
Random crater placement
Fine grain noise
Low color variation
```

Formula set:

```text
height = rockNoise × 0.4 + craterHeight × 0.6
color = grayBase + detailNoise × grayVariation
```

---

## 21.4 Gas Giant

Required maps:

```text
Diffuse color bands
Storms
Turbulence
Optional animated clouds
```

Techniques:

```text
Latitude bands
Domain warping
Turbulence noise
Vortex distortion
Color gradients
```

Formula set:

```text
distortedLatitude = latitude + Noise(p × turbulenceScale) × turbulenceStrength
band = sin(distortedLatitude × bandFrequency)
color = gradient.sample(band)
```

---

## 21.5 Ice World

Required maps:

```text
Ice color
Rock cracks
Snow fields
Normal
Roughness
```

Techniques:

```text
High ice coverage
Crack noise
Low temperature map
Blue-white palette
```

Formula set:

```text
iceMask = smoothstep(iceThreshold, 1, 1 - temperature)
cracks = 1 - WorleyNoise(p × crackScale)
color = mix(iceColor, exposedRockColor, cracks)
```

---

## 21.6 Lava World

Required maps:

```text
Dark crust
Lava cracks
Emission map
Normal
Roughness
```

Techniques:

```text
Crack noise
Heat map
Emission
Dark rock palette
Domain warping
```

Formula set:

```text
heat = fBM(p × heatScale)
crackMask = smoothstep(crackThreshold, 1, heat)
emission = crackMask × lavaColor
color = mix(darkRock, lavaOrange, crackMask)
```

---

## 21.7 Sun / Star

Required maps:

```text
Plasma texture
Emission
Animated shader noise
```

Techniques:

```text
Turbulent noise
High emission
Animated surface flow
Color gradient
```

Formula set:

```text
plasma = fBM(p × plasmaScale + time × flowSpeed)
color = starGradient.sample(plasma)
emission = color × emissionStrength
```

---

## 22. Seamless Equirectangular Texture Rules

To generate seamless textures:

```text
Use 3D noise sampled on a sphere
Do not use raw 2D noise for planet surface color
Make sure longitude wraps from -π to π
Use mirrored or clamped behavior near poles
Avoid large 2D brush patterns that cross UV seams
```

Correct:

```text
Noise(px, py, pz)
```

Incorrect:

```text
Noise(x, y)
```

---

## 23. Recommended Technical Implementation

### 23.1 JavaScript / WebGPU / Three.js

Good for:

```text
Portfolio website
Real-time procedural generation
Interactive seed input
Browser preview
```

Recommended libraries:

```text
simplex-noise
three.js
WebGPU renderer
Canvas API
Web Workers
```

### 23.2 Unity / C#

Good for:

```text
Game integration
Editor tooling
Runtime planet generation
Texture export
```

Recommended components:

```text
Texture2D
ComputeShader
System.Random
Burst / Jobs
Shader Graph
```

### 23.3 Python

Good for:

```text
Offline texture generation
Batch generation
Dataset creation
Fast prototyping
```

Recommended libraries:

```text
numpy
Pillow
noise / opensimplex
matplotlib
```

---

## 24. Performance Strategy

Generating 4096 × 2048 textures means processing:

```text
4096 × 2048 = 8,388,608 pixels
```

Each pixel may require multiple noise samples, so optimization is important.

Recommended optimizations:

```text
Use Web Workers or GPU compute
Generate lower-resolution preview first
Generate final 4096 × 2048 texture after confirmation
Cache seed results
Use typed arrays
Avoid unnecessary object allocation per pixel
Generate maps in parallel when possible
```

Suggested preview workflow:

```text
512 × 256 preview
1024 × 512 medium preview
4096 × 2048 final export
```

---

## 25. Suggested Data Structure

```ts
type PlanetGenerationConfig = {
  seed: number;
  width: number;
  height: number;

  planetType: "earthlike" | "marslike" | "moonlike" | "gas_giant" | "ice_world" | "lava_world" | "star";

  noise: {
    octaves: number;
    lacunarity: number;
    persistence: number;
    continentScale: number;
    mountainScale: number;
    detailScale: number;
    warpStrength: number;
    warpScale: number;
  };

  climate: {
    oceanLevel: number;
    temperatureVariation: number;
    moistureScale: number;
    iceStart: number;
    iceEnd: number;
  };

  craters: {
    enabled: boolean;
    count: number;
    minRadius: number;
    maxRadius: number;
    minDepth: number;
    maxDepth: number;
  };

  clouds: {
    enabled: boolean;
    amount: number;
    scale: number;
    softness: number;
    speed: number;
  };

  output: {
    diffuse: boolean;
    normal: boolean;
    roughness: boolean;
    emission: boolean;
    clouds: boolean;
    height: boolean;
  };
};
```

---

## 26. Basic Pseudocode

```ts
function generatePlanetTexture(config) {
  const rng = createSeededRNG(config.seed);

  const width = config.width;
  const height = config.height;

  const diffuse = new ImageBuffer(width, height);
  const heightMap = new Float32Array(width * height);

  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const u = x / width;
      const v = y / height;

      const longitude = u * Math.PI * 2 - Math.PI;
      const latitude = v * Math.PI - Math.PI / 2;

      const p = latLongToSphere(latitude, longitude);

      const warpedP = domainWarp(p, config.noise);

      const heightValue = generateHeight(warpedP, config);
      const temperature = generateTemperature(p, latitude, heightValue, config);
      const moisture = generateMoisture(p, temperature, config);

      const biome = classifyBiome(heightValue, temperature, moisture, config);

      const color = getBiomeColor(biome, heightValue, temperature, moisture, p, config);

      heightMap[y * width + x] = heightValue;
      diffuse.setPixel(x, y, color);
    }
  }

  const normalMap = generateNormalMap(heightMap, width, height);
  const roughnessMap = generateRoughnessMap(heightMap, width, height, config);
  const cloudMap = generateCloudMap(width, height, config);

  return {
    diffuse,
    heightMap,
    normalMap,
    roughnessMap,
    cloudMap
  };
}
```

---

## 27. Minimum Viable Version

For the first version, implement only:

```text
Seeded random generator
Spherical coordinate conversion
3D Simplex or Perlin noise
fBM
Height map
Ocean threshold
Biome color mapping
Cloud layer
Export 4096 × 2048 diffuse texture
```

Minimum formulas:

```text
u = x / width
v = y / height

longitude = u × 2π - π
latitude = v × π - π / 2

px = cos(latitude) × cos(longitude)
py = sin(latitude)
pz = cos(latitude) × sin(longitude)

height = continentNoise × 0.65 + mountainNoise × 0.25 + detailNoise × 0.10

temperature = 1 - abs(latitudeNormalized) + temperatureNoise × 0.2 - height × 0.35

moisture = fBM(p × moistureScale)

biome = classify(height, temperature, moisture)

color = biomeColor + detailNoise × detailStrength
```

---

## 28. Advanced Version

For a more advanced generator, add:

```text
Domain warping
Craters
Ridged mountain noise
Normal map output
Roughness map output
Emission map output
City lights
Gas giant bands
Storm vortices
Animated cloud shader
Preset planet recipes
In-browser seed preview UI
Texture export button
```

---

## 29. Recommended Development Milestones

### Milestone 1: Static Earth-Like Generator

```text
Seed input
4096 × 2048 diffuse texture
Continents
Oceans
Basic biomes
Ice caps
```

### Milestone 2: Better Surface Detail

```text
fBM terrain
Mountain ridges
Color variation
Smooth biome transitions
Normal map
Roughness map
```

### Milestone 3: Multiple Planet Types

```text
Earth-like
Mars-like
Moon-like
Ice world
Lava world
Gas giant
Star
```

### Milestone 4: WebGPU / Three.js Integration

```text
Apply generated texture to sphere
Add atmosphere shader
Add cloud sphere
Add lighting
Add seed input UI
Add randomize button
```

### Milestone 5: Export System

```text
Download diffuse map
Download normal map
Download roughness map
Download cloud map
Download emission map
Save seed configuration JSON
```

---

## 30. Summary of Required Mathematical Techniques

| Technique | Purpose |
|---|---|
| Seeded PRNG | Deterministic random generation |
| Hash functions | Coordinate-based repeatable randomness |
| UV mapping | Convert pixels to texture coordinates |
| Latitude / longitude mapping | Convert texture pixels to spherical coordinates |
| 3D sphere sampling | Avoid visible seams |
| Perlin / Simplex noise | Organic terrain and clouds |
| fBM | Multi-scale terrain detail |
| Domain warping | Natural distortion and turbulence |
| Worley noise | Craters, cells, cracks |
| Ridged noise | Mountains and sharp terrain |
| Smoothstep | Soft transitions |
| Linear interpolation | Color blending |
| Dot product | Spherical distance / crater placement |
| Arccos | Angular distance on sphere |
| Gradients | Color mapping |
| Thresholding | Ocean, cloud, lava, and biome masks |
| Normal calculation | Generate normal maps from height maps |
| Sine bands | Gas giant latitude bands |
| Exponential falloff | Crater rims and storms |
| Clamp / normalize | Keep values within usable ranges |

---

## 31. Final Recommendation

The most important technical decision is:

```text
Generate planet textures by sampling 3D procedural noise on a sphere, then output the result as a 2D equirectangular texture.
```

This allows the texture to wrap correctly around a 3D planet without obvious seams.

For this project, the recommended minimum stack is:

```text
Seeded PRNG
3D Simplex Noise
fBM
Domain Warping
Biome Classification
Equirectangular Texture Export
Three.js / WebGPU Preview
```

This system will allow the project to generate many unique planet textures from seeds while still keeping each planet visually consistent, reproducible, and suitable for real-time 3D rendering.
