import { boardProjection, box, circle, label, lqfpPins, offsets, polygon, trace } from "./montaj-sahnesi.js";

const projection = boardProjection({ originX: 480, originY: 333, shear: -.58, tilt: .24, depth: .62 });
const { project, plane, solid } = projection;

const boardWidth = 582;
const boardDepth = 326;
const mountingHoles = [[-265, -137], [265, -137], [265, 137], [-265, 137]];
const metal = "#c3cace";
const brass = "#c2a168";

const control = { kind: "control", x: -179, y: 4, from: .12, to: .34, lift: 136, dx: -36, dy: 16 };
const drivers = [-70, 32, 134].map((x, index) => ({
  kind: "driver", x, y: 17, from: .39 + index * .021, to: .59 + index * .025,
  lift: 83, dx: (index - 1) * 10, dy: 14,
}));
const switches = [-96, -45, 6, 57, 108, 159].map((x, index) => ({
  kind: "switch", x, y: -94, from: .43 + index * .022, to: .63 + index * .022,
  lift: 116 + (index % 2) * 21, dx: (index - 2.5) * 10, dy: -15,
}));
const capacitors = [9, 61].map((y, index) => ({
  kind: "capacitor", x: 225, y, from: .52 + index * .035, to: .73 + index * .02,
  lift: 87 + index * 8, dx: 20, dy: index * 10,
}));
const connectors = [
  { kind: "terminal", count: 2, x: 233, y: -88, from: .76, to: .91, lift: 96, dx: 29, dy: -10 },
  { kind: "terminal", count: 3, x: 175, y: 119, from: .79, to: .95, lift: 127, dx: 24, dy: 20 },
  { kind: "header", count: 5, x: -186, y: 115, from: .83, to: .98, lift: 78, dx: -20, dy: 24 },
];
const passives = [
  [-249, -44], [-231, -83], [-207, -83], [-183, -83], [-158, -82], [-135, -64],
  [-248, 20], [-247, 42], [-239, 68], [-213, 69], [-188, 69], [-164, 70], [-141, 77],
  [-113, 4], [-103, 63], [-84, 64], [-54, 65], [-32, 58], [-9, 36], [2, 65],
  [24, 65], [45, 65], [64, 58], [89, 38], [106, 65], [127, 65], [150, 63], [176, 32],
].map(([x, y], index) => ({
  kind: "passive", x, y, from: .18 + index % 6 * .024, to: .36 + index % 6 * .025,
  lift: 32 + index % 5 * 9, dx: index % 2 ? 9 : -9, dy: 4,
  color: index % 3 === 0 ? "#c2a46e" : "#35393c",
}));
const components = [control, ...drivers, ...switches, ...capacitors, ...connectors, ...passives];

const controlRoutes = [
  [[-246, -46], [-229, -31], [-221, -31], [-208, -18]],
  [[-225, -82], [-219, -66], [-182, -66], [-164, -47]],
  [[-185, -82], [-185, -58], [-175, -48]],
  [[-159, -81], [-149, -71], [-148, -51], [-154, -44]],
  [[-249, 20], [-230, 20], [-218, 8], [-204, 8]],
  [[-246, 42], [-231, 42], [-214, 26], [-205, 26]],
  [[-235, 69], [-218, 85], [-204, 85], [-184, 66], [-184, 41]],
  [[-211, 68], [-197, 56], [-197, 42]],
  [[-162, 41], [-162, 55], [-151, 64], [-125, 64], [-104, 42], [-104, 27]],
  [[-146, 33], [-127, 51], [-101, 51], [-79, 29]],
  [[-144, 17], [-130, 30], [-106, 30], [-88, 12]],
  [[-143, -3], [-116, -3], [-95, 17], [-85, 17]],
  [[-162, 47], [-144, 60], [-119, 60], [-84, 94], [-50, 94], [-11, 55], [5, 55], [27, 32]],
  [[-173, 43], [-173, 60], [-132, 101], [-37, 101], [-5, 69], [22, 69], [55, 39], [93, 39], [119, 17]],
  [[-211, 114], [-211, 102], [-184, 85], [-173, 85], [-154, 104], [-77, 104]],
  [[-192, 114], [-192, 103], [-176, 92], [-150, 113], [-61, 113], [-27, 81]],
  [[-173, 115], [-173, 102], [-150, 124], [-102, 124]],
  [[-153, 115], [-145, 132], [-85, 132]],
  [[-46, 31], [-24, 51], [0, 51], [15, 65]],
  [[42, 30], [56, 43], [77, 43], [91, 60], [134, 60], [153, 38]],
  [[139, 30], [151, 46], [175, 46], [190, 33], [217, 33]],
  [[27, 8], [27, -14], [49, -38], [56, -38], [56, -53]],
  [[123, 8], [123, -20], [148, -45], [157, -45], [157, -56]],
  [[-70, 7], [-70, -14], [-95, -38], [-95, -51]],
  [[-53, 7], [-53, -19], [-46, -26], [-46, -54]],
  [[39, 6], [39, -20], [15, -44], [5, -44], [5, -54]],
  [[141, 7], [141, -19], [111, -48], [111, -55]],
];
const powerRoutes = [
  [[-113, -135], [182, -135], [210, -108], [219, -90]],
  [[-102, -51], [-102, -36], [-76, -24], [-40, -24], [-8, -53]],
  [[1, -52], [16, -36], [66, -36], [78, -24], [78, 29], [114, 67], [147, 67], [150, 115]],
  [[102, -52], [112, -37], [155, -37], [175, -17], [175, 118]],
  [[157, -52], [179, -50], [200, -26], [200, 116]],
  [[251, -86], [251, -46], [243, -38], [243, 4], [227, 14], [227, 65]],
  [[-135, -122], [-139, -111], [-139, -40], [-124, -24]],
  [[-75, -61], [-75, -46], [-57, -27]],
  [[-23, -65], [-24, -45], [-11, -33], [19, -33]],
  [[110, 129], [60, 129], [31, 109], [-45, 109]],
];

const mcuPins = offsets(12, 4.45);
const driverPins = offsets(4, 9.1);
const fetPins = [-9, 0, 9];

function chipPins(ctx, x, y, kind, fill, footprint = false) {
  if (kind === "control") {
    const extent = footprint ? 18 : 14;
    const width = footprint ? 3.3 : 2.35;
    lqfpPins(ctx, x, y, mcuPins, 30, extent, width, fill);
  } else {
    for (const step of driverPins) {
      const width = footprint ? 5.7 : 3.8;
      box(ctx, x + step - width / 2, y - (footprint ? 25 : 21), width, 13, fill, .8);
      box(ctx, x + step - width / 2, y + 10, width, footprint ? 15 : 11, fill, .8);
    }
  }
}

function drawFootprints(ctx) {
  for (const part of components) {
    const { x, y, kind, count } = part;
    switch (kind) {
      case "control":
      case "driver": {
        const size = kind === "control" ? 72 : 39;
        box(ctx, x - size / 2, y - size / 2, size, size, "#173628", 3, "#81ae9065");
        chipPins(ctx, x, y, kind, brass, true);
        break;
      }
      case "switch":
        box(ctx, x - 19, y - 34, 38, 60, "#1c3e2e", 3, "#75a88977");
        for (const offset of fetPins) circle(ctx, x + offset, y + 39, 3.8, brass, "#cbb783");
        break;
      case "capacitor":
        circle(ctx, x, y, 18, "#254331", "#75a889");
        circle(ctx, x - 5, y, 3.6, brass);
        circle(ctx, x + 5, y, 3.6, brass);
        break;
      case "terminal":
      case "header":
        for (const offset of offsets(count, kind === "terminal" ? 28 : 11)) {
          circle(ctx, x + offset, y, kind === "terminal" ? 6.8 : 3.8, brass);
          circle(ctx, x + offset, y, kind === "terminal" ? 3.1 : 1.65, "#342e25");
        }
        break;
      case "passive":
        box(ctx, x - 9.5, y - 4, 5.5, 8, brass, 1);
        box(ctx, x + 4, y - 4, 5.5, 8, brass, 1);
        break;
    }
  }
}

function drawSubstrate(ctx) {
  const left = -boardWidth / 2;
  const back = -boardDepth / 2;

  ctx.save();
  ctx.translate(502, 475);
  ctx.rotate(.24);
  ctx.scale(1, .22);
  const shadow = ctx.createRadialGradient(0, 0, 12, 0, 0, 400);
  shadow.addColorStop(0, "#020906c7");
  shadow.addColorStop(.67, "#03090773");
  shadow.addColorStop(1, "#03090700");
  circle(ctx, 0, 0, 400, shadow);
  ctx.restore();

  solid(ctx, 0, 0, -13, boardWidth, boardDepth, 13, "#1f4834", "#153024", "#10281e", 5);
  plane(ctx, -4, () => trace(ctx, [[left, -back], [-left, -back], [-left, back]], "#92754592", 2));
  plane(ctx, 0, () => {
    const lacquer = ctx.createLinearGradient(left, back, -left, -back);
    lacquer.addColorStop(0, "#2b5940");
    lacquer.addColorStop(.57, "#234b37");
    lacquer.addColorStop(1, "#17392b");
    box(ctx, left, back, boardWidth, boardDepth, lacquer, 5, "#74977c");
    box(ctx, left + 7, back + 7, boardWidth - 14, boardDepth - 14, "#101d0913", 4, "#8ab9974d");

    for (const path of powerRoutes) trace(ctx, path, "#a38b5559", 8);
    for (const path of powerRoutes) trace(ctx, path, "#8aa1695e", 4.1);
    for (const path of controlRoutes) trace(ctx, path, "#96b47e71", 1.65);

    for (const [index, path] of controlRoutes.entries()) {
      if (index % 3 !== 0) continue;
      const [x, y] = path.at(-1);
      circle(ctx, x, y, 2.2, "#bf9f53");
      circle(ctx, x, y, .85, "#292922");
    }

    drawFootprints(ctx);
    for (const [x, y] of mountingHoles) {
      circle(ctx, x, y, 11, "#ab8b54", "#d4bf85");
      circle(ctx, x, y, 7, "#101c15", "#554326");
    }

    label(ctx, "BLDC", -244, -109, 24);
    label(ctx, "36 V  /  250 W", -243, -93, 11);
    label(ctx, "HALL", -212, 139, 12);
    label(ctx, "U   V   W", 140, 144, 13);
    label(ctx, "DC IN", 206, -120, 11);
  });
}

function drawControl(ctx, x, y, z) {
  plane(ctx, z + 1.5, () => chipPins(ctx, x, y, "control", metal));
  solid(ctx, x, y, z + 1, 66, 66, 8, "#242a2a", "#121716", "#0c1512", 3, "#55594f");
  plane(ctx, z + 9, () => {
    box(ctx, x - 29, y - 29, 58, 58, "#272e2b", 2, "#424d47");
    circle(ctx, x - 24, y - 24, 2.65, "#79817a");
    label(ctx, "STM32", x, y - 3, 11, "#d6ded0", "center");
    label(ctx, "F103C8T6", x, y + 9, 7.6, "#a9b8aa", "center");
  });
}

function drawDriver(ctx, x, y, z) {
  plane(ctx, z + 1, () => chipPins(ctx, x, y, "driver", metal));
  solid(ctx, x, y, z + 1, 44, 28, 6, "#282d29", "#141a17", "#101514", 2, "#555d53");
  plane(ctx, z + 7, () => {
    circle(ctx, x - 16, y - 8, 2, "#82877a");
    label(ctx, "IR2104", x, y + 2, 8.2, "#ccd5c6", "center");
  });
}

function drawSwitch(ctx, x, y, z) {
  plane(ctx, z + 1, () => {
    for (const offset of fetPins) {
      box(ctx, x + offset - 1.8, y + 17, 3.6, 23, metal, 1);
    }
    box(ctx, x - 15, y - 32, 30, 30, "#a5aeab", 3, "#dae1df");
    circle(ctx, x, y - 22, 4.5, "#243a31", "#dbe0d9");
  });
  solid(ctx, x, y + 5, z + 1, 34, 33, 7, "#292e2b", "#151a17", "#101613", 2, "#555d51");
  plane(ctx, z + 8, () => {
    label(ctx, "IRFZ", x, y + 2, 7.6, "#c8d0c0", "center");
    label(ctx, "44N", x, y + 10, 7, "#b5c1b1", "center");
  });
}

function drawCapacitor(ctx, x, y, z) {
  const [cx, cy] = project(x, y, z);
  const wrap = ctx.createLinearGradient(cx - 18, cy, cx + 18, cy);
  wrap.addColorStop(0, "#141e1d");
  wrap.addColorStop(.53, "#343e3d");
  wrap.addColorStop(.79, "#222b2b");
  wrap.addColorStop(1, "#858c7a");
  box(ctx, cx - 17.3, cy - 29, 34.6, 38, wrap, 8);
  plane(ctx, z + 28, () => {
    circle(ctx, x, y, 15, "#9ea9a5", "#d6e1dc");
    circle(ctx, x, y, 11.4, "#828e8b");
    trace(ctx, [[x - 7, y], [x + 7, y]], "#5b6664", 1.35);
    trace(ctx, [[x, y - 7], [x, y + 7]], "#5b6664", 1.35);
  });
}

function drawTerminal(ctx, x, y, z, count) {
  const width = count * 28 + 6;
  solid(ctx, x, y, z, width, 35, 18, "#4f7853", "#335039", "#25402c", 2, "#83a778");
  for (const offset of offsets(count, 28)) {
    const middle = x + offset;
    const lip = y + 17.55;
    polygon(ctx, [
      project(middle - 9, lip, z + 13), project(middle + 9, lip, z + 13),
      project(middle + 9, lip, z + 4), project(middle - 9, lip, z + 4),
    ], "#18241a");
    polygon(ctx, [
      project(middle - 4, lip, z + 8), project(middle + 4, lip, z + 8),
      project(middle + 4, lip, z + 5), project(middle - 4, lip, z + 5),
    ], "#ad9766");
    plane(ctx, z + 18, () => {
      circle(ctx, middle, y + 1, 7, "#243c2c");
      circle(ctx, middle, y + 1, 5.3, "#b7bfad");
      trace(ctx, [[middle - 3.5, y + 1], [middle + 3.5, y + 1]], "#515e50", 1.2);
    });
  }
}

function drawHeader(ctx, x, y, z, count) {
  solid(ctx, x, y, z, count * 11 + 5, 16, 8, "#313732", "#1a201b", "#101912", 2, "#535b4b");
  for (const offset of offsets(count, 11)) {
    trace(ctx, [project(x + offset, y, z + 7), project(x + offset, y, z + 20)], "#cbb17b", 2.6);
  }
}

function drawPassive(ctx, x, y, z, color) {
  plane(ctx, z + 1, () => box(ctx, x - 8, y - 3.6, 16, 7.2, metal, .7));
  solid(ctx, x, y, z + 1, 10, 7, 3, color, "#292921", "#232820", 1);
}

function drawComponent(ctx, layer) {
  const { part, x, y, z } = layer;
  switch (part.kind) {
    case "control": drawControl(ctx, x, y, z); break;
    case "driver": drawDriver(ctx, x, y, z); break;
    case "switch": drawSwitch(ctx, x, y, z); break;
    case "capacitor": drawCapacitor(ctx, x, y, z); break;
    case "terminal": drawTerminal(ctx, x, y, z, part.count); break;
    case "header": drawHeader(ctx, x, y, z, part.count); break;
    case "passive": drawPassive(ctx, x, y, z, part.color); break;
  }
}

function drawEnergizedRoutes(ctx, progress) {
  if (progress < .93) return;
  plane(ctx, .3, () => {
    ctx.globalAlpha = (progress - .93) / .07 * .54;
    for (const index of [0, 2, 3, 4]) trace(ctx, powerRoutes[index], "#b7dc81", 2.6);
  });
}

export const bldcBoard = {
  projection,
  components,
  drawSubstrate,
  drawComponent,
  drawRoutes: drawEnergizedRoutes,
};
