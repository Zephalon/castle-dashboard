// Spells on the whole castle: it sneezes, dances, turns into gingerbread or flies to the moon.
// `paint` draws what happens around it, `lights` what happens to its windows, and `enchant` puts it into the picture. Everything counts from the corner of the picture.
import { MIDDLE, WATER } from './castle.js';
import { FIRE } from './fire.js';
import { SPARKS } from './guests.js';
import { shout } from './letters.js';
import { BASE, TALL, bend, unroof } from './magic.js';
import { INK, Painter, WHITE, bayer, chance, clamp, facing, mix, puff, ramp, range, tinted } from './pixels.js';
import { shown, tune } from './stages.js';
import { COATS, SKIN, WALKING } from './village.js';
import { FLOOR } from './watch.js';

/** Swings out: from 1 at the beginning around 0. */
const spring = (age, calm = 2, quick = 9) => age < 0 ? 0 : Math.exp(-age * calm) * Math.cos(age * quick);

/* ---------- The castle sneezes ---------- */

const BREATHS = [6, 8, 10], SNEEZE = 12.4, NOSE = [200, 142];   // seconds, and the place between the eyes above the gate
const FEATHER = [['..ww.', '.wwww', 'swww.', 's....'], ['.....', 'wwww.', 'swwww', '..ww.']];

export const face = time => time > 4.5 && time < BREATHS[0] ? 'wide' : time > BREATHS[1] && time < SNEEZE + 1.6 ? 'shut' : time < SNEEZE + 4 ? 'wide' : null;

/** A feather tickles its nose. */
export function paintSneeze(p, scene, { time }, layer) {
  const { left, top, clock, tick } = scene, age = time - SNEEZE, dim = scene.dim(), centre = left + MIDDLE;
  if (layer === 'river') {
    const falls = clamp(time / 5), blown = Math.max(0, age), swing = Math.sin(time * 2.3), x = centre + (falls - 1) * 96 + swing * 9 * (1 - falls) + (falls === 1 ? Math.sin(clock * 9) * 2 : 0) + blown * 70, y = top + 46 + falls * (NOSE[1] - 46) - blown * 40 - Math.abs(swing) * 4 * (1 - falls);
    if (blown < 3) p.sprite(Math.round(x), Math.round(y), FEATHER[swing > 0 ? 0 : 1], { w: dim([255, 250, 240]), s: dim([200, 190, 214]) });
    // The river takes the rest
    if (age > 0 && age < 3.5) {
      p.faded(1.2 - age / 3, () => range(5, ring => [-1, 1].forEach(side => p.rect(centre + side * (age * 44 - ring * 9) - 5, top + WATER + 3 + ring * 2, 10, 1, WHITE))));
      range(60, i => {
        const way = age * (0.8 + chance(i, 311) * 0.9), dx = (chance(i, 312) - 0.5) * 150 * way, y = top + 146 + way * way * 30 - way * (10 + chance(i, 313) * 34);
        if (y < top + 178) p.faded(1.2 - age / 3, () => p.rect(centre + dx, y, 1 + i % 2, 1, mix(scene.steam(1), [150, 200, 240], chance(i, 314) * 0.7)));
      });
    }
    return;
  }
  BREATHS.forEach((begins, i) => shout(p, scene, `H${'A'.repeat(i + 1)}`, centre + 116, top + 66 - i * 9, time - begins, 1.5, { size: 1 + i }));
  shout(p, scene, 'HATSCHI!', centre + (age < 1 && tick % 2 ? 1 : 0), top + 82, age, 3.4, { size: 4, colour: [255, 236, 150], rim: [120, 44, 40] });
  // Dust from every window
  if (age > 0 && age < 2.6) p.origin(left, top).faded(1 - age / 2.6, () => scene.windows.forEach(({ x, y }, i) => {
    if (i % 2) return;
    const side = Math.sign(x - MIDDLE + 0.5), far = Math.sqrt(age) * (10 + chance(i, 315) * 16);
    puff(p, Math.round(x + side * far), Math.round(y - age * 5 + chance(i, 316) * 4), 1 + Math.round(Math.min(3, age * 3)), scene.steam(0.5 + chance(i, 317) * 0.4));
  })).origin();
  paintPigeons(p, scene, age);
  for (const [i, x] of [68, 334].entries()) shout(p, scene, 'GESUNDHEIT!', left + x, top + 106 - i * 5, time - 20 - i * 0.7, 5, { size: 1 });
  shout(p, scene, 'DANKE!', centre, top + 82, time - 26.5, 3, { size: 2 });
}

/** All pigeons leave the roofs at once. */
function paintPigeons(p, scene, age) {
  if (age <= 0 || age > 9) return;
  const { left, top, clock } = scene, tone = scene.dim(0.3)([206, 210, 226]), wing = scene.dim(0.3)([140, 146, 172]);
  range(34, i => {
    const way = age * (9 + chance(i, 318) * 12), angle = -Math.PI * (0.06 + chance(i, 319) * 0.88), x = left + 128 + chance(i, 320) * 144 + Math.cos(angle) * way * 1.6, y = top + 70 + chance(i, 321) * 24 + Math.sin(angle) * way * 0.75;
    if (y < scene.clearance(x, 3)) return;
    p.sprite(Math.round(x) - 2, Math.round(y), Math.floor(clock * 8 + i) % 2 ? ['w...w', '.wbw.'] : ['.....', 'wwbww'], { w: wing, b: tone });
  });
}

/** Breathes in three times, and then everything flies. */
export function sneeze(p, stage, scene, { time }) {
  const age = time - SNEEZE, full = age < 0 ? BREATHS.reduce((sum, begins) => sum + ramp(time, begins, begins + 0.8) / 3, 0) : 0, blow = spring(age, 1.7), nods = time > 26.4 && time < 28.4 ? Math.sin((time - 26.4) * Math.PI) ** 2 : 0;
  const hats = age > 0 && age < 9 ? unroof(stage, scene, i => {
    const flies = clamp((age - i * 0.07) / (1.7 + i * 0.16)), rests = i === 3 ? 1 - ramp(age, 8, 8.4) : 0;     // one of them comes down askew
    return [Math.sin(flies * Math.PI * 3) * 4 + (flies === 1 ? rests * 4 : 0), -Math.sin(flies * Math.PI) * (30 + i % 3 * 9) - (flies === 1 ? Math.abs(spring(age - 1.8 - i * 0.2, 3, 8)) * 4 + (i === 3 ? Math.sin(ramp(age, 7.6, 8.4) * Math.PI) * 6 : 0) : 0)];
  }) : stage;
  bend(p, hats, scene, {
    tall: 1 + full * 0.13 - blow * 0.26 - nods * 0.07, wide: 1 + full * 0.07 + blow * 0.13,
    lean: h => (age < 0 && full > 0.95 ? (scene.tick % 2 ? 0.7 : -0.7) * h : 0) + Math.sin(age * 9) * 5 * h * h * Math.exp(-Math.max(0, age) * 1.4) * (age > 0 ? 1 : 0),
  });
}

/* ---------- The castle dances ---------- */

const TEMPO = 2;                                          // beats per second
const NEON = [[255, 74, 132], [255, 190, 60], [90, 236, 130], [70, 190, 255], [180, 110, 255], [255, 120, 60]];
const WALLS = [[-1000, 151], [151, 173], [173, 214], [214, 249], [249, 1000]];   // parts that jump each for itself
const DANCERS = [116, 126, 138, 150, 160, 176, 222, 234, 244, 256, 268, 282], BALL = { x: 212, y: 58, half: 7 };

const music = (time, takes) => shown(time, takes, 4);
const count = clock => Math.floor(clock * TEMPO) % 9600;       // small enough for shifting bits
const loud = (clock, i) => Math.abs(Math.sin((clock * TEMPO + chance(i, 331) * 0.4) * Math.PI)) * (0.55 + chance(Math.floor(clock * TEMPO) + i * 7, 332) * 0.45);

/** Changing patterns run over all windows. */
export function flash(p, scene, { time, takes }) {
  const { clock, windows, width, height, left, top } = scene, level = music(time, takes), beat = count(clock), kind = Math.floor(beat / 12) % 4;
  // Dark as in a club, the ball throws spots on the walls
  p.origin().context.globalCompositeOperation = 'source-atop';
  p.faded(level * 0.42, () => p.rect(0, 0, width, height, INK));
  range(46, i => {
    const angle = clock * 0.5 + i * 0.41, x = left + BALL.x + Math.sin(angle) * (30 + chance(i, 333) * 80), y = top + 66 + chance(i, 334) * 74;
    p.faded(level * 0.55 * clamp(Math.cos(angle) + 0.7), () => p.rect(x, y, 3, 2, NEON[i % 6]).rect(x + 1, y - 1, 1, 4, NEON[i % 6]));
  });
  p.context.globalCompositeOperation = 'source-over';
  p.origin(left, top);
  windows.forEach(({ id, x, y, width: wide, height: high, index }) => {
    const part = WALLS.findIndex(([, to]) => x < to), rows = (BASE - y) / 80;
    const colour = [
      NEON[(Math.floor(x / 9) + beat) % 6],
      (index + beat) % 2 ? NEON[beat % 6] : NEON[(beat + 3) % 6],
      NEON[((Math.floor(Math.hypot(x - MIDDLE, y - 100) / 12) - beat) % 6 + 6) % 6],
      rows < loud(clock, part) * 1.25 ? rows > 0.8 ? NEON[0] : rows > 0.5 ? NEON[1] : NEON[2] : null,
    ][kind];
    p.faded(level, () => p.rect(x, y, wide, high, colour ?? INK));
    if (colour) p.glow(x + (wide >> 1), y + (high >> 1), 8, level * 0.3, colour);
  });
}

/** Everybody bounces: every part of the castle for itself, and all of them together from one side to the other. */
export function dance(p, stage, scene, { time, takes }) {
  const { clock } = scene, level = music(time, takes), sway = Math.sin(clock * TEMPO * Math.PI / 2) * 4.5 * level, bow = Math.sin(clock * 0.5) * 3 * level;
  bend(p, stage, scene, { strips: WALLS.map(([from, to], i) => [from, to, 1 + loud(clock, i) * 0.085 * level]), lean: h => sway * h * h + Math.sin(h * 3 + clock * 2) * bow * h });
}

export function paintDisco(p, scene, { time, takes }, layer) {
  const { clock, left, top, state } = scene, level = music(time, takes), { x: bx, y: by, half } = BALL, x = left + bx, y = Math.round(top + by - (1 - ramp(time, 0, 5) + ramp(time, takes - 5, takes)) * 110), beat = count(clock);
  if (layer === 'sky') {
    // Beams from the courtyard, they end before the texts
    range(7, i => {
      const from = left + 122 + i * 26, slope = Math.sin(clock * 0.8 + i * 1.7) * 0.75, colour = NEON[(i + (beat >> 2)) % 6];
      range(top + 104, row => {
        const line = top + 104 - row, wide = 3 + row * 0.13, at = from + slope * row, seen = clamp((line - scene.clearance(at, wide)) / 18 + 0.15);
        if (seen > 0) p.faded(level * 0.3 * seen, () => p.rect(at - wide / 2, line, Math.round(wide), 1, colour));
      });
    });
    return;
  }
  p.within([[0, scene.clearance(x, half) - 6, scene.width, 400]], () => {
    p.rect(x, 0, 1, Math.max(0, y - half), scene.dim(0, 0.4)([150, 156, 180])).glow(x, y, 26, level * 0.4, NEON[beat % 6]);
    range(half * 2 + 1, row => range(half * 2 + 1, column => {
      const dx = column - half, dy = row - half;
      if (dx * dx + dy * dy > half * half + 5) return;
      const turn = Math.floor(column + clock * 4 % 1200), cell = chance((turn >> 1) * 13 + (row >> 1), 335), shade = clamp(0.75 - (dx + dy) / 22);
      p.dot(x + dx, y + dy, cell > 0.86 ? WHITE : cell > 0.6 ? mix(NEON[(turn >> 1) % 6], WHITE, 0.35) : mix([70, 76, 112], [226, 232, 250], shade * (0.55 + cell * 0.6)));
    }));
    range(4, i => (beat + i) % 2 && p.rect(x - 1 + (i - 1.5) * 9, y - 9 + chance(beat, i) * 16, 1, 3, WHITE).rect(x - 2 + (i - 1.5) * 9, y - 8 + chance(beat, i) * 16, 3, 1, WHITE));
  });
  // Everybody dances on the terrace
  const dim = scene.dim(0, 0.35);
  p.origin(left, top);
  DANCERS.forEach((spot, i) => {
    const here = clamp(time * 0.8 - 2 - i * 0.2) * clamp((takes - time) * 0.8 - i * 0.12), jump = Math.abs(Math.sin((clock * TEMPO + i % 2 * 0.5) * Math.PI)), step = Math.round(Math.sin(clock * TEMPO * Math.PI / 2 + i) * 2), arms = (beat + i) % 2;
    p.faded(here, () => {
      const { sprite, rect } = facing(p, spot + step - 2, FLOOR - 6 - Math.round(jump * 3), 4, (beat + i) % 4 < 2);
      sprite(0, 0, WALKING[arms], tinted({ h: COATS[(i + 2) % 5], f: SKIN, j: NEON[(i + (beat >> 1)) % 6], p: [58, 60, 88] }, dim));
      rect(-1, arms ? 0 : 2, 1, 2, dim(SKIN)), rect(4, arms ? 2 : 0, 1, 2, dim(SKIN));
    });
  });
  if (level > 0.3) tune(p, scene, 118, 96, -2, 4), tune(p, scene, 284, 96, 2, 4);
  p.origin();
  shout(p, scene, 'SCHLOSSDISCO!', left + MIDDLE, top + 88, time - 5, 4, { size: 2, colour: NEON[beat % 6] });
}

/* ---------- The castle turns into gingerbread ---------- */

const DOUGH = [[226, 150, 84], [198, 118, 60], [158, 88, 46]], CRUST = [120, 64, 38], BERRY = [[255, 176, 206], [244, 124, 170], [206, 84, 138]], ICING = [255, 250, 244], MINT = [140, 224, 180];
const TURNS = [4, 11], BACK = [42, 48], SIDES = [100, 300], NIBBLES = [[122, 133, 6], [278, 134, 6], [123, 124, 6], [277, 125, 5], [127, 129, 6], [272, 131, 6], [124, 115, 5], [277, 116, 6]];   // seconds, columns, and [column, row, radius] of the bites
const EAVES = [[123, 147, 65], [156, 170, 64], [230, 244, 64], [253, 277, 65], [123, 147, 80], [253, 277, 80], [155, 171, 75], [229, 245, 75], [146, 182, 112], [218, 254, 112], [177, 191, 58]];   // from, to, row
const LOLLIPOPS = [[135, 36], [265, 36], [163, 42], [237, 42]];

const oven = { sheet: new Painter() };
/** The castle once more, but every stone, tile and pane as something sweet. Is baked only once for every light. */
function baked(scene) {
  const { width, height, left, top, colours: c, castle } = scene, key = `${scene.drawnFor} ${scene.turning.from}`;
  if (oven.key === key) return oven.sheet;
  oven.key = key;
  const dim = scene.dim(0, 0.12), sweets = [[c.roof, BERRY], [c.stone, DOUGH], [[c.brick, c.ledge, c.joint, c.outline], [DOUGH[2], ICING, CRUST, CRUST]], [[c.trim, c.trimDark, c.snow], [ICING, DOUGH[2], ICING]], [c.panes, c.panes.map(() => [104, 58, 44])], [c.vine, [MINT, MINT, mix(MINT, INK, 0.2)]]]
    .flatMap(([from, to]) => from.map((colour, i) => [colour, dim(to[i])])), known = new Map(), { data } = castle.shown.canvas.getContext('2d').getImageData(0, 0, width, height);
  const taste = (r, g, b) => {
    const id = (r >> 2) << 12 | (g >> 2) << 6 | b >> 2;
    if (!known.has(id)) known.set(id, sweets.reduce((best, [[r1, g1, b1], sweet]) => { const far = (r - r1) ** 2 + (g - g1) ** 2 + (b - b1) ** 2; return far < best.far ? { far, sweet } : best; }, { far: Infinity }).sweet);
    return known.get(id);
  };
  const p = oven.sheet.reset(width, height).plot((x, y) => { const at = (y * width + x) * 4; return data[at + 3] > 127 && taste(data[at], data[at + 1], data[at + 2]); }).origin(left, top), icing = dim(ICING), shade = dim([232, 214, 224]);
  // Icing runs down from all roofs
  for (const [from, to, y] of EAVES) range(to - from + 1, i => p.rect(from + i, y, 1, 2 + (i % 4 < 2 ? Math.floor(chance((from + i >> 1) + y, 341) * 5) : 0), i % 4 === 1 ? shade : icing));
  // Sugar canes at the corners, sweets on the walls, lollipops on the spires
  for (const x of [124, 145, 254, 275, 147, 252]) range(x === 147 || x === 252 ? 26 : 56, row => p.rect(x, BASE - 1 - row, 2, 1, (row + x) % 6 < 3 ? dim([232, 60, 74]) : icing));
  range(15, i => p.rect(152 + i * 7, 121, 2, 2, dim(SPARKS[i % 5])).dot(152 + i * 7, 121, dim(WHITE)));
  for (const x of [131, 138, 261, 268]) for (const y of [92, 105, 118, 131]) p.rect(x, y, 2, 2, dim(SPARKS[(x + y) % 5])).dot(x, y, dim(WHITE));
  for (const [x, y] of LOLLIPOPS) range(49, i => {
    const dx = i % 7 - 3, dy = Math.floor(i / 7) - 3, far = Math.hypot(dx, dy);
    if (far < 3.6) p.dot(x + dx, y + dy, (Math.atan2(dy, dx) * 2 / Math.PI + far * 0.9 + 8) % 2 < 1 ? dim([240, 70, 96]) : icing);
  });
  p.origin();
  return oven.sheet;
}

/** Column up to which the spell reaches: it comes from the left and leaves to the left. */
const reach = time => SIDES[0] + (SIDES[1] - SIDES[0]) * (clamp((time - TURNS[0]) / (TURNS[1] - TURNS[0])) - clamp((time - BACK[0]) / (BACK[1] - BACK[0])));

export function bake(p, scene, { time }) {
  const { left, top } = scene, edge = Math.round(reach(time));
  if (edge > SIDES[0]) p.origin().within([[0, 0, left + edge, top + BASE]], () => p.stamp(baked(scene))).origin(left, top);
}

const FAIRY = ['..g..', '.gfg.', '..f..', '.ppp.', 'ppppp', '..f..'], WINGS = [['w...w', 'ww.ww', '.w.w.'], ['.....', 'ww.ww', 'ww.ww']];

/** One bite after the other is missing from the corners of the towers. */
export function nibble(p, scene, { time }) {
  const edge = reach(time), bites = clamp((time - 17) / 20) * NIBBLES.length, crumb = scene.dim(0, 0.12)([250, 204, 140]), { context } = p;
  const bite = (grown, draw) => NIBBLES.forEach(([x, y, radius], i) => {
    const eaten = clamp(bites - i) * radius + grown;
    if (bites > i && x < edge) range(225, n => { const dx = n % 15 - 7, dy = Math.floor(n / 15) - 7; if (Math.hypot(dx, dy) + chance(n % 5 + i, 346) * 0.6 < eaten) draw(x + dx, y + dy); });
  });
  context.globalCompositeOperation = 'source-atop';
  bite(1.6, (x, y) => p.dot(x, y, crumb));
  context.globalCompositeOperation = 'destination-out';
  bite(0, (x, y) => p.dot(x, y, INK));
  context.globalCompositeOperation = 'source-over';
}

/** A fairy does it, Hansel and Gretel are hungry, and somebody in the tower gets angry. */
export function paintGingerbread(p, scene, { time, takes }) {
  const { left, top, clock, tick } = scene, edge = reach(time), dim = scene.dim(0, 0.35), turns = edge > SIDES[0] && edge < SIDES[1];
  p.origin(left, top);
  if (turns) range(60, i => {
    const y = 34 + chance(i + tick, 342) * 106, away = (chance(i + tick, 343) - 0.7) * 14;
    p.dot(edge + away, y, i % 3 ? SPARKS[i % 5] : WHITE);
    if (i % 12 === 0) p.rect(edge + away - 1, y, 3, 1, WHITE).rect(edge + away, y - 1, 1, 3, WHITE);
  });
  // Powdered sugar
  if (edge > 120) p.faded(clamp((edge - 120) / 60) * 0.9, () => range(40, i => p.dot(112 + chance(i, 344) * (edge - 112) + Math.sin(clock + i) * 3, 30 + (chance(i, 345) * 110 + clock * (5 + i % 4)) % 110, WHITE)));
  for (const [i, home] of [104, 292].entries()) {
    const goal = i ? 282 : 118, walk = clamp((time - 12 - i) / 4) - clamp((time - 37.5) / 4), x = Math.round(home + (goal - home) * walk), eats = walk === 1, beat = Math.floor(clock * (eats ? 5 : 7)) % 2;
    if (walk > 0) p.within([[107, 60, 186, 90]], () => {
      const { sprite, rect } = facing(p, x - 2, FLOOR - 6 - (eats && time > 33 ? beat : 0), 4, !i === time < 37.5);
      sprite(0, 0, WALKING[eats ? 1 : beat], tinted({ h: i ? [240, 206, 110] : [120, 76, 48], f: SKIN, j: i ? [214, 62, 74] : [64, 128, 84], p: i ? [250, 244, 236] : [92, 70, 60] }, dim));
      if (eats) rect(3, 1 + beat, 3, 2, dim(DOUGH[1])), range(3, n => p.dot(x + (i ? -3 : 3) + (chance(n + tick, 347) - 0.5) * 6, FLOOR - 4 + (clock * 9 + n * 2) % 5, dim(DOUGH[0])));
    });
  }
  // The witch looks out of the dormer window
  const looks = shown(clamp(time - 23, 0, 14), 14, 0.6);
  if (looks) p.within([[162, 98, 9, 12]], () => p.sprite(164, 110 - Math.round(looks * 7), ['..k..', '.kkk.', 'kkkkk', '.gge.', '.ggg.', '.ddd.'], tinted({ k: [64, 48, 92], g: [156, 200, 120], e: INK, d: [104, 60, 130] }, dim)));
  p.origin();
  // In a wide arc over the castle, in front of the edge of the spell
  const back = time > BACK[0] - 3, flies = back ? 1 - (time - BACK[0] + 1) / (BACK[1] - BACK[0] + 2) : (time - TURNS[0] + 2) / (TURNS[1] - TURNS[0] + 3);
  if (flies > 0 && flies < 1) {
    const x = Math.round(left + SIDES[0] - 20 + flies * (SIDES[1] - SIDES[0] + 40)), y = Math.round(Math.max(scene.clearance(x, 8), top + 70 - Math.sin(flies * Math.PI) * 52) + Math.sin(clock * 3) * 2);
    range(26, i => { const age = (clock * 0.9 + i / 26) % 1; p.faded(1 - age, () => p.dot(x + (back ? 1 : -1) * (4 + age * 22) + Math.sin(i * 3) * 3, y + 4 + age * 16 + Math.cos(i * 5) * 3, i % 2 ? [255, 236, 150] : SPARKS[i % 5])); });
    p.glow(x, y + 3, 16, 0.5, [255, 214, 240]).sprite(x - 2, y, WINGS[tick % 2], { w: [226, 244, 255] }).sprite(x - 2, y, FAIRY, { g: [255, 222, 110], f: SKIN, p: [255, 130, 190] }).rect(x + (back ? -5 : 4), y + 2, 2, 1, WHITE).glow(x + (back ? -5 : 5), y + 2, 6, 0.8, [255, 240, 170]);
  }
  shout(p, scene, 'KNUSPER, KNUSPER ...', left + 150, top + 88, time - 18, 4, { size: 1 });
  shout(p, scene, 'WER KNUSPERT DA?', left + 172, top + 88, time - 24, 5, { size: 1, colour: [196, 240, 150] });
  shout(p, scene, 'DER WIND!', left + 214, top + 121, time - 30, 4, { size: 1 });
}

/* ---------- The castle takes off ---------- */

const COUNT = 4, STARTS = 7.6, LANDS = 40, ROCKETS = [[135, 9], [163, 5], [200, 12], [237, 5], [265, 9]];   // seconds, columns and sizes of the engines
const HIGHEST = 40, SMALLER = 0.34;                        // rows without covering the texts, and how much smaller it looks up there

/** How far away it is, from 0 (on its place) to 1, and how many rows that are above the terrace. */
function flight(scene, time) {
  const far = ramp(time, STARTS, STARTS + 9) - ramp(time, LANDS - 11, LANDS), free = clamp(scene.top + 34 - scene.clearance(scene.left + MIDDLE, 48), 0, HIGHEST);
  return { far, size: 1 - SMALLER * far, up: far * (free + TALL * SMALLER) + Math.sin((time - STARTS) * 1.3) * 2.5 * far ** 6 };
}
const thrust = time => clamp((time - STARTS + 2.6) / 2.4) * (1 - ramp(time, LANDS - 0.6, LANDS + 0.4));

export const crew = time => time < STARTS + 3 || time > LANDS - 2 && time < LANDS + 2 ? 'wide' : null;

export function launch(p, stage, scene, { time }) {
  const { tick, clock } = scene, power = thrust(time), { up, size } = flight(scene, time), age = time - LANDS, bump = spring(age, 2.6, 10), turn = ramp(time, 21, 26.5) * 2 * Math.PI, rolls = up > 4 ? Math.sin(clock * 1.1) * 3 : 0;
  const hats = age > 0 && age < 1.4 ? unroof(stage, scene, i => [0, -Math.sin(clamp(age / (0.8 + i * 0.1)) * Math.PI) * (6 + i % 3 * 3)]) : stage;
  if (up > 0.5) paintShadow(p, scene, up);
  paintEngines(p, scene, power, up, turn, size);
  bend(p, hats, scene, { rise: up, tall: size - (age > 0 ? bump * 0.13 : 0) + (up < 1 ? power * 0.012 * (tick % 2) : 0), wide: (Math.abs(Math.cos(turn)) < 0.1 ? 0.1 : Math.cos(turn)) * size * (1 + (age > 0 ? bump * 0.06 : 0)), lean: h => rolls * h + (power && up < 6 ? (tick % 2 ? 0.8 : -0.8) * power : 0) });
}

/** Where it stood there is only a dark patch in the meadow. */
const paintShadow = (p, scene, up) => p.faded(clamp(up / 10) * 0.5, () => range(5, row => p.rect(scene.left + 122 - row * 2, scene.top + 137 + row, 156 + row * 4, 1, INK)));

/** Fire from below every tower. */
function paintEngines(p, scene, power, up, turn, small) {
  if (!power) return;
  const { left, top, clock } = scene, base = top + BASE - up;
  for (const [i, [column, size]] of ROCKETS.entries()) {
    const x = left + MIDDLE + (column - MIDDLE) * Math.cos(turn) * small, long = (size * 1.8 + chance(Math.floor(clock * 12), i) * size) * power * small + up * 0.3;
    p.glow(Math.round(x), Math.round(base + 5), 26, power * 0.55, FIRE[2]);
    range(Math.ceil(long), row => {
      const share = row / long, wide = Math.max(1, Math.round((size + 1) * small * Math.sqrt(1 - share) + (bayer(row, i + scene.tick) - 0.5) * 2));
      p.rect(x - wide / 2, base + row - 1, wide, 1, FIRE[Math.min(3, Math.floor(share * 4))]);
      if (wide > 4) p.rect(x - wide / 4, base + row - 1, wide >> 1, 1, FIRE[Math.max(0, Math.floor(share * 4) - 1)]);
    });
  }
}

/** Countdown, clouds of smoke and a little space on top. */
export function paintLiftoff(p, scene, { time }, layer) {
  const { left, top, clock, tick } = scene, power = thrust(time), { up, far } = flight(scene, time), centre = left + MIDDLE, near = clamp(1.25 - up / 34) * power, age = time - LANDS;
  // Smoke rolls over the terrace to both sides, some of it down to the river
  const tones = [0.95, 0.7, 0.45].map(share => mix(scene.steam(share), FIRE[1], 0.12));
  if (near > 0 || age > -1 && age < 4) range(layer === 'river' ? 14 : 34, i => {
    const life = (clock * 0.42 + i / (layer === 'river' ? 14 : 34)) % 1, side = i % 2 ? 1 : -1, x = centre + side * (8 + chance(i, 351) * 60 + life * 74), y = layer === 'river' ? top + 146 + life * 14 : top + 140 - life * (10 + chance(i, 352) * 16), radius = 2 + Math.round(life * 5);
    p.faded((1 - life) * Math.max(near, age > -1 ? clamp(1 - age / 4) : 0) * 0.85, () => p.blob(Math.round(x), Math.round(y), radius, tones));
  });
  if (layer === 'river') return;
  const beat = time - COUNT;
  if (beat > 0 && beat < 3.6) {
    const number = 3 - Math.floor(beat / 1.2), size = 5 + Math.round((1 - beat % 1.2 / 1.2) * 2), x = centre + 12 - size * 1.5, y = top + 60 - size * 2.5;
    for (const [dx, dy] of [[-1, 0], [1, 0], [0, 1], [0, -1]]) p.digit(x + dx, y + dy, number, INK, size);
    p.digit(x, y, number, [255, 226, 110], size);
  }
  shout(p, scene, 'START!', centre, top + 84, time - STARTS, 2.6, { size: 4, colour: [255, 226, 110], rim: [140, 44, 36] });
  shout(p, scene, 'HUIII!', left + 316, top + 70, time - 21.5, 4, { size: 2 });
  shout(p, scene, 'GELANDET!', centre, top + 84, age - 0.8, 4, { size: 3, colour: [190, 255, 200] });
  // Curious stars circle around it
  const high = clamp(far * 2 - 1);
  if (high) range(9, i => {
    const angle = clock * 0.9 + i * 0.7, front = Math.sin(angle) > 0, x = Math.round(centre + Math.cos(angle) * 80), y = Math.round(top + 104 - up + Math.sin(angle) * 11);
    if (front || Math.abs(x - centre) > 60) p.faded(high, () => p.rect(x - 1, y, 3, 1, SPARKS[i % 5]).rect(x, y - 1, 1, 3, SPARKS[i % 5]).dot(x, y, WHITE)).glow(x, y, 5, high * 0.4, SPARKS[i % 5]);
  });
}
