// The great events of the school of magic: a ball game on brooms, a flying train, a giant snake, cold guests, a shield of light and the cup of the year. The small scenes are in wizards.js.
// Everything counts from the corner of the picture, only `dress` and `lights` from that of the castle. See visitors.js for how they get into the picture.
import { COCK, CROWING, FLYING, GOLD, HAIR, HOUSES, PLUMES, ROBE, WOOD, burst, grown, guard, motorcar, pupil, ray } from './cast.js';
import { CHIMNEY, MIDDLE } from './castle.js';
import { FIRE } from './fire.js';
import { SPARKS } from './guests.js';
import { shout } from './letters.js';
import { BASE, bend } from './magic.js';
import { GLOW, INK, Painter, WHITE, chance, clamp, css, facing, mix, puff, ramp, range, tinted } from './pixels.js';
import { guest, onstage, shown } from './stages.js';
import { SKIN } from './village.js';
import { FLOOR } from './watch.js';

const SILVER = [186, 222, 255], NIGHT = [12, 12, 34];

/* ---------- What several of them need ---------- */

const SEATS = [120, 128, 136, 144, 152, 160, 242, 250, 258, 266, 274], HAT = ['..k..', '.kkk.', 'kkkkk'];

/** The whole school comes to the terrace, `show(p, who, i)` paints each one. */
function assembly(p, { left, top }, { time, takes }, show) {
  onstage(p.origin(left, top), () => SEATS.forEach((goal, i) => {
    const who = guest(time, 0.4 + chance(i, 631) * 2, takes - chance(i, 632) * 2, goal, i > 5, 14);
    if (who.here) show(p, { ...who, right: who.walks ? who.right : i < 6 }, i);
  }));
  p.origin();
}

/** All hats fly up at once, `age` in seconds. */
const tossed = age => age > 0 && age < 2.4;
function hats(p, scene, age) {
  if (!tossed(age)) return;
  const { left, top } = scene, colours = { k: scene.dim(0, 0.6)(ROBE) };
  SEATS.forEach((x, i) => p.sprite(Math.round(left + x + (chance(i, 633) - 0.5) * 12 * age), Math.round(top + FLOOR - 10 - Math.sin(age / 2.4 * Math.PI) * (24 + chance(i, 634) * 26)), HAT, colours));
}

/** On its way around the castle: `angle` 0 is the middle of its front, `near` goes from 0 (behind the castle) to 1 (close to us). */
export const orbit = ({ left }, angle, wide) => ({ x: left + MIDDLE + Math.sin(angle) * wide, front: Math.cos(angle) > 0, right: Math.cos(angle) > 0, near: (Math.cos(angle) + 1) / 2 });
/** Of those who fly around the castle this layer shows the ones that belong to it. */
export const seen = (layer, { front }) => front === (layer === 'castle');

/** Darkens this plane of the picture. */
export const gloom = (p, { width, height }, strength) => strength > 0 && p.faded(strength, () => p.rect(0, 0, width, height, NIGHT));

/** The castle stays as it is, but its lights can be changed. */
export const plain = (p, stage, scene) => bend(p, stage, scene);

/* ---------- The ball game ---------- */

const RIDER = ['...hh......', '...ff......', '..ssrr.....', '..rrrrf....', 'bbwwwwwwwww', 'bb..pp.....'], RING = ['..ggg..', '.g...g.', 'g.....g', 'g.....g', 'g.....g', '.g...g.', '..ggg..'];
const TEAMS = [HOUSES[0].colour, HOUSES[1].colour], CATCH = 41.5;
const PASSES = [[4, 0], [6.6, 2], [8.8, 4], [10.6, 0], [12.4, 'east'], [15.4, 1], [17.6, 3], [19.8, 5], [21.6, 1], [23.4, 'west'], [26.6, 2], [28.6, 4], [31, 3], [33.4, 5], [36, 0], [38.6, 2]];   // when the ball is where
const GOALS = PASSES.filter(([, who]) => typeof who === 'string');

/** Columns of the goals, on narrow screens they stand at its edges. */
const pitch = ({ left, width }) => ({ west: Math.max(12, left + 88), east: Math.min(width - 13, left + 312) });
const goal = (scene, side) => ({ x: pitch(scene)[side], y: Math.max(scene.top + 44, scene.clearance(pitch(scene)[side], 9) + 14), front: false });

/** Where somebody of both teams is. They circle around the castle, one team in this direction, the other one in that. */
function flyer(scene, i, time) {
  const { west, east } = pitch(scene), way = i % 2 ? 1 : -1, path = orbit(scene, i * 1.05 + time * (0.45 + chance(i, 635) * 0.25) * way, (east - west) / 2 - 10), away = 1 - ramp(time, i * 0.3, 3 + i * 0.3) + ramp(time, 46 + i * 0.2, 48.6 + i * 0.2);
  return place(scene, { ...path, right: path.right === way > 0 }, 64 + Math.sin(time * (0.8 + chance(i, 636) * 0.6) + i * 2) * 26, away * (scene.width / 2 + 140) * way);
}

/** The golden ball and whoever is after it. It always ends before the clock. */
const chase = (scene, time) => place(scene, orbit(scene, (time - CATCH) * 1.85, 70 + Math.sin((time - CATCH) * 0.9) * 18), 60 + Math.sin((time - CATCH) * 1.4) * 30);
const place = (scene, path, row, aside = 0) => { const x = path.x + aside; return { ...path, x, y: Math.max(scene.top + row, scene.clearance(x, 7) + 5) }; };

function ballAt(scene, time) {
  const next = PASSES.findIndex(([at]) => at > time), [at, who] = PASSES[next] ?? [], [, holder] = PASSES[next - 1] ?? [], where = one => typeof one === 'string' ? goal(scene, one) : flyer(scene, one, time);
  if (!holder && holder !== 0 || at === undefined) return null;
  const from = where(holder), to = where(who), way = ramp(time, at - 0.9, at);
  if (typeof holder === 'string' && !way) return null;
  return { x: from.x + (to.x - from.x) * way, y: from.y + 4 + (to.y - from.y) * way - Math.sin(way * Math.PI) * 8, front: way < 0.5 ? from.front : to.front };
}

function paintRider(p, scene, { x, y, right, near }, i, cheers) {
  const dim = scene.dim(0.1, 0.45), rows = cheers ? ['..fhhf.....', '..rffr.....', ...RIDER.slice(2)] : RIDER;
  grown(p, x, y, 11, 6, 1 + near * 0.9, pen => facing(pen, 0, 0, 11, right).sprite(0, 0, rows, tinted({ h: HAIR[i % 4], f: SKIN, s: mix(TEAMS[i % 2], WHITE, 0.55), r: TEAMS[i % 2], b: [214, 172, 98], w: WOOD, p: INK }, dim)));
}

/** Red against green. Two goals are nice, but whoever catches the little golden ball wins. */
export function paintBroomball(p, scene, visit, layer) {
  const { time, takes } = visit, { left, top, clock } = scene, dim = scene.distant(0.3, 0.15, 0.3), done = time > CATCH, at = Math.min(time, CATCH), there = shown(time, takes, 2.5), cheers = [...GOALS.map(([begins]) => begins), CATCH].some(begins => time > begins && time < begins + 3.4);
  if (layer === 'sky') p.faded(there, () => ['west', 'east'].forEach(side => {
    const { x, y } = goal(scene, side), [scored] = GOALS.find(([, where]) => where === side), lit = time > scored && time < scored + 1.4;
    [[-9, 6], [0, 0], [9, 6]].forEach(([dx, dy]) => {
      p.rect(x + dx, y + dy + 4, 1, top + 128 - y - dy, dim([214, 200, 170])).sprite(Math.round(x + dx) - 3, Math.round(y + dy) - 3, RING, { g: lit && !dx ? [255, 240, 170] : dim(GOLD) });
      if (lit && !dx) p.glow(x, y, 18, 0.7);
    });
  }));
  range(6, i => { const who = flyer(scene, i, time); if (seen(layer, who)) paintRider(p, scene, who, i, done); });
  const ball = ballAt(scene, time);
  if (ball && seen(layer, ball) && time < CATCH) p.rect(ball.x - 1, ball.y - 1, 3, 3, dim([176, 70, 50])).dot(ball.x - 1, ball.y - 1, dim([230, 140, 110]));
  // The seekers
  const fast = ramp(time, 25, 27), leaves = ramp(time, 46, 49);
  if (fast) [0.34, 0.62].forEach((late, i) => {
    const who = chase(scene, at - late * (done && !i ? 0 : 1)), y = who.y - (1 - fast) * 90 - leaves * (who.y + 30) + (done ? Math.sin(clock * 3) * 1.5 - i * 10 : 0);
    if (seen(layer, who)) paintRider(p, scene, { ...who, x: who.x + (done ? i * 26 : 0), y }, i, done && !i), done && !i && p.glow(who.x + 1, y - 5, 16, 0.8 * (1 - leaves)).rect(who.x, y - 6, 2, 2, [255, 226, 110]);
  });
  const snitch = chase(scene, at);
  if (time > 24 && !done && seen(layer, snitch)) {
    range(9, i => { const old = chase(scene, at - i * 0.05); p.faded(0.7 - i * 0.07, () => p.dot(old.x, old.y, [255, 226, 130])); });
    p.glow(snitch.x, snitch.y, 9, 0.7).rect(snitch.x, snitch.y, 2, 2, [255, 226, 110]);
    [-1, 1].forEach(side => p.rect(snitch.x + (side > 0 ? 2 : -2), snitch.y - (Math.floor(clock * 16) % 2), 2, 1, WHITE));
  }
  if (layer === 'sky') return;
  assembly(p, scene, visit, (pen, who, i) => {
    const team = i % 11 < 6 ? 0 : 1, hop = cheers ? Math.abs(Math.sin(clock * 7 + i)) * 3 : 0, wave = Math.floor(clock * (cheers ? 8 : 3) + i) % 2;
    pupil(pen, scene, who, { hair: HAIR[i % 4], scarf: TEAMS[team], lift: hop });
    if (!who.walks) pen.rect(who.x + 5, FLOOR - 12 - hop, 1, 9, scene.dim(0, 0.5)(WOOD)).rect(who.x + 6, FLOOR - 12 - hop + wave, 4, 3, scene.dim(0, 0.6)(TEAMS[team])).dot(who.x + 7, FLOOR - 11 - hop + wave, GOLD);
  });
  GOALS.forEach(([begins, side], i) => {
    const { x, y } = goal(scene, side), colour = mix(TEAMS[i], WHITE, 0.4);
    burst(p, x, y, time - begins, [TEAMS[i], GOLD, WHITE], 40, 26, 1.8);
    shout(p, scene, 'TOR!', x, y + 14, time - begins, 2.4, { size: 3, colour });
  });
  const end = chase(scene, CATCH);
  range(3, i => burst(p, end.x + (i - 1) * 34, end.y - (i % 2 ? 0 : 8), time - CATCH - i * 0.5, [GOLD, WHITE, TEAMS[0]], 50, 40, 2.4));
  shout(p, scene, 'GEFANGEN!', left + MIDDLE, top + 84, time - CATCH, 3.4, { size: 3, colour: [255, 226, 110] });
}

/* ---------- The flying train ---------- */

const LONG = 152, HIGH = 17, sheet = new Painter(), FAR = { from: 0.5, lasts: 17, right: true, size: 1 }, CLOSE = { from: 19.5, lasts: 23, right: false, size: 2 };

/** The engine with its four coaches, as it stands on a straight track. */
function drawTrain({ clock }, dim, fast) {
  const p = sheet.reset(LONG, HIGH), red = [[232, 92, 72], [190, 44, 46], [126, 28, 40]].map(dim), black = [[84, 80, 104], [46, 42, 60]].map(dim), brass = dim(GOLD), spoke = Math.floor(clock * fast) % 2;
  const wheel = (x, size) => { p.rect(x + 1, HIGH - size - 1, size - 2, size, black[1]).rect(x, HIGH - size, size, size - 2, black[1]).rect(x + 1, HIGH - size, size - 2, size - 2, red[1]).dot(x + (size >> 1), HIGH - 1 - (size >> 1), brass); if (size > 3) p.rect(spoke ? x + 1 : x + (size >> 1), spoke ? HIGH - 1 - (size >> 1) : HIGH - size, spoke ? size - 2 : 1, spoke ? 1 : size - 2, brass); };
  range(4, i => {
    const x = i * 27;
    p.rect(x + 1, 2, 23, 1, black[0]).rect(x, 3, 25, 1, black[1]).rect(x, 4, 25, 9, red[1]).rect(x, 4, 25, 1, red[0]).rect(x, 10, 25, 1, dim([240, 214, 160])).rect(x, 12, 25, 1, red[2]).rect(x + 25, 11, 2, 1, black[1]);
    range(5, n => { p.rect(x + 1 + n * 5, 6, 3, 3, GLOW); if (chance(i * 5 + n, 637) < 0.6) p.rect(x + 2 + n * 5, 7 - (Math.floor(clock * 2 + n * 1.3) % 3 ? 0 : 1), 1, 2, dim(HAIR[n % 4])); });
    [2, 7, 15, 20].forEach(at => wheel(x + at, 3));
  });
  p.rect(108, 6, 12, 7, red[1]).rect(108, 6, 12, 1, red[0]).rect(109, 4, 10, 2, black[1]).rect(111, 3, 5, 1, black[0]).rect(108, 11, 12, 1, brass), wheel(110, 3), wheel(115, 3);
  p.rect(121, 2, 9, 1, black[0]).rect(122, 3, 7, 10, red[1]).rect(124, 5, 4, 3, GLOW).rect(125, 6, 2, 2, dim(INK)).rect(129, 6, 18, 6, red[1]).rect(129, 6, 18, 1, red[0]).rect(129, 11, 18, 2, red[2]);
  [133, 138, 143].forEach(x => p.rect(x, 6, 1, 6, brass));
  p.rect(135, 4, 3, 2, brass).rect(142, 1, 3, 5, black[1]).rect(141, 1, 5, 1, brass).rect(146, 6, 3, 6, black[1]).rect(146, 6, 1, 6, black[0]).rect(149, 8, 1, 2, brass).rect(149, 12, 2, 1, black[1]);
  wheel(123, 5), wheel(129, 5), wheel(135, 5), wheel(142, 3), wheel(146, 3);
  p.rect(125, HIGH - 3 - spoke, 13, 1, brass);
  return p;
}

/** Column of a part of the train, `part` counts from its tail, and the row of the track there. */
function track(scene, { from, lasts, right, size }, time) {
  const { width, top } = scene, long = LONG * size, way = (time - from) / lasts, nose = -30 + way * (width + long + 60), side = right ? 1 : -1;
  const row = x => size > 1 ? top + 90 + Math.sin(x / 34) * 5 : Math.max(scene.aloft() + 4 + Math.sin(x / 26) * 7, scene.clearance(x, 2) + 9);
  return { side, row, runs: way > 0 && way < 1, column: part => right ? nose - (LONG - part) * size : width - nose + (LONG - part) * size };
}

function paintRide(p, scene, ride, time) {
  const { clock, width, state } = scene, { size } = ride, { side, row, runs, column } = track(scene, ride, time);
  if (!runs) return;
  const engine = drawTrain(scene, size > 1 ? scene.dim(0, 0.45) : scene.distant(0.3, 0.2, 0.3), 9), nose = column(LONG);
  // Rails of light grow before the engine and go out behind the last coach
  range(Math.ceil((LONG * size + 120) / 2), i => {
    const x = nose + side * (80 - i * 2), ahead = clamp(i / 34), behind = clamp((LONG * size + 116 - i * 2) / 36), y = row(x) + HIGH * size;
    if (x > -4 && x < width + 4) p.faded(ahead * behind * 0.9, () => { p.rect(x, y, 2, 1, [255, 226, 130]); if (i % 3 === 0) p.rect(x, y + 1, 2, size, [255, 176, 90]); if (chance(i + Math.floor(clock * 7), 638) > 0.86) p.rect(x, y - 3 + chance(i, 639) * 9, 1, 1, WHITE); });
  });
  const { context } = p;
  context.imageSmoothingEnabled = false;
  range(LONG, part => { const x = Math.round(column(part)); if (x > -3 && x < width + 3) context.drawImage(engine.canvas, part, 0, 1, HIGH, x, Math.round(row(x)), size, HIGH * size); });
  range(26, i => {
    const age = i * 0.12 + clock % 0.12, then = track(scene, ride, time - age), x = then.column(144), y = then.row(x) - 2 - age * 7 * size;
    if (then.runs && y > scene.clearance(x, 4)) p.faded((1 - age / 3.2) * 0.8, () => p.rect(x - 1 - age * size, y, Math.round(2 + age * 2 * size), Math.round(2 + age * 1.6 * size), scene.steam(0.75 + chance(i, 640) * 0.25)));
  });
  if (state.night > 0.2) p.glow(nose, row(nose) + 9 * size, 14 * size, 0.6);
}

/** First behind the towers, with the blue car after it, then back again close by, and it rains sweets. */
export function paintExpress(p, scene, visit, layer) {
  const { time } = visit, { left, top, width, clock } = scene;
  if (layer === 'sky') {
    paintRide(p, scene, FAR, time);
    const { row, column } = track(scene, FAR, time), x = column(-46), y = row(x) + 2 + Math.sin(clock * 2) * 3;
    if (time > FAR.from && x < width + 30) motorcar(p, scene, x, y, true);
    return;
  }
  const sweet = (i, now) => {
    const x = left + 112 + chance(i, 641) * 176, passes = CLOSE.from + (width - x + 30 + LONG * chance(i, 642)) / (width + LONG * 2 + 60) * CLOSE.lasts, age = now - passes;
    return { x, age };
  };
  assembly(p, scene, visit, (pen, who, i) => pupil(pen, scene, who, { hair: HAIR[i % 4], scarf: HOUSES[i % 4].colour, lift: !who.walks && time > 26 && time < 42 ? Math.abs(Math.sin(clock * 6 + i * 1.3)) * 4 : 0 }));
  range(70, i => {
    const { x, age } = sweet(i, time);
    if (age < 0 || age > 5) return;
    const from = top + 118, falls = Math.min(age * age * 26, FLOOR + top - from - 1), rests = age > 0.85 ? Math.abs(Math.sin((age - 0.85) * 5)) * Math.max(0, 5 - age * 2) : 0;
    p.faded((5 - age) * 1.5, () => p.rect(x, from + falls - rests, 2, 2, SPARKS[i % 5]).dot(x - 1, from + falls - rests, WHITE).dot(x + 2, from + falls - rests + 1, WHITE));
  });
  paintRide(p, scene, CLOSE, time);
  const { row, column } = track(scene, CLOSE, time);
  shout(p, scene, 'TUUUUT!', clamp(column(140), 40, width - 40), row(200) - 24, time - 24, 2.6, { size: 3, colour: GOLD });
}

/* ---------- The snake ---------- */

const COIL = { turns: 2, long: 0.82, wide: 91 }, CLIMBS = [1, 13], SQUEEZES = [15, 31.6], STARES = 17.4, CROWS = [26.6, 30], FLEES = [32, 38.6], EYES = [255, 226, 70], SCALES = [[142, 206, 104], [74, 150, 78], [34, 92, 66]], skins = new Map();

/** How far up it is: from 0 (in the cellar) to 1 (its head above the clock). */
const climbed = time => ramp(time, ...CLIMBS) - ramp(time, ...FLEES);
/** How tight it holds the castle. */
const grip = time => ramp(time, SQUEEZES[0], SQUEEZES[0] + 2) * (1 - ramp(time, SQUEEZES[1], SQUEEZES[1] + 0.8)) * (0.75 + Math.sin(time * 2.4) * 0.25);
export const squeeze = (p, stage, scene, { time }) => bend(p, stage, scene, { wide: 1 - grip(time) * 0.075, tall: 1 + grip(time) * 0.05, lean: h => Math.sin(time * 2.4) * grip(time) * 2 * h });
export const gasp = time => time > SQUEEZES[0] && time < SQUEEZES[1] ? 'wide' : null;

/** A piece of its body, drawn once for every size and light. */
function scale(radius, dark, tones) {
  const key = `${radius}${dark}${css(tones[1])}`;
  if (!skins.has(key)) {
    if (skins.size > 40) skins.clear();
    const skin = new Painter().reset(radius * 2 + 1, radius * 2 + 1);
    skins.set(key, skin.blob(radius, radius, radius, dark ? [tones[1], tones[2], mix(tones[2], INK, 0.4)] : tones));
  }
  return skins.get(key);
}

/** It comes out of the cellar and winds around the castle. What looks out behind the walls is painted on both layers. */
export function paintSerpent(p, scene, visit, layer) {
  const { time } = visit, { left, top, clock } = scene, head = climbed(time), tones = SCALES.map(scene.dim(0, 0.35)), hugs = grip(time) * 5, count = 210;
  const body = share => { const angle = share * COIL.turns * 2 * Math.PI, path = orbit(scene, angle, COIL.wide - hugs); return { ...path, y: top + 148 - share * 90 + Math.cos(angle) * 7 + Math.sin(clock * 1.6 - share * 30) * 1.2 }; };
  const parts = front => range(count, i => {
    const back = i / count, share = head - COIL.long * (1 - back);
    if (share < 0) return;
    const at = body(share), radius = Math.max(2, Math.round(7 * clamp(back * 3.2 + 0.2)));
    if (at.front === front) p.stamp(scale(radius, i % 9 < 3, tones), at.x - radius, at.y - radius);
  });
  if (layer === 'sky') return void parts(false);
  // At both sides of the castle its back half is before the town
  p.within([[0, 0, left + 122, scene.height], [left + 279, 0, scene.width, scene.height]], () => parts(false));
  assembly(p, scene, visit, (pen, who, i) => {
    const stone = !who.walks && time > STARES + 0.3 + (i % 4) * 0.12 && time < FLEES[1] + 1.4;
    if (i % 3 === 1) guard(pen, scene, who, { stone }); else pupil(pen, scene, who, { hair: HAIR[i % 4], scarf: HOUSES[i % 4].colour, stone });
  });
  parts(true);
  const at = body(head), risen = ramp(head, 0.9, 1), x = Math.round(at.x + Math.sin(clock * 1.1) * 5 * risen), y = Math.round(at.y - risen * 6 + Math.sin(clock * 1.7) * 1.5);
  if (head > 0.05 && at.front) paintFace(p, scene, x, y, time, tones, 7 + Math.round(risen * 4));
  paintCock(p, scene, time);
  shout(p, scene, 'ZISSSCH!', x, y + 22, time - 13.4, 2.4, { size: 2, colour: [190, 250, 140] });
}

function paintFace(p, scene, x, y, time, tones, size) {
  const { clock } = scene, scared = time > CROWS[0] + 0.4 && time < FLEES[1], stares = ramp(time, STARES - 0.8, STARES) * (1 - ramp(time, STARES + 1.6, STARES + 2.6)), hisses = time > 13.4 && time < 15.4 || time > CROWS[0] + 1 && time < CROWS[0] + 3 || time > FLEES[0], yellow = mix(EYES, WHITE, stares * 0.5), gap = Math.round(size * 0.55), blinks = !scared && clock % 3.7 < 0.15;
  p.blob(x, y, size, tones).blob(x, y + Math.round(size * 0.6), Math.round(size * 0.72), tones);
  p.rect(x - 2, y - size + 2, 5, 1, tones[2]).rect(x - 1, y - size + 4, 3, 1, tones[2]);
  if (hisses) {
    const mouth = y + Math.round(size * 0.55);
    p.rect(x - gap, mouth, gap * 2 + 1, 5, [96, 24, 40]).rect(x - gap + 1, mouth + 5, gap * 2 - 1, 1, [96, 24, 40]).rect(x - gap + 1, mouth, 1, 3, WHITE).rect(x + gap - 1, mouth, 1, 3, WHITE);
  } else p.rect(x - 2, y + Math.round(size * 0.5), 1, 1, INK).rect(x + 2, y + Math.round(size * 0.5), 1, 1, INK).rect(x - gap, y + size, gap * 2 + 1, 1, tones[2]);
  if (hisses || clock % 1.6 < 0.5) { const tongue = y + size + (hisses ? 0 : 1), long = 4 + Math.floor(clock * 9) % 3; p.rect(x, tongue, 1, long, [236, 70, 90]).dot(x - 1, tongue + long, [236, 70, 90]).dot(x + 1, tongue + long, [236, 70, 90]); }
  [-1, 1].forEach(side => {
    const ex = x + side * gap - 2, ey = y - 3 - (scared ? 2 : 0);
    if (blinks) return void p.rect(ex, ey + 1, 4, 1, tones[2]);
    p.rect(ex, ey, 4, scared ? 6 : 3, yellow).rect(ex + (scared ? 1 : side < 0 ? 2 : 1), ey + (scared ? 2 : 0), scared ? 2 : 1, scared ? 2 : 3, INK);
    if (!scared) p.line(ex - (side < 0 ? 1 : -1), ey - (side < 0 ? 2 : 1), ex + (side < 0 ? 3 : 4), ey - (side < 0 ? 1 : 2), tones[2]);
    p.glow(ex + 2, ey + 1, 10 + Math.round(stares * 30), 0.3 + stares * 0.6, EYES);
  });
}

/** Everybody is afraid of somebody. */
function paintCock(p, scene, time) {
  const { left, top, clock } = scene, comes = ramp(time, 22.6, 25), goes = ramp(time, 43, 46), home = [left + CHIMNEY[0] - 3, top + CHIMNEY[1] - 9], crows = CROWS.some(at => time > at && time < at + 2);
  if (!comes || goes === 1) return;
  const far = home[0] + 20, x = Math.round(home[0] - (1 - comes + goes) * far), y = Math.round(home[1] - Math.sin((goes || comes) * Math.PI) * 12 - goes * 20), flies = comes < 1 || goes > 0;
  facing(p, x, y, 8, !goes).sprite(0, crows ? Math.floor(clock * 8) % 2 : 0, flies ? Math.floor(clock * 8) % 2 ? FLYING : COCK : crows ? CROWING : COCK, tinted(PLUMES, scene.dim(0, 0.45)));
  if (crows) range(5, i => { const age = (clock * 1.8 + i / 5) % 1; p.faded(1 - age, () => p.rect(x + 9 + age * 22, y + 2 + (i - 2) * (2 + age * 5), 3, 1, GOLD)); });
  shout(p, scene, 'KIKERIKIII!', x + 26, y - 18, time - CROWS[1], 2.4, { size: 3, colour: GOLD });
}

/* ---------- The cold guests ---------- */

const CLOAK = ['........kkk....', '.......kkkkk...', '......lkkookk..', '......lkoookk..', '......lkoook...', '.....lkkkkkk...', '.....lkkkkkkk..', '....lkkkkkkkkg.', '....lkkkkkk.kkg', '...lkkkkkkk..g.', '...lkkkkkk.....', '..lkkkkkkk.....', '..lkkkkkk......'];
const WRAITH = [[...CLOAK, '.lkkkkkkk......', '.lkk.kkk.......', 'lkk.kk.k.......', 'lk..kk.........', 'k...k..........', '....k..........'], [...CLOAK, '.lkkkkkkk......', '..lkkk.kk......', '..lk.kk.k......', '.lk...kk.......', '.k....k........', '.....k.........']];
const ANTLERS = ['..............w..w..', '.............w.w.w.w', '..............www.w.', '...............ww...', '...............wwww.', '..............wwkwww', '.............wwww...', '..wwwwwwwwwwwwww....', '.wwwwwwwwwwwwwww....', '.wwwwwwwwwwwwww.....', '..wwwwwwwwwwwww.....'];
const STAG = { runs: [[...ANTLERS, '..www......sww......', '.ww.........wwww....', 'ww.............ww...'], [...ANTLERS, '..wwww....wwww......', '....www..www........', '......w..w..........']], stands: [...ANTLERS, '..ww.......ww.......', '..w.w......w.w......', '..w.w......w.w......'] };
const CALLED = 18, RUNS = [19.6, 38.6], BOY = 150, LAPS = 3;

const cold = time => ramp(time, 2, 9) * (1 - ramp(time, 25, 36));

/** One light after the other goes out, until somebody brings them back. */
export function chill(p, scene, { time }) {
  const { windows, width, height, left, top, clock } = scene, level = cold(time);
  p.origin().context.globalCompositeOperation = 'source-atop';
  p.faded(level * 0.4, () => p.rect(0, 0, width, height, NIGHT));
  p.context.globalCompositeOperation = 'source-over';
  p.origin(left, top);
  windows.forEach(({ x, y, width: wide, height: high }, i) => {
    const out = clamp(level * 2.2 - chance(i, 643) * 1.2);
    if (out > 0) p.faded(out * (out < 1 && Math.floor(clock * 9 + i) % 2 ? 0.5 : 0.94), () => p.rect(x, y, wide, high, [26, 34, 62]).dot(x, y, SILVER));
  });
}
export const shiver = (p, stage, scene, { time }) => bend(p, stage, scene, { lean: h => (scene.tick % 2 ? 0.8 : -0.8) * h * (cold(time) > 0.8 && time < CALLED ? 1 : 0) });

/** Three times around the castle, up to the spires and back to whom it belongs. */
function stagAt(scene, time) {
  const way = ramp(time, ...RUNS) * 0.4 + clamp((time - RUNS[0]) / (RUNS[1] - RUNS[0])) * 0.6, path = orbit(scene, -0.5 + way * LAPS * 2 * Math.PI, 88);
  return { ...path, y: scene.top + FLOOR - 7 - Math.sin(way * Math.PI) * 70 };
}

/** They come with the cold and take every light. Then a boy remembers something beautiful. */
export function paintWraiths(p, scene, visit, layer) {
  const { time, takes } = visit, { left, top, clock } = scene, level = cold(time);
  if (layer === 'sky') gloom(p, scene, level * 0.45);
  range(7, i => {
    const comes = ramp(time, 1 + i * 0.6, 8 + i * 0.7), flees = ramp(time, 22.4 + i * 1.5, 25 + i * 1.5), who = orbit(scene, time * 0.32 + i * 0.9, 96 * (1 + (1 - comes) * 1.6 + flees * 2)), y = Math.max(top + 40 + i % 4 * 17 + Math.sin(clock * 1.1 + i) * 5 - flees * 46, scene.clearance(who.x, 7) + 3);
    if (!seen(layer, who) || flees === 1) return;
    const size = 0.8 + who.near * 0.9;
    p.faded(comes * (1 - flees), () => {
      p.glow(Math.round(who.x), Math.round(y), Math.round(18 * size), 0.3, [92, 122, 190]);
      range(5, n => p.faded(0.5 - n * 0.08, () => p.rect(who.x + (chance(n, 644 + i) - 0.5) * 8 * size, y + (10 + n * 2) * size + Math.floor(clock * 4 + n) % 2, 2, 1, [110, 124, 176])));
      grown(p, who.x, y, 15, 19, size, pen => facing(pen, 0, 0, 15, who.right).sprite(0, 0, WRAITH[Math.floor(clock * 2.4 + i) % 2], { k: mix([44, 44, 76], SILVER, flees * 0.7), l: [104, 116, 168], o: [4, 4, 12], g: [170, 190, 206] }));
    });
  });
  // The stag
  if (time > RUNS[0] && time < RUNS[1]) {
    const at = stagAt(scene, time), size = ramp(time, RUNS[0], RUNS[0] + 1.4);
    range(26, i => { const old = stagAt(scene, time - i * 0.045 - 0.1); if (time - i * 0.045 - 0.1 > RUNS[0] && seen(layer, old)) p.faded((1 - i / 26) * 0.8, () => p.rect(old.x + (chance(i, 645) - 0.5) * 12, old.y + (chance(i, 646) - 0.4) * 13, 1 + i % 2, 1 + i % 2, i % 3 ? SILVER : WHITE)); });
    if (seen(layer, at)) paintStag(p, scene, at, STAG.runs[Math.floor(clock * 6) % 2], size);
  }
  if (layer === 'sky') return;
  p.origin(left, top);
  const boy = guest(time, 9, takes, BOY, false, 9), friend = guest(time, 37.4, takes - 0.6, 124, false, 9), tries = time > 14.4 && time < 21, stays = time > RUNS[1], fades = ramp(time, 43.4, 45.4);
  onstage(p, () => {
    if (friend.here) pupil(p, scene, friend, { hair: [150, 120, 96], robe: [128, 98, 80] }), friend.walks || p.rect(friend.x + 5, FLOOR - 5, 3, 2, scene.dim(0, 0.5)([110, 66, 44]));
    if (!boy.here) return;
    const tip = pupil(p, scene, { ...boy, right: boy.walks ? boy.right : true }, { hair: HAIR[0], scarf: HOUSES[0].colour, wand: tries ? 0.45 : undefined, lift: level > 0.8 && time < 14 ? scene.tick % 2 : 0 });
    if (tries) {
      const strong = ramp(time, CALLED, CALLED + 1);
      p.glow(...tip, 8 + Math.round(strong * 40), 0.4 + strong * 0.6, SILVER);
      range(strong ? 40 : 6, i => { const age = (clock * (strong ? 1.3 : 2) + chance(i, 647)) % 1, angle = -0.7 + (chance(i, 648) - 0.5) * (strong ? 1.8 : 1); p.faded(1 - age, () => p.rect(tip[0] + Math.cos(angle) * age * (strong ? 34 : 6), tip[1] + Math.sin(angle) * age * (strong ? 34 : 6), 1 + i % 2 * strong, 1 + i % 2 * strong, i % 3 ? SILVER : WHITE)); });
    }
  });
  p.origin();
  if (stays && fades < 1) {
    const bows = time > 40 && time < 42.4 ? 2 : 0;
    p.faded(1 - fades, () => paintStag(p, scene, { x: left + 172, y: top + FLOOR - 7 + bows, right: false }, STAG.stands, 1));
    if (fades) range(40, i => p.faded((1 - fades) * 1.4, () => p.rect(left + 162 + chance(i, 649) * 22 + Math.sin(clock * 2 + i) * 2, top + FLOOR - chance(i, 650) * 16 - fades * 34, 1 + i % 2, 1 + i % 2, i % 3 ? SILVER : WHITE)));
  }
  shout(p, scene, 'EXPECTO PATRONUM!', left + BOY + 24, top + FLOOR - 42, time - CALLED, 3, { size: 2, colour: WHITE, rim: [50, 80, 140] });
}

function paintStag(p, scene, { x, y, right }, rows, size) {
  const beat = 0.85 + Math.sin(scene.clock * 7) * 0.1;
  p.glow(Math.round(x), Math.round(y), 34, 0.55 * size, [120, 176, 255]).glow(Math.round(x), Math.round(y), 16, 0.5 * size, WHITE);
  p.faded(size * beat, () => facing(p, Math.round(x) - 10, Math.round(y) - 7, 20, right).sprite(0, 0, rows, { w: [226, 242, 255], s: SILVER, k: [70, 110, 190] }));
}

/* ---------- The shield ---------- */

const STRIKES = range(15, i => ({ at: 11 + i * 1.55, side: i % 2, angle: 0.3 + chance(i, 651) * 0.95, colour: [[120, 255, 140], [255, 86, 92], [196, 116, 255]][i % 3] })), WAVE = 37, BLUE = [120, 186, 255];
const rises = time => ramp(time, 4.6, 8.6) * (1 - ramp(time, WAVE, WAVE + 0.6));
export const flinch = time => STRIKES.some(({ at }) => time > at - 0.2 && time < at + 0.7) || time > 33.6 && time < WAVE ? 'wide' : null;

/** The dome over the castle, `angle` 0 is its left foot. */
const dome = ({ left, top, width }, angle) => [left + MIDDLE - Math.cos(angle) * Math.min(118, width / 2 - 4), top + BASE - Math.sin(angle) * 126];

/** From both sides it hails curses, but the whole school stands together. */
export function paintShield(p, scene, visit, layer) {
  const { time, takes } = visit, { left, top, width, clock } = scene, threat = ramp(time, 1, 8) * (1 - ramp(time, WAVE, WAVE + 2));
  if (layer === 'sky') {
    gloom(p, scene, threat * 0.5);
    range(44, i => { const side = i % 2, age = (clock * 0.09 + chance(i, 652)) % 1, x = (side ? width : 0) + (side ? -1 : 1) * (chance(i, 653) * 70 - 14 + Math.sin(clock + i) * 6), y = top + 118 - age * 96; if (y > scene.clearance(x, 5)) p.faded(Math.sin(age * Math.PI) * threat * 0.75, () => puff(p, Math.round(x), Math.round(y), 4, i % 3 ? [40, 30, 62] : [74, 44, 100])); });
    return;
  }
  const up = rises(time), alive = STRIKES.filter(({ at }) => time > at && time < at + 1.2), weak = time > 33.6 && time < 36.4, dot = (x, y, size, colour) => y > scene.clearance(x, 1) && p.rect(x, y, size, size, colour);
  assembly(p, scene, visit, (pen, who, i) => {
    const casts = !who.walks && (time > 3.6 && time < 10 || time > 34 && time < WAVE + 0.4), tip = pupil(pen, scene, who, { hair: HAIR[i % 4], scarf: HOUSES[i % 4].colour, hat: tossed(time - 40.6) ? undefined : ROBE, wand: !who.walks && time < 39 ? 0.7 + Math.sin(clock * 3 + i) * 0.1 : undefined, lift: time > 40.4 && !who.walks ? Math.abs(Math.sin(clock * 7 + i)) * 3 : 0 });
    if (casts) pen.origin().faded(0.55, () => ray(pen, scene, [left + tip[0], top + tip[1]], [left + MIDDLE + (tip[0] - MIDDLE) * 0.2, top + 46], mix(HOUSES[i % 4].colour, WHITE, 0.3), 1)).origin(left, top);
  });
  if (up) {
    // Its glass shimmers, its edge glows, and it flickers when it can hardly hold any more
    const strong = weak && Math.floor(clock * 11) % 3 === 0 ? 0.25 : 1, reach = up * Math.PI / 2;
    p.faded(0.1 * strong, () => range(63, row => { const angle = Math.asin(clamp((row * 2 + 1) / 126)); if (angle > reach) return; const [x, y] = dome(scene, angle); if (y > scene.clearance(left + MIDDLE, 60)) p.rect(x, y, (left + MIDDLE - x) * 2, 2, BLUE); }));
    range(150, i => [0, 1].forEach(side => {
      const share = i / 150 * reach, [x, y] = dome(scene, side ? Math.PI - share : share), flows = 0.55 + Math.sin(i * 0.35 - clock * 5) * 0.3;
      p.faded(flows * strong, () => { dot(x, y, 2, i % 7 < 2 ? WHITE : BLUE); if (i % 3 === 0) dot(x + (side ? -3 : 3), y + 2, 1, SILVER); });
    }));
  }
  STRIKES.forEach(({ at, side, angle, colour }, i) => {
    const age = time - at, [x, y] = dome(scene, side ? Math.PI - angle : angle), from = [side ? width + 12 : -12, top + 6 + chance(i, 654) * 70];
    if (age > -0.7 && age < 0) range(12, n => { const way = 1 + (age - n * 0.022) / 0.7; if (way > 0) p.faded(1 - n / 12, () => dot(from[0] + (x - from[0]) * way, from[1] + (y - from[1]) * way - Math.sin(way * Math.PI) * 10, n < 3 ? 3 : 2, n < 2 ? WHITE : colour)); });
    if (age > 0) burst(p, x, y, age, [colour, WHITE, BLUE], 20, 18, 0.9);
  });
  // Rings run over the glass from wherever it was hit
  alive.forEach(({ at, side, angle, colour }) => {
    const age = time - at, [cx, cy] = dome(scene, side ? Math.PI - angle : angle), half = Math.min(118, width / 2 - 4);
    p.glow(Math.round(cx), Math.round(cy), 24, (1.2 - age) * 0.7, colour);
    [0, 9, 18].forEach(late => { const radius = age * 60 - late; if (radius > 2) p.faded((1.2 - age) * 0.7, () => range(48, n => { const x = cx + Math.cos(n * 0.1309) * radius, y = cy + Math.sin(n * 0.1309) * radius; if (((x - left - MIDDLE) / half) ** 2 + ((y - top - BASE) / 126) ** 2 < 1 && y < top + BASE) dot(x, y, 2, mix(colour, WHITE, 0.4)); })); });
  });
  // One wave of light, and it is over
  const wave = time - WAVE;
  if (wave > 0 && wave < 3) {
    p.faded((0.5 - wave) * 1.4, () => p.rect(0, 0, width, scene.height, [255, 240, 190]));
    range(5, ring => { const radius = wave * 170 - ring * 5; if (radius > 0) p.faded((1 - wave / 3) * (1 - ring * 0.16), () => range(150, n => { const x = left + MIDDLE + Math.cos(n * 0.02109 + Math.PI) * radius * 1.2, y = top + BASE - 30 + Math.sin(n * 0.02109 + Math.PI) * radius; if (x > -3 && x < width + 3) dot(x, y, 3, ring ? GOLD : WHITE); })); });
  }
  range(9, i => { const x = left + MIDDLE + (i % 2 ? 1 : -1) * (14 + chance(i, 655) * 80), y = Math.max(top + 26 + chance(i, 656) * 34, scene.clearance(x, 20) + 18), age = time - 40.4 - i * 0.62; burst(p, x, y, age, [SPARKS[i % 5], WHITE, GOLD], 46, 30, 2); if (age > 0 && age < 1) p.glow(Math.round(x), Math.round(y), 30, (1 - age) * 0.6, SPARKS[i % 5]); });
  hats(p, scene, time - 40.6);
  shout(p, scene, 'JETZT!', left + MIDDLE, top + 80, time - WAVE, 1.8, { size: 4, colour: [255, 236, 150] });
}

/* ---------- The cup of the year ---------- */

const BANNERS = [[135, 74, 37], [163, 66, 27], [237, 66, 27], [265, 74, 37]], CROWN = 30.4, CUP = ['ggggggggggg', 'glyyyyyyydg', 'g.lyyyyyd.g', 'g.lyyyyyd.g', '.glyyyyydg.', '..lyyyyyd..', '...lyyyd...', '....lyd....', '.....y.....', '....lyd....', '...lyyyd...', '..ggggggg..'];
const winnerOf = turn => Math.floor(chance(turn, 657) * 4);

/** Points of a house: they climb in jerks, and only the very last ones decide. */
function points(i, turn, time) {
  const rank = (i - winnerOf(turn) + 4) % 4, step = Math.floor(clamp((time - 6) / 18) * 12) / 12, luck = step > 0 && step < 1 ? (chance(Math.floor(step * 12) + i * 17, 658) - 0.5) * 70 : 0;
  return Math.max(0, Math.round(([410, 460, 420, 350][rank] * step + luck + (rank ? 0 : ramp(time, 26.6, 27) * 60)) / 10) * 10);
}

/** Long banners unroll from the towers, in the end all of them show the same colour. */
export function drape(p, scene, { turn, time, takes }) {
  const { clock } = scene, dim = scene.dim(0, 0.4), winner = winnerOf(turn);
  BANNERS.forEach(([centre, top, long], i) => {
    const house = time > CROWN + i * 0.12 ? winner : i, { colour } = HOUSES[house], half = i % 3 ? 4 : 5, rows = Math.round(long * (ramp(time, 1 + i * 0.7, 3 + i * 0.7) - ramp(time, takes - 3, takes - 1))), flips = Math.abs(Math.cos(clamp((time - CROWN + 0.3 - i * 0.12) / 0.6) * Math.PI)), wide = Math.max(1, Math.round(half * flips));
    if (rows < 1) return;
    p.rect(centre - half - 1, top - 1, half * 2 + 3, 1, dim(GOLD));
    range(rows, y => {
      const sway = Math.round(Math.sin(clock * 1.8 - y * 0.16 + i) * y / long * 1.4), notch = y > long - 5 ? y - long + 5 : 0, tone = dim(y % 9 === 8 ? mix(colour, WHITE, 0.12) : colour);
      p.rect(centre - wide + sway, top + y, wide * 2 + 1, 1, tone).rect(centre - wide + sway, top + y, 1, 1, dim(GOLD)).rect(centre + wide + sway, top + y, 1, 1, dim(GOLD));
      if (notch) p.rect(centre - notch + 1 + sway, top + y, notch * 2 - 1, 1, dim(mix(colour, INK, 0.55)));
    });
    if (rows > 16 && flips > 0.8) p.sprite(centre - 3, top + 8, HOUSES[house].sign, { g: dim([255, 226, 130]) });
  });
}

/** Every window shines in the colour of its house. */
export function colour(p, scene, { turn, time, takes }) {
  const level = shown(time, takes, 3), wins = time > CROWN, tone = HOUSES.map(house => mix(house.colour, GLOW, 0.3));
  scene.windows.forEach(({ x, y, width: wide, height: high }) => {
    const shade = tone[wins ? winnerOf(turn) : x < 151 ? 0 : x < MIDDLE ? 1 : x < 250 ? 2 : 3];
    p.faded(level * 0.92, () => p.rect(x, y, wide, high, shade)).glow(x + (wide >> 1), y + (high >> 1), 7, level * 0.25, shade);
  });
}

/** Candles float everywhere, the whole castle counts, and then a cup comes down. */
export function paintHousecup(p, scene, visit) {
  const { turn, time, takes } = visit, { left, top, clock } = scene, winner = winnerOf(turn), { colour: shade } = HOUSES[winner], bright = mix(shade, WHITE, 0.4), wins = time > CROWN, dim = scene.dim(0, 0.5);
  range(26, i => {
    const x = Math.round(left + 112 + (i * 47 % 178) + Math.sin(clock * 0.4 + i) * 3), y = Math.round(top + 36 + chance(i, 659) * 78 + Math.sin(clock * 0.9 + i * 1.7) * 2.4), here = ramp(time, 0.4 + chance(i, 660) * 3, 2.6 + chance(i, 660) * 3) * (1 - ramp(time, takes - 3.6 + chance(i, 661) * 2, takes - 1.4 + chance(i, 661)));
    if (here && y > scene.clearance(x, 3)) p.faded(here, () => p.glow(x, y - 1, 8, 0.5).rect(x, y, 2, 4, dim([250, 242, 220])).rect(x + 1, y + 1, 1, 3, dim([214, 200, 180])).rect(x + (Math.floor(clock * 6 + i) % 2), y - 2, 1, 2, FIRE[1]).dot(x, y - 1, FIRE[0]));
  });
  // The points above the banners
  const counts = ramp(time, 5, 6) * (1 - ramp(time, CROWN - 0.4, CROWN));
  if (counts) BANNERS.forEach(([centre, row], i) => {
    const now = points(i, turn, time), jumps = now !== points(i, turn, time - 0.4), x = left + centre - 5, y = top + row - 11 - (jumps ? 1 : 0);
    p.faded(counts, () => {
      p.rect(x - 2, y - 2, 15, 9, dim(GOLD)).rect(x - 1, y - 1, 13, 7, INK);
      [...String(now).padStart(3, '0')].forEach((digit, n) => p.digit(x + n * 4, y, digit, jumps ? WHITE : mix(HOUSES[i].colour, WHITE, 0.45)));
      if (jumps) range(5, n => p.dot(x + 6 + (chance(n, 662) - 0.5) * 18, y - 2 - chance(n + Math.floor(clock * 9), 663) * 6, GOLD));
    });
  });
  const lands = ramp(time, CROWN - 2.4, CROWN), goes = ramp(time, takes - 3.4, takes - 1.4), cy = Math.round(top + 116 - (1 - lands + goes) * 130 + Math.sin(clock * 1.6) * 1.5), cx = left + MIDDLE;
  if (lands && goes < 1 && cy > scene.clearance(cx, 7)) {
    if (wins) range(12, i => { const angle = i * Math.PI / 6 + clock * 0.4; p.faded(0.32, () => p.triangle([cx, cy + 6], [cx + Math.cos(angle) * 30, cy + 6 + Math.sin(angle) * 20], [cx + Math.cos(angle + 0.2) * 30, cy + 6 + Math.sin(angle + 0.2) * 20], [255, 236, 150])); });
    p.glow(cx, cy + 5, 26, 0.7).sprite(cx - 5, cy, CUP, { g: [206, 150, 50], l: [255, 246, 190], y: [250, 206, 84], d: [196, 138, 44] });
    if (Math.floor(clock * 3) % 3 === 0) p.rect(cx - 3, cy + 1, 1, 3, WHITE).rect(cx - 4, cy + 2, 3, 1, WHITE);
  }
  if (wins) range(110, i => {
    const age = time - CROWN - chance(i, 664) * 9, y = top + 24 + age * (13 + chance(i, 665) * 8), x = left + 112 + chance(i, 666) * 176 + Math.sin(age * 2.4 + i) * 4;
    if (age > 0 && y < top + FLOOR && y > scene.clearance(x, 2)) p.faded((takes - time) / 3, () => p.rect(x, y, 1 + Math.floor(age * 5 + i) % 2, 2, [shade, bright, GOLD][i % 3]));
  });
  assembly(p, scene, visit, (pen, who, i) => pupil(pen, scene, who, { hair: HAIR[i % 4], scarf: wins ? shade : HOUSES[i % 4].colour, hat: [CROWN + 0.6, CROWN + 6].some(at => tossed(time - at)) ? undefined : ROBE, lift: wins && !who.walks ? Math.abs(Math.sin(clock * 7 + i)) * 4 : 0 }));
  hats(p, scene, time - CROWN - 0.6), hats(p, scene, time - CROWN - 6);
  range(4, i => burst(p, cx + (i - 1.5) * 44, Math.max(top + 40 + i % 2 * 16, scene.clearance(cx + (i - 1.5) * 44, 20) + 16), time - CROWN - 0.3 - i * 0.5, [shade, bright, GOLD], 46, 30, 2.2));
  shout(p, scene, 'HURRA!', cx, top + 82, time - CROWN, 3, { size: 3, colour: bright });
}
