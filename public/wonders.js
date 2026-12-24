// The big surprises among the visitors: rope walker, parachutes, rubber duck, airship, flying carpet, whale, pirates, rocket, kraken, dinosaur and surfer.
// `visit` holds the seconds since the arrival (`time`) and the column (`x`), all positions count from the corner of the picture. See visitors.js for who comes when.
import { DOORS, WATER, near } from './castle.js';
import { SPARKS } from './guests.js';
import { GLOW, INK, WHITE, bayer, chance, clamp, facing, mix, puff, ramp, range, tinted } from './pixels.js';
import { BANK, NEAR, afloat, splash, surface } from './water.js';
import { NOTE } from './rooms.js';
import { FLOOR } from './watch.js';

const SKIN = [240, 190, 150], RED = [208, 62, 46], STEEL = [206, 212, 226], PITCH = [70, 50, 48];

const HEART = ['h.h', 'hhh', '.h.'];
export const ROSE = [255, 112, 138];

/** From 0 to 1 at the beginning and back at the end. */
export const shown = (time, takes, lasts = 1.5) => ramp(time, 0, lasts) - ramp(time, takes - lasts, takes);

/** Does something (`what` gets the scene) go on at any time between `start` and the end? */
export const during = (scene, start, takes, what) => range(takes / 3 + 1, i => start + i * 3).some(clock => what(Object.create(scene, { clock: { value: clock } })));

/** A heart that rises and fades, `age` in seconds. */
export const love = (p, x, y, age) => age > 0 && age < 3 && p.faded(3 - age, () => p.sprite(Math.round(x + Math.sin(age * 3)), Math.round(y - age * 4), HEART, { h: ROSE }));

/** Crosses the picture in a gentle wave and stays below the texts: gives the place at a share of the way. */
export function glide(scene, { turn }, half, lift = 0, waves = 11) {
  const right = turn % 2 === 0, at = share => (right ? share : 1 - share) * (scene.width + half * 2 + 20) - half - 10;
  return { right, at, height: share => Math.max(scene.aloft(at(share), half, Math.sin(share * waves) * 6) - lift, scene.clearance(at(share), half + 2) + 2) };
}

/** Sparks that stay behind somebody who flies by. */
export function sparkle(p, scene, { right, at, height }, way, behind, below, colours) {
  range(16, i => {
    const back = way - i * 0.0065;
    if (back > 0) p.faded(0.8 - i / 20, () => (i + Math.floor(scene.clock * 6)) % 3 && p.dot(at(back) + (right ? -behind : behind), height(back) + below + chance(i, 23) * 4, colours[i % colours.length]));
  });
}

/* ---------- Castle ---------- */

export const ROPE = { from: 191, to: 231, y: 66, takes: 46 };
const CYCLIST = ['.hh..', '.ff..', 'jjjj.', '.jj..', '.pp..', '..p..'], WHEEL = [['.w.', 'wkw', '.w.'], ['w.w', '.k.', 'w.w']];

/** On a unicycle from the keep to the next tower, the wind makes the rope sway. */
export function paintRope(p, scene, { time, takes, turn }) {
  const { left, top, clock, state } = scene, { from, to } = ROPE, dim = scene.dim(), right = turn % 2 === 0, ride = clamp((time - 5) / (takes - 10));
  const way = ride + Math.sin(ride * Math.PI * 4) * 0.05, across = right ? way : 1 - way, sway = Math.sin(clock * 1.9) * (0.4 + state.wind * 0.12);
  const rope = share => top + ROPE.y + Math.sin(share * Math.PI) * 2.4 + Math.max(0, 1 - Math.abs(share - across) * 5) * (time > 4 && time < takes - 4 ? 1 : 0), seen = Math.min(time / 2, (takes - time) / 2);
  p.faded(seen, () => range(to - from + 1, i => p.dot(left + from + i, rope(i / (to - from)), dim([226, 210, 176]))));
  p.faded(Math.min(time - 3, takes - 3 - time), () => {
    const x = Math.round(left + from + across * (to - from)), y = Math.round(rope(across)), lean = Math.round(sway * 0.7), tilt = Math.sin(clock * 1.9 + 0.6) * (0.12 + state.wind * 0.015);
    p.sprite(x - 1, y - 3, WHEEL[Math.floor(clock * 5) % 2], { w: dim(STEEL), k: dim(PITCH) });
    facing(p, x - 2 + lean, y - 9, 5, right).sprite(0, 0, CYCLIST, tinted({ h: [92, 62, 48], f: SKIN, j: [226, 74, 96], p: [70, 80, 150] }, dim));
    p.line(x + lean - 8, y - 6 - Math.sin(tilt) * 8, x + lean + 8, y - 6 + Math.sin(tilt) * 8, dim([236, 214, 160]));
  });
}

const CANOPY = ['...aabaa...', '.aabbbbbaa.', 'aabbbabbbaa', 'aab.aba.baa'], JUMPER = ['.h.', 'fjf', '.j.', 'p.p'], RUNNER = [['.h..', '.f..', 'jjj.', '.p..', 'p.p.'], ['.h..', '.f..', 'jjj.', '.p..', '.pp.']];
const TARGETS = [[122, 0], [258, 0.35], [278, 0.7]];

/** Three of them land on the terrace, wave and run into the castle. */
export function paintJumpers(p, scene, { time }) {
  const { left, top, clock, state } = scene, dim = scene.dim(0.1);
  TARGETS.forEach(([target, late], i) => {
    const age = time - late * 7, falls = 24, way = age / falls, ground = top + FLOOR, colours = tinted({ a: SPARKS[i], b: mix(SPARKS[i], WHITE, 0.65), h: [92, 62, 48], f: SKIN, j: SPARKS[(i + 2) % 5], p: [58, 60, 88] }, dim);
    if (age < 0) return;
    if (way < 1) {
      const start = top - 30, y = Math.round(start + way * (ground - 4 - start)), x = Math.round(left + target + Math.sin(clock * 0.9 + i * 2) * 5 * (1 - way) - (1 - way) * state.wind * 3);
      p.faded((y - 12 - scene.clearance(x, 7)) / 8, () => {
        for (const side of [-5, -2, 2, 5]) p.line(x + side, y - 7, x, y, dim([220, 214, 206]));
        p.sprite(x - 5, y - 11, CANOPY, colours).sprite(x - 1, y, JUMPER, colours);
      });
      return;
    }
    const after = age - falls, door = DOORS[target > 200 ? 1 : 0], far = Math.abs(door - target), run = clamp((after - 2.5) * 9 / far), right = door > target, x = Math.round(left + target + (door - target) * run);
    p.faded(1 - after / 2.5, () => range(4, row => p.rect(left + target - 4 - row, ground - 1 - row * (1 - clamp(after)), 9 + row * 2, 1, row % 2 ? colours.a : colours.b)));
    if (run < 1) p.faded((1 - run) * 6, () => facing(p, x - 2, ground - 5, 4, right).sprite(0, 0, RUNNER[run ? Math.floor(clock * 7) % 2 : 1], colours));
    if (!run && Math.floor(clock * 4) % 2) p.dot(x + 1, ground - 5, colours.f);
  });
}

/* ---------- Sky ---------- */

const LETTERS = {
  A: '.#.#.#####.##.#', B: '##.#.###.#.###.', C: '.###..#..#...##', D: '##.#.##.##.###.', E: '####..##.#..###', F: '####..##.#..#..', G: '.###..#.##.#.##', H: '#.##.#####.##.#', I: '###.#..#..#.###', K: '#.##.###.#.##.#', L: '#..#..#..#..###',
  M: '#.#####.##.##.#', N: '##.#.##.##.##.#', O: '.#.#.##.##.#.#.', P: '##.#.###.#..#..', R: '##.#.###.#.##.#', S: '.###...#...###.', T: '###.#..#..#..#.', U: '#.##.##.##.####', V: '#.##.##.##.#.#.', W: '#.##.##.#####.#', X: '#.##.#.#.#.##.#', Z: '###..#.#.#..###', J: '..#..#..##.#.#.', '!': '.#..#..#.....#.',
};
const SIGN = 34;

/** What the airship has to say today. */
function message(now) {
  const month = now.getMonth(), day = now.getDate(), hour = now.getHours();
  if (month === 11 && day > 26) return 'GUTEN RUTSCH!';
  if (month === 11) return day > 23 ? 'FROHE WEIHNACHTEN!' : 'BALD IST WEIHNACHTEN!';
  if (month === 0 && day < 8) return 'GUTES NEUES JAHR!';
  return hour < 10 ? 'GUTEN MORGEN!' : hour >= 20 ? 'GUTE NACHT!' : [0, 6].includes(now.getDay()) ? 'WOCHENENDE!' : 'HALLO IM SCHLOSS!';
}

/** An airship with a sign made of lamps. */
export function paintAirship(p, scene, visit) {
  const { clock, state } = scene, way = visit.time / visit.takes, half = 26, path = glide(scene, visit, half, -4, 5), x = Math.round(path.at(way)), y = Math.round(path.height(way)) + 2, dim = scene.dim(0.2, state.night * 0.2), night = state.night > 0.3;
  const { rect } = facing(p, x - half, y, half * 2 + 1, path.right), hull = [[250, 246, 240], [214, 214, 226], [150, 152, 178]].map(dim);
  // Fins, hull, stripe, gondola
  for (const [top, tall] of [[-2, 4], [9, 4]]) rect(1, top, 7, tall, dim(RED));
  range(13, row => {
    const wide = Math.round(half * Math.sqrt(1 - ((row - 6) / 6.8) ** 2));
    for (let dx = -wide; dx <= wide; dx++) p.dot(x + dx, y - 1 + row, hull[row + (bayer(x + dx, row) - 0.5) * 2.5 < 3 ? 0 : row + (bayer(x + dx, row) - 0.5) * 2.5 < 9 ? 1 : 2]);
  });
  rect(1, 5, 5, 1, dim(RED)), rect(20, 12, 13, 3, dim([92, 84, 110])), rect(21, 15, 11, 1, dim([70, 64, 88]));
  range(4, i => rect(22 + i * 3, 13, 2, 1, night ? GLOW : dim([150, 200, 224])));
  rect(17, 12, 2, 2, dim(PITCH)), rect(16, 11 + Math.floor(clock * 8) % 2 * 2, 1, 2, dim(STEEL));
  // The text runs through the sign
  const sign = x - (SIGN >> 1), text = message(new Date(state.now)), long = text.length * 4 + SIGN, shift = Math.floor(clock * 7) % long;
  p.rect(sign - 1, y + 1, SIGN + 2, 7, [30, 26, 48]);
  p.within([[sign, y + 1, SIGN, 7]], () => [...text].forEach((letter, i) => LETTERS[letter] && [...LETTERS[letter]].forEach((cell, n) => cell === '#' && p.dot(sign + SIGN - shift + i * 4 + n % 3, y + 2 + Math.floor(n / 3), [255, 214, 110]))));
  if (night) p.glow(x, y + 4, 22, 0.25);
}

const RIDER = ['..uu..', '.uuru.', '..ff..', '.jjjj.', 'jjjjjf', 'pppppp'];

/** Somebody with a turban on a flying carpet. */
export function paintCarpet(p, scene, visit) {
  const { clock } = scene, way = visit.time / visit.takes, path = glide(scene, visit, 9), x = Math.round(path.at(way)), y = Math.round(path.height(way) + Math.sin(clock * 1.6) * 2), dim = scene.dim(0, 0.35), { rect, sprite } = facing(p, x - 8, y, 17, path.right);
  sparkle(p, scene, path, way, 9, 8, [GLOW, [120, 220, 230], [255, 170, 210]]);
  range(17, i => {
    const wave = Math.round(Math.sin(clock * 5 - i * 0.6) * 1.1 * Math.min(1, Math.abs(i - 8) / 6));
    rect(i, 6 + wave, 1, 1, dim(i % 4 < 2 ? [206, 60, 74] : [246, 196, 86])), rect(i, 7 + wave, 1, 1, dim([120, 44, 96]));
    if (i === 0 || i === 16) rect(i, 8 + wave, 1, 1, dim([246, 196, 86]));
  });
  sprite(6, 0, RIDER, tinted({ u: [250, 246, 236], r: [222, 58, 66], f: SKIN, j: [64, 150, 150], p: [236, 190, 90] }, dim));
  rect(13, 4, 1, 1, [255, 246, 190]), p.glow(path.right ? x + 5 : x - 5, y + 4, 8, 0.45);
}

const ROCKET = ['...r...', '..rrr..', '..www..', '.wwwws.', '.wbbws.', '.wbbws.', '.wwwws.', '.wwwws.', '.rrrrr.', '.wwwws.', 'rwwwwsr', 'rrwwsrr', 'r..k..r'];

/** Countdown behind the houses, then it is off to the moon. */
export function paintRocket(p, scene, { x, time }) {
  const { top, clock, state } = scene, flies = Math.max(0, time - 9), height = flies ** 2 * 1.5 + flies * 1.2, shake = time > 6 && flies < 2 ? Math.round(Math.sin(clock * 50) * 0.7) : 0, pad = top + near(100) + 5, lean = Math.max(0, height - 40) * 0.12;
  const y = Math.round(pad - 13 - height), at = Math.round(x + lean) + shake, open = (column, row) => clamp((row - scene.clearance(column, 6)) / 12), clear = open(at, y), dim = scene.dim(0.4), hot = time > 6;
  // The smoke stays behind and drifts away
  range(26, i => {
    const born = 6 + i * 0.35, age = time - born, rise = Math.max(0, born - 9), from = rise ** 2 * 1.5 + rise * 1.2;
    if (age <= 0 || age >= 8) return;
    const column = x + Math.max(0, from - 40) * 0.12 + (chance(i, 131) - 0.5) * (from ? 3 : 18) * clamp(age) + age * state.wind * 0.3, row = pad - from + (from ? 0 : -age * 0.6);
    p.faded((1 - age / 8) * 0.8 * open(column, row), () => puff(p, column, row, 1 + Math.min(3, Math.ceil(age * 0.9)), scene.steam(0.85 - age * 0.05)));
  });
  p.faded(clear * Math.min(1, time / 2), () => {
    if (hot) {
      range(5 + Math.floor(chance(Math.floor(clock * 12)) * 4), i => p.rect(at + (i >> 2), y + 13 + i, Math.max(1, 5 - (i >> 1)) - (i >> 2), 1, [[255, 250, 210], [255, 214, 110], [255, 150, 60]][Math.min(2, i >> 1)]));
      p.glow(at + 3, y + 16, 26, 0.5, [255, 170, 90]);
    }
    p.sprite(at, y, ROCKET, tinted({ w: [246, 244, 240], s: [180, 188, 208], r: RED, b: [110, 190, 226], k: PITCH }, scene.dim(0.4, hot ? 0.4 : 0)));
    if (!flies) p.rect(at + 9, pad - 14, 1, 16, dim(PITCH)).rect(at + 7, pad - 9, 2, 1, dim(PITCH));
  });
  if (time > 3 && !flies) p.dot(at + 9, pad - 15, Math.floor(clock * 3) % 2 ? [255, 90, 80] : dim(PITCH));
}

/** A long neck wanders along behind village and castle, now and then it stops for some leaves. */
export function paintDino(p, scene, { turn, time, takes }) {
  const { left, top, clock, width } = scene, right = turn % 2 === 0, side = right ? 1 : -1, stops = [0.3, 0.72], way = time / takes, paused = stops.reduce((sum, stop) => sum + ramp(way, stop, stop + 0.08) * 0.08, 0);
  const go = (way - paused) / (1 - stops.length * 0.08), eats = stops.some(stop => way > stop && way < stop + 0.08), column = (right ? go : 1 - go) * (width + 90) - 45, x = column - left, dim = scene.distant(0.6, 0.5), tones = [[180, 172, 196], [136, 128, 164], [94, 88, 130]].map(dim);
  const base = top + near(x) + 9, step = eats ? 0 : clock * 2.6, beat = Math.abs(Math.sin(step)) * 0.8, body = base - 17 - beat, nod = eats ? 5 + Math.sin(clock * 5) * 1.5 : Math.sin(clock * 1.1) * 2;
  // Tail, legs, body, neck and head
  range(20, i => p.blob(Math.round(column - side * (9 + i)), Math.round(body + 1 + i * 0.35 + Math.sin(clock * 1.4 + i * 0.25) * i * 0.09), Math.max(1, Math.round(4 - i * 0.22)), tones));
  [[-7, 0], [6, Math.PI], [-4, Math.PI], [9, 0]].forEach(([dx, phase], i) => p.rect(Math.round(column + side * dx + Math.sin(step + phase) * 2) - 1, body + 4, 4, base - body - 4, tones[i < 2 ? 2 : 1]));
  range(5, i => p.blob(Math.round(column + side * (i * 4 - 8)), Math.round(body - Math.sin(i / 4 * Math.PI) * 2), 6, tones));
  const neck = share => [column + side * (10 + share * 11 + (eats ? share * 3 : 0)), body - 2 - share * 25 + nod * share ** 2];
  range(22, i => p.blob(...neck(i / 21).map(Math.round), i < 6 ? 3 : 2, tones));
  const [headX, headY] = neck(1).map(Math.round), { rect } = facing(p, headX - 3, headY - 3, 8, right);
  rect(1, 0, 6, 3, tones[0]), rect(1, 2, 7, 2, tones[1]), rect(4, 1, 1, 1, INK), rect(4, 3, 4, 1, tones[2]);
  if (eats) range(3, i => rect(7 + i % 2, 2 + i, 2, 1, dim([96, 168, 84])));
}

/* ---------- River ---------- */

const DUCKIE = [
  '...........yyyyy....',
  '..........llyyyyy...',
  '.........llyykwyy...',
  '.........lyyykkyooo.',
  '.........lyyyyyooooo',
  '.........yyyyyyyooo.',
  '..........yyyyyy....',
  'y.......yyyyyyy.....',
  'yy...llyyyyyyyyyy...',
  'yyylllllyyyyyyyyyy..',
  'yyylddddddyyyyyyyyy.',
  '.yyyddddddddyyyyyyy.',
  '.yyyyddddddyyyyyyyy.',
  '..yyyyyyyyyyyyyyyy..',
  '...ddyyyyyyyyyydd...',
];

/** Pops up, squeaks and goes under again. Nobody knows who has such a large bathtub. */
export function paintDuckie(p, scene, { turn, x: start, time, takes }) {
  const { top, clock } = scene, right = turn % 2 === 0, line = top + WATER + BANK + 2, up = clamp(ramp(time, 0.5, 1.6) * 1.15) - ramp(time, takes - 2.5, takes - 1), x = Math.round(start + 2 + (right ? time : takes - time) * 0.35), dim = scene.dim(0.3), squeaks = clock % 9 < 1.4;
  const height = up * 15, y = Math.round(line - height + (up > 0.9 && Math.sin(clock * 1.8) > 0.3 ? 1 : 0) + (squeaks ? 1 : 0));
  surface(p, scene, line, x, 20, height, () => facing(p, x, y, 20, right).sprite(0, 0, DUCKIE, tinted({ y: [255, 214, 62], l: [255, 238, 140], d: [232, 170, 44], o: [244, 126, 44], k: clock % 5 < 0.2 ? [232, 170, 44] : INK, w: WHITE }, dim)));
  if (squeaks && up > 0.9) range(2, i => p.faded(1.4 - clock % 9, () => p.sprite(x + (right ? 20 : -4) + i * 5 * (right ? 1 : -1), y + 1 - i * 3 - Math.round(clock % 9 * 3), NOTE, { n: scene.steam(1) })));
  for (const at of [0.7, takes - 1.6]) splash(p, scene, x + 10, line, time - at, 2);
}

/** Comes up for air, blows and shows its tail. */
export function paintWhale(p, scene, { turn, x: start, time, takes }) {
  const { top, clock, state } = scene, right = turn % 2 === 0, side = right ? 1 : -1, line = top + WATER + BANK + 1, up = ramp(time, 2, 6) - ramp(time, takes - 13, takes - 9), tail = ramp(time, takes - 10, takes - 7) - ramp(time, takes - 4, takes - 1.5), dim = scene.dim(0.4);
  const middle = start + 22 + side * (time * 0.12 - 3), tones = [[126, 164, 196], [76, 112, 154], [48, 76, 118]].map(dim), height = up * 11;
  surface(p, scene, line, Math.round(middle - 19), 38, height, () => {
    for (let dx = -19; dx <= 19; dx++) {
      const front = dx * side, tall = Math.round(up * 11 * Math.sqrt(1 - (dx / 19.5) ** 2) * (front > 0 ? 1 : 0.72 + 0.28 * (1 + front / 19)) + Math.sin(clock * 1.2) * 0.5);
      range(tall, row => p.dot(middle + dx, line - tall + row, front > 0 && row > tall * (1 - clamp(front / 9) * 0.4) ? dim([214, 224, 230]) : tones[row < 2 ? 0 : (row + bayer(dx + 20, row) * 2) / 11 < 0.6 ? 1 : 2]));
    }
    if (up > 0.7) p.rect(middle + side * 11, line - Math.round(height * 0.52), 2, clock % 6 < 0.25 ? 1 : 2, INK).dot(middle + side * 11, line - Math.round(height * 0.52), WHITE);
  });
  // Fountain
  const blow = (time - 8) % 9;
  if (up > 0.95 && blow > 0 && blow < 3.5) range(46, i => {
    const age = (blow * 1.3 + chance(i, 141)) % 1, reach = (chance(i, 142) - 0.5) * 16, high = Math.sin(age * Math.PI * 0.86) * (11 + chance(i, 143) * 5);
    p.faded(clamp(blow) * clamp(3.5 - blow) * (1.1 - age * 0.6), () => p.dot(middle + side * 4 + reach * age + state.wind * age * 0.4, line - height - high, i % 3 ? scene.steam(1) : dim([170, 214, 240])));
  });
  // Tail
  if (tail > 0) surface(p, scene, line, Math.round(middle - side * 8) - 7, 14, tail * 12, () => {
    const cx = Math.round(middle - side * 8), y = line - tail * 13;
    range(9, i => p.rect(cx - 1 - (i >> 2), y + 4 + i, 3 + (i >> 2) * 2, 1, tones[1]));
    range(8, i => p.rect(cx - i, y + 3 - Math.round(Math.sin(i / 7 * 2.4) * 3), 1, 3, tones[i < 5 ? 1 : 0]).rect(cx + i, y + 3 - Math.round(Math.sin(i / 7 * 2.4) * 3), 1, 3, tones[i < 5 ? 1 : 2]));
  });
  splash(p, scene, middle - side * 8, line, time - (takes - 2.6), 2);
}

const SKULL = ['.www.', 'wkwkw', 'wwwww', '.w.w.'];

/** They sail by with a black flag and fire a salute with confetti. */
export function paintPirates(p, scene, { turn, time, takes }) {
  const { top, clock, width, state } = scene, right = turn % 2 === 0, long = 42, way = time / takes, x = (right ? way : 1 - way) * (width + long + 30) - long - 15, line = top + WATER + NEAR + (Math.sin(clock * 1.1) > 0.5 ? 1 : 0), dim = scene.dim(0.3), night = state.night > 0.3;
  const wood = [[176, 116, 70], [132, 84, 54], [92, 58, 44]].map(dim), sail = [[250, 242, 224], [216, 204, 186]].map(dim), black = dim([52, 46, 60]), wind = Math.sin(clock * 1.3) * 0.6, shot = time - takes * 0.42;
  afloat(p, scene, { x, line, width: long, height: 32, right }, ({ rect, sprite }) => {
    for (const [mast, tall] of [[13, 29], [27, 25]]) rect(mast, 32 - 6 - tall + 1, 1, tall, wood[2]);
    // Sails belly in the wind
    const canvas = (mast, y, wide, tall) => range(tall, row => {
      const belly = Math.round(Math.sin((row + 0.5) / tall * Math.PI) * (1.6 + wind));
      rect(mast - (wide >> 1) + belly, y + row, wide, 1, sail[row > tall - 3 || row === 0 ? 1 : 0]);
    });
    canvas(13, 5, 13, 6), canvas(13, 12, 17, 9), canvas(27, 8, 11, 6), canvas(27, 15, 14, 7);
    sprite(12, 14, SKULL, { w: black, k: sail[0] });
    range(6, i => rect(33 + i, 24 - i, 1, 1 + i, sail[1]));
    range(7, i => rect(6 + i, -3 + Math.round(Math.sin(clock * 5 + i) * Math.min(1, (7 - i) / 4)), 1, 4, black));
    rect(9, -2, 1, 1, dim(WHITE)), rect(11, -2, 1, 1, dim(WHITE)), rect(10, -1, 1, 1, dim(WHITE));
    // Hull with a high stern
    rect(1, 21, 9, 5, wood[1]), rect(0, 20, 10, 1, wood[0]), rect(3, 22, 2, 2, night ? GLOW : dim([110, 160, 180])), rect(6, 22, 2, 2, night ? GLOW : dim([110, 160, 180]));
    rect(1, 25, 38, 1, wood[0]), rect(2, 26, 36, 2, wood[1]), rect(3, 28, 33, 2, wood[2]), rect(5, 30, 29, 2, wood[2]), rect(38, 24, 4, 1, wood[0]), rect(2, 27, 36, 1, dim([214, 172, 90]));
    range(5, i => rect(12 + i * 5, 28, 2, 1, INK));
    range(3, i => (rect(16 + i * 5, 22 - (Math.floor(clock * 2 + i) % 3 === 0 ? 1 : 0), 2, 1, dim([RED, [70, 116, 176], [92, 142, 88]][i])), rect(16 + i * 5, 23 - (Math.floor(clock * 2 + i) % 3 === 0 ? 1 : 0), 2, 1, dim(SKIN)), rect(16 + i * 5, 24, 2, 1, dim([[226, 220, 210], RED, [226, 220, 210]][i]))));
  });
  if (night) p.glow(right ? x + 4 : x + long - 5, line - 9, 12, 0.4);
  const muzzle = [x + (right ? 24 : 18), line - 6];
  if (shot > 0 && shot < 4) {
    if (shot < 0.3) p.glow(muzzle[0], muzzle[1], 14, 0.8);
    range(9, i => p.faded((1 - shot / 2.4) * 0.8, () => puff(p, muzzle[0] + (chance(i, 151) - 0.5) * 12 * clamp(shot), muzzle[1] - 2 - shot * 4 * chance(i, 152), 2 + Math.floor(shot), scene.steam(0.8))));
    range(40, i => {
      const angle = -Math.PI * (0.15 + chance(i, 153) * 0.7), speed = 12 + chance(i, 154) * 18;
      p.faded(3.6 - shot, () => p.dot(muzzle[0] + Math.cos(angle) * speed * (1 - Math.exp(-shot * 1.6)), Math.min(line + 2, muzzle[1] + Math.sin(angle) * speed * (1 - Math.exp(-shot * 2.2)) + shot ** 2 * 2), SPARKS[i % 5]));
    });
  }
}

/** Eight arms are good for something: it juggles with coloured balls. */
export function paintKraken(p, scene, { x: start, time, takes }) {
  const { top, clock, state } = scene, line = top + WATER + BANK + 2, up = ramp(time, 1, 5) - ramp(time, takes - 5, takes - 1.5), middle = Math.round(start + 25), dim = scene.dim(0.3), tones = [[238, 142, 122], [206, 88, 96], [146, 54, 88]].map(dim);
  const arm = (i, share) => {
    const side = i % 2 ? 1 : -1, foot = side * (11 + (i >> 1) * 7), tall = (i > 1 ? 13 : 18) * up;
    return [middle + foot + Math.sin(clock * 2 + i * 1.6 + share * 3.4) * share * 3.2 + side * share * 2, line - share * tall];
  };
  surface(p, scene, line, middle - 21, 42, up * 14, () => {
    range(4, i => range(20, n => {
      const [x, y] = arm(i, n / 19);
      p.rect(Math.round(x) - 1, y, n < 9 ? 3 : 2, 1, tones[1]).dot(Math.round(x) - 1, y, tones[0]);
      if (n % 4 === 2) p.dot(Math.round(x) + 1, y, dim([250, 206, 190]));
    }));
    const y = Math.round(line - up * 9 + Math.sin(clock * 1.5) * 0.8);
    p.blob(middle, y - 1, 7, tones).rect(middle - 6, y + 4, 13, 9, tones[1]).blob(middle, y - 5, 5, tones);
    for (const side of [-1, 1]) {
      const look = Math.round(Math.sin(clock * 3.3));
      p.rect(middle + side * 3 - 1, y, 3, 3, clock % 6 < 0.2 ? tones[2] : [255, 250, 226]);
      if (clock % 6 >= 0.2) p.rect(middle + side * 3 - (look < 0 ? 1 : 0), y, 2, 2, INK);
    }
    p.rect(middle - 1, y + 5, 3, 1, tones[2]);
  });
  if (up > 0.9) range(5, i => {
    const way = (clock * 0.55 + i / 5) % 1, [fromX, fromY] = arm(0, 1), [toX, toY] = arm(1, 1), back = way > 0.75, share = back ? 1 - (way - 0.75) * 4 : way / 0.75, high = back ? 2 : 17;
    const x = fromX + (toX - fromX) * share, y = fromY + (toY - fromY) * share - Math.sin(share * Math.PI) * high;
    p.rect(x - 1, y - 2, 3, 3, dim(SPARKS[i])).dot(x - 1, y - 2, dim(WHITE));
  });
  if (state.night > 0.3 && up > 0.5) p.glow(middle, line - 8, 12, 0.25, [255, 150, 130]);
}

const SURFER = { ride: ['..hh...', '..ff...', 'fjjjf..', '..jj...', '.p..p..', 'p...p..'], sail: ['.hh....', '.ff....', '.jjff..', '.jj....', '.p.p...', 'p..p...'] };

/** Rides a wave, or has a sail if there is enough wind. */
export function paintSurfer(p, scene, { x, line, right, sail }) {
  const { clock } = scene, dim = scene.dim(0.2), bob = Math.round(Math.sin(clock * 2.3)), colours = tinted({ h: [246, 214, 120], f: SKIN, j: [44, 150, 170], p: [52, 60, 96] }, dim);
  afloat(p, scene, { x, line: line + (bob > 0 ? 1 : 0), width: 15, height: 18, right }, ({ rect, sprite }) => {
    if (sail) {
      // Mast and sail lean back and forth with the gusts
      const lean = Math.sin(clock * 0.9) * 2;
      range(16, i => {
        const mast = 9 + Math.round(lean * (15 - i) / 15), wide = Math.round(Math.sin((i + 1) / 16 * Math.PI) * 6 + 1);
        rect(mast - wide, i, wide, 1, dim(i % 5 < 2 ? [250, 246, 236] : i < 8 ? [240, 96, 84] : [250, 190, 70])), rect(mast, i, 1, 1, dim(PITCH));
      });
      sprite(1, 11, SURFER.sail, colours);
    } else sprite(4, 11 + (bob < 0 ? 1 : 0), SURFER.ride, colours);
    rect(1, 17, 13, 1, dim([250, 236, 200])), rect(14, 16, 1, 1, dim([250, 236, 200])), rect(4, 17, 2, 1, dim([226, 74, 96]));
  });
  range(7, i => p.faded(0.8 - i * 0.1, () => p.dot(x + (right ? -1 - i * 1.6 : 15 + i * 1.6), line - 1 - Math.abs(Math.sin(clock * 7 + i)) * (4 - i * 0.4), scene.steam(1))));
}

/** With a sail straight across the river. */
export function paintWindsurfer(p, scene, { turn, time, takes }) {
  const right = turn % 2 === 0, way = time / takes, share = way + Math.sin(way * Math.PI * 5) * 0.03;
  paintSurfer(p, scene, { x: (right ? share : 1 - share) * (scene.width + 50) - 32, line: scene.top + WATER + NEAR - Math.round(Math.sin(way * 9) * 3), right, sail: true });
}
