// Life in the village on both sides of the castle: some of it every day, some only at certain times of the year.
import { near, track } from './castle.js';
import { MILL, STREET, ground, hub } from './town.js';
import { flight } from './dragon.js';
import { paintFair } from './fair.js';
import { bulb, paintDeer, star } from './festive.js';
import { shine } from './lights.js';
import { GLOW, WHITE, chance, facing, lamp, mix, puff, ramp, range } from './pixels.js';

// Seconds and pixels per second, `every` is [usually, on the children's page]
const TRAIN = { every: [540, 90], speed: 13, length: 41 };
const PASSERS = { every: [200, 50], speed: 7 };
const PARADE = { every: 110, speed: 6 };
const WHEEL = { x: 314, y: 128, radius: 12 }, POLE = { x: 90, base: 153, height: 31 };
export const BELL = [65, 131];
const STORK = [76, 131];

const BLADES = [[236, 226, 206], [150, 112, 84]];

export const SKIN = [240, 190, 150];
const WOOD = [150, 100, 62], PITCH = [70, 50, 48], RED = [208, 62, 46];
export const COATS = [[196, 72, 62], [70, 116, 176], [92, 142, 88], [214, 156, 62], [136, 92, 156]];
const LANTERNS = [[255, 206, 92], [255, 118, 88], [140, 214, 130], [120, 190, 255], [255, 156, 214]];

const LOCO = ['........k..', 'rrrr..k.k..', 'ryyr.kkkkk.', 'rrrrkkkkkkk', 'kkkkkkkkkkk', '.oo.o.oo.o.'];
const WAGON = ['ccccccccc.', 'cyycyycyy.', 'cccccccccs', '.oo...oo..'];
export const WALKING = [['.hh.', '.ff.', 'jjjj', '.jj.', '.pp.', 'p..p'], ['.hh.', '.ff.', 'jjjj', '.jj.', '.pp.', '.pp.']];
const DOG = [['...dd', 'dddd.', 'd..d.'], ['...dd', 'dddd.', '.dd..']];
const BIKE = [['...hh....', '...ff....', '..jjjj...', '..jj..a..', '.ww.p.ww.', 'w..aaw..w', '.ww...ww.'], ['...hh....', '...ff....', '..jjjj...', '..jj..a..', '.wwp..ww.', 'w..aaw..w', '.ww...ww.']];
const CART = ['...yyyy...', '.yyyyyyyy.', 'yyyyyyyyyy', 'bbbbbbbbbb', '.oo....oo.', '.oo....oo.'];
const HORSE = [['.....b.', '....bbb', 'kbbbbb.', '.bbbb..', '.b..b..', '.b...b.'], ['.....b.', '....bbb', 'kbbbbb.', '.bbbb..', '..bb...', '..b.b..']];
const RIDER = ['..hh.', '..ff.', '.rrr.', 'rrrr.', 'rr.r.'], SLEDGE = ['.hh..', '.jjj.', 'bbbbb', 'g...g'];
export const UMBRELLA = ['..u..', '.uuu.', 'uuuuu', '..s..'];
const STANDING = ['.w.', '.wo', 'kw.', '.o.'], CLATTERING = ['.o.', '.w.', 'kw.', '.o.'];
const KITE = ['.r.', 'rry', 'ryy', '.y.'];

/** What is going on? Takes the state of the scene, see `updateScene()`. */
export function village(now, { altitude, wind, rain, fog, frost, snow, festive, cold, storm, busy }) {
  const month = now.getMonth(), day = now.getDate(), hour = now.getHours() + now.getMinutes() / 60 + now.getSeconds() / 3600, date = month * 100 + day;
  return {
    hour,
    smoke: cold,
    garland: festive,
    sledge: frost > 1 || snow,
    harvest: month > 5 && month < 9,
    storks: date > 220 && date < 720,                                       // 21 March to 19 August
    maypole: month === 4,
    wheel: (month === 5 && day > 10 && day < 22 || busy && (festive || month > 2 && month < 10)) && (hour >= (busy ? 7 : 14) && hour < 23 && !storm ? 'turning' : 'closed'),
    kite: altitude > 2 && !rain && !fog && wind >= 2.5 && wind < 10 && date > (busy ? 200 : 814) && date < 1015,
    lanterns: (busy ? date > 1006 && date < 1015 : date === 1011) && hour >= 17 && hour < 20,   // Saint Martin
  };
}

/** Everything behind the houses. */
export function paintFarVillage(p, scene) {
  const { kite, wheel, hour } = scene.state.village;
  if (hour > 5 || hour < 1) paintTrain(p, scene);
  paintMill(p, scene);
  scene.gently(p, 'wheel', wheel, mode => paintWheel(p, scene, mode === 'turning'));
  scene.gently(p, 'kite', kite, () => paintKite(p, scene));
}

/** Everything on the houses. */
export function paintVillage(p, scene) {
  const { smoke, garland, storks } = scene.state.village, over = flight(scene)?.over;
  paintPanes(p, scene, over);
  scene.gently(p, 'smoke', smoke, () => paintSmoke(p, scene));
  if (garland) paintGarland(p, scene);
  if (storks) paintStork(p, scene);
  paintBell(p, scene, over);
}

/** Everything before the houses. */
export function paintBank(p, scene) {
  const { garland, maypole } = scene.state.village;
  paintStreet(p, scene, flight(scene)?.over);
  if (garland) paintDeer(p, scene);
  if (maypole) paintMaypole(p, scene);
  paintFair(p, scene);
}

/** The path along the river. */
export function paintPath(p, scene) {
  road(p, scene, () => (scene.state.village.lanterns ? paintParade : paintPassers)(p, scene));
}

/* ---------- Houses ---------- */

/** One light after the other goes out at night. Now and then somebody gets up, and everybody hides from the dragon. */
function paintPanes(p, scene, over) {
  const { clock, state, village: { panes } } = scene, light = scene.hazy(0.55)(GLOW);
  if (state.night <= 0.3 || over) return;
  const evening = state.village.hour + (state.village.hour < 12 ? 24 : 0);
  panes.forEach(([x, y, height], i) => {
    const asleep = evening > 21 + chance(i, 1) * 2.3 && evening < 29 + chance(i, 2) * 2.5 || state.asleep > 0.9;
    if (!asleep || chance(Math.floor(clock / 420), i) < 0.01) p.rect(x, y, 1, height, light).glow(x, y + 1, 5, 0.22 * state.night);
  });
}

/** Lamps along the bank, they go out when everybody sleeps. */
function paintStreet(p, scene, over) {
  const { state } = scene, dim = scene.distant(0.5, 0.35), on = shine(state) > 0.5 && !over;
  for (const x of STREET) {
    const top = ground(x) - 9;
    p.rect(x, top, 1, 10, dim([74, 70, 88])).rect(x - 1, top - 1, 3, 1, dim([74, 70, 88])).dot(x, top, on ? [255, 236, 178] : dim([150, 146, 150]));
    if (on) p.glow(x, top, 13, 0.42 * (1 - state.mist * 0.4));
  }
}

/** The wings turn as fast as the wind blows. */
function paintMill(p, scene) {
  const [x, y] = hub(), [cloth, wood] = BLADES.map(scene.distant(0.8, 0.8)), turn = scene.blown * 0.014 + ramp(scene.touch.since('mill'), 0, 6) * 12 * Math.PI;
  range(4, i => {
    const angle = turn + i * Math.PI / 2, [dx, dy] = [Math.cos(angle), Math.sin(angle)];
    p.line(x + dx * 3 - dy * 1.2, y + dy * 3 + dx * 1.2, x + dx * MILL.wing - dy * 1.2, y + dy * MILL.wing + dx * 1.2, cloth).line(x, y, x + dx * MILL.wing, y + dy * MILL.wing, wood);
  });
}

function paintSmoke(p, scene) {
  const { clock, state, village: { chimneys } } = scene, tone = scene.steam(0.45);
  chimneys.forEach(([x, y], i) => i % 2 === 0 && range(5, n => {
    const age = (clock * 0.22 + n / 5 + chance(i)) % 1;
    p.faded((1 - age) * 0.6, () => puff(p, x + age * age * Math.min(14, 2 + state.wind * 2.2) + Math.sin(age * 9 + i) * 0.8, y - 1 - age * 13, age > 0.4 ? 2 : 1, tone));
  }));
}

/** Fairy lights on every roof, some of them in many colours, and a star on the church. */
function paintGarland(p, scene) {
  const { clock, state, village: { eaves } } = scene, hazy = scene.hazy(0.55), [light, bright] = [GLOW, [255, 236, 178]].map(hazy);
  p.faded((0.45 + shine(state) * 0.55) * (1 - state.asleep), () => eaves.forEach(([x, y, house, row]) => {
    const spark = chance(Math.floor(clock * 0.8 + row * 0.37), house + row);
    if (spark > 0.15) p.dot(x, y, house % 2 ? hazy(bulb(scene, row + house)) : spark > 0.6 ? bright : light);
  }));
  star(p, scene, BELL[0], BELL[1] - 20);
}

function paintStork(p, scene) {
  const { clock } = scene, dim = scene.distant(0.6, 0.55), clatters = clock % 47 < 5, [x, y] = STORK;
  p.sprite(x, y, clatters && Math.floor(clock * 5) % 2 ? CLATTERING : STANDING, { w: dim(WHITE), k: dim([40, 38, 52]), o: dim([232, 92, 56]) });
}

function paintMaypole(p, scene) {
  const { clock, state } = scene, dim = scene.distant(0.7, 0.55), { x, base, height } = POLE, top = base - height, green = dim([74, 142, 80]);
  range(height, i => p.dot(x, top + i, dim(i % 4 < 2 ? WHITE : [82, 138, 208])));
  range(5, i => p.rect(x - (i >> 1), top - 6 + i, (i >> 1) * 2 + 1, 1, green));
  [[5, 3], [12, 5]].forEach(([row, half], n) => {
    p.rect(x - half, top + row, half * 2 + 1, 1, green).rect(x - half + 1, top + row + 1, half * 2 - 1, 1, green);
    range(half + 1, i => {
      const side = x - half + i * 2, swing = Math.sin(clock * (1 + state.wind * 0.3) + i + n) * Math.min(1.6, state.wind * 0.3);
      if (side !== x) range(5, k => p.dot(side + swing * k / 4, top + row + 2 + k, dim(COATS[(i + n) % 4])));
    });
  });
}

/** Strikes the hour from 7 to 22 and whenever somebody touches it, the doves fly up. */
function paintBell(p, scene, over) {
  const { clock, state, colours } = scene, dove = scene.dim(0.3)(WHITE), past = state.village.hour % 1 * 3600, hour = Math.floor(state.village.hour), touched = scene.touch.since('bell'), rung = touched < 7.5, since = rung ? touched : past, [x, y] = BELL, stroke = since / 2.5;
  if (stroke < (rung ? 3 : hour > 6 && hour < 23 ? hour % 12 || 12 : 0)) range(3, ring => {
    const age = stroke % 1 * 1.6 - ring * 0.2;
    if (age > 0 && age < 1) p.faded(1 - age, () => range(5, i => {
      const radius = 4 + age * 9, angle = (i - 2) * 0.27;
      for (const side of [-1, 1]) p.dot(x + side * Math.cos(angle) * radius, y + Math.sin(angle) * radius, state.night > 0.3 ? GLOW : mix(colours.sky2, WHITE, 0.7));
    }));
  });
  if (state.altitude > 2 && !state.rain && (over || since < 40)) range(6, i => {
    const angle = clock * (0.9 + chance(i) * 0.4) + i * 1.05, dx = Math.cos(angle) * (13 + i * 2), flap = Math.floor(clock * 7 + i) % 2;
    p.rect(x + dx, y - 12 + Math.sin(angle) * 5 - i, 2, 1, dove).dot(x + dx + (Math.sin(angle) > 0 ? 0 : 1), y - 13 + Math.sin(angle) * 5 - i + flap * 2, dove);
  });
}

/* ---------- Behind the houses ---------- */

function paintTrain(p, scene) {
  const { width, left, clock, state, colours } = scene, { speed, length } = TRAIN, reach = width + length + 60;
  const every = Math.max(scene.interval(TRAIN), reach / speed + 5), turn = Math.floor(clock / every), right = turn % 2 === 0;
  const head = seconds => right ? seconds * speed - left : width - left - seconds * speed, time = clock % every;
  if (time * speed > reach || !scene.comes('train', turn, every)) return;
  const dim = scene.distant(0.8, 0.85), glow = scene.hazy(0.85)(GLOW), side = right ? 1 : -1, x = Math.round(head(time)), dark = state.night > 0.2;
  const tones = { k: dim([62, 58, 72]), r: dim([158, 66, 58]), y: dark ? glow : dim([186, 204, 206]), o: dim([44, 42, 54]), s: dim([66, 62, 72]) };
  // Every car follows the ground on its own
  const car = (behind, rows, colours) => {
    const long = rows[0].length, at = right ? x - behind - long : x + behind;
    facing(p, at, track(at + (long >> 1)) - rows.length, long, right).sprite(0, 0, rows, colours);
  };
  range(3, i => car(11 + i * 10, WAGON, { ...tones, c: dim([[78, 112, 100], [144, 72, 64], [78, 112, 100]][i]) }));
  car(0, LOCO, tones);
  if (dark) p.faded(0.25, () => range(9, i => p.rect(x + side * (i + 1), track(x) - 3 - (i >> 2), 1, 2 + (i >> 1), glow)));
  // The steam stays where it left the chimney
  const steam = scene.hazy(0.5)(scene.steam(0.62));
  range(14, i => {
    const age = (i + time * 2.4 % 1) / 14, origin = head(time - age * 5.8) - side * 5;
    p.faded((1 - age) * 0.6, () => puff(p, origin + age * state.wind, track(origin) - 8 - age * 11, 1 + Math.ceil(age * 3), steam));
  });
}

function paintWheel(p, scene, turning) {
  const { clock, state } = scene, lit = turning && state.night > 0.2, dim = scene.distant(0.7, 0.75, lit ? 0.2 : 0), { x, y, radius } = WHEEL, steel = dim([226, 226, 232]), dark = dim([128, 134, 156]), lights = LANTERNS.map(scene.hazy(0.75));
  const line = (x1, y1, x2, y2, colour) => range(radius + 1, i => p.dot(x1 + (x2 - x1) * i / radius, y1 + (y2 - y1) * i / radius, colour));
  range(24, i => p.dot(x - 6 + i * 0.25, y + 22 - i, dark).dot(x + 6 - i * 0.25, y + 22 - i, dark));
  const cabins = 8, spin = turning ? clock * 0.16 : 0.2;
  range(48, i => p.dot(x + Math.cos(i / 48 * 2 * Math.PI) * radius, y + Math.sin(i / 48 * 2 * Math.PI) * radius, lit ? lights[(i + Math.floor(clock * 4)) % 5] : steel));
  range(cabins, i => {
    const angle = spin + i / cabins * 2 * Math.PI, cx = x + Math.cos(angle) * radius, cy = y + Math.sin(angle) * radius;
    line(x, y, cx, cy, dark);
    p.rect(cx - 1, cy, 3, 1, steel).rect(cx - 1, cy + 1, 3, 2, lit ? lights[i % 5] : dim(COATS[i % 5]));
  });
  p.rect(x - 1, y - 1, 3, 3, dim(RED));
}

/** A child on the hill flies a dragon of its own. */
function paintKite(p, scene) {
  const { clock, state } = scene, dim = scene.distant(0.5, 0.5), x = 104, y = near(x), pull = Math.min(1, state.wind / 7);
  const up = 1 - scene.visitors.hush(), kx = x - 4 + up * (Math.sin(clock * 0.5) * 5 - 12), ky = y - 5 + up * (Math.sin(clock * 1.1) * 3 - 19 - pull * 9);
  p.faded(0.55, () => range(22, i => p.dot(x + (kx + 1 - x) * i / 22, y - 4 + (ky + 3 - y + 4) * i / 22 + Math.sin(i / 22 * Math.PI) * 3, dim(WHITE))));
  range(5, i => p.dot(kx + 1 + Math.sin(clock * 4 - i * 0.9) - i * 0.4, ky + 4 + i, dim(i % 2 ? RED : [250, 214, 98])));
  p.sprite(Math.round(kx), Math.round(ky), KITE, { r: dim(RED), y: dim([250, 214, 98]) });
  p.rect(x, y - 5, 2, 2, dim(SKIN)).rect(x, y - 3, 2, 2, dim(COATS[1])).rect(x, y - 1, 2, 1, dim(PITCH)).dot(x - 1, y - 4, dim(SKIN));
}

/* ---------- On the path ---------- */

export const PATH = 159, WALL = 110, BEYOND = 291;               // row of the path, and the columns where it disappears behind the terrace and comes out again
const SHORES = [[86, 27], [286, 30]];                            // the large bushes at both ends of the terrace

/** Whoever is on the path comes and goes behind the bushes and the wall of the terrace. */
export function road(p, { left, top, width, front }, draw) {
  p.within([[-left, 100, left + WALL, 64], [BEYOND, 100, width - left - BEYOND, 64]], draw);
  p.within(SHORES.map(([x, wide]) => [x, 100, wide, 64]), () => p.origin().stamp(front.shown).origin(left, top));
}

function paintPassers(p, scene) {
  const { width, left, clock, state } = scene, { speed } = PASSERS, long = 24, every = Math.max(scene.interval(PASSERS), (width + long) / speed + 5);
  const turn = Math.floor(clock / every), time = clock % every;
  if (time * speed > width + long || !scene.comes('passers', turn, every)) return;
  const right = chance(turn, 4) < 0.5, x = Math.round(right ? time * speed - left - long : width - left - time * speed), dim = scene.distant(0.5, 0.35), beat = Math.floor(clock * 4) % 2;
  const { sledge, harvest } = state.village, { sprite, rect } = facing(p, x, PATH - 6, long, right), pick = chance(turn, 5);
  const coat = salt => dim(COATS[Math.floor(chance(turn, salt) * COATS.length)]), hair = dim([92, 62, 48]);
  const colours = salt => ({ h: state.cold ? coat(salt + 3) : hair, f: dim(SKIN), j: coat(salt), p: dim([58, 60, 88]) });
  const shelter = dx => state.rain && !state.snow && sprite(dx, -4, UMBRELLA, { u: coat(9), s: dim([222, 200, 160]) });
  if (sledge && pick < 0.6) {
    sprite(18, 1, WALKING[beat], colours(6));
    p.faded(0.7, () => rect(12, 5, 6, 1, dim(WOOD)));
    sprite(7, 3, SLEDGE, { ...colours(7), b: dim(WOOD), g: dim(PITCH) });
  } else if (pick < 0.4 && !state.rain) {
    sprite(12, 0, BIKE[beat], { ...colours(6), a: dim([206, 80, 66]), w: dim([44, 42, 56]) });
    if (state.night > 0.3) rect(21, 4, 2, 2, GLOW);
  } else if (pick < 0.7) {
    sprite(15, 1, WALKING[beat], colours(6)), shelter(15);
    p.faded(0.7, () => rect(19, 4, 2, 1, dim(PITCH)));
    sprite(19, 4, DOG[beat], { d: dim(chance(turn, 8) < 0.5 ? [120, 78, 54] : [226, 216, 200]) });
  } else {
    sprite(16, 1, HORSE[beat], { b: dim([190, 132, 88]), k: dim(PITCH) });
    sprite(3, 1, CART, { y: dim(harvest ? [236, 202, 104] : [214, 198, 168]), b: dim([172, 112, 66]), o: dim(PITCH) });
    rect(13, 4, 4, 1, dim(WOOD));
    if (state.night > 0.3) lamp(p, right ? x + 13 : x + 9, PATH - 6);
  }
}

/** Children with lanterns follow Saint Martin on his horse. */
function paintParade(p, scene) {
  const { width, left, clock } = scene, { every, speed } = PARADE, time = clock % every, beat = Math.floor(clock * 3.5) % 2, dim = scene.distant(0.3, 0.35, 0.35);   // in the light of the lanterns
  const x = Math.round(time * speed) - left - 10, y = PATH - 5;
  if (x > width - left + 90) return;
  p.sprite(x, y, HORSE[beat], { b: dim([232, 226, 216]), k: dim([190, 180, 170]) }).sprite(x + 1, y - 4, RIDER, { h: dim([222, 190, 92]), f: dim(SKIN), r: dim(RED) });
  range(11, i => {
    const at = x - 9 - i * 7, small = i % 3 ? 1 : 0, colour = LANTERNS[i % 5], swing = Math.round(Math.sin(clock * 3 + i));
    p.sprite(at, y + small, WALKING[(beat + i) % 2].slice(0, 6 - small), { h: dim(COATS[(i + 2) % 5]), f: dim(SKIN), j: dim(COATS[i % 5]), p: dim(PITCH) });
    p.faded(0.2, () => p.blob(at + 5, y, 4, [colour, colour, colour])).dot(at + 4, y - 1, dim(WOOD)).rect(at + 4 + swing * 0.5, y, 2, 2, colour);
  });
}
