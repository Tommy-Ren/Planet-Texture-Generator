export function drawPlanetTextureToCanvas(canvas, imageDataLike) {
  if (!canvas) {
    throw new Error("A canvas element is required to draw planet textures.");
  }

  const context = canvas.getContext("2d");
  if (!context) {
    throw new Error("Unable to acquire 2D rendering context.");
  }

  canvas.width = imageDataLike.width;
  canvas.height = imageDataLike.height;

  const imageData = new ImageData(imageDataLike.data, imageDataLike.width, imageDataLike.height);
  context.putImageData(imageData, 0, 0);

  return context;
}

export function createTexturePreviewUrl(imageDataLike) {
  const canvas = document.createElement("canvas");
  drawPlanetTextureToCanvas(canvas, imageDataLike);
  return canvas.toDataURL("image/png");
}

export function downloadTexture(imageDataLike, filename = "planet-texture.png") {
  const url = createTexturePreviewUrl(imageDataLike);
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = filename;
  anchor.click();
}
