import { box, circle, componentFrame, createCanvasScene } from "./montaj-sahnesi.js";
import { drawBoardSprite, drawLiftGuide, loadBoardLayers } from "./kart-katmanlari.js";

const renderUrl = new URL("./assets/pyro-3b.webp", import.meta.url);
const outline = new Path2D(
  "M 160 107 L 815 110 Q 855 110 861 160 L 901 422 Q 912 478 856 482 " +
  "L 123 482 Q 63 483 68 434 L 108 164 Q 113 113 160 107 Z",
);

function rectangle(x, y, width, height) {
  return [[x, y], [x + width, y], [x + width, y + height], [x, y + height]];
}

function smd([left, top, width, height], motion) {
  const x = left + width / 2;
  const y = top + height / 2;
  const vertical = height > width;
  const xOffset = vertical ? 0 : width * .34;
  const yOffset = vertical ? height * .34 : 0;
  const padWidth = width * (vertical ? .72 : .3);
  const padHeight = height * (vertical ? .3 : .7);
  return {
    x, y, dy: 0, ...motion,
    polygons: [rectangle(left, top, width, height)],
    pads: [
      [x - xOffset, y - yOffset, padWidth, padHeight],
      [x + xOffset, y + yOffset, padWidth, padHeight],
    ],
  };
}

// The crop paths and contacts use coordinates in the original 3D render.
const supply = [
  {
    x: 476, y: 213, from: .12, to: .37, lift: 120, dx: 16, dy: 0,
    polygons: [
      [[441, 125], [509, 125], [518, 133], [520, 145], [521, 202], [517, 211], [433, 210],
        [430, 197], [431, 143], [434, 133]],
      rectangle(437, 198, 19, 50),
      rectangle(468, 199, 17, 17),
      rectangle(496, 198, 19, 50),
    ],
    pads: [[476, 164, 77, 63], [446, 229, 15, 27], [476, 209, 14, 12], [506, 229, 15, 27]],
  },
  {
    x: 326, y: 190, from: .15, to: .35, lift: 111, dx: -14, dy: 0,
    polygons: [[
      [307, 136], [349, 137], [352, 147], [349, 187], [344, 203], [343, 216], [311, 218],
      [309, 202], [302, 197], [301, 184], [305, 148],
    ]],
    pads: [[328, 149, 34, 20], [326, 207, 32, 19]],
  },
  smd([239, 152, 53, 43], { from: .17, to: .36, lift: 85, dx: -32 }), // F1
  smd([380, 176, 23, 39], { from: .22, to: .39, lift: 81, dx: -13 }), // C1
  smd([560, 199, 23, 41], { from: .24, to: .41, lift: 95, dx: 28 }), // C2
];

const lm358Pads = [356, 373, 389, 406].flatMap(y => [[514, y, 21, 7], [586, y, 20, 7]]);
const signal = [
  {
    x: 551, y: 380, from: .39, to: .65, lift: 158, dx: 32, dy: 0,
    polygons: [
      [[526, 347], [577, 347], [579, 406], [576, 415], [523, 415], [520, 408], [522, 359]],
      ...lm358Pads.map(([x, y]) => rectangle(x - 13, y - 6, 26, 12)),
    ],
    pads: lm358Pads,
  },
  {
    x: 278, y: 246, from: .43, to: .61, lift: 92, dx: -35, dy: 0,
    polygons: [[[269, 222], [290, 224], [290, 231], [301, 233], [299, 264],
      [287, 265], [262, 266], [264, 253], [256, 253], [257, 240], [266, 240]]],
    pads: [[263, 248, 13, 8], [293, 237, 11, 7], [293, 261, 11, 7]],
  },
  {
    x: 397, y: 257, from: .46, to: .64, lift: 106, dx: -19, dy: 0,
    polygons: [[[386, 235], [405, 236], [406, 241], [420, 241], [420, 257], [418, 278],
      [384, 281], [383, 269], [373, 268], [374, 255], [384, 254]]],
    pads: [[381, 261, 14, 8], [413, 247, 12, 8], [413, 273, 12, 8]],
  },
  smd([616, 193, 29, 55], { from: .49, to: .68, lift: 98, dx: 21 }), // D2
  smd([674, 193, 29, 56], { from: .52, to: .71, lift: 109, dx: 34 }), // D3
  smd([217, 386, 43, 28], { from: .55, to: .73, lift: 116, dx: -32 }), // D4
  {
    x: 347, y: 421, from: .58, to: .78, lift: 140, dx: -22, dy: 0,
    polygons: [
      [[305, 369], [389, 369], [394, 377], [394, 446], [390, 460], [299, 458], [296, 448], [300, 385]],
      rectangle(277, 393, 30, 20),
      rectangle(275, 429, 28, 20),
      rectangle(389, 394, 35, 20),
      rectangle(390, 429, 33, 20),
    ],
    pads: [[290, 403, 23, 15], [289, 438, 23, 15], [410, 404, 24, 15], [410, 438, 24, 15]],
  },
];

const passives = [
  [[247, 326, 23, 44], -22], // R7
  [[282, 313, 24, 43], -13], // R10
  [[295, 276, 55, 28], -16], // R6
  [[332, 233, 25, 43], -11], // R5
  [[464, 283, 22, 42], 10], // R3
  [[463, 333, 24, 44], -17], // R8
  [[530, 282, 23, 43], 15], // R4
  [[495, 430, 46, 24], 5], // R2
  [[618, 319, 26, 45], 24], // C3
  [[668, 348, 47, 25], 29], // R15
  [[670, 379, 48, 27], 18], // C8
  [[718, 412, 58, 32], 33], // R9
].map(([bounds, dx], index) => smd(bounds, {
  from: .71 + index * .009,
  to: .88 + index * .009,
  lift: 76 + (index % 3) * 14,
  dx,
}));

const pieces = [...supply, ...signal, ...passives];
const mountedAt = Math.max(...pieces.map(part => part.to));
const fadeLead = .075;

function drawBoardShadow(ctx) {
  ctx.save();
  ctx.translate(480, 464);
  ctx.scale(1, .105);
  const shadow = ctx.createRadialGradient(0, 0, 20, 0, 0, 438);
  shadow.addColorStop(0, "#030904bf");
  shadow.addColorStop(.76, "#03090478");
  shadow.addColorStop(1, "#03090400");
  circle(ctx, 0, 0, 438, shadow);
  ctx.restore();
}

function drawFootprints(ctx, layers) {
  for (const { part, distance } of layers) {
    if (distance < .025) continue;
    for (const [x, y, width, height] of part.pads) {
      box(ctx, x - width / 2, y - height / 2, width, height, "#92783d", 1);
      box(ctx, x - width * .4, y - height * .36, width * .8, height * .72, "#cfad65", .6);
    }
  }
}

function drawAssembly(ctx, board, progress) {
  if (progress >= mountedAt) {
    ctx.drawImage(board.mounted, 0, 0);
    return;
  }

  const layers = board.sprites.map(sprite => ({
    ...sprite,
    ...componentFrame(sprite.part, progress),
    opacity: Math.min(1, Math.max(0, (progress - sprite.part.from + fadeLead) / fadeLead)),
  }));
  layers.sort((a, b) => a.y - a.z - (b.y - b.z));

  ctx.drawImage(board.bare, 0, 0);
  drawFootprints(ctx, layers);
  for (const layer of layers) {
    if (layer.opacity > 0) drawLiftGuide(ctx, layer, layer.opacity);
  }
  for (const layer of layers) {
    if (layer.distance === 0) drawBoardSprite(ctx, layer);
  }
  for (const layer of layers) {
    if (layer.distance === 0 || layer.opacity === 0) continue;
    ctx.globalAlpha = layer.opacity;
    drawBoardSprite(ctx, layer);
  }
  ctx.globalAlpha = 1;
}

export async function createPyroScene(canvas) {
  const board = await loadBoardLayers({ url: renderUrl, outline, pieces, fallbackColor: () => [29, 51, 36] });
  if (!board) return null;

  return createCanvasScene(canvas, (ctx, progress) => {
    ctx.save();
    ctx.translate(-16, 46);
    ctx.scale(1.02, 1.02);
    drawBoardShadow(ctx);
    drawAssembly(ctx, board, progress);
    ctx.restore();
  });
}
