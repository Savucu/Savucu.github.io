const viewWidth = 960;
const viewHeight = 600;

export const assemblyStages = [0, .12, .39, .76];

function line(ctx, points) {
  points.forEach(([x, y], index) => {
    if (index === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  });
}

export function polygon(ctx, points, fill) {
  ctx.beginPath();
  line(ctx, points);
  ctx.closePath();
  ctx.fillStyle = fill;
  ctx.fill();
}

export function trace(ctx, points, color, width) {
  ctx.beginPath();
  line(ctx, points);
  ctx.strokeStyle = color;
  ctx.lineWidth = width;
  ctx.lineCap = "round";
  ctx.lineJoin = "round";
  ctx.stroke();
}

export function box(ctx, x, y, width, depth, fill, radius = 0, stroke) {
  ctx.beginPath();
  ctx.roundRect(x, y, width, depth, radius);
  ctx.fillStyle = fill;
  ctx.fill();
  if (stroke) {
    ctx.strokeStyle = stroke;
    ctx.lineWidth = 1;
    ctx.stroke();
  }
}

export function circle(ctx, x, y, radius, fill, stroke) {
  ctx.beginPath();
  ctx.arc(x, y, radius, 0, Math.PI * 2);
  ctx.fillStyle = fill;
  ctx.fill();
  if (stroke) {
    ctx.strokeStyle = stroke;
    ctx.lineWidth = 1;
    ctx.stroke();
  }
}

export function label(ctx, value, x, y, size, color = "#a2c9a9", align = "left") {
  ctx.font = "600 " + size + "px ui-monospace, monospace";
  ctx.textAlign = align;
  ctx.textBaseline = "middle";
  ctx.fillStyle = color;
  ctx.fillText(value, x, y);
}

export function boardProjection({ originX, originY, shear, tilt, depth }) {
  function project(x, y, height = 0) {
    return [originX + x + shear * y, originY + tilt * x + depth * y - height];
  }

  function plane(ctx, height, paint) {
    ctx.save();
    ctx.transform(1, tilt, shear, depth, originX, originY - height);
    paint();
    ctx.restore();
  }

  function solid(ctx, x, y, base, width, depth, height, top, front, right, radius = 2, edge) {
    const left = x - width / 2;
    const rear = y - depth / 2;
    const end = x + width / 2;
    const near = y + depth / 2;
    const lid = base + height;
    polygon(ctx, [
      project(left, near, lid), project(end, near, lid),
      project(end, near, base), project(left, near, base),
    ], front);
    polygon(ctx, [
      project(end, rear, lid), project(end, near, lid),
      project(end, near, base), project(end, rear, base),
    ], right);
    plane(ctx, lid, () => box(ctx, left, rear, width, depth, top, radius, edge));
  }

  return { project, plane, solid };
}

export function offsets(count, pitch) {
  return Array.from({ length: count }, (_, index) => (index - (count - 1) / 2) * pitch);
}

export function lqfpPins(ctx, x, y, positions, halfBody, extent, width, fill) {
  for (const position of positions) {
    box(ctx, x + position - width / 2, y - halfBody - extent, width, extent, fill, .65);
    box(ctx, x + position - width / 2, y + halfBody, width, extent, fill, .65);
    box(ctx, x - halfBody - extent, y + position - width / 2, extent, width, fill, .65);
    box(ctx, x + halfBody, y + position - width / 2, extent, width, fill, .65);
  }
}

export function componentFrame(part, progress) {
  const position = Math.min(1, Math.max(0, (progress - part.from) / (part.to - part.from)));
  const eased = position * position * (3 - 2 * position);
  const distance = 1 - eased;
  return {
    part, distance,
    x: part.x + part.dx * distance,
    y: part.y + part.dy * distance,
    z: part.lift * distance,
  };
}

function drawAlignment(ctx, layers, project) {
  ctx.save();
  ctx.setLineDash([2, 6]);
  for (const layer of layers) {
    const { part, x, y, z, distance } = layer;
    if (part.kind === "passive" || part.guide === false || distance < .075) continue;
    ctx.globalAlpha = .26 + distance * .3;
    trace(ctx, [project(part.x, part.y, 1), project(x, y, z - 4)], "#c3e89d", 1.05);
  }
  ctx.restore();
}

function drawContactHighlights(ctx, layers, progress, plane) {
  plane(ctx, .25, () => {
    for (const { part } of layers) {
      const flash = 1 - Math.abs(progress - part.to) / .045;
      if (part.kind === "passive" || part.guide === false || flash <= 0) continue;
      ctx.globalAlpha = flash * .58;
      circle(ctx, part.x, part.y, part.kind === "control" ? 49 : 23, "#bded8c24", "#dfeca5");
    }
  });
}

export function createCanvasScene(canvas, drawFrame, resizeBackground) {
  const ctx = canvas.getContext("2d");
  if (!ctx) return null;
  let ready = false;
  function resize() {
    const scale = Math.min(window.devicePixelRatio || 1, 2);
    const width = Math.max(1, Math.round(canvas.clientWidth * scale));
    const height = Math.max(1, Math.round(canvas.clientHeight * scale));
    if (ready && canvas.width === width && canvas.height === height) return;

    canvas.width = width;
    canvas.height = height;
    ctx.setTransform(width / viewWidth, 0, 0, height / viewHeight, 0, 0);
    resizeBackground?.(width, height);
    ready = true;
  }

  function draw(progress) {
    ctx.clearRect(0, 0, viewWidth, viewHeight);
    drawFrame(ctx, progress);
  }

  return { resize, draw };
}

export function createBoardScene(canvas, board) {
  const { components, drawSubstrate, drawComponent, drawRoutes } = board;
  const { project, plane } = board.projection;
  const background = document.createElement("canvas");
  const backgroundContext = background.getContext("2d");
  if (!backgroundContext) return null;

  function resizeBackground(width, height) {
    background.width = width;
    background.height = height;
    backgroundContext.setTransform(width / viewWidth, 0, 0, height / viewHeight, 0, 0);
    drawSubstrate(backgroundContext);
  }

  function drawFrame(ctx, progress) {
    ctx.drawImage(background, 0, 0, viewWidth, viewHeight);
    const layers = components.map(part => {
      const layer = componentFrame(part, progress);
      layer.depth = project(layer.x, layer.y, layer.z)[1];
      return layer;
    });
    layers.sort((a, b) => a.depth - b.depth);
    drawRoutes(ctx, progress);
    drawAlignment(ctx, layers, project);
    drawContactHighlights(ctx, layers, progress, plane);

    for (const layer of layers) drawComponent(ctx, layer);
  }

  return createCanvasScene(canvas, drawFrame, resizeBackground);
}
