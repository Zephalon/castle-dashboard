// The land around the castle: hills with their fields, woods, and a village that has grown over the centuries.
// Everything has its fixed place counted from the castle, so a wider window only shows more of it.
import { bayer, chance, mix, range } from './pixels.js';
import { paintTree } from './seasons.js';

export const WATER = 160;
export const MILL = { x: 352, wing: 9 };
export const STREET = [44, 88, 312, 372];               // columns of the street lamps
const CHURCH = 62;

/** Tops of the two hills behind the town. */
export const crest = x => Math.round(108 + 9 * Math.sin(x / 47 + 1) + 4 * Math.sin(x / 19));
export const near = x => Math.round(127 + 6 * Math.sin(x / 38 + 4) + 3 * Math.sin(x / 13 + 2));
/** The railway follows the ground, the ridge before it hides the train here and there. */
export const track = x => Math.round(135.5 + 2.4 * Math.sin(x / 31 + 0.4) + 1.1 * Math.sin(x / 12));
const ridge = x => Math.round(143 - 5 * Math.sin(x / 26 + 0.6) - 4 * Math.sin(x / 61 + 1.2));
/** The ground on which the front row of the houses stands. */
export const ground = x => Math.round(152.6 - 1.5 * Math.sin(x / 17 + 1) - 0.9 * Math.sin(x / 6.3));

/* ---------- Hills ---------- */

/** Colour of the field at a point: `deep` rows below the top of the hill. Fields get larger towards the front, hedges run between them. */
function field(c, x, deep, salt) {
  const wavy = deep + Math.sin(x / 11 + salt) * 1.4, row = wavy < 4 ? 0 : wavy < 10 ? 1 : 2, width = 15 + row * 8, along = (x + deep * 0.9 + row * 9 + salt * 5) / width, plot = Math.floor(along);
  if ((along - plot) * width < 1 || Math.abs(wavy - 4) < 0.5 || Math.abs(wavy - 10) < 0.5) return chance(Math.floor(x / 2) + row * 90, salt) < 0.75 && c.hedge;
  const pick = chance(plot * 5 + row, salt + 70);
  return pick < 0.3 ? c.crops[Math.floor((x + deep * 2) / 2) % 2 && deep > 3 ? 1 : 0] : pick < 0.5 ? c.crops[2] : pick < 0.72 ? c.crops[3] : null;
}

/** Trees on the far hill: column, size, kind. */
export const REMOTE = [[22, 3, 2], [27, 4, 0], [47, 3, 3], [118, 3, 0], [276, 3, 1], [329, 3, 3], [333, 4, 3], [365, 3, 2], [371, 4, 1], [-30, 4, 3], [-24, 3, 3], [430, 4, 0], [437, 3, 3]];

export function drawHills(p, c, from, to) {
  for (let x = from; x < to; x++) {
    [[crest(x), c.far, 1, 0.34], [near(x), c.near, 2, 0.5]].forEach(([top, [light, base], salt, share]) => {
      p.rect(x, top, 1, WATER - top, base);
      range(9, i => bayer(x, top + i) > (i + 1) / 10 && p.dot(x, top + i, light));
      range(24, i => {
        const colour = i > 1 && field(c, x, i, salt);
        if (colour) p.dot(x, top + i, mix(base, colour, share * c.fields));
      });
    });
    p.dot(x, track(x), c.rail);
  }
  // Lanes wind up the hills
  const lane = (startX, startY, endX, bend) => range(60, i => {
    const way = i / 59, x = startX + (endX - startX) * way + Math.sin(way * 9) * bend * (1 - way), y = startY + (crest(endX) + 1 - startY) * way;
    p.rect(x, y, way < 0.4 ? 2 : 1, 1, c.lane);
  });
  lane(100, 150, 58, 9), lane(306, 150, MILL.x + 1, 11), lane(30, 150, -40, 12), lane(384, 150, 440, 12);
  for (const [x, size, kind] of REMOTE) paintTree(p, c, x, crest(x) + 3, size, kind, c.remote);
}

/** Ridge with small groups of trees between the railway and the town. */
function woods(p, c, from, to) {
  for (let x = from; x < to; x++) {
    const top = ridge(x);
    p.rect(x, top, 1, WATER - top, c.ridge[1]);
    range(5, i => bayer(x, top + i) > (i + 1) / 6 && p.dot(x, top + i, c.ridge[0]));
  }
  for (let group = Math.floor(from / 34); group * 34 < to; group++) range(2 + Math.floor(chance(group, 31) * 4), i => {
    const pick = salt => chance(group * 7 + i, salt), x = Math.round(group * 34 + chance(group, 32) * 14 + i * 4.5 + pick(34) * 2);
    paintTree(p, c, x, Math.min(145, ridge(x) + 2), 2 + Math.floor(pick(33) * 3), Math.floor(pick(35) * 4), c.grove);
  });
}

/* ---------- Village ---------- */

/** Whatever stands in front hides the windows and roofs behind it. */
function hide(village, left, top, width, height) {
  const outside = ([x, y]) => x < left || x >= left + width || y < top || y >= top + height;
  village.panes = village.panes.filter(outside);
  village.eaves = village.eaves.filter(outside);
}

function pane(p, c, village, x, y, height, lit) {
  p.rect(x, y, 1, height, lit ? village.lamp : c.beam);
  if (lit) village.panes.push([x, y, height]);
}

/** No two houses are alike: gables, long roofs, barns, crooked ones, some half-timbered. Returns its width. */
function house(p, c, village, side, at, n, salt, small) {
  const pick = i => chance(n, salt + i), kind = pick(1), barn = kind > 0.86, long = kind > 0.46, timbered = !small && !barn && pick(2) < 0.45;
  const width = Math.round((long ? 9 : 6) + pick(3) * 5 - (small ? 2 : 0)), height = Math.round((long ? 4 : 5) + pick(4) * (long ? 3 : 5) - (small ? 1 : 0)), x = side > 0 ? at : at - width;
  const base = ground(x + width / 2) - (small ? 5 + Math.round(pick(5) * 4) : Math.round(pick(5) * 1.4)), top = base - height;
  const roof = barn ? 5 : long ? 3 + Math.round(pick(6) * 2) : Math.round(width * (0.5 + pick(6) * 0.3)), [plaster, plasterDark] = c.plaster[barn ? 4 : Math.floor(pick(7) * 4)], tiles = c.tiles[Math.floor(pick(8) * 4)];
  const peak = x + width * (0.4 + pick(9) * 0.2), hipped = pick(10) < 0.4 ? 1 : 0, darkAt = p.side > 0 ? x + width - 2 : x;
  hide(village, x - 1, top - roof, width + 2, height + roof);
  p.rect(x, top, width, height + WATER - base, plaster).rect(darkAt, top, 2, height, plasterDark).rect(x, base, width, WATER - base, c.turf[1]);

  range(roof, row => {
    const way = (row + 1) / roof;
    let left = peak - (peak - x + 1) * way, right = peak + (x + width + 1 - peak) * way;
    if (long) left = x - 1 + (roof - 1 - row) * hipped, right = x + width + 1 - (roof - 1 - row) * hipped;
    if (barn) left = x - 1 + [3, 2, 1, 0, 0][row], right = x + width + 1 - [3, 2, 1, 0, 0][row];
    left = Math.round(left), right = Math.max(left + 1, Math.round(right));
    p.rect(left, top - roof + row, right - left, 1, tiles[(row + n) % 3 === 0 ? 1 : 0]);
    if (!long) p.rect(p.side > 0 ? Math.round((left + right) / 2) : left, top - roof + row, Math.ceil((right - left) / 2), 1, tiles[1]);
    if (row % 2 === 0) village.eaves.push([left, top - roof + row, n, row], [right - 1, top - roof + row, n, row]);
  });
  if (long && !barn) range(width >> 1, i => village.eaves.push([x + i * 2, top - 1, n, i]));
  const chimney = [Math.round(x + width * (pick(11) < 0.5 ? 0.25 : 0.7)), top - (long ? roof + 1 : Math.round(roof * 0.6) + 1)];
  if (!barn && pick(12) < 0.7) {
    p.rect(chimney[0], chimney[1], 1, 3, c.beam);
    village.chimneys.push(chimney);
  }

  if (timbered) {
    p.rect(x, top + 3, width, 1, c.beam);
    range(Math.ceil(width / 4) + 1, i => p.rect(Math.min(x + width - 1, x + i * 4), top, 1, height, c.beam));
    if (!long) p.line(x + 1, top + 2, x + 3, top, c.beam);
  }
  if (barn) return p.rect(x + (width >> 1) - 1, base - 3, 3, 3, c.beam), width;
  range(height > 7 ? 2 : 1, floor => range(Math.max(1, Math.floor((width - 2) / 3)), i => (floor || i || pick(13) > 0.3) && pane(p, c, village, x + 2 + i * 3, top + 1 + floor * 4, 2, chance(n * 9 + floor * 5 + i, salt) > 0.35)));
  if (!small) p.rect(x + 1 + Math.floor(pick(14) * (width - 3)), base - 3, 2, 3, c.beam);
  return width;
}

/** From the castle outwards: first the crowded middle, then farms with trees and gardens between them. */
function settlement(p, c, village, side, start, end, salt) {
  for (const small of [true, false]) {
    let at = start + side * (small ? 4 : 0);
    for (let n = small ? 100 : 0; side * (end - at) > -16; n++) {
      const pick = i => chance(n, salt + 20 + i), away = Math.min(1, Math.abs(at - start) / 260);
      if (pick(0) < 0.2 + away * 0.35) {
        const size = 3 + Math.round(pick(1) * (small ? 1 : 3)), x = Math.round(at + side * size), tree = [x, ground(x) - (small ? 5 : 0), size, Math.floor(pick(2) * 4), c.garden];
        // Those of the front row stand on the bank before all houses
        if (small) hide(village, x - size, ground(x) - size * 3, size * 2, size * 3), paintTree(p, c, ...tree);
        else village.trees.push(tree);
        at += side * (size * 2 - 1);
      } else at += side * (house(p, c, village, side, at, n, salt, small) + Math.round(pick(3) * 3 - 0.6 + away * 5));
    }
  }
}

function church(p, c, village, x) {
  const [wall, dark] = c.plaster[0], tiles = c.tiles[3], shaded = (left, top, width, height) => p.rect(left, top, width, height, wall).rect(p.side > 0 ? left + width - 2 : left, top, 2, height, dark);
  hide(village, x - 1, 111, 26, 44);
  shaded(x, 126, 6, 29), shaded(x + 6, 140, 14, 15), shaded(x + 20, 143, 4, 12);
  range(14, row => p.rect(x + 3 - Math.ceil(row / 5), 112 + row, Math.ceil(row / 5) * 2 || 1, 1, tiles[row % 3 ? 0 : 1]));
  range(5, row => p.rect(x + 6 + (4 - row), 135 + row, 14 - (4 - row), 1, tiles[row % 2]));
  range(3, row => p.rect(x + 19, 140 + row, 3 + row, 1, tiles[0]));
  p.rect(x - 1, 126, 8, 1, dark).rect(x + 2, 134, 2, 2, c.beam);
  for (const [left, top, height] of [[x + 2, 129, 3], [x + 9, 143, 4], [x + 13, 143, 4], [x + 17, 143, 4], [x + 22, 146, 3]]) pane(p, c, village, left, top, height, true);
  p.rect(x + 2, 150, 2, 4, c.beam);
}

/** Meadow in front of the houses, it begins `deep` rows below their floors. */
function meadow(p, c, from, to, deep = 0) {
  for (let x = from; x < to; x++) {
    const top = ground(x) + deep;
    p.rect(x, top, 1, WATER - top, c.turf[bayer(x, top) > 0.5 ? 0 : 1]);
    if (chance(x, 45) < c.season.flowers * 0.3) p.dot(x, top + 1 + chance(x, 46) * 3, c.bloom[3 + Math.floor(chance(x, 47) * 3)]);
  }
}

/** Reeds in the shallow water. */
export function drawReeds(p, c) {
  for (const [x, width] of [[30, 12], [58, 7], [330, 8], [366, 14], [-36, 16], [424, 12]]) range(width, i => {
    const tall = 4 + chance(i, x) * 7, lean = (chance(i, x + 1) - 0.4) * 2.5;
    p.line(x + i, WATER, x + i + lean, WATER - tall, c.reed[i % 2]);
    if (tall > 8) p.rect(x + i + lean, WATER - tall - 1, 1, 2, c.reed[2]);
  });
}

/** Returns nothing, but fills `village` with windows [x, y, height], eaves [x, y, house, row], chimneys [x, y] and the `trees` for `drawBank()`. */
export function drawTown(p, c, village, from, to) {
  settlement(p, c, village, -1, 107, from - 8, 11);
  settlement(p, c, village, 1, 294, to + 8, 29);
  church(p, c, village, CHURCH);
}

/** Meadow and gardens between the houses and the river, on a plane of their own. */
export function drawBank(p, c, village, from, to) {
  meadow(p, c, from, to, 1);
  for (const tree of village.trees) paintTree(p, c, ...tree);
}

export const drawGround = (p, c, from, to) => (woods(p, c, from, to), meadow(p, c, from, to));

/** Tower of the windmill on the hill, its wings are part of the animation. */
export function drawMill(p, c) {
  const { x } = MILL, base = crest(x) + 3, [wall, dark] = c.mill;
  range(13, row => p.rect(x - 2 - (row >> 2), base - 13 + row, 5 + (row >> 2) * 2, 1, wall).rect(p.side > 0 ? x + 1 + (row >> 2) : x - 2 - (row >> 2), base - 13 + row, 2, 1, dark));
  p.rect(x - 2, base - 15, 5, 2, c.mill[2]).rect(x - 1, base - 16, 3, 1, c.mill[2]).rect(x, base - 3, 1, 3, c.mill[2]);
}
export const hub = () => [MILL.x, crest(MILL.x) - 11];
