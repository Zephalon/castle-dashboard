// The great fire: a spark from the chimney lights the roof, everybody runs for buckets, and the fireboat puts it out.
// Only a play. Whether a service fails can be seen by its dark windows and the red number.
import { CHIMNEY, DOORS, WATER } from './castle.js';
import { FIRE, embers, flame } from './fire.js';
import { GLOW, INK, WHITE, chance, clamp, facing, mix, puff, ramp, range, tinted } from './pixels.js';
import { COATS, SKIN, WALKING } from './village.js';
import { FLOOR } from './watch.js';
import { NEAR, afloat } from './water.js';

const SPOTS = [[167, 101, 7, 11], [160, 106, 7, 9], [174, 104, 9, 13], [181, 101, 5, 9], [154, 110, 5, 7], [171, 111, 7, 8]];   // where it burns: column, base, width, height
const HELPERS = [148, 157, 173, 182];                     // columns of the servants with their buckets
const BOAT = { long: 36, high: 15, nozzle: 24, away: 36 };   // `away` from the middle of the fire, so the water flies in an arc
const MIDDLE = 169, CALLED = 5, ARRIVES = 13, SPRAYS = [14, 38.5], LEAVES = 42.5;       // seconds
const BANDS = [[232, 96, 84], [246, 196, 92], [130, 206, 120], [104, 170, 236], [160, 124, 214]];

/** How strongly a spot burns, from 0 to 1. One after the other catches fire, one after the other goes out. */
const heat = (time, i) => ramp(time, 2.5 + i * 1.3, 8 + i * 1.5) * (1 - ramp(time, 21 + i * 2.4, 26 + i * 2.4));
const total = time => SPOTS.reduce((sum, _, i) => sum + heat(time, i), 0) / SPOTS.length;

export const paintBlaze = (p, scene, visit, layer) => (layer === 'river' ? paintFireboat : paintRoof)(p, scene, visit);

/** Flames, smoke and the servants, counted from the corner of the castle. */
function paintRoof(p, scene, { time, takes }) {
  const { clock, state, colours, left, top } = scene, dim = scene.dim(), strength = total(time), wet = ramp(time, 17, 30), wind = Math.min(state.wind, 7);
  p.origin(left, top);
  // The first spark
  if (time < 4) range(12, i => {
    const age = time * 0.9 - i * 0.22;
    if (age > 0 && age < 1.3) p.dot(CHIMNEY[0] + age * (4 + i), CHIMNEY[1] - Math.sin(age * 2.1) * 9 + age * 5, FIRE[i % 3]);
  });
  // Scorched tiles, the roofer is quick
  p.faded(0.6 * ramp(time, 6, 14) * (1 - ramp(time, takes - 7, takes - 1)), () => SPOTS.forEach(([x, base, wide]) => p.rect(x - (wide >> 1), base - 3, wide, 3, INK).rect(x - (wide >> 1) + 1, base - 4, wide - 2, 1, INK)));
  const smoke = Math.max(strength, 0.55 * ramp(time, 10, 14) * (1 - ramp(time, 38, 47))), tone = mix(mix(colours.sky1, [44, 38, 50], 0.78), scene.steam(0.85), wet * 0.8);
  range(70, i => {
    const age = (clock * 0.13 + i / 70) % 1, x = MIDDLE + (chance(i, 211) - 0.5) * 20 + age * wind * 7 + Math.sin(age * 9 + i) * 3, y = 97 - age * 62;
    const seen = clamp(smoke * 2.4 - chance(i, 212)) * (1 - age) ** 0.7 * clamp((y + top - scene.clearance(x + left, 3)) / 8);
    p.faded(seen * 0.8, () => puff(p, Math.round(x), Math.round(y), 2 + Math.round(clamp(age * 3) * 2), tone));
  });
  if (strength > 0) p.glow(MIDDLE, 100, 40, (0.16 + state.night * 0.16) * strength, [255, 140, 70]);
  SPOTS.forEach(([x, base, wide, tall], i) => flame(p, scene, x, base, wide * Math.min(1, heat(time, i) * 1.5), tall * heat(time, i), i, 0.12 + state.night * 0.08));
  if (strength > 0.1) embers(p, scene, MIDDLE, 98, Math.round(strength * 18), 34, 12);
  HELPERS.forEach((x, i) => paintHelper(p, scene, x, i, time, takes, dim));
  p.origin();
}

/** Runs out with a bucket, throws as high as possible, cheers in the end. */
function paintHelper(p, scene, spot, i, time, takes, dim) {
  const door = DOORS[0], pace = 13, start = CALLED + i * 0.7, walk = (door - spot) / pace, out = clamp((time - start) / walk), back = clamp((time - (takes - 4.5) + i * 0.3) / walk);
  if (time < start || back === 1) return;
  const x = Math.round(door + (spot - door) * (out - back)), walks = out < 1 || back > 0, beat = Math.floor(scene.clock * 6) % 2, cheers = time > 38.5 && !walks, turn = (time * 0.62 + i * 0.27) % 1, throws = !walks && !cheers && time < 38;
  const y = FLOOR - 6 - (cheers && (beat + i) % 2 ? 2 : 0), { sprite, rect } = facing(p, x - 2, y, 4, back > 0 || !walks && spot < MIDDLE);
  p.faded(Math.min(out, 1 - back) * 5, () => {
    sprite(0, 0, WALKING[walks ? beat : 1], tinted({ h: COATS[(i + 3) % 5], f: SKIN, j: COATS[i], p: [58, 60, 88] }, dim));
    if (cheers) return void (rect(-1, 0, 1, 2, dim(SKIN)), rect(4, 0, 1, 2, dim(SKIN)));
    if (back) return;
    const up = throws && turn < 0.3;
    rect(3, up ? -1 : 3, 2, 2, dim([168, 176, 190]));
  });
  // It hardly ever gets there, but everybody helps
  if (throws) range(9, n => {
    const age = turn * 1.7 - n * 0.02;
    if (age > 0 && age < 1) p.dot(x + 2 + (n % 3 - 1) * age * 3, y - 2 - Math.sin(age * Math.PI) * (15 + n), mix(dim([130, 184, 232]), WHITE, chance(n, 213) * 0.5));
  });
}

/** Comes up the river, takes aim, and says goodbye with two fountains. */
function paintFireboat(p, scene, { turn, time, takes }) {
  const { clock, width, left, top, state } = scene, { long, high, nozzle, away } = BOAT, right = turn % 2 === 0, side = right ? 1 : -1, dim = scene.dim(0.4), night = state.night > 0.2;
  const edge = [-long - 16, width + 16], aim = left + MIDDLE - side * away, stop = aim - (right ? nozzle : long - 1 - nozzle), from = edge[right ? 0 : 1], to = edge[right ? 1 : 0], go = clamp((time - LEAVES) / (takes - LEAVES));
  const x = Math.round(from + (stop - from) * ramp(time, 1.5, ARRIVES) + (to - stop) * go ** 1.6), line = top + WATER + NEAR + (Math.sin(clock * 1.3) > 0.4 ? 1 : 0), moves = time < ARRIVES - 1 || go > 0, blink = Math.floor(clock * 4) % 2;
  const [red, dark, white, steel, glass] = [[214, 58, 48], [146, 38, 42], [246, 242, 234], [168, 176, 192], [104, 150, 178]].map(dim), tip = [right ? x + nozzle + 2 : x + long - nozzle - 3, line - 11];
  if (state.sunny) paintSpray(p, left + MIDDLE - side * 14, top + 146, ramp(time, 18, 24) * (1 - ramp(time, 36, 41)));
  afloat(p, scene, { x, line, width: long, height: high, right, wake: moves }, ({ rect, sprite }) => {
    rect(4, 2, 3, 7, dark), rect(4, 3, 3, 1, dim([246, 196, 74]));                                     // funnel
    rect(8, 3, 10, 6, white), rect(7, 2, 12, 1, red), rect(10, 4, 3, 2, night ? GLOW : glass), rect(14, 4, 3, 2, night ? GLOW : glass);
    rect(12, 0, 2, 2, [[90, 150, 255], [255, 96, 84]][blink]);
    rect(1, 8, 33, 1, white), rect(33, 7, 3, 1, white), rect(1, 9, 34, 2, red), rect(2, 11, 32, 2, red), rect(2, 11, 32, 1, white), rect(3, 13, 30, 2, dark);
    for (const [dx, late] of [[20, 0], [29, 1]]) sprite(dx, 4 - (time > 38.5 && (blink + late) % 2 ? 1 : 0), ['yyy', '.f.', 'kkk', 'kkk'], tinted({ y: [250, 206, 70], f: SKIN, k: [52, 60, 92] }, dim));
    rect(nozzle, 5, 2, 3, steel), rect(nozzle + 1, 4, 2, 1, steel), rect(nozzle + 2, 3, 1, 1, steel);
  });
  p.glow(right ? x + 13 : x + long - 14, line - high + 1, 12, 0.35 + state.night * 0.25, [[90, 150, 255], [255, 96, 84]][blink]);
  if (night) p.glow(tip[0] + side * 9, line - 6, 10, 0.3);
  if (moves || time > LEAVES) range(4, i => {
    const age = (clock * 0.6 + i / 4) % 1;
    p.faded((1 - age) * 0.6, () => puff(p, Math.round((right ? x + 5 : x + long - 6) - side * age * 8), Math.round(line - high - age * 9), 1 + Math.round(age * 2), scene.steam(0.5)));
  });
  const drop = i => mix(dim([116, 176, 230]), WHITE, 0.25 + chance(i + Math.floor(clock * 9), 214) * 0.7);
  /** Water from the nozzle to a point, highest shortly before it comes down. `front` is how far it has come. */
  const jet = (target, front, rear, salt) => range(64, i => {
    const s = (i + clock * 26 % 1) / 64;
    if (s > front || s < rear) return;
    const bow = (tip[1] - target[1]) / 0.9375, y = tip[1] - bow * (1 - ((s - 0.8) / 0.8) ** 2), loose = Math.max(0, s - 0.45) * 5;
    p.rect(tip[0] + (target[0] - tip[0]) * s + (chance(i + Math.floor(clock * 8), salt) - 0.5) * loose, y + (chance(i + Math.floor(clock * 8), salt + 1) - 0.5) * loose, s < 0.6 ? 2 : 1 + i % 2, 1, drop(i + salt));
  });
  const [begins, ends] = SPRAYS, front = clamp((time - begins) / 1.2), rear = clamp((time - ends) / 1);
  if (front && rear < 1) range(2, k => {
    const target = [left + MIDDLE + Math.sin(clock * 0.55 + k * 2.4) * 13, top + 102 + Math.sin(clock * 0.8 + k) * 4];
    jet(target, front, rear, 215 + k * 2);
    if (front === 1 && !rear) range(5, i => {
      const age = (clock * 1.1 + i / 5) % 1;
      p.faded((1 - age) * 0.8, () => puff(p, Math.round(target[0] + (chance(i, 219) - 0.5) * 9), Math.round(target[1] - age * 9), 2 + Math.round(age * 2), scene.steam(0.9)));
    });
  });
  const cheer = ramp(time, 39.8, 40.6) * (1 - ramp(time, 42, 42.8));
  if (cheer > 0.02) for (const way of [-1, 1]) range(34, i => {
    const s = (i / 34 + clock * 1.4) % 1;
    p.faded(cheer, () => p.rect(tip[0] + way * s * 22, tip[1] - Math.sin(s * Math.PI) * 26 * cheer + s * 9, 1 + i % 2, 1, drop(i)));
  });
}

/** A little rainbow in the spray. */
const paintSpray = (p, x, y, strength) => strength > 0 && p.faded(0.34 * strength, () => BANDS.forEach((colour, band) => range(150, i => {
  const angle = Math.PI * i / 150, radius = 32 - band;
  p.dot(x - Math.cos(angle) * radius, y - Math.sin(angle) * radius, colour);
})));
