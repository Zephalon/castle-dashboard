// Three great calamities that end well: a mountain turns out to be a volcano, an asteroid comes down behind the mountains, and a witch makes a toy of the castle.
// 'space' lies behind the mountains, 'clouds' before them, 'castle' before the walls, 'river' before everything. All of it counts from the corner of the picture.
import { MIDDLE, TERRACE } from './castle.js';
import { FIRE, embers, flame } from './fire.js';
import { shout } from './letters.js';
import { BASE, bend, shrunk, spring, unroof } from './magic.js';
import { NEAR as PEAKS } from './mountains.js';
import { INK, Painter, WHITE, bayer, chance, clamp, facing, mix, puff, ramp, range, round, tinted } from './pixels.js';
import { guest, onstage } from './stages.js';
import { COATS, SKIN, WALKING } from './village.js';
import { paintHag } from './visitors.js';
import { FLOOR } from './watch.js';

const ASH = [[150, 134, 138], [92, 80, 94], [50, 42, 60]], DUST = [[222, 196, 164], [168, 134, 112], [104, 78, 80]], BASALT = [66, 50, 58];
const HEAT = [255, 124, 66], WOOD = [150, 100, 62];

/** Columns where a mountain or a gap between two of them can be seen beside the castle, one of them has its turn. */
const outside = (columns, turn, { left, width }, edge) => {
  const seen = columns.filter(x => (x < 112 || x > 288) && x + left > edge && x + left < width - edge);
  return seen.length ? left + seen[Math.floor(chance(turn, 401) * seen.length)] : null;
};

/* ---------- Clouds of ash ---------- */

const clouds = new Map();
/** A round cloud, drawn once in every size and colour and only stamped from then on. */
function cloudlet(radius, colours) {
  const tones = colours.map(tone => tone.map(value => Math.round(value / 16) * 16)), key = `${radius} ${tones}`;
  if (!clouds.has(key)) {
    if (clouds.size > 160) clouds.clear();
    clouds.set(key, new Painter().reset(radius * 2 + 1, radius * 2 + 1).plot((x, y) => round(x - radius, y - radius, radius, tones, bayer(x, y))));
  }
  return clouds.get(key);
}

/** Shoots up from (x, y) between two moments, spreads up to `high` rows above it and drifts `lean` columns to the side. Never behind the texts. */
function plume(p, scene, { x, y, time, begins, ends, high, lean, colours, every = 0.22, life = 14, size = 1 }) {
  const born = Math.floor((Math.min(time, ends) - begins) / every), dim = scene.distant(0.5, 0.15), tones = colours.map(tone => dim(tone));
  for (let i = Math.max(0, Math.ceil((time - begins - life) / every)); i <= born; i++) {
    const age = time - begins - i * every, rise = high * (1 - Math.exp(-age / 2.6)) * (0.72 + chance(i, 403) * 0.35), radius = Math.round((3 + Math.min(1, age / 4.5) * 7 + chance(i, 404) * 3) * size);
    const column = x + lean * age ** 1.3 + (chance(i, 405) - 0.5) * (4 + rise * 1.1 * size), row = y - rise, hot = Math.round(clamp(1 - age / 2) * 3) / 3;
    p.faded(clamp(age * 5) * clamp((1 - age / life) * 2.4) * clamp((row - radius - scene.clearance(column, radius)) / 6 + 0.3), () => p.stamp(cloudlet(radius, hot ? tones.map((tone, k) => mix(tone, FIRE[k + 1], hot * 0.8)) : tones), column - radius, row - radius));
  }
}

/** The fire shines on the walls that face it, `side` is 1 for a fire on the right. */
function gleam(p, { left, top, width, height, state }, side, strength) {
  if (strength < 0.01) return;
  p.origin().context.globalCompositeOperation = 'source-atop';
  range(8, i => p.faded(strength * (0.24 + state.night * 0.16) * (i + 1) / 8, () => p.rect(side > 0 ? width * i / 8 : width * (7 - i) / 8, 0, Math.ceil(width / 8), height, HEAT)));
  p.origin(left, top).context.globalCompositeOperation = 'source-over';
}
const sideOf = (x, { width }) => x > width / 2 ? 1 : -1;

/* ---------- The volcano ---------- */

export const BURSTS = 7.5; const ENDS = 32;                             // seconds
const STREAMS = [[-0.46, 0.4], [0.14, 1.4], [0.52, 2.4], [-0.14, 4.5]];   // columns per row, seconds after the burst
const BOMBS = [0, 0.15, 0.3, 0.45, 5, 5.3, 11, 11.2, 16.5, 16.8];         // seconds after the burst

export const summit = (scene, turn) => scene.state.mountains.veil > 0.5 ? null : outside(PEAKS.filter(([, y]) => y < 87).map(([x]) => x), turn, scene, 18);
const pressure = time => ramp(time, BURSTS - 0.1, BURSTS + 0.3) * (1 - ramp(time, ENDS - 6, ENDS)) * (0.72 + 0.28 * Math.max(0, Math.sin(time * 1.15))) + 0.5 * Math.exp(-Math.abs(time - BURSTS - 0.5) * 1.6);

/** The ground trembles before, and all the more when it bursts. */
export function tremble(p, stage, scene, { time }) {
  const age = time - BURSTS, shakes = ramp(time, 1, BURSTS) * (age < 0 ? 0.9 : 0) + pressure(time) * 0.55 + (age > 0 ? 3 * Math.exp(-age * 1.1) : 0);
  bend(p, stage, scene, { rise: age > 0 && age < 0.7 ? Math.sin(age / 0.7 * Math.PI) * 5 : 0, lean: h => (scene.tick % 2 ? 1 : -1) * h * shakes });
}
export const redden = (p, scene, { x, time }) => gleam(p, scene, sideOf(x, scene), pressure(time));
export const stare = from => time => time > from && time < from + 5 ? 'wide' : null;

export function paintVolcano(p, scene, { x, time }, layer) {
  const { left, top, width, clock, state } = scene, side = sideOf(x, scene), y = top + PEAKS.find(([column]) => column === x - left)[1], power = pressure(time);
  if (layer === 'castle') return paintAsh(p, scene, x, y, side, time);
  p.faded(1 - state.mountains.veil, () => {
    p.glow(x, y - 4, 60, power * (0.05 + state.night * 0.5), HEAT);
    // First only a little steam, then the summit is gone
    if (time > 1 && time < BURSTS) range(6, i => { const age = (clock * 0.5 + i / 6) % 1; p.faded((1 - age) * 0.7 * ramp(time, 1, 4), () => puff(p, x + Math.sin(age * 5 + i) * 2, y - 2 - age * 14, 1 + Math.ceil(age * 2), scene.steam(0.6))); });
    const gone = 1 - ramp(time, 45, 49.5), dark = scene.distant(0.8, 0.5)(BASALT);
    p.faded(ramp(time, 4, BURSTS) * gone, () => range(7, row => p.rect(x - 1 - row, y - 1 + row, 3 + row * 2, 1, row + chance(row, 410) * 3 > 6 ? mix(dark, scene.colours.hill0, 0.4) : dark)));
    STREAMS.forEach(([lean, late], i) => {
      const long = ramp(time, BURSTS + late, BURSTS + late + 13) * 48, cooled = ramp(time, ENDS + i, ENDS + 10 + i);
      range(Math.floor(long), row => {
        const column = Math.round(x + lean * row + Math.sin(row * 0.5 + i * 2) * 1.4), fresh = chance(Math.floor(row * 0.6 - time * 4) + 400, 411 + i), tone = FIRE[fresh > 0.75 ? 0 : fresh > 0.35 ? 1 : 2];
        p.faded(gone, () => p.rect(column, y + 1 + row, row % 11 > 6 ? 3 : 2, 1, mix(tone, dark, cooled)));
        if (row % 7 === 3) p.glow(column, y + 1 + row, 7, (0.04 + state.night * 0.24) * (1 - cooled), HEAT);
      });
    });
    plume(p, scene, { x, y: y - 2, time, begins: BURSTS, ends: ENDS, high: Math.max(26, y - scene.clearance(x, 14) - 14), lean: -side * (1.7 + Math.min(2, state.wind * 0.2)), colours: ASH });
    if (power > 0.05) paintFountain(p, scene, x, y, time, power);
  });
}

/** Lava in the air: a fountain, and now and then a larger piece with a trail of smoke. */
function paintFountain(p, scene, x, y, time, power) {
  flame(p, scene, x, y + 2, 7 + power * 4, 24 * power, 412, 0.05 + scene.state.night * 0.4);
  range(70, i => {
    const lasts = 0.9 + chance(i, 413) * 1.1, since = time + chance(i, 414) * lasts, age = since % lasts, salt = Math.floor(since / lasts) * 70 + i;
    const column = x + (chance(salt, 415) - 0.5) * 58 * power * age, row = y - (34 + chance(salt, 416) * 34) * power * age + 27 * age * age;
    if (row < y + 9) p.rect(column, row, age < 0.6 ? 2 : 1, age < 0.6 ? 2 : 1, FIRE[Math.min(3, Math.floor(age / lasts * 4))]);
  });
  BOMBS.forEach((late, i) => {
    const age = time - BURSTS - late, speed = (i % 2 ? 1 : -1) * (13 + chance(i, 417) * 17), at = age => [x + speed * age, y - (40 + chance(i, 418) * 14) * age + 15 * age * age];
    if (age < 0 || age > 3.6) return;
    range(8, n => { const back = age - (n + 1) * 0.09; if (back > 0) p.faded(0.7 - n * 0.08, () => puff(p, ...at(back).map(Math.round), 1 + (n >> 2), n < 2 ? FIRE[2] : scene.distant(0.4, 0.2)(ASH[1]))); });
    const [column, row] = at(age);
    p.glow(Math.round(column), Math.round(row), 7, 0.1 + scene.state.night * 0.3, HEAT).rect(column - 1, row - 1, 4, 4, FIRE[2]).rect(column, row + 2, 3, 1, FIRE[3]).rect(column - 1, row - 1, 2, 2, FIRE[0]);
  });
}

/** Ash and sparks come down on the castle. Two children make the best of it. */
function paintAsh(p, scene, x, y, side, time) {
  const { left, top, width, clock } = scene, falls = ramp(time, 11, 16) * (1 - ramp(time, ENDS + 2, ENDS + 9)), dim = scene.dim(0, 0.3);
  shout(p, scene, 'WUMM!', x - side * 16, y + 22, time - BURSTS - 0.1, 2.6, { size: 2, colour: FIRE[1] });
  if (falls) range(Math.ceil(width / 9), i => {
    const row = (chance(i, 421) * 150 + clock % 600 * (7 + i % 4 * 2)) % 150, column = (chance(i, 422) * width + Math.sin(clock * 0.8 + i) * 5 + width) % width, glows = i % 4 === 0;
    p.faded(falls * clamp((row + top - 6 - scene.clearance(column, 2)) / 12) * (glows ? 0.5 + chance(Math.floor(clock * 5), i) * 0.5 : 0.7), () => p.rect(column, row + top - 6, 1, 1, glows ? FIRE[2] : dim(ASH[0])));
  });
  p.origin(left, top);
  onstage(p, () => range(2, i => {
    const { here, x: at, down, walks, right } = guest(time, 13 + i * 1.3, 44, side > 0 ? 268 - i * 11 : 128 + i * 11, side > 0);
    if (!here) return;
    const { sprite, rect } = facing(p, at, FLOOR - 6 + down, 4, walks ? right : side > 0), beat = Math.floor(clock * (walks ? 6 : 2) + i) % 2, brown = ramp(time, 22 + i * 3, 34 + i * 3);
    sprite(0, 0, WALKING[walks ? beat : 1], tinted({ h: i ? [226, 190, 96] : [112, 70, 48], f: SKIN, j: COATS[i ? 1 : 0], p: [58, 60, 88] }, dim));
    // Something sweet on a long stick
    if (time < 37 + i) rect(3, 2, 6, 1, dim(WOOD)), rect(9, 1 - (walks ? 0 : beat), 2, 2, mix(dim(WHITE), dim([172, 104, 58]), brown));
  }));
  p.origin();
  shout(p, scene, 'MJAM!', left + (side > 0 ? 258 : 142), top + FLOOR - 20, time - 38.5, 2.4);
}

/* ---------- The asteroid ---------- */

export const HITS = 11; const WAVE = 1.4;                           // seconds, and how long the blast needs to the castle
const GAPS = [46, 83, 320, 360];                           // columns between two mountains
const ALIEN = {
  walk: [['g...g.', '.g.g..', 'ggggg.', 'gwkgwk', 'ggggg.', '.ggg..', 'bbbbbg', 'gbbb..', '.b.b..', 'b...b.'], ['g...g.', '.g.g..', 'ggggg.', 'gwkgwk', 'ggggg.', '.ggg..', 'gbbbb.', '.bbbg.', '.b.b..', '..bb..']],
  waves: [['g...g.', '.g.g..', 'ggggg.', 'gwkgwk', 'ggggg.', '.grg.g', 'bbbbg.', 'gbbb..', '.b.b..', '.b.b..'], ['g...g.', '.g.g.g', 'ggggg.', 'gwkgwk', 'ggggg.', '.grgg.', 'bbbb..', 'gbbb..', '.b.b..', '.b.b..']],
};

export const crash = (scene, turn) => scene.state.mountains.veil > 0.6 ? null : outside(GAPS, turn, scene, 10);

/** The blast bends the castle and takes off its hats for a moment. */
export function blast(p, stage, scene, { x, time }) {
  const age = time - HITS - WAVE, side = sideOf(x, scene), rattles = age > -WAVE && age < 0 ? 0.8 : 0;
  const hats = age > 0 && age < 2.4 ? unroof(stage, scene, i => [-side * Math.sin(clamp(age / 2.2) * Math.PI) * (9 + i % 2 * 4), -Math.sin(clamp(age / (1.9 + i % 3 * 0.2)) * Math.PI) * (20 + i % 3 * 8)]) : stage;
  bend(p, hats, scene, { tall: 1 - spring(age, 1.8, 8) * 0.1, lean: h => (age > 0 ? -side * 13 * Math.exp(-age * 1.3) * Math.cos(age * 5) * h * h : 0) + rattles * (scene.tick % 2 ? 1 : -1) * h });
}
export const scorch = (p, scene, { x, time }) => gleam(p, scene, sideOf(x, scene), 2 * ramp(time, HITS - 2, HITS) * (1 - ramp(time, HITS + 1.5, HITS + 7)));

export function paintAsteroid(p, scene, { x, time }, layer) {
  const { width, height, top } = scene, age = time - HITS, side = sideOf(x, scene), line = top + 102;
  if (layer === 'space') return age < 0 ? paintFireball(p, scene, x, line, side, time) : paintImpact(p, scene, x, line, side, time);
  if (layer === 'castle') return paintArrival(p, scene, x, line, side, time);
  if (age < 0 || age > 4) return;
  // One flash, then the blast runs over the land
  p.faded(0.85 * Math.exp(-age * 3), () => p.rect(0, 0, width, height, [255, 248, 230]));
  range(34, i => {
    const way = (age - 0.3 - chance(i, 431) * 0.7) / 1.6, far = side > 0 ? x : width - x, column = far - way * (far + 60) * (1 + chance(i, 432) * 0.4), long = 8 + Math.floor(chance(i, 433) * 18);
    if (way > 0 && way < 1.2) p.faded(0.7, () => p.rect(side > 0 ? column : width - column - long, top + 60 + chance(i, 434) * 98, long, 1 + i % 2, DUST[i % 2]));
  });
}

/** At first it is only a star that grows. */
function paintFireball(p, scene, x, line, side, time) {
  const { width, clock } = scene, from = Math.round(width / 2 - side * Math.min(76, width * 0.22)), start = scene.clearance(from, 8) + 8, way = clamp((time - 5) / (HITS - 5)) ** 2.2;
  const at = share => { const column = from + (x - from) * share; return [column, Math.max(start + (line - start) * share ** 1.8, scene.clearance(column, 8) + 6)]; }, [ax, ay] = at(way).map(Math.round), radius = Math.round(2 + way * 9);
  p.glow(ax, ay, 14 + Math.round(way * 40), (ramp(time, 0, 5) * 0.4 + way * 0.4) * (0.3 + scene.state.night * 0.7), [255, 176, 104]);
  if (!way) return void p.faded(ramp(time, 0, 1), () => {
    const long = Math.round(time * 0.8 + Math.sin(clock * 9) * 0.8);
    p.rect(ax - long, ay, long * 2 + 1, 1, FIRE[1]).rect(ax, ay - long, 1, long * 2 + 1, FIRE[1]).rect(ax - 1, ay - 1, 3, 3, FIRE[0]);
  });
  range(60, i => {
    const back = way - (i + 1) * (0.004 + way * 0.011);
    if (back <= 0) return;
    const [tx, ty] = at(back), wide = (1 - i / 80) * radius * 0.8;
    p.faded((1 - i / 60) * 0.9, () => range(3, n => puff(p, Math.round(tx + (chance(i + scene.tick, 435 + n) - 0.5) * wide * 2), Math.round(ty + (chance(i + scene.tick, 437 + n) - 0.5) * wide * 2), 1 + Math.round((1 - i / 60) * radius * 0.35), FIRE[Math.min(4, Math.floor(i / 11))])));
  });
  p.blob(ax, ay, radius, [FIRE[0], [214, 150, 104], [118, 82, 82]]);
  if (radius > 4) p.rect(ax - 4, ay + 1, 3, 3, [94, 66, 72]).rect(ax + 1, ay - 3, 3, 2, [94, 66, 72]).rect(ax + 2, ay + 3, 2, 2, [94, 66, 72]);
}

function paintImpact(p, scene, x, line, side, time) {
  const age = time - HITS, burns = clamp(age * 6) * (1 - ramp(age, 1.5, 5.5)), radius = Math.round(8 + ramp(age, 0, 1.6) * 34);
  p.glow(x, line - 6, 60, burns * (0.2 + scene.state.night * 0.5), [255, 160, 90]);
  plume(p, scene, { x, y: line, time, begins: HITS + 0.2, ends: HITS + 9, high: Math.max(30, line - scene.clearance(x, 16) - 16), lean: -side * 1.2, colours: DUST, every: 0.14 });
  if (burns) p.faded(burns, () => [[1, [FIRE[1], FIRE[2], FIRE[3]]], [0.8, [FIRE[0], FIRE[1], FIRE[2]]], [0.5, [WHITE, FIRE[0], FIRE[1]]]].forEach(([share, tones]) => { const r = Math.round(radius * share); p.stamp(cloudlet(r, tones), x - r, line - r); }));
  if (burns) embers(p, scene, x, line - 10, 26, 50, 40);
  // Something there goes on shining
  p.glow(x, line - 4, 36, (0.3 + Math.sin(scene.clock * 2) * 0.1) * ramp(age, 5, 9) * (1 - ramp(age, 20, 28)), [120, 255, 170]);
}

/** Burning pebbles, and whoever had been sitting on the asteroid. */
function paintArrival(p, scene, x, line, side, time) {
  const { left, top, width, clock } = scene, age = time - HITS;
  shout(p, scene, 'KRAWUMM!', left + MIDDLE, top + 84, age - 0.15, 3, { size: 4, colour: FIRE[1], rim: [120, 44, 40] });
  if (age > 1.5 && age < 11) range(26, i => {
    const since = age - 1.5 - chance(i, 441) * 6, column = chance(i, 442) * width + side * -9 * since, row = top + since * 62 - 30, ground = top + 146 + i % 9;
    if (since > 0 && row < ground) p.faded(clamp((row - scene.clearance(column, 3)) / 10), () => p.rect(column + side * 2, row - 5, 1, 3, FIRE[3]).rect(column + side, row - 3, 1, 3, FIRE[2]).rect(column, row, 2, 2, FIRE[1]));
    else if (since > 0 && row < ground + 50) p.faded(1 - (row - ground) / 50, () => puff(p, Math.round(column), Math.round(ground - (row - ground) / 9), 2, scene.steam(0.6)));
  });
  const goal = side > 0 ? 264 : 130, { here, x: at, down, walks, right } = guest(time, HITS + 11, 99, goal, side > 0, 5), lifts = ramp(time, 40, 44), beam = ramp(time, 38, 39) * (1 - ramp(time, 44.5, 46)), dim = scene.dim(0, 0.35);
  if (!here || time > 46) return;
  const center = left + at + 3, floor = top + FLOOR, ceiling = scene.clearance(center, 9);
  if (beam) p.faded(beam * (0.34 + Math.sin(clock * 9) * 0.05), () => range(floor - ceiling, row => p.faded(clamp(row / 16), () => p.rect(center - 4 - (row >> 4), ceiling + row, 9 + (row >> 4) * 2, 1, [150, 255, 190]))));
  p.origin(left, top);
  const bob = !walks && time < 38 ? Math.floor(clock * 3) % 2 : 0;
  p.within([[TERRACE.left - 1, -top, TERRACE.right - TERRACE.left, 142 + top]], () => p.faded(1 - ramp(lifts, 0.6, 1), () => {
    const { sprite, rect } = facing(p, at, Math.round(FLOOR - 9 + down - lifts * 70), 6, walks ? right : side < 0);
    sprite(0, 0, time > 30 && time < 37.5 ? ALIEN.waves[Math.floor(clock * 4) % 2] : ALIEN.walk[walks ? Math.floor(clock * 5) % 2 : bob], tinted({ g: [112, 214, 104], w: WHITE, k: INK, b: [214, 220, 236], r: [220, 80, 90] }, dim));
    if (time < 40) rect(-3, 6, 3, 3, dim([176, 112, 66])), rect(-2, 5, 1, 1, dim([110, 70, 50]));                     // with a suitcase
  }));
  p.origin();
  shout(p, scene, 'HALLO!', center, floor - 22, time - 30.5, 3);
  shout(p, scene, 'FALSCH HIER?', center, floor - 22, time - 34.4, 3);
}

/* ---------- The witch ---------- */

export const STEPS = [9.4, 10.3, 11.2]; const CASTS = 7, BACK = 34, SMALL = 0.25, ASIDE = 50, NUDGES = [26.4, 28];   // seconds, size and columns
const MAGIC = [[150, 255, 140], [206, 140, 255], [255, 236, 140]];
const CAT = {
  walk: [['.......o..o', 'o......oooo', 'o......oeoe', '.o.oooooopo', '.oooosooooo', '..oosooso..', '..oo....oo.', '.o.o...o.o.'], ['.......o..o', '.o.....oooo', 'o......oeoe', 'o..oooooopo', '.oooosooooo', '..oosooso..', '..oo....oo.', '...oo...oo.']],
  sits: ['....o..o', '....oooo', '....oeoe', '....oopo', '...oooo.', '..osowo.', 'o.osowo.', '.ooooooo'],
};

/** How large it is: it shrinks in three jolts and comes back with too much swing. */
function sizeAt(time) {
  if (time > BACK) return 1 - (1 - SMALL) * spring(time - BACK, 4.6, 7.5) * (1 - ramp(time, BACK + 1.6, BACK + 2.4));
  return STEPS.reduce((size, begins) => size - (1 - SMALL) / 3 * (time < begins ? 0 : 1 - spring(time - begins, 7, 16)), 1);
}

export function shrinks(p, stage, scene, { time }) {
  const size = sizeAt(time), small = clamp((1 - size) / (1 - SMALL)), wobble = NUDGES.reduce((sum, at) => sum + (time > at ? spring(time - at, 2.6, 11) * 0.4 * ramp(time, at, at + 0.15) : 0), 0);
  // Close to its real size every pixel has to stay where it is
  if (size > 0.96) return void bend(p, stage, scene, { tall: size, wide: size });
  p.faded(clamp((1 - size) * 3) * 0.5, () => range(5, row => p.rect(scene.left + 122 - row * 2, scene.top + 137 + row, 156 + row * 4, 1, INK)));
  shrunk(p, stage, scene, { size, aside: asideAt(time) * small, tilt: wobble, tall: time < STEPS[0] ? 1 : 1 + Math.sin(scene.clock * 3) * 0.02 * small });
}
const asideAt = time => ASIDE + NUDGES.reduce((sum, at) => sum + ramp(time, at, at + 0.4) * 4, 0);

export function paintShrink(p, scene, { time }) {
  const { left, top, width, clock } = scene, base = top + BASE, size = sizeAt(time), center = left + MIDDLE + asideAt(time) * clamp((1 - size) / (1 - SMALL));
  // Smoke whenever it changes
  for (const begins of [...STEPS, BACK]) range(22, i => {
    const age = time - begins, swell = begins === BACK ? sizeAt(BACK + 0.5) : sizeAt(begins), angle = i * 2.4;
    if (age > 0 && age < 1.6) p.faded((1.6 - age) * 0.6, () => puff(p, Math.round(left + MIDDLE + (center - left - MIDDLE) * 0.6 + Math.cos(angle) * (swell * 74 + age * 14)), Math.round(base - swell * 46 + Math.sin(angle) * (swell * 44 + age * 10)), 3 + i % 2, i % 3 ? scene.steam(0.8) : MAGIC[i % 2]));
  });
  shout(p, scene, 'PLOPP!', center, base - 46, time - STEPS[2], 1.8, { size: 2, colour: MAGIC[0] });

  // She comes from the left, has a good laugh above the gap and leaves to the right
  const free = clamp((1 - sizeAt(Math.min(time, BACK))) * 1.4) * ramp(time, 12, 15) * (1 - ramp(time, 31, 33.5)), comes = ramp(time, 0, 6), goes = ramp(time, 38, 45.5), hover = left + 100 + free * 74;
  const hx = Math.round(hover - (1 - comes) * (hover + 16) + goes * (width + 16 - hover) + Math.sin(clock * 0.9) * 2), want = top + 56 + free * 18 - (1 - comes) * 20 - goes * 44, hy = Math.round(Math.max(want, scene.clearance(hx, 8) + 4) + Math.sin(clock * 2.1) * 2);
  const casts = time > CASTS + 0.4 && time < STEPS[2] || time > BACK - 1.6 && time < BACK + 0.6, wand = [hx + 7, hy + 1];
  range(14, i => { const age = (clock * 0.9 + i / 14) % 1; p.faded((1 - age) * 0.8, () => p.dot(hx - 6 - age * 12, hy + 6 + age * 5 + chance(i, 451) * 3, MAGIC[i % 3])); });
  if (casts) {
    p.glow(...wand, 12, 0.5, MAGIC[Math.floor(clock * 6) % 3]);
    range(40, i => {
      const way = (clock * 0.8 + chance(i, 452)) % 1, goal = [center + (chance(i, 453) - 0.5) * 150 * Math.max(size, 0.3), base - chance(i, 454) * 100 * Math.max(size, 0.3)];
      p.faded(Math.sin(way * Math.PI), () => p.rect(wand[0] + (goal[0] - wand[0]) * way, wand[1] + (goal[1] - wand[1]) * way - Math.sin(way * Math.PI) * 12, 1 + i % 2, 1 + i % 2, MAGIC[i % 3]));
    });
  }
  paintHag(p, scene, hx, hy - (time > 13 && time < 16.4 ? Math.floor(clock * 6) % 2 : 0), true);
  shout(p, scene, 'HEX HEX!', hx + 6, hy - 12, time - CASTS, 2.2, { colour: MAGIC[0] });
  shout(p, scene, 'HIHIHI!', hx, hy - 12, time - 13, 2.6, { colour: MAGIC[1] });
  shout(p, scene, 'NA GUT!', hx, hy - 12, time - BACK + 3.4, 2, { colour: MAGIC[0] });
  p.origin(left, top);
  paintAmazed(p, scene, time);
  p.origin();
  shout(p, scene, 'OH!', left + 279, top + FLOOR - 16, time - 17.5, 2.2);
  for (const at of NUDGES) shout(p, scene, 'PIEPS!', center, base - 40, time - at - 0.1, 1.3);
}

/** A child does not believe its eyes, and the cat wants to play. */
function paintAmazed(p, scene, time) {
  const { clock } = scene, dim = scene.dim(0, 0.25), child = guest(time, 13.5, BACK + 1.4, 277, true, 12), fur = tinted({ o: [232, 150, 72], s: [190, 104, 48], w: [250, 236, 214], e: [92, 200, 110], p: [240, 150, 150] }, dim);
  const cat = guest(time, 14, BACK + 6.6, 216, false, time < BACK ? 11 : 24), sits = time > 24 && time < BACK, paws = NUDGES.some(at => time > at - 0.25 && time < at + 0.35);
  onstage(p, () => {
    if (child.here) {
      const { sprite, rect } = facing(p, child.x, FLOOR - 6 + child.down, 4, child.walks && child.right), beat = Math.floor(clock * 7) % 2;
      sprite(0, 0, WALKING[child.walks ? beat : 1], tinted({ h: [206, 120, 62], f: SKIN, j: COATS[3], p: [58, 60, 88] }, dim));
      if (!child.walks) rect(-1, 0, 1, 2, dim(SKIN)), rect(4, 0, 1, 2, dim(SKIN));             // both hands on the head
    }
    if (!cat.here) return;
    const leaps = time > BACK && time < BACK + 0.7 ? Math.sin((time - BACK) / 0.7 * Math.PI) * 14 : 0, { sprite, rect } = facing(p, cat.x, Math.round(FLOOR - 7 + cat.down - leaps), 11, cat.walks ? cat.right : true);
    if (sits) sprite(1, 0, CAT.sits, fur), rect(paws ? 8 : 7, paws ? 3 : 6, paws ? 4 : 1, 1, fur.o);
    else sprite(0, 0, CAT.walk[Math.floor(clock * (time > BACK ? 9 : 5)) % 2], fur);
  });
}
