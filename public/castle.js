// The static drawing: the castle with its terrace, and the shades of everything around it. Every service lives in one part of the building.
import { Layer, WHITE, chance, clamp, mix, random, range } from './pixels.js';
import { CHERRIES, CHERRY, paintCherryTree, paintPennants, paintBoxes, paintTerrace, paintTree, paintVine } from './seasons.js';
import { light } from './sky.js';
import { WATER, drawBank, drawGround, drawHills, drawMill, drawReeds, drawTown } from './town.js';
export { WATER, crest, near, track } from './town.js';

// Drawing grid. The castle itself (without its terrace) is `castle` wide and `tall` high, `terrace` must stay visible.
export const SIZE = { width: 400, height: 180, terrace: 190, castle: 160, tall: 158 };
export const MIDDLE = 200, TERRACE = { left: 108, right: 292, top: 142 };

/** Service id -> plane (see scene.js), clickable areas [x, y, width, height] and the position of its number. Back to front. */
export const PLACES = {
  fritzbox: { plane: 'towers', areas: [[155, 46, 17, 53]], badge: [163, 38] },
  battery: { plane: 'towers', areas: [[229, 46, 17, 53]], badge: [237, 38] },
  portainer: { plane: 'towers', areas: [[175, 28, 26, 70]], badge: [177, 34] },
  dashboard: { plane: 'hall', areas: [[147, 98, 107, 44], [183, 80, 35, 32]], badge: [200, 74] },
  nodered: { plane: 'corners', areas: [[122, 38, 27, 104]], badge: [135, 32] },
  zigbee: { plane: 'corners', areas: [[252, 38, 27, 104]], badge: [265, 28] },
  pihole: { plane: 'wall', areas: [[188, 132, 25, 28]], badge: [200, 127] },
  energy: { plane: 'hall', areas: [[217, 96, 34, 15]], badge: [224, 95] },   // solar panels
};

export const GATE = { x: 194, y: 145, width: 13, height: 15 };
export const CLOCK = { x: 200, y: 91, door: [198, 98, 5, 6] };   // in the gable: middle of the dial, and the door of the cuckoo below it
export const DOORS = [192, 208];                      // onto the terrace, beside the gate
export const KEEP = { x: 184, y: 58, half: 7 };       // its battlements
export const CHIMNEY = [153, 90];
export const SPIRES = { zigbee: [265, 44], flag: [184, 30] };
export const TREE = { x: 166, base: 141, height: 17, size: 9 }, BENCH = { x: 171, wide: 9 };       // in Advent a fir so high, otherwise a cherry tree with a crown of that size, and the bench below it
export const LAMPS = [122, 146, 170, 230, 254, 278];   // on the wall of the terrace
const VINES = { tower: [[126, 142, 46, 9]], wall: [[113, 160, 17, 10], [181, 160, 15, 7], [287, 160, 18, 9], [262, 160, 12, 8]] };   // root, base, height, width
export const FLANK = [[101, 158, 9, 0], [300, 158, 9, 1]];     // the great trees beside the terrace
export const PANELS = range(10, i => [218 + (i % 5) * 6 + (i < 5 ? 0 : 2), i < 5 ? 100 : 105]);

/** Share of white on roofs, hills and leaves and thickness of the snow: none, winter, hard frost. */
const COVER = [{ roof: 0, hill: 0, leaves: 0, depth: 0 }, { roof: 0.3, hill: 0.3, leaves: 0.2, depth: 1 }, { roof: 0.62, hill: 0.62, leaves: 0.45, depth: 2 }];

/** All shades that follow from the state of the moment. */
export function shades({ colours: natural, frost, cover: clouds, season, mountains: { meadow, veil, light: sunward, glow, contrast } }) {
  const { sky1, trim, hill0, hill1 } = natural, cover = COVER[frost], daylight = clamp((trim[0] - 122) / 118), sun = light(natural);
  // The hills take on the colour of the season
  const palette = { ...natural, hill0: mix(mix(hill0, hill1, 0.35), meadow, 0.2 * daylight), hill1: mix(hill1, meadow, 0.22 * daylight) };
  const snow = mix(sky1, [240, 246, 255], 0.45 + daylight * 0.5);
  const white = (names, share) => names.map(name => [name, mix(palette[name], snow, share)]);
  const colours = { ...palette, ...Object.fromEntries([...white(['slate', 'slate-lit'], cover.roof), ...white(['hill0', 'hill1'], cover.hill), ...white(['tree'], cover.leaves)]) };
  const { lit, wall, shade, slate, tree, sky2, glass } = colours;
  const black = [8, 8, 20], slateLit = colours['slate-lit'], air = mix(sky2, natural.hill0, 0.3);
  // Rain and fog swallow the colours, the more the farther away
  const veiled = (share, tones) => tones.map(tone => mix(tone, air, veil * share));
  const outside = colour => colour.map((value, i) => value * sun.far[i]), three = colour => [mix(colour, outside(WHITE), 0.2), colour, mix(colour, black, 0.36)];
  // Leaves of three kinds of trees and of the fir, by season
  const pink = CHERRY.map(colour => mix(tree, outside(colour), 0.92)), leafy = season.foliage.map(colour => mix(tree, outside(colour), 0.3 + season.leaves * 0.6)).map((colour, i) => i < 2 ? mix(colour, pink[i], season.cherry) : colour);
  const foliage = [...leafy, mix(tree, outside([50, 104, 76]), 0.6)].map(colour => mix(colour, snow, cover.leaves * 0.5));
  const planted = (share, haze, kinds = foliage) => ({
    tones: kinds.map(colour => veiled(haze, three(mix(colour, colours.hill1, share)))),
    bark: veiled(haze, [mix(outside([104, 78, 66]), colours.hill1, share)])[0],
    bloom: veiled(haze, BLOOM.map(colour => mix(outside(colour), colours.hill1, share * 0.8))),
    season,
  });
  const village = (colour, share = 0.62) => veiled(0.4, [mix(colours.hill1, outside(colour), share), mix(colours.hill1, mix(outside(colour), black, 0.3), share)]);
  const field = colour => mix(outside(colour), snow, cover.hill), grass = mix(tree, outside(mix(meadow, season.foliage[0], 0.4)), 0.62);
  return {
    ...colours, snow, depth: cover.depth, daylight, air, light: sun, side: sunward > 0.05 ? -1 : 1, low: glow,
    sunlight: daylight * clamp(contrast * 2.5 - 1.5) * (1 - clouds),
    ice: mix(snow, [150, 200, 240], 0.35),
    stone: [lit, wall, shade],
    roof: [slateLit, slate, mix(slate, black, 0.35)],
    brick: mix(wall, shade, 0.6),
    ledge: mix(wall, trim, 0.5),
    joint: mix(shade, black, 0.28),
    outline: mix(shade, black, 0.5),
    trimDark: mix(trim, shade, 0.5),
    // Dark windows mirror the sky, some of them the low sun
    panes: [mix(glass, sky1, 0.1 + daylight * 0.24), mix(glass, sky1, daylight * 0.1), mix(glass, sky2, 0.16 + daylight * 0.36), mix(glass, [255, 168, 88], glow * 0.85)],
    far: veiled(0.65, [mix(colours.hill0, sky2, 0.35), colours.hill0]),
    near: veiled(0.5, [mix(colours.hill1, colours.hill0, 0.5), colours.hill1]),
    ridge: veiled(0.45, [mix(colours.hill1, colours.hill0, 0.25), mix(colours.hill1, tree, 0.2)]),
    rail: veiled(0.5, [mix(colours.hill1, black, 0.24)])[0],
    ...planted(0, 0.1), garden: planted(0.2, 0.35), grove: planted(0.38, 0.45), remote: planted(0.55, 0.6),
    sakura: { near: planted(0, 0.1, pink), garden: planted(0.12, 0.3, pink), remote: planted(0.4, 0.5, pink) },   // whatever the calendar says, see blossom.js
    cherries: CHERRIES.map(outside),
    crops: [season.crop, mix(season.crop, black, 0.16), mix(season.crop, season.foliage[0], 0.6), season.foliage[2]].map(field), hedge: mix(tree, colours.hill1, 0.35), fields: (1 - veil) * (1 - cover.hill * 0.9) * (0.45 + daylight * 0.55),
    lane: veiled(0.5, [mix(colours.hill1, field([222, 202, 160]), 0.4)])[0],
    turf: veiled(0.3, [mix(grass, colours.hill1, 0.25), mix(grass, colours.hill1, 0.12)].map(colour => mix(colour, snow, cover.hill))),
    reed: [[150, 162, 96], [186, 170, 112], [112, 74, 52]].map(colour => mix(outside(mix(colour, season.foliage[2], 0.35 * season.leaves)), tree, 0.25)),
    plaster: PLASTER.map(colour => village(colour)), tiles: TILES.map(colour => village(colour, 0.7).map(tone => mix(tone, snow, cover.roof))),
    mill: [...village([236, 226, 206], 0.5), village([120, 74, 60], 0.6)[1]],
    beam: village([84, 60, 54], 0.75)[1], houseDark: village([84, 60, 54], 0.75)[1],
    vine: [[0, 0.9], [1, 1], [0, 0.65]].map(([kind, share]) => dimmed({ light: sun }, mix(season.foliage[kind], black, 1 - share))), stem: dimmed({ light: sun }, [92, 66, 58]),
  };
}

const BLOOM = [[255, 214, 228], [255, 240, 244], [250, 182, 208], [250, 214, 98], [255, 250, 240], [226, 92, 92]];
const PLASTER = [[238, 224, 196], [226, 188, 138], [214, 156, 128], [198, 208, 184], [150, 108, 80]];
const TILES = [[186, 88, 64], [156, 76, 60], [128, 90, 76], [104, 108, 128]];

/** Collects every window, so its light can be drawn separately from the walls. */
function windows(p, c, list, id, points, width, height) {
  for (const [x, y] of points) {
    const left = x - (width >> 1);
    const [top, body, glint, sunset] = c.panes, mirrors = c.low && chance(x * 7 + y, 48) < 0.3;
    p.rect(left, y, width, height, body).rect(left, y, width, height >> 1, top).rect(p.side > 0 ? left : left + width - 1, y + 1, 1, height > 3 ? 2 : 1, glint);
    if (mirrors) p.rect(left, y, width, height, sunset);
    p.rect(left - (width > 2), y + height, width + (width > 2 ? 2 : 0), 1, c.ledge);
    list.push({ id, x: left, y, width, height });
  }
}

const grid = (centre, columns, top, rows, step) => range(rows, row => columns.map(x => [centre + x, top + row * step])).flat();

function bricks(p, c, left, top, width, height, seed) {
  const next = random(seed);
  for (let i = 0; i < width * height / 16; i++) p.rect(left + 1 + next() * (width - 4), top + next() * height, 2, 1, next() > 0.3 ? c.brick : c.lit);
}

function wall(p, c, centre, half, top, base, seed) {
  for (let y = top; y < base; y++) p.shaded(centre, y, half, c.stone);
  bricks(p, c, centre - half, top, half * 2, base - top, seed);
  // Corner stones
  for (let y = top; y < base - 1; y += 4) p.rect(p.side > 0 ? centre - half : centre + half - 1, y, 2, 2, c.ledge).rect(p.side > 0 ? centre + half - 1 : centre - half, y + 2, 2, 2, c.joint);
}

const LARGE = {
  half: 11, columns: [-7, 0, 7], window: [3, 5], rows: 4, step: 13, drum: { half: 9, height: 13, columns: [-5, 0, 5], window: [2, 5] },
  tip: [0, 0, 0, 0, 1, 1, 0, 1, 2, 2, 1], lantern: 2, bell: [3, 3, 3, 4, 4, 5, 6, 7, 8, 9, 9, 9],
};
const SMALL = {
  half: 7, columns: [-3, 3], window: [2, 4], rows: 2, step: 10, drum: { half: 5, height: 9, columns: [-3, 0, 3], window: [1, 4] },
  tip: [0, 0, 0, 1, 1, 0, 1, 1], lantern: 1, bell: [2, 2, 3, 3, 4, 5, 5, 5],
};

/** Service id -> middle, top and base of the wall, shape. */
const TOWERS = { fritzbox: [163, 75, 105, SMALL], battery: [237, 75, 105, SMALL], nodered: [135, 80, 142, LARGE], zigbee: [265, 80, 142, LARGE] };

/** Square tower with balustrade, drum, bell shaped roof, lantern and spire. */
function tower(p, c, list, id, centre, top, base, { half, columns, window, rows, step, drum, tip, lantern, bell }) {
  wall(p, c, centre, half, top, base, centre);
  range(rows - 1, i => p.rect(centre - half, top + 3 + (i + 1) * step, half * 2 + 1, 1, c.ledge));
  windows(p, c, list, id, grid(centre, columns, top + 5, rows, step), ...window);
  p.rect(centre - half, top, half * 2 + 1, 1, c.joint);       // shadow of the balustrade, and below that of the roof

  let y = top - 2 - drum.height;
  for (let row = 0; row < drum.height; row++) p.shaded(centre, y + row, drum.half, c.stone);
  p.rect(centre - drum.half, y, drum.half * 2 + 1, 1, c.joint);
  windows(p, c, list, id, drum.columns.map(x => [centre + x, y + 3]), ...drum.window);
  p.rect(centre - half - 1, top - 3, half * 2 + 3, 1, c.trim).rect(centre - half - 1, top - 1, half * 2 + 3, 1, c.trim);
  range(half + 2, i => p.dot(centre - half - 1 + i * 2, top - 2, c.trim));
  p.rect(centre - drum.half - 1, y - 1, drum.half * 2 + 3, 1, c.trim);

  y -= 1 + bell.length;
  bell.forEach((width, row) => p.shaded(centre, y + row, width, c.roof));
  y -= 4;
  range(4, row => p.shaded(centre, y + row, lantern, c.stone));
  windows(p, c, list, id, [[centre, y + 1]], lantern, 3);
  y -= tip.length;
  tip.forEach((width, row) => p.shaded(centre, y + row, width, row < 3 ? [c.trim, c.trim, c.trim] : c.roof));
}

function keep(p, c, list) {
  const { x: centre, y: top, half } = KEEP;
  wall(p, c, centre, half, top, 105, 9);
  windows(p, c, list, 'portainer', grid(centre, [-3, 3], top + 6, 3, 12), 3, 5);
  range(4, i => p.rect(centre - half - 1 + i * 5, top - 4, 2, 4, i < 2 === p.side > 0 ? c.lit : c.wall));
  p.rect(centre - half - 1, top - 1, half * 2 + 3, 1, c.trim).rect(centre - half - 1, top, half * 2 + 3, 1, c.joint);
  range(14, row => p.shaded(centre, top - 15 + row, Math.floor(row * 0.42), c.roof));
  p.rect(centre, SPIRES.flag[1], 1, 14, c.trim);
}

/** Its walls go on a little behind the great towers, so no gap opens when those move. */
function hall(p, c, list) {
  const left = 146, right = 254, top = 112, base = 142, hidden = 4;
  p.rect(left - hidden, top - 2, right - left + 1 + 2 * hidden, base - top + 2, c.shade);
  range(14, row => {
    const inset = Math.round((13 - row) * 0.6);
    p.rect(left - 1 + inset, 98 + row, right - left + 3 - inset * 2, 1, c.roof[1]);
    range(14, i => p.rect(left + inset + 2 + i * 8 + (row % 4 > 1 ? 4 : 0), 98 + row, 3, 1, row % 2 ? c.roof[2] : c.roof[0]));
  });
  p.rect(left + 7, 98, right - left - 13, 1, c.roof[0]);
  p.rect(CHIMNEY[0] - 2, CHIMNEY[1] + 2, 5, 9, c.wall).rect(CHIMNEY[0] + 1, CHIMNEY[1] + 2, 2, 9, c.shade).rect(CHIMNEY[0] - 3, CHIMNEY[1] + 1, 7, 2, c.trim);
  for (const x of [166, 176]) {
    range(3, row => p.shaded(x, 101 + row, row + 1, c.roof));
    p.rect(x - 2, 104, 5, 6, c.wall);
    windows(p, c, list, 'dashboard', [[x, 105]], 3, 4);
  }
  p.rect(left, top, right - left + 1, base - top, c.wall);
  bricks(p, c, left, top, right - left, base - top, 77);
  range(3, row => p.rect(left, top + row * 10, right - left + 1, 1, row ? c.ledge : c.trim));
  p.rect(left, top + 1, right - left + 1, 1, c.joint);        // shadow of the eaves
  const columns = range(15, i => (i - 7) * 7);
  windows(p, c, list, 'dashboard', grid(MIDDLE, columns, top + 3, 3, 10).filter(([x, y]) => y < 130 || Math.abs(x - MIDDLE) > 12), 3, 5);
  for (const x of DOORS) p.rect(x - 3, 130, 7, 12, c.brick).rect(x - 2, 131, 5, 11, c.shade).rect(x, 132, 1, 10, c.joint);
}

/** Half widths of the stepped gable from top to bottom; the curved parts are the volutes. */
const GABLE = [0, 0, 1, 2, 3, 3, 3, 4, 5, 7, 8, 8, 8, 8, 8, 9, 10, 12, 12, 12, 12, 12, 12, 13, 14, 16, 17, 17, 17, 17, 17, 17, 17];

function gable(p, c, list) {
  const top = 112 - GABLE.length;
  GABLE.forEach((half, row) => {
    p.shaded(MIDDLE, top + row, half, [c.lit, c.wall, c.brick]);
    p.dot(MIDDLE - half, top + row, c.trim).dot(MIDDLE + half, top + row, c.trim);
    if (GABLE[row - 1] > 1 && half - GABLE[row - 1] > 1) p.rect(MIDDLE - half, top + row, half * 2 + 1, 1, c.trim);
  });
  for (const [half, row] of [[17, 25], [12, 17], [8, 10]]) for (const side of [-1, 1]) p.rect(MIDDLE + side * half, top + row - 4, 1, 4, c.trim);
  windows(p, c, list, 'dashboard', [...[-10, -5, 0, 5, 10].map(x => [MIDDLE + x, top + 27]), ...[-7, 8].map(x => [MIDDLE + x, top + 19])], 2, 4);
  clock(p, c);
}

const RIM = [2, 3, 4, 4, 4, 4, 4, 3, 2];
/** Dial and closed door, everything that moves is in clock.js. */
function clock(p, c) {
  const { x, y, door: [left, top, width, height] } = CLOCK, [wood, leaf, knob, face] = [[132, 88, 58], [92, 146, 96], [246, 196, 74], [250, 240, 214]].map(tone => dimmed(c, tone));
  RIM.forEach((half, row) => p.rect(x - half, y - 4 + row, half * 2 + 1, 1, c.outline));
  RIM.slice(1, -1).forEach((half, row) => p.rect(x - half + 1, y - 3 + row, half * 2 - 1, 1, face));
  p.rect(left, top - 1, width, 1, wood).rect(left - 1, top, width + 2, height, wood).rect(left, top, width, height, leaf);
  p.rect(x, top, 1, height, c.outline).dot(x - 1, top + 3, knob).dot(x + 1, top + 3, knob);
}

/** Points along both edges of a shape that is given by its half widths, every second row. */
const edges = (centre, top, halves) => halves.flatMap((half, row) => row % 2 ? [] : [[centre - half, top + row], [centre + half, top + row]]);
/** Points of a chain of lights that sags between its hooks. */
const chain = (from, to, y, sag, hooks = 6) => range(Math.floor((to - from) / 2) + 1, i => [from + i * 2, y + Math.round(Math.abs(Math.sin(i / hooks * Math.PI)) * sag)]);

const roofline = (...ids) => ids.flatMap(id => {
  const [centre, top, , { half, drum, bell }] = TOWERS[id];
  return [...edges(centre, top - 3 - drum.height - bell.length, bell), ...chain(centre - half - 1, centre + half + 1, top, 1, 4)];
});

/** Where lights hang at Christmas: on every plane of the castle, `gate` and `terrace` before it. */
export const HOOKS = {
  towers: [...roofline('fritzbox', 'battery'), ...edges(KEEP.x, KEEP.y - 15, range(14, row => Math.floor(row * 0.42))), ...chain(KEEP.x - KEEP.half - 1, KEEP.x + KEEP.half + 1, KEEP.y + 1, 1, 4)],
  hall: [...edges(MIDDLE, 112 - GABLE.length, GABLE), ...chain(148, 182, 113, 1, 2), ...chain(218, 252, 113, 1, 2)],
  corners: roofline('nodered', 'zigbee'),
  gate: [...edges(MIDDLE, 133, range(8, row => Math.ceil(row * 1.7))), ...edges(MIDDLE, GATE.y + 2, range(12, () => 7))],
  pennants: [chain(147, 180, 113, 2, 4), chain(220, 253, 113, 2, 4)],
  terrace: [...chain(TERRACE.left, MIDDLE - 13, TERRACE.top + 2, 2), ...chain(MIDDLE + 14, TERRACE.right, TERRACE.top + 2, 2)],
};

/** Without a railing, so nobody has to stand on top of it. */
function terrace(p, c) {
  const { left, right, top } = TERRACE, width = right - left;
  p.rect(left, top, width, WATER - top, c.shade);
  range(Math.ceil((WATER - top) / 3), row => {
    p.rect(left, top + 2 + row * 3, width, 1, c.joint);
    range(Math.ceil(width / 8), i => p.rect(left + (row % 2) * 4 + i * 8, top + row * 3, 1, 2, c.joint));
  });
  const next = random(5);
  range(60, () => p.rect(left + next() * (width - 4), top + Math.floor(next() * 6) * 3, 3, 1, c.brick));
  range(15, i => {
    const x = left + 6 + i * 12;
    if (Math.abs(x + 3 - MIDDLE) < 16) return;
    p.rect(x, WATER - 9, 6, 9, c.outline).rect(x + 1, WATER - 10, 4, 1, c.outline).rect(x, WATER - 9, 1, 9, c.joint);
  });
  p.rect(left - 1, top, width + 2, 1, c.trim).rect(left - 1, top + 1, width + 2, 1, c.trimDark);
}

/** The gate keeper. Its portcullis is part of the animation. */
function gate(p, c) {
  range(8, row => p.shaded(MIDDLE, 133 + row, Math.min(12, Math.ceil(row * 1.7)), c.stone).dot(MIDDLE - Math.ceil(row * 1.7), 133 + row, c.trim).dot(MIDDLE + Math.ceil(row * 1.7), 133 + row, c.trim));
  for (let y = 141; y < WATER; y++) p.shaded(MIDDLE, y, 12, c.stone);
  p.rect(MIDDLE - 13, 140, 27, 2, c.trim);
  range(3, i => p.rect(MIDDLE - 12, 145 + i * 5, 2, 2, c.ledge).rect(MIDDLE + 11, 145 + i * 5, 2, 2, c.joint));
  const { x, y, width, height } = GATE;
  p.rect(x - 1, y + 2, width + 2, height - 2, c.trim).rect(x, y, width, 2, c.trim).rect(x + 2, y - 1, width - 4, 1, c.trim);
}

/** A colour at the castle in the light of the moment. */
const dimmed = ({ light: { near } }, tone) => tone.map((value, i) => value * near[i]);

export function festiveTree(p, c) {
  const green = [[64, 150, 84], [38, 108, 66], [22, 70, 52]].map(tone => dimmed(c, tone));
  range(TREE.height - 2, row => p.shaded(TREE.x, TREE.base - TREE.height + row, Math.floor((row % 5) * 0.8 + row * 0.24), green));
  p.rect(TREE.x - 1, TREE.base - 2, 3, 2, c.outline);
}

/** The great towers throw a shadow on the hall. The lower the sun, the longer it is. */
function shadows(p, c) {
  const long = 5 + Math.round(c.low * 14);
  p.faded(0.26 * c.sunlight, () => range(30, row => {
    const width = Math.min(long, 1 + row);
    p.rect(p.side > 0 ? 147 : 254 - width, 112 + row, width, 1, [16, 12, 40]);
  }));
}

function bushes(p, c, from, to, seed, [small, large]) {
  const next = random(seed), { tones, bloom, season: { flowers } } = c;
  for (let x = from, i = 0; x < to; x += 3 + Math.floor(next() * 4), i++) {
    const radius = small + Math.floor(next() * (large - small + 1));
    p.blob(x, WATER - radius + 1, radius, tones[Math.floor(chance(i, seed) * 3)], radius - 2);
    if (chance(i, seed + 1) < 0.4) range(radius * flowers * 1.5, n => p.dot(x + (chance(i * 9 + n, seed + 2) - 0.5) * radius * 1.6, WATER - 1 - radius - chance(i * 9 + n, seed + 3) * (radius - 1), bloom[i % 6]));
  }
  p.rect(from, WATER - 2, to - from, 2, tones[2][2]);
}

const SNOWMAN = ['..kk..', '..kk..', '.kkkk.', '..ww..', '..kwoo', '.rrrr.', '.wwrw.', '.wkww.', 'wwwwws', 'wwkwws', '.wwss.'];

/** Icicles hanging from an edge, longer in hard frost. */
function icicles(p, c, tips, plane, left, right, y) {
  const next = random(left * 7 + y);
  for (let x = left; x < right; x += 1 + Math.floor(next() * 4)) {
    const length = 1 + Math.floor(next() * (1 + c.depth * 1.6));
    p.rect(x, y, 1, length, c.ice).dot(x, y, c.snow);
    tips.push([x, y + length - 1, plane]);
  }
}

/**
 * Draws everything that does not move, from back to front: the `hills`, the town on `land` with the gardens on its `bank`, the `towers` behind the great hall, the `hall` itself,
 * the icicles below its `eaves`, the great towers at its `corners`, and on `front` terrace and gate. Life in the village and the light of the windows are painted in between.
 * Pauses after each larger part, so nobody has to wait for all of it. Returns the windows in lighting order, the tips of the icicles with their plane, and windows, eaves and chimneys of the village.
 */
export function* drawLand({ hills: back, land, bank, towers, hall: house, corners, eaves, front }, c, { from, to, lamp, festive }) {
  const list = [], tips = [], village = { panes: [], eaves: [], chimneys: [], trees: [], lamp }, sheet = new Layer(undefined, { willReadFrequently: true }), { e: left, f: top } = land.pen.getTransform();
  for (const painter of [back, land, bank, towers, house, corners, eaves, front, sheet]) painter.side = c.side;
  let p = back;
  // Every part gets its own snow, so it also lies on roofs in front of other walls
  const part = (draw, ...options) => {
    if (!c.depth) return draw(p, c, ...options);
    draw(sheet.reset(p.sheet.width, p.sheet.height, left, top), c, ...options);
    p.origin().stamp(sheet.settle(c.snow, c.depth)).origin(left, top);
  };
  part(drawHills, from, to);
  part(drawMill);
  yield;

  p = land;
  part(drawGround, from, to);
  part(drawTown, village, from, to);
  p = bank;
  part(drawBank, village, from, to);
  yield;

  p = towers;
  for (const id of ['fritzbox', 'battery']) part(tower, list, id, ...TOWERS[id]);
  part(keep, list);
  if (c.depth) icicles(p, c, tips, 'towers', 177, 192, 59);
  p = house;
  part(hall, list);
  part(gable, list);
  shadows(p, c);
  if (c.season.summer) paintPennants(p, HOOKS.pennants, tone => dimmed(c, tone));
  // Behind the crown and the bench nobody can see whether there is light
  const { x: middle, base, height, size } = TREE, hides = ({ x, y }) => festive ? Math.abs(x + 1 - middle) < (y - base + height) * 0.36 && y > base - height + 2 : c.season.leaves > 0.5 || c.season.cherry > 0.5 ? ((x + 1 - middle) / (size + 2)) ** 2 + ((y + 2 - base + 15) / (size + 1)) ** 2 < 1 : false;
  const shown = list.filter(pane => !hides(pane));
  list.splice(0, list.length, ...shown);
  // All of this stands at the wall, behind whoever plays on the terrace
  if (festive) part(festiveTree);
  else part(paintCherryTree);
  if (c.depth) p.sprite(225, 131, SNOWMAN, { w: c.snow, s: mix(c.snow, c.hill1, 0.3), k: c.outline, o: dimmed(c, [240, 140, 60]), r: dimmed(c, [208, 62, 46]) });
  paintTerrace(p, c, tone => dimmed(c, tone));
  if (c.depth) for (const place of [[147, 182, 113], [219, 253, 113]]) icicles(eaves, c, tips, 'hall', ...place);
  yield;

  p = corners;
  for (const id of ['nodered', 'zigbee']) part(tower, list, id, ...TOWERS[id]);
  paintVine(p, c, VINES.tower, list);
  if (c.depth) for (const place of [[124, 147, 80], [254, 277, 80]]) icicles(p, c, tips, 'corners', ...place);
  yield;

  p = front;
  part(terrace);
  paintVine(p, c, VINES.wall);
  if (c.depth) icicles(p, c, tips, 'wall', TERRACE.left, TERRACE.right, TERRACE.top + 2);
  part(gate);
  paintBoxes(p, c, TERRACE.top, tone => dimmed(c, tone));
  for (const tree of FLANK) part(paintTree, ...tree);
  part(bushes, from, 112, 17, [2, 4]);
  part(bushes, 289, to, 23, [2, 4]);
  part(bushes, 92, 113, 41, [4, 6]);
  part(bushes, 288, 311, 43, [4, 6]);
  drawReeds(p, c);
  return { windows: list, icicles: tips, village };
}
