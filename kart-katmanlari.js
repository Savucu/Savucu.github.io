import { trace } from "./montaj-sahnesi.js";

function shape(polygons) {
  const path = new Path2D();
  for (const [first, ...points] of polygons) {
    path.moveTo(...first);
    for (const point of points) path.lineTo(...point);
    path.closePath();
  }
  return path;
}

function surface(width, height, readPixels = false) {
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  return canvas.getContext("2d", { willReadFrequently: readPixels });
}

function isolateBoard(image) {
  const { naturalWidth: width, naturalHeight: height } = image;
  const ctx = surface(width, height, true);
  ctx.drawImage(image, 0, 0);
  const pixels = ctx.getImageData(0, 0, width, height);
  const data = pixels.data;

  // The render background is a vertical gradient. The right margin supplies its color at each row.
  for (let y = 0; y < height; y++) {
    const row = y * width * 4;
    const margin = row + (width - 4) * 4;
    const background = [data[margin], data[margin + 1], data[margin + 2]];

    for (let x = 0; x < width; x++) {
      const index = row + x * 4;
      const difference = Math.max(
        Math.abs(data[index] - background[0]),
        Math.abs(data[index + 1] - background[1]),
        Math.abs(data[index + 2] - background[2]),
      );
      if (difference <= 8) {
        data[index + 3] = 0;
      } else if (difference < 32 && data[index + 2] > data[index + 1] + 6) {
        const alpha = (difference - 8) / 24;
        for (let channel = 0; channel < 3; channel++) {
          data[index + channel] = background[channel] + (data[index + channel] - background[channel]) / alpha;
        }
        data[index + 3] = Math.round(alpha * 255);
      }
    }
  }

  ctx.putImageData(pixels, 0, 0);
  return { image: ctx.canvas, pixels };
}

function extractParts(boardImage, pieces) {
  return pieces.map(part => {
    const points = part.polygons.flat();
    const left = Math.min(...points.map(point => point[0]));
    const top = Math.min(...points.map(point => point[1]));
    const width = Math.max(...points.map(point => point[0])) - left + 1;
    const height = Math.max(...points.map(point => point[1])) - top + 1;
    const ctx = surface(width, height);
    const path = shape(part.polygons);
    ctx.translate(-left, -top);
    ctx.clip(path);
    ctx.drawImage(boardImage, 0, 0);
    return { part, left, top, path, image: ctx.canvas };
  });
}

function sampleBoardColor(data, coverage, width, height, start, y, direction) {
  const color = [0, 0, 0];
  let samples = 0;

  for (let distance = 0; distance < 48 && samples < 6; distance++) {
    const x = start + distance * direction;
    if (x < 0 || x >= width) break;

    for (const row of [y, y - 2, y + 2]) {
      if (row < 0 || row >= height) continue;
      const index = (row * width + x) * 4;
      const [r, g, b, alpha] = data.subarray(index, index + 4);
      if (coverage[index + 3] || alpha < 235 || g < 34 || g > 84 || g < r + 9 || g < b + 9) continue;
      color[0] += r;
      color[1] += g;
      color[2] += b;
      samples++;
    }
  }
  return samples ? color.map(channel => channel / samples) : null;
}

function bareBoard(pixels, layers, outline, fallbackColor) {
  const { width, height, data } = pixels;
  const mask = surface(width, height, true);
  for (const { path } of layers) mask.fill(path);
  const coverage = mask.getImageData(0, 0, width, height).data;
  mask.clearRect(0, 0, width, height);
  mask.fill(outline);
  const boardCoverage = mask.getImageData(0, 0, width, height).data;
  const ctx = surface(width, height);
  const base = ctx.createImageData(width, height);
  base.data.set(data);

  // Rebuild only the small solder-mask areas normally hidden by the lifted components.
  for (let y = 0; y < height; y++) {
    const row = y * width * 4;
    let x = 0;
    while (x < width) {
      if (!coverage[row + x * 4 + 3]) {
        x++;
        continue;
      }

      const start = x;
      while (x < width && coverage[row + x * 4 + 3]) x++;
      const left = sampleBoardColor(data, coverage, width, height, start - 1, y, -1);
      const right = sampleBoardColor(data, coverage, width, height, x, y, 1);
      const fallback = fallbackColor(start);
      const leading = left ?? right ?? fallback;
      const trailing = right ?? leading;
      for (let px = start; px < x; px++) {
        const index = row + px * 4;
        const alpha = coverage[index + 3] / 255;
        const originalWeight = data[index + 3] * (1 - alpha);
        const boardWeight = boardCoverage[index + 3] * alpha;
        const opacity = originalWeight + boardWeight;
        const fraction = (px - start) / (x - start);
        if (opacity > 0) {
          for (let channel = 0; channel < 3; channel++) {
            const fill = leading[channel] + (trailing[channel] - leading[channel]) * fraction;
            base.data[index + channel] = (data[index + channel] * originalWeight + fill * boardWeight) / opacity;
          }
        }
        base.data[index + 3] = opacity;
      }
    }
  }

  ctx.putImageData(base, 0, 0);
  return ctx.canvas;
}

export async function loadBoardLayers({ url, outline, pieces, fallbackColor }) {
  const image = new Image();
  image.src = url.href;
  try {
    await image.decode();
  } catch {
    return null;
  }

  const rendered = isolateBoard(image);
  const sprites = extractParts(rendered.image, pieces);
  const bare = bareBoard(rendered.pixels, sprites, outline, fallbackColor);
  return { mounted: rendered.image, bare, sprites };
}

export function drawLiftGuide(ctx, layer, opacity = 1) {
  const { part, x, y, z, distance } = layer;
  if (distance < .06) return;
  ctx.save();
  ctx.setLineDash([2, 4.5]);
  ctx.globalAlpha = (.28 + distance * .35) * opacity;
  trace(ctx, [[part.x, part.y], [x, y - z]], "#d5eab4", 1);
  ctx.restore();
}

export function drawBoardSprite(ctx, layer) {
  const x = layer.left + (layer.x - layer.part.x);
  const y = layer.top + (layer.y - layer.part.y) - layer.z;
  ctx.drawImage(layer.image, x, y);
}
