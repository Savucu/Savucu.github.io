import {
  boardProjection, box, circle, componentFrame, createCanvasScene, label, lqfpPins, offsets, trace,
} from "./montaj-sahnesi.js";
import { drawBoardSprite, drawLiftGuide, loadBoardLayers } from "./kart-katmanlari.js";

const renderUrl = new URL("./assets/slave-eco-3b.webp", import.meta.url);
const outline = new Path2D();
outline.moveTo(107, 156);
outline.lineTo(113, 145);
outline.quadraticCurveTo(116, 135, 134, 136);
outline.lineTo(657, 149);
outline.quadraticCurveTo(672, 150, 677, 165);
outline.lineTo(767, 554);
outline.quadraticCurveTo(775, 577, 753, 577);
outline.lineTo(29, 561);
outline.quadraticCurveTo(8, 561, 14, 539);
outline.closePath();

const controller = { x: 454, y: 320, from: .12, to: .37, lift: 124, dx: 27, dy: 0 };
const chipProjection = boardProjection({
  originX: controller.x, originY: controller.y, shear: .012, tilt: .026, depth: .78,
});
const chipPins = offsets(16, 2.35);

// The relay footprints are read from top to bottom in the supplied board view.
const relayFootprints = [
  { reference: "K5", x: 259, y: 302.5, width: 94, depth: 54, pins: [[220, 287], [255, 288], [303, 289], [301, 317]] },
  { reference: "K4", x: 253, y: 343, width: 96, depth: 57, pins: [[215, 326], [251, 327], [300, 329], [298, 359]] },
  { reference: "K3", x: 249, y: 385.5, width: 98, depth: 60, pins: [[209, 368], [247, 369], [297, 371], [294, 402]] },
  { reference: "K2", x: 244, y: 431.5, width: 102, depth: 64, pins: [[202, 413], [241, 414], [293, 415], [290, 449]] },
  { reference: "K1", x: 238, y: 480.5, width: 106, depth: 68, pins: [[196, 461], [236, 462], [289, 463], [287, 500]] },
];
const relays = relayFootprints.map((footprint, index) => ({
  ...footprint,
  height: 26 + index * 1.25,
  from: .47 + index * .028,
  to: .66 + index * .024,
  lift: 108 + index * 3,
  dx: 50 + index * 3 + (index % 2) * 24,
  dy: 0,
  projection: boardProjection({
    originX: footprint.x, originY: footprint.y, shear: -.074, tilt: .026, depth: .62,
  }),
}));

// Each outline follows a visible part of the supplied render. Overlapping parts move together.
const pieces = [
  {
    x: 143, y: 435, from: .39, to: .62, lift: 65, dx: -18, dy: 0,
    polygons: [
      [[128, 273], [129, 263], [136, 252], [147, 248], [163, 251], [181, 262],
        [192, 276], [198, 290], [197, 303], [187, 315], [193, 332], [185, 348],
        [195, 379], [193, 397], [173, 407], [138, 389], [114, 374], [106, 347],
        [102, 334], [106, 322], [118, 310], [120, 298], [128, 289]],
      [[101, 385], [107, 372], [119, 364], [135, 364], [151, 370], [166, 385],
        [176, 402], [177, 419], [167, 437], [153, 445], [173, 468], [179, 489],
        [171, 519], [163, 530], [141, 519], [126, 511], [111, 521], [83, 505],
        [89, 490], [80, 467], [75, 449], [83, 433], [98, 425], [118, 435],
        [106, 418], [101, 401]],
    ],
  },
  {
    x: 429, y: 235, from: .41, to: .62, lift: 45, dx: -24, dy: 0,
    polygons: [
      [[401, 209], [406, 197], [417, 189], [434, 188], [448, 194], [456, 205],
        [458, 221], [455, 239], [446, 251], [430, 256], [416, 253], [405, 247], [400, 234]],
    ],
  },
  {
    x: 346, y: 276, from: .45, to: .65, lift: 48, dx: -7, dy: 0,
    polygons: [[[335, 274], [338, 258], [354, 258], [357, 267], [354, 284], [338, 286]]],
  },
  {
    x: 537, y: 305, from: .49, to: .70, lift: 69, dx: 11, dy: 0,
    polygons: [
      [[523, 295], [527, 286], [535, 282], [546, 284], [552, 290], [555, 301],
        [550, 310], [543, 314], [534, 315], [527, 309]],
    ],
  },
  {
    x: 316, y: 152, from: .76, to: .89, lift: 29, dx: -10, dy: 0,
    polygons: [[[289, 138], [291, 114], [343, 112], [344, 172], [289, 173]]],
    pads: [[307, 158], [326, 158]],
  },
  {
    x: 377, y: 153, from: .77, to: .90, lift: 32, dx: -3, dy: 0,
    polygons: [[[348, 135], [351, 114], [404, 114], [405, 175], [348, 175]]],
    pads: [[367, 159], [385, 159]],
  },
  {
    x: 485, y: 156, from: .78, to: .92, lift: 34, dx: 5, dy: 0,
    polygons: [
      [[418, 140], [420, 116], [519, 118], [522, 143], [535, 144], [538, 120],
        [591, 121], [595, 142], [591, 163], [587, 183], [547, 183], [549, 202],
        [542, 211], [511, 212], [500, 206], [504, 200], [509, 179], [419, 179]],
    ],
    pads: [[436, 161], [453, 161], [471, 161], [491, 163], [552, 164], [574, 164]],
  },
  {
    x: 110, y: 211, from: .79, to: .93, lift: 43, dx: -16, dy: 0,
    polygons: [[[86, 201], [94, 160], [135, 160], [131, 196], [126, 222], [117, 241], [89, 241]]],
    pads: [[112, 206], [108, 222]],
  },
  {
    x: 89, y: 300, from: .80, to: .935, lift: 46, dx: -16, dy: 0,
    polygons: [[[65, 301], [75, 251], [115, 252], [114, 285], [108, 315], [103, 337], [67, 336]]],
    pads: [[94, 300], [90, 317]],
  },
  {
    x: 52, y: 462, from: .81, to: .945, lift: 47, dx: -16, dy: 0,
    polygons: [[[20, 462], [32, 421], [44, 379], [86, 381], [87, 407],
      [78, 450], [68, 498], [24, 496]]],
    pads: [[57, 435], [52, 454], [47, 474]],
  },
  {
    x: 676, y: 218, from: .81, to: .945, lift: 53, dx: 17, dy: 0,
    polygons: [[[654, 230], [659, 205], [663, 190], [665, 173], [687, 175],
      [699, 216], [695, 230], [691, 242], [671, 239], [663, 234]]],
  },
  {
    x: 730, y: 409, from: .82, to: .96, lift: 52, dx: 17, dy: 0,
    polygons: [[[675, 258], [712, 258], [721, 299], [742, 380], [761, 454],
      [760, 469], [745, 495], [703, 495], [697, 464], [686, 409], [680, 356], [672, 278]]],
  },
  {
    x: 374, y: 526, from: .84, to: .975, lift: 54, dx: -15, dy: 0,
    polygons: [[[342, 480], [414, 479], [414, 527], [411, 560], [339, 558]]],
    pads: [[358, 530], [385, 530]],
  },
  {
    x: 544, y: 534, from: .85, to: .99, lift: 66, dx: 16, dy: 0,
    polygons: [[[471, 482], [624, 485], [633, 533], [626, 549], [620, 563],
      [461, 560], [463, 529]]],
    pads: [[482, 537], [505, 537], [529, 538], [552, 539], [575, 539], [599, 540]],
  },
];

function drawProcessor(ctx, { x, y, z }) {
  const { plane, solid } = chipProjection;
  ctx.save();
  ctx.translate(x - controller.x, y - controller.y);
  plane(ctx, z + .75, () => {
    lqfpPins(ctx, 0, 0, chipPins, 20, 9, 1.65, "#838e84");
    lqfpPins(ctx, 0, 0, chipPins, 20, 9, 1.02, "#d5d9cf");
  });
  solid(ctx, 0, 0, z + 1, 43, 42, 6.75, "#242626", "#101313", "#151b1b", 1, "#6d746c");
  plane(ctx, z + 7.75, () => {
    const finish = ctx.createLinearGradient(-19, -19, 19, 19);
    finish.addColorStop(0, "#424741");
    finish.addColorStop(.45, "#313431");
    finish.addColorStop(1, "#1d211f");
    box(ctx, -19, -18.5, 38, 37, finish, 1);
    circle(ctx, -14, -13, 1.35, "#8d9489", "#141b15");
    label(ctx, "STM32", 1, -2, 7.2, "#e6e9e0", "center");
    label(ctx, "G473RCT6", 0, 7, 5.3, "#bec7b9", "center");
  });
  ctx.restore();
}

function drawRelay(ctx, { part, x, y, z }) {
  const { width, depth, height, pins, reference, projection } = part;
  const { plane, project, solid } = projection;
  const base = z + 3;
  const lid = base + height;
  const halfWidth = width / 2;
  const halfDepth = depth / 2;

  ctx.save();
  ctx.translate(x - part.x, y - part.y);
  for (const [pinX, pinY] of pins) {
    trace(ctx, [[pinX, pinY - z], [pinX, pinY - z - 6]], "#aab1a5", 2.6);
  }
  solid(ctx, 0, 0, z + 1, width + 1, depth + 1, 3, "#454b45", "#343b35", "#222825", 1.4);
  solid(ctx, 0, 0, base, width, depth, height, "#565d57", "#252a26", "#1c2220", 1.5, "#737d73");
  trace(ctx, [
    project(-halfWidth + 2, halfDepth, lid - 3),
    project(halfWidth - 2, halfDepth, lid - 3),
  ], "#4f5750", .9);
  plane(ctx, lid, () => {
    const finish = ctx.createLinearGradient(-halfWidth, -halfDepth, halfWidth, halfDepth);
    finish.addColorStop(0, "#4e554f");
    finish.addColorStop(1, "#393f3a");
    box(ctx, -halfWidth + 1.2, -halfDepth + 1.2, width - 2.4, depth - 2.4, finish, 1.3);
    label(ctx, reference, -halfWidth + 10, 0, 12, "#e0e7dc");
  });
  ctx.restore();
}

function drawBoardShadow(ctx) {
  ctx.save();
  ctx.translate(392, 546);
  ctx.scale(1, .135);
  const shadow = ctx.createRadialGradient(0, 0, 30, 0, 0, 396);
  shadow.addColorStop(0, "#030904c2");
  shadow.addColorStop(.78, "#03090474");
  shadow.addColorStop(1, "#03090400");
  circle(ctx, 0, 0, 396, shadow);
  ctx.restore();
}

function drawPads(ctx, parts) {
  ctx.save();
  ctx.clip(outline);
  for (const { part, distance } of parts) {
    if (!part.pads || distance < .02) continue;
    ctx.globalAlpha = Math.min(1, distance * 4);
    for (const [x, y] of part.pads) {
      ctx.beginPath();
      ctx.ellipse(x, y, 4.65, 3.45, .035, 0, Math.PI * 2);
      ctx.fillStyle = "#b1a05a";
      ctx.fill();
      circle(ctx, x, y, 1.7, "#233023");
    }
  }
  ctx.restore();
}

function drawPart(ctx, layer) {
  if (!layer.image) {
    drawRelay(ctx, layer);
    return;
  }
  drawBoardSprite(ctx, layer);
}

export async function createSlaveEcoScene(canvas) {
  const board = await loadBoardLayers({
    url: renderUrl,
    outline,
    pieces,
    fallbackColor: x => x < 277 ? [29, 51, 36] : [44, 64, 28],
  });
  if (!board) return null;

  const fullyMountedAt = Math.max(...[...pieces, ...relays].map(part => part.to));

  return createCanvasScene(canvas, (ctx, progress) => {
    ctx.save();
    ctx.translate(50, -68);
    ctx.scale(1.09, 1.09);
    drawBoardShadow(ctx);
    const processor = componentFrame(controller, progress);
    const relayLayers = relays.map(part => componentFrame(part, progress));
    if (progress >= fullyMountedAt) {
      ctx.drawImage(board.mounted, 0, 0);
      for (const relay of relayLayers) drawRelay(ctx, relay);
      drawProcessor(ctx, processor);
    } else {
      const layers = [
        ...board.sprites.map(sprite => ({ ...sprite, ...componentFrame(sprite.part, progress) })),
        ...relayLayers,
      ];
      layers.sort((a, b) => a.y - a.z - (b.y - b.z));

      ctx.drawImage(board.bare, 0, 0);
      drawPads(ctx, layers);
      for (const layer of layers) drawLiftGuide(ctx, layer);
      drawLiftGuide(ctx, processor);

      for (const layer of layers) {
        if (layer.distance === 0) drawPart(ctx, layer);
      }
      if (processor.distance === 0) drawProcessor(ctx, processor);
      for (const layer of layers) {
        if (layer.distance > 0) drawPart(ctx, layer);
      }
      if (processor.distance > 0) drawProcessor(ctx, processor);
    }
    ctx.restore();
  });
}
