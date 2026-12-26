// Guests of the castle: everything that only comes by at times.
// `every` always means [seconds usually, seconds on the children's page]. Date and clock decide who is there and where, so every device shows the same and nothing jumps when the page is loaded again.
import { berthed, paintBoat } from './angler.js';
import { WATER } from './castle.js';
import { mirror } from './water.js';
import { paintSurfer } from './wonders.js';
import { GLOW, WHITE, bayer, chance, clamp, facing, lamp, mirrored, mix, range, tinted } from './pixels.js';

const BARGE = { every: [480, 200], takes: 150, box: 8, stern: 15, bow: 8 };            // seconds
const BALLOON = { every: [1500, 420], shape: [2, 4, 6, 7, 8, 8, 8, 8, 8, 7, 7, 6, 5, 4, 3, 2] };
export const BREEZE = 3.5;          // wind from which the surfer takes a sail
const SLEIGH = { every: 75, takes: 40 };

const BOXES = [[206, 78, 62], [62, 118, 186], [226, 168, 66], [84, 152, 104], [150, 98, 168], [222, 222, 214], [70, 160, 170], [226, 120, 62]];
const STRIPES = [[[214, 72, 58], [246, 236, 220]], [[58, 110, 186], [250, 214, 110]], [[84, 152, 104], [246, 236, 220]], [[226, 140, 50], [128, 62, 116]]];
export const SPARKS = [[255, 214, 92], [255, 104, 88], [120, 190, 255], [150, 236, 150], [255, 150, 220], WHITE];
export const WOOD = [150, 100, 62], RIM = [198, 148, 96], PITCH = [84, 54, 42], SKIN = [240, 190, 150], RED = [208, 62, 46];

const DUCK = ['...ho', 'bbbw.', '.ww..'], DIVING = ['..b..', '.www.', '.....'], DUCKLING = ['.o', 'yy'];
const REINDEER = [['....a.a', '....bb.', 'wbbbbn.', '.bbbb..', '.l..l..'], ['....a.a', '....bb.', 'wbbbbn.', '.bbbb..', 'l....l.']];
const SANTA = ['......rr..', '.....rww..', '.ss..ffw..', 'sssd.rrr..', 'ddddddddm.', '.ddddddd..', '.g.....g.g', 'ggggggggg.'];

/** Who is around at this moment? Takes the state of the scene, see `updateScene()`. */
export function guests(now, { altitude, wind, rain, storm, fog, frost, busy }) {
  const month = now.getMonth(), day = now.getDate(), hour = now.getHours() + now.getMinutes() / 60;
  const today = Math.floor((now - now.getTimezoneOffset() * 6e4) / 864e5), open = frost < 2, spring = month > 2 && month < 7;
  const shower = month === 7 && day > 8 && day < 15 || month === 11 && day > 11 && day < 16;   // Perseids, Geminids
  return {
    boat: open && (!storm && wind < 9 ? 'fishing' : 'moored'),                                               // he keeps his own hours, see angler.js
    barge: open && !fog,
    ducks: open && !storm && altitude > -3 && (spring ? 'family' : chance(today, 2) < 0.7 && 'friends'),
    balloon: !rain && !fog && wind < 5.5 && altitude > -5 && Math.floor(chance(today, 3) * STRIPES.length) + 1,
    meteors: shower ? 9 : busy ? 25 : 70,                                                                    // seconds between two of them
    sleigh: month === 11 && day === 24 && altitude < -3,
    fireworks: fog ? 0 : month === 0 && day === 1 && hour < 0.75 ? 1 : month === 11 && day === 31 && hour >= 18 || busy && now.getDay() === 6 && altitude < -3 && hour > 12 ? 0.2 : 0,
  };
}

export function paintSkyGuests(p, scene) {
  const { meteors, balloon, fireworks, sleigh } = scene.state.guests;
  if (scene.state.stars > 0.3) paintMeteor(p, scene, meteors);
  scene.gently(p, 'balloon', balloon, stripes => paintBalloon(p, scene, STRIPES[stripes - 1]));
  if (fireworks) paintFireworks(p, scene, fireworks);
  if (sleigh) paintSleigh(p, scene);
}

/** From the far bank to the near one. */
export function paintRiverGuests(p, scene) {
  const { barge, boat, ducks } = scene.state.guests;
  scene.gently(p, 'barge', barge, () => paintBarge(p, scene));
  scene.gently(p, 'boat', boat, mode => paintBoat(p, scene, mode));
  scene.gently(p, 'ducks', ducks, mode => paintDucks(p, scene, mode === 'family'));
}

/* ---------- River ---------- */

/** Leader of the ducks and the stretch [from, to] of the river they take. */
export function ducksAt({ width }, clock) {
  const reach = width + 60, step = clock * 1.1 % (reach * 2), right = step < reach;
  const x = (right ? step : reach * 2 - step) - 30;
  return { x, right, stretch: right ? [x - 32, x + 11] : [x - 4, x + 36] };
}

/** Stretches [from, to] of the river that are taken at a moment. */
export function swimmers(scene, clock) {
  const { boat, ducks } = scene.state.guests;
  return [boat && berthed(scene, clock, boat), ducks && ducksAt(scene, clock).stretch].filter(Boolean);
}

/** Where the cargo ship is at a moment, or nothing. */
export function cargo(scene, clock) {
  const { takes, box, stern, bow } = BARGE, every = scene.interval(BARGE), way = clock % every / takes, turn = Math.floor(clock / every);
  if (way >= 1 || !scene.comes('barge', turn, every)) return null;
  const length = stern + scene.state.order.length * box + bow, right = turn % 2 === 0;
  return { turn, length, right, x: Math.round((right ? way : 1 - way) * (scene.width + length + 40) - length - 20) };
}

/** It carries one container for every service that is running. */
function paintBarge(p, scene) {
  const { top, clock, state } = scene, { box, stern } = BARGE, ship = cargo(scene, clock);
  if (!ship) return;
  const { turn, length, right, x } = ship, y = top + WATER + 3, { rect } = facing(p, x, y, length, right), dim = scene.dim(0.5), night = state.altitude < -3;
  state.order.forEach((id, i) => {
    if (!state.up[id]) return;
    const tone = BOXES[i % BOXES.length], [colour, bright, dark] = [tone, mix(tone, WHITE, 0.25), mix(tone, [0, 0, 0], 0.25)].map(dim);
    rect(stern + i * box, -5, box - 1, 5, colour), rect(stern + i * box, -5, box - 1, 1, bright);
    for (const rib of [1, 3, 5]) rect(stern + i * box + rib, -4, 1, 4, dark);
  });
  // Bridge
  rect(3, -8, 10, 8, dim([232, 230, 222])), rect(2, -9, 12, 1, dim([150, 70, 58])), rect(3, -1, 10, 1, dim([186, 184, 180]));
  range(3, i => rect(4 + i * 3, -7, 2, 2, night ? GLOW : dim([70, 104, 140])));
  // Hull
  rect(0, 0, length, 1, dim([222, 214, 196])), rect(0, 1, length - 1, 1, dim([54, 66, 98])), rect(1, 2, length - 4, 1, dim([42, 50, 78])), rect(2, 3, length - 8, 1, dim([140, 52, 46]));
  if (night) lamp(p, right ? x + length - 4 : x + 2, y - 3, WHITE);
  mirror(p, x, y + 4, length, 6, clock);
  p.faded(0.6, () => {
    const foam = Math.floor(clock * 3) % 3;
    rect(length - 5, 4, 5 + foam, 1, scene.colours.trim), rect(-9 - foam, 3, 9, 1, scene.colours.trim), rect(-18 - foam * 2, 4, 8, 1, scene.colours.trim);
  });
  // Without wind the surfer rides the wave of the ship
  if (state.wind < BREEZE && scene.comes('surfer', turn, scene.interval(BARGE))) {
    range(16, i => rect(-24 + i, 5 - Math.round(Math.sin(i / 15 * Math.PI) * 2), 1, 2, i % 3 ? scene.steam(0.85) : scene.colours.trim));
    paintSurfer(p, scene, { x: right ? x - 24 : x + length + 9, line: y + 4, right });
  }
}

/** A few ducks, in spring a mother with her young. */
function paintDucks(p, scene, family) {
  const { top, clock } = scene, { x: head, right } = ducksAt(scene, clock), dim = scene.dim(0.5), colours = { h: dim([52, 128, 92]), b: dim([184, 150, 118]), w: dim([244, 238, 226]), o: dim([244, 170, 60]), y: dim([250, 218, 98]) };
  const swim = (rows, back, row) => {
    const x = Math.round(head - (right ? back : -back)), y = top + WATER + row + (Math.sin(clock * 1.3 + back) > 0.6 ? 1 : 0);
    p.faded(0.4, () => p.rect(right ? x - 2 : x + rows[0].length, y + rows.length - 1, 2, 1, scene.colours.trim));
    p.sprite(x, y, right ? rows : mirrored(rows), colours);
  };
  if (family) {
    swim(DUCK, 0, 14);
    range(4, i => swim(DUCKLING, 5 + i * 4, 15));
  } else range(3, i => swim((clock + i * 9) % 31 < 4 ? DIVING : DUCK, i * 9, 14 - i % 2 * 2));
}

/* ---------- Sky ---------- */

/** Column of the hot-air balloon, or nothing while it stays on the ground. */
export function balloonAt(scene, clock) {
  const every = scene.interval(BALLOON);
  return scene.state.guests.balloon && scene.comes('balloon', Math.floor(clock / every), every) ? Math.round(clock % every / every * (scene.width + 50) - 25) : null;
}

function paintBalloon(p, scene, stripes) {
  const { clock, state, colours } = scene, { shape } = BALLOON, night = clamp((6 - state.altitude) / 10), x = balloonAt(scene, clock);
  if (x === null) return;
  const y = Math.round(scene.aloft(x, 9, Math.sin(clock / 47) * 4) + Math.sin(clock / 9) * 1.5);
  const burning = clock % 14 < 3, shade = scene.dim(0.4), dim = colour => mix(mix(shade(colour), colours.sky1, 0.12), GLOW, burning ? 0.1 + night * 0.45 : 0);
  shape.forEach((half, row) => {
    for (let dx = -half; dx <= half; dx++) {
      const across = (dx + half + 0.5) / (2 * half + 1) + (bayer(x + dx, y + row) - 0.5) * 0.14;
      const colour = stripes[Math.abs(Math.round(dx / (half + 0.5) * 3)) % 2];
      p.dot(x + dx, y + row, dim(mix(colour, across < 0.25 ? WHITE : [24, 18, 48], across < 0.25 ? 0.22 : across > 0.72 ? 0.3 : 0)));
    }
  });
  const under = y + shape.length;
  for (const side of [-2, 2]) p.rect(x + side, under, 1, 4, dim(PITCH));
  if (burning) p.rect(x, under - 1 + Math.floor(clock * 8) % 2, 1, 3, [255, 244, 190]).dot(x, under + 2, [255, 170, 70]);
  p.rect(x - 1, under + 3, 1, 1, dim(SKIN)).rect(x + 1, under + 3, 1, 1, dim(SKIN)).rect(x - 2, under + 4, 5, 3, dim(WOOD)).rect(x - 2, under + 4, 5, 1, dim(RIM));
}

function paintMeteor(p, { width, top, clock }, gap) {
  const age = clock % gap, turn = Math.floor(clock / gap);
  if (age > 1.1) return;
  const x = width * (0.1 + chance(turn, 1) * 0.7) + age * 46, y = top + 4 + chance(turn, 2) * 40 + age * 20;
  range(12, i => p.faded((1 - i / 12) * (1.1 - age), () => p.dot(x - i, y - i * 0.45, WHITE)));
}

function paintFireworks(p, scene, strength) {
  const { width, top, clock } = scene, sky = scene.aloft();
  range(Math.max(4, width / 45), i => {
    const beat = clock / 4.5 + i * 0.37, age = beat % 1, pick = salt => chance(Math.floor(beat), i * 4 + salt);
    if (pick(0) > strength) return;
    const x = width * (0.06 + pick(1) * 0.88), y = sky + 4 + pick(2) * 48, colour = SPARKS[Math.floor(pick(3) * SPARKS.length)];
    if (age < 0.25) return void range(4, tail => p.faded(1 - tail * 0.25, () => p.dot(x, y + (1 - age * 4) * (top + 128 - y) + tail, GLOW)));
    // Four moments of the same burst, the older ones paler: every spark leaves a trail
    range(4, tail => {
      const open = (age - 0.25) / 0.75 - tail * 0.045, radius = 22 * (1 - (1 - open) ** 2.6);
      if (open > 0) p.faded((1.1 - open ** 2) * (1 - tail * 0.27), () => range(36, ray => {
        const angle = ray / 36 * Math.PI * 2, reach = radius * [1, 0.55, 0.8][ray % 3];
        p.dot(x + Math.cos(angle) * reach, y + Math.sin(angle) * reach + open ** 2 * 9, ray % 3 === 1 || open < 0.12 ? WHITE : colour);
      }));
    });
  });
}

/** On Christmas Eve, from nightfall on. */
function paintSleigh(p, scene) {
  const { width, clock } = scene, { every, takes } = SLEIGH, way = clock % every / takes;
  if (way >= 1) return;
  const height = left => Math.round(scene.aloft(left + 17, 20, Math.sin((left + 50) / (width + 110) * Math.PI) * 20 - 6));
  const x = Math.round(way * (width + 110) - 50), y = height(x), gallop = Math.floor(clock * 5) % 2;
  range(22, i => p.faded(0.9 - i / 26, () => (i + Math.floor(clock * 6)) % 3 && p.dot(x - 2 - i * 2.2 - chance(i) * 2, height(x - 2 - i * 2.2) + 3 + chance(i, 1) * 6 + i * 0.15, i % 2 ? GLOW : WHITE)));
  const dim = scene.dim(0, 0.35);           // in the light of its sparks
  p.rect(x + 8, y + 4, 26, 1, dim(PITCH));
  p.sprite(x, y, SANTA, { ...tinted({ r: [222, 58, 52], f: SKIN, w: WHITE, s: [176, 128, 78], d: [150, 34, 44] }, dim), m: GLOW, g: GLOW });
  range(3, i => p.sprite(x + 12 + i * 8, y + 1 + ((gallop + i) % 2), REINDEER[(gallop + i) % 2], {
    ...tinted({ a: [214, 188, 150], b: [160, 108, 70], w: WHITE, l: [120, 78, 52], n: [90, 60, 46] }, dim), ...i === 2 && { n: gallop ? [255, 70, 60] : [255, 150, 130] },
  }));
}
