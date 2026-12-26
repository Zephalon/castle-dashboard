// Small scenes between the great events: with every beat lots are drawn for the next one. Every place is a stage of its own with one scene at a time, so they never get in each other's way.
// Odds and weather are in events.js, the scenes on the river, the banks and in the sky in tales.js, everything with fire in flames.js, some more in fables.js and capers.js, those of the morning in dawn.js, the school of magic, the cinema and the ring in wizards.js, films.js and fellows.js, spring and the royal family in blossom.js, tales for bedtime in nursery.js, the winter in frosty.js, mishaps in pranks.js, the land of candy in candy.js and the family of dogs in pups.js.
import { CHIMNEY, TERRACE } from './castle.js';
import { NOTICE, Programme, loose, on } from './events.js';
import { SPARKS } from './guests.js';
import { paintGhost } from './haunted.js';
import { GLOW, INK, WHITE, chance, clamp, facing, lamp, mix, puff, ramp, range, tinted } from './pixels.js';
import { COATS, SKIN } from './village.js';
import { FLOOR } from './watch.js';
import { BLOCKS } from './blocks.js';
import { BLOSSOM } from './blossom.js';
import { CANDY } from './candy.js';
import { CAPERS } from './capers.js';
import { DAWN } from './dawn.js';
import { DEEPSEA } from './deepsea.js';
import { FABLES } from './fables.js';
import { FELLOWS } from './fellows.js';
import { FILMS } from './films.js';
import { FLAMES } from './flames.js';
import { FROSTY } from './frosty.js';
import { NURSERY } from './nursery.js';
import { PRANKS } from './pranks.js';
import { PUPS } from './pups.js';
import { SEABED } from './seabed.js';
import { ROSE, both, calm, free, love, onstage, shown, sky, stairs, stroll, tune, whole } from './stages.js';
import { royal } from './cast.js';
import { TALES } from './tales.js';
import { WIZARDS } from './wizards.js';

const BEAT = { every: [80, 30], late: 0.3 }, REST = 32;   // seconds [usually, on the children's page] and up to which share of them it may take longer, turns until the same may come again
const HAIR = [92, 62, 48], GOLD = [246, 196, 74], RED = [208, 62, 46], STONE = [150, 154, 168];

/** `takes` are seconds, `place` gives the column or nothing if there is no room, the guard keeps away from whoever `crowds` (all of them need the same room, others name the column where he waits), `also` is a second layer, `plane` says on which plane of the castle they stand (see scene.js), without one, or if somebody `joins` them, its parts move together. At the castle and in the hills everything counts from the corner of the castle, on the river and in the sky from that of the picture. */
const STAGES = {
  towers: {
    cast: {
      sweep: { plane: 'hall', takes: 18, paint: paintSweep, place: calm },
      bubbles: { plane: 'hall', takes: 26, paint: paintBubbles, place: calm },
      holle: { plane: 'hall', takes: 24, paint: paintHolle },
      fanfare: { takes: 15, paint: paintFanfare },
      rapunzel: { plane: 'corners', takes: 38, paint: paintRapunzel, place: whole, crowds: true },
      ghost: { takes: 38, paint: paintGhost, place: calm },
      owl: { takes: 28, paint: paintOwl, place: calm },
      stork: { takes: 24, paint: paintStork, place: both(sky, calm) },
    },
  },
  terrace: {
    plane: 'wall',
    cast: {
      jester: { takes: 32, paint: paintJester, place: free, crowds: true },
      bard: { takes: 36, paint: paintBard, place: free, crowds: true },
      dwarfs: { takes: 40, paint: paintDwarfs, place: whole },
      musicians: { takes: 34, paint: paintMusicians, place: free, crowds: true },
      snowballs: { takes: 30, paint: paintSnowballs, place: free, crowds: true },
    },
  },
  ...TALES,
  depths: { cast: {} },
};
for (const [stage, cast] of [FLAMES, FABLES, CAPERS, DAWN, WIZARDS, FILMS, FELLOWS, SEABED, DEEPSEA, BLOCKS, BLOSSOM, NURSERY, FROSTY, PRANKS, CANDY, PUPS].flatMap(Object.entries)) Object.assign(STAGES[stage].cast, cast);

const STAGE = Object.fromEntries(Object.entries(STAGES).flatMap(([stage, { cast }]) => Object.keys(cast).map(name => [name, stage]))), LONGEST = Math.max(...Object.values(STAGES).flatMap(({ cast }) => Object.values(cast).map(({ takes }) => takes)));

export class Moments {
  visits = [];                                            // what is on right now
  near = [];                                              // and what is about to begin or has just been on
  programme = new Programme(Object.keys(STAGE), REST, (scene, turn) => this.start(scene, turn), (...who) => this.invite(...who));

  /** One step of the animation. */
  move(scene) {
    const { clock, state } = scene, every = scene.interval(BEAT), turn = Math.floor((clock + NOTICE) / every), reach = Math.ceil((LONGEST + 2 * NOTICE) / every + BEAT.late);
    this.near = state.events ? range(reach + 1, i => this.programme.at(scene, turn - reach + i)).filter(visit => visit && clock > visit.start - NOTICE && clock < visit.start + visit.takes + NOTICE) : [];
    for (const visit of this.near) visit.time = clock - visit.start;
    this.visits = this.near.filter(({ time, takes }) => time >= 0 && time < takes);
  }

  start(scene, turn) {
    return (turn + chance(turn, 130) * BEAT.late) * scene.interval(BEAT);
  }

  /** Only to a stage where nobody plays, and nobody climbs on a castle or hides behind clouds that somebody else needs. */
  invite(scene, name, turn) {
    const start = this.start(scene, turn), stage = STAGE[name], part = { layer: 'castle', plane: STAGES[stage].plane, ...STAGES[stage].cast[name] }, { takes, layer, place } = part;
    if (start + takes > this.start(scene, this.programme.afresh(turn))) return null;
    if (this.programme.before(scene, turn, 4).some(visit => visit.stage === stage && visit.start + visit.takes > start)) return null;
    if (['castle', 'clouds'].includes(layer) && scene.visitors.expects(scene, layer, start, start + takes)) return null;
    const x = place ? place(scene, start, takes, turn) : 0;
    return x === null ? null : { ...part, stage, start, x };
  }

  /** How far the parts of the castle are from each other, see `loose()`. */
  apart() {
    return Math.min(1, ...this.near.filter(visit => visit.joins ?? (on(visit, 'castle') && !visit.plane)).map(loose));
  }

  /** What is on at a stage right now? */
  at(stage) {
    return this.visits.find(visit => visit.stage === stage) ?? null;
  }

  /** `layer`: 'clouds' hang behind birds and dragon, 'hills' and 'sky' behind the houses, 'castle' before the walls and behind the terrace, 'path' before it, 'river' on the water. */
  paint(p, scene, layer) {
    for (const visit of this.visits) if (on(visit, layer)) visit.paint(layer === 'castle' && scene.planes[visit.plane] || p, scene, visit, layer);
  }
}

/* ---------- Roofs and towers ---------- */

const SWEEP = ['.kk..', '.kk..', 'kkkk.', '.ff..', 'jjjjf', 'jjjj.', 'jjjj.'];

/** Climbs out of the chimney, sweeps it and waves with his hat. */
function paintSweep(p, scene, { time, takes }) {
  const { clock, colours } = scene, [x, y] = [CHIMNEY[0] - 2, CHIMNEY[1] + 1], up = shown(time, takes), dim = scene.dim(), sweeps = time > 3 && time < 11, greets = time > 12 && time < 16;
  const colour = tinted({ k: [40, 38, 50], j: [58, 56, 72], f: SKIN }, dim), rise = Math.round(y - 7 * up), stroke = sweeps ? Math.round(Math.sin(clock * 5) * 2) : 0;
  p.within([[x - 12, 40, 30, y - 40]], () => {
    // The brush on its long pole
    const pole = x + 6, tip = rise - 4 + stroke;
    p.rect(pole, tip, 1, 14, dim([150, 100, 62])).sprite(pole - 2, tip - 2, ['b.b.b', '.bbb.', 'b.b.b'], { b: dim([52, 50, 62]) });
    p.sprite(x, rise, greets ? ['.....', '.....', '.hh..', ...SWEEP.slice(3)] : SWEEP, { ...colour, h: dim(HAIR) });
    if (greets) p.sprite(x - 2 - (Math.floor(clock * 4) % 2), rise - 1, ['.kk.', '.kk.', 'kkkk'], colour);
  });
  if (sweeps || time < 2) range(5, i => {
    const age = (clock * 0.7 + i / 5) % 1;
    p.faded((1 - age) * 0.7 * shown(time, takes, 1), () => puff(p, x + 1 + (i - 2) * age * 4, y - 3 - age * 9, 1 + Math.ceil(age * 2), mix(colours.sky1, [40, 36, 46], 0.7)));
  });
}

/** A child in the dormer window blows soap bubbles, the wind takes them along. */
function paintBubbles(p, scene, { time, takes }) {
  const { clock, state } = scene, dim = scene.dim(0, 0.2), x = 165, y = 105, here = time > 0.5 && time < takes - 1;
  if (here) p.rect(x, y, 3, 4, dim([70, 48, 56])).rect(x, y + 1, 3, 1, dim(HAIR)).rect(x, y + 2, 3, 1, dim(SKIN)).rect(x, y + 3, 3, 1, dim(COATS[3])).dot(x + 3, y + 2, dim(WHITE));
  range(16, i => {
    const age = time - 1.5 - i * 1.15 - chance(i, 31) * 0.5, life = 5 + chance(i, 32) * 5;
    if (age < 0 || age > life) return;
    const bx = Math.round(x + 5 + age * (1.2 + Math.min(state.wind, 6) * 0.45) + Math.sin(age * 1.7 + i) * 1.5), by = Math.round(y + 1 - age * (1.6 + chance(i, 33) * 1.4) + Math.sin(age * 2.3 + i));
    const tone = mix(SPARKS[(i + Math.floor(clock * 2)) % 5], WHITE, 0.45), burst = life - age < 0.25;
    if (burst) return void p.faded(0.7, () => p.dot(bx - 2, by, tone).dot(bx + 2, by, tone).dot(bx, by - 2, tone).dot(bx, by + 2, tone));
    if (i % 3 === 0) p.faded(0.85, () => p.rect(bx - 1, by - 2, 3, 1, tone).rect(bx - 1, by + 2, 3, 1, tone).rect(bx - 2, by - 1, 1, 3, tone).rect(bx + 2, by - 1, 1, 3, tone)).faded(0.2, () => p.rect(bx - 1, by - 1, 3, 3, WHITE)).dot(bx - 1, by - 1, WHITE);
    else p.faded(0.85, () => p.dot(bx, by - 1, WHITE).dot(bx - 1, by, tone).dot(bx + 1, by, tone).dot(bx, by + 1, tone));
  });
}

/** Mother Holle shakes her pillow out of the tower window. In the cold it snows, otherwise only feathers fly. */
function paintHolle(p, scene, { time, takes }) {
  const { clock, state } = scene, dim = scene.dim(0, 0.2), x = 257, y = 98, here = shown(time, takes, 1), shakes = time > 2 && time < takes - 5, swing = shakes ? Math.sin(clock * 7) : 0;
  if (!here) return;
  p.faded(here, () => {
    p.rect(x, y, 3, 5, mix(dim(GLOW), dim(INK), 0.35)).rect(x, y + 1, 3, 1, dim([232, 230, 236])).rect(x, y + 2, 3, 1, dim(SKIN)).rect(x, y + 3, 3, 2, dim([92, 116, 168]));
    const lift = Math.round(swing * 2), white = dim(WHITE), shade = dim([206, 214, 232]);
    p.sprite(x - 7, y + 1 + lift, swing > 0 ? ['.wwwww.', 'wwwwwww', 'wwwwwws', '.ssss..'] : ['..www..', '.wwwwww', 'wwwwwww', 'wwwwss.', '.sss...'], { w: white, s: shade });
  });
  const cold = state.cold || state.snow, count = cold ? 80 : 18;
  range(count, i => {
    const age = time - 2.5 - i * (takes - 9) / count, fall = cold ? 6 : 3.6;
    if (age < 0 || age * fall > 40) return;
    const fx = x - 4 + (chance(i, 34) - 0.5) * (6 + age * (cold ? 5 : 2)) + Math.sin(age * 2 + i) * 1.6 - age * Math.min(state.wind, 6) * 0.3, fy = y + 3 + age * fall;
    p.faded(1.4 - age * fall / 32, () => cold ? p.dot(fx, fy, WHITE) : p.rect(fx, fy, 2, 1, dim(WHITE)));
  });
}

const HERALD = ['.hh.', '.ff.', 'rrrr', 'rgrr', 'rrrr'];

/** Two heralds on the great towers, one calls and the other answers. */
function paintFanfare(p, scene, { time, takes }) {
  const { clock } = scene, dim = scene.dim(0, 0.15), up = shown(time, takes, 1.2), brass = dim(GOLD);
  range(2, i => {
    const right = i === 0, x = right ? 141 : 255, y = Math.round(77 - 5 * up), blows = i ? time > 5 && time < 8 || time > 9 : time > 1.8 && time < 4.8 || time > 9;
    p.within([[100, 50, 200, 27]], () => {
      const { sprite, rect } = facing(p, x, y, 4, right), plays = blows && time < takes - 2;
      sprite(0, 0, HERALD, { ...tinted({ h: COATS[i ? 1 : 0], f: SKIN, r: COATS[i ? 1 : 0] }, dim), g: brass });
      if (!plays) return void rect(4, 1, 1, 4, brass);
      const sway = Math.floor(clock * 3) % 2;
      rect(3, 1, 7, 1, brass), rect(10, 0, 1, 3, brass);
      rect(5, 2, 4, 2, dim(COATS[i ? 1 : 0])), rect(5 + sway, 4, 3, 1, dim(COATS[i ? 1 : 0])), rect(6, 2, 1, 1, brass);
    });
    if (blows && time < takes - 2) tune(p, scene, right ? 153 : 244, 70, right ? 1.5 : -1.5, 2);
  });
}

const PRINCE = { walk: [['.g..', 'hh..', 'ff..', 'bbbb', '.bb.', '.kk.', 'k..k'], ['.g..', 'hh..', 'ff..', 'bbbb', '.bb.', '.kk.', '.kk.']], climb: [['.g..', '.hh.', 'bhhb', '.bbb', '.bb.', '.k.k'], ['.g..', '.hh.', 'bhhb', 'bbb.', '.bb.', 'k.k.']] };

/** Lets down her hair, the prince climbs up and has to be gone before anybody notices. */
function paintRapunzel(p, scene, { time, takes }) {
  const { clock, state } = scene, dim = scene.dim(0, 0.15), x = 264, y = 85, floor = FLOOR, gold = [dim(GOLD), dim([206, 146, 44])], lit = state.night > 0.3;
  const long = (ramp(time, 2, 6) - ramp(time, takes - 5, takes - 1)) * (floor - y - 5), here = time > 0.6 && time < takes - 0.5;
  if (here) p.rect(x, y, 3, 5, lit ? GLOW : dim([92, 60, 70])).sprite(x, y, ['ggg', 'gfg', 'gfg', 'grg', 'grg'], { g: gold[0], f: dim(SKIN), r: dim([198, 96, 150]) });
  range(Math.round(long), row => p.rect(x + 1 + (row >> 1) % 2 + Math.sin(clock * 1.2) * row / 34, y + 5 + row, 1, 1, gold[row >> 1 & 1]).dot(x + 2 - (row >> 1) % 2 + Math.sin(clock * 1.2) * row / 34, y + 5 + row, gold[1 - (row >> 1 & 1)]));
  if (long > 6) p.rect(x + 1 + Math.sin(clock * 1.2) * long / 34, y + 5 + long, 2, 1, dim(ROSE));
  const climbs = ramp(time, 9, 18) - ramp(time, 25, 30), comes = clamp((time - 4) / 5) - clamp((time - 30) / 5), beat = Math.floor(clock * 4) % 2;
  if (time < 4 || time > 35) return;
  const colours = tinted({ g: RED, h: [120, 84, 48], f: SKIN, b: [66, 104, 176], k: [62, 52, 74] }, dim);
  p.within([[108, 60, TERRACE.right - 109, FLOOR - 60]], () => {
    if (climbs > 0) p.sprite(x - 1, Math.round(floor - 6 - climbs * (floor - y - 11)), PRINCE.climb[climbs < 1 ? beat : 0], colours);
    else facing(p, Math.round(x + 1 + (1 - comes) * 26), floor - 7, 4, time > 20).sprite(0, 0, PRINCE.walk[beat], colours);
  });
  love(p, x, y - 3, time - 19), love(p, x + 2, y - 3, time - 20.6), love(p, x - 1, y - 3, time - 22.2);
}

const OWL = ['b...b', 'bbbbb', 'bebeb', 'bbobb', 'blllb', '.lll.', '.o.o.'], WINGS = [['b.....b', 'bb...bb', '.bbbbb.', '..lll..'], ['.......', '..bbb..', 'bbbbbbb', 'b.lll.b']];

/** Comes in without a sound, sits on the dormer roof, has a look around and calls. */
function paintOwl(p, scene, { time, takes, turn }) {
  const { clock } = scene, dim = scene.dim(0, 0.45), sits = [164, 95], land = 5, leave = takes - 5, side = turn % 2 ? 1 : -1;
  const colours = { ...tinted({ b: [146, 106, 74], l: [222, 200, 160], o: [226, 150, 70] }, dim), e: clock % 5 < 0.25 ? dim([110, 78, 58]) : [255, 222, 92] };
  if (time < land || time > leave) {
    const way = time < land ? 1 - time / land : (time - leave) / 5, away = time < land ? side : -side;
    return void p.faded(4 * (1 - way), () => p.sprite(Math.round(sits[0] + away * way * 62 - 1), Math.round(sits[1] + 2 - Math.sin(way * Math.PI * 0.6) * 34), WINGS[way > 0.35 && clock % 2 > 1 ? 1 : Math.floor(clock * 6) % 2], colours));
  }
  // Turns its head without moving
  const look = Math.floor(time / 2.5) % 4, shift = look === 1 ? -1 : look === 3 ? 1 : 0;
  p.sprite(...sits, OWL.map((row, i) => i === 2 ? shift ? shift < 0 ? 'ebebb' : 'bbebe' : row : row), colours);
  const call = (time - land) % 6;
  if (call > 2 && call < 4) range(3, i => {
    const age = call - 2 - i * 0.25;
    if (age > 0 && age < 1) p.faded(1 - age, () => range(3, k => p.dot(sits[0] + 2 + (k - 1) * (2 + age * 2), sits[1] - 2 - age * 6 + Math.abs(k - 1), GLOW)));
  });
}

const STORK = [['...www.....', '..kwww.....', '.kkwwwwwww.', 'rr.wwwwwwwo', '.........oo'], ['...........', '...........', 'rr.wwwwwww.', '..kwwwwwwwo', '.kkwww...oo']];

/** Brings a bundle, drops it into the chimney and leaves. */
function paintStork(p, scene, { time, takes, turn }) {
  const { clock, left, width, top } = scene, dim = scene.dim(0.2, 0.1), [x, y] = CHIMNEY, drop = 11, right = turn % 2 === 0, edge = right ? -left - 14 : width - left + 14, exit = right ? width - left + 14 : -left - 14;
  const come = ramp(time, 0, drop - 1.5), go = clamp((time - drop - 1.5) / (takes - drop - 1.5)) ** 1.4, high = Math.max(4 - top + 40, 46), hover = y - 17;
  const at = go ? x + (exit - x) * go : edge + (x - edge) * come, height = (go ? hover - Math.sin(go * Math.PI / 2) * (hover - high) : high + (hover - high) * come ** 1.6) + Math.sin(clock * 2.4) * 1.2;
  const flaps = Math.floor(clock * (go || come < 1 ? 5 : 8)) % 2, { sprite, at: column } = facing(p, Math.round(at) - 9, Math.round(height), 11, right), bundle = [dim(turn % 4 < 2 ? [250, 160, 190] : [250, 206, 96]), dim(WHITE)];
  sprite(0, 0, STORK[flaps], tinted({ w: WHITE, k: [44, 42, 56], r: [226, 92, 60], o: [236, 120, 60] }, dim));
  const beak = column(9, 1), falls = clamp((time - drop) / 0.9), by = height + 5 + falls ** 2 * (y - height - 6);
  if (falls < 1) p.dot(beak, by, bundle[1]).rect(beak - 1, by + 1, 3, 2, bundle[0]).dot(beak, by + 3, bundle[1]);
  love(p, x - 1, y - 4, time - drop - 1.6), love(p, x + 2, y - 4, time - drop - 2.6);
}

/* ---------- Terrace ---------- */

const JESTER = { stand: ['y...y', 'rr.gg', '.rrg.', '.ff..', 'rrggg', '.rgg.', '.g.r.'], up: ['y...y', 'rr.gg', '.rrg.', 'f.ffg', 'rrggg', '.rgg.', '.g.r.'], walk: ['y...y', 'rr.gg', '.rrg.', '.ff..', 'rrggg', '.rgg.', '..gr.'], bow: ['.....', '.....', 'y....', 'rrg..', '.frgg', 'yfrgg', '..g.r'] };

/** Juggles, and in the end the last ball lands on his head. */
function paintJester(p, scene, { time, takes }) {
  const { clock, tick } = scene, dim = scene.dim(0, 0.2), { x: at, walks, right, since, rest } = stroll(time, takes, 134), x = Math.round(at), y = FLOOR - 7 + stairs(x), balls = 5, ends = rest < 5, bows = rest > 0 && rest < 3;
  const pose = walks ? tick >> 1 & 1 ? JESTER.walk : JESTER.stand : bows ? JESTER.bow : tick >> 1 & 1 ? JESTER.up : JESTER.stand;
  onstage(p, () => {
    facing(p, x, y - (walks && tick >> 1 & 1 ? 1 : 0), 5, right).sprite(0, 0, pose, tinted({ y: GOLD, r: [78, 112, 214], g: [244, 238, 224], f: SKIN }, dim));
    if (since > 0.5 && !ends) range(balls, i => {
      // One more ball every second and a half
      if (since < 0.5 + i * 1.5) return;
      const way = (clock * 0.62 + i / balls) % 1, wide = 5;
      p.rect(x + 2 - wide + way * wide * 2, y + 3 - Math.sin(way * Math.PI) * 17, 2, 2, dim(SPARKS[i]));
    });
  });
  if (ends && rest > 3) p.rect(x + 1, y - 1 - Math.abs(Math.sin((5 - rest) * 4)) * 4 * (rest - 3) / 2, 2, 2, dim(SPARKS[0]));
}

const BARD = [['.tt.w', 'tttt.', '.ff..', 'jjjll', 'jlllb', '.jj..', '.p.p.'], ['.tt.w', 'tttt.', '.ff..', 'jjjll', 'jlllb', '.jj..', '..pp.']];

/** Sings below a window. Sometimes the lady throws him a rose, sometimes a bucket of water. */
function paintBard(p, scene, { time, takes, turn }) {
  const { clock, tick, state, colours } = scene, dim = scene.dim(0, 0.2 + state.night * 0.3), wet = chance(turn, 35) < 0.4, { x: at, walks, right, since, rest } = stroll(time, takes, 148), x = Math.round(at), y = FLOOR - 7 + stairs(x);
  const pane = { x: 141, y: 111 }, stop = 15, fall = clamp((since - stop) / (wet ? 0.8 : 1.8)), soaked = wet && fall === 1, lady = since > 9 && since < 21;
  if (lady) p.rect(pane.x, pane.y, 3, 5, state.night > 0.2 ? GLOW : dim([92, 60, 70])).sprite(pane.x, pane.y, ['hhh', 'hfh', 'hfh', 'dfd', 'ddd'], tinted({ h: [150, 74, 46], f: SKIN, d: [112, 160, 120] }, dim));
  if (state.night > 0.2 && !walks) lamp(p, x - 3, FLOOR - 2);
  onstage(p, () => {
    const down = soaked || walks ? 0 : tick >> 2 & 1;
    facing(p, x, y + (soaked && !walks ? 1 : 0), 5, walks ? right : false).sprite(0, 0, BARD[walks ? tick >> 1 & 1 : down], tinted({ t: [96, 60, 130], w: soaked ? [96, 60, 130] : WHITE, f: SKIN, j: [156, 62, 88], l: [214, 150, 82], b: [120, 78, 52], p: [70, 62, 96] }, dim));
    if (soaked && rest > -3) range(3, i => p.dot(x + i * 2, y + 1 + (tick + i * 3) % 7, dim([130, 180, 226])));
  });
  if (since > 0 && fall === 0) tune(p, scene, x - 3, y - 3, -1.2);
  if (fall > 0 && fall < 1) {
    const fx = pane.x + 2 + (x - pane.x) * fall, fy = pane.y + 3 + (y - pane.y - 2) * fall ** 2;
    if (wet) range(12, i => p.dot(fx + (chance(i, 36) - 0.5) * 6, fy + (chance(i, 37) - 0.5) * 9, mix(dim([130, 180, 226]), colours.trim, chance(i, 38) * 0.5)));
    else p.sprite(Math.round(fx + Math.sin(fall * 9) * 2), Math.round(fy), ['rr', 'rr', 'g.'], tinted({ r: [226, 58, 74], g: [70, 140, 80] }, dim));
  }
  if (wet && lady && since > stop - 1 && since < stop + 1.5) p.sprite(pane.x + 2, pane.y + 1, ['bbb', 'bbb'], { b: dim(STONE) });
  if (!wet) love(p, x + 1, y - 4, since - stop - 1.8), love(p, x + 3, y - 4, since - stop - 3);
  else if (soaked) p.faded(clamp(rest + 4), () => p.rect(x - 2, FLOOR - 1, 9, 1, dim([130, 180, 226])));
}

/** Off to work, one behind the other. The last one is always late. */
function paintDwarfs(p, scene, { time, takes, turn }) {
  const { clock, state } = scene, dim = scene.dim(0, 0.25), right = turn % 2 === 0, { left, right: end } = TERRACE, pace = (end - left + 76) / takes, dark = state.night > 0.2;
  onstage(p, () => range(7, i => {
    const last = i === 6, behind = i * 8 + (last ? 18 * (1 - ramp(time, takes * 0.45, takes * 0.75)) : 0), way = time * pace - behind, x = Math.round(right ? left + way : end - 4 - way);
    if (way < 0 || way > end - left - 4) return;
    const hop = Math.floor(clock * (last && time < takes * 0.75 ? 6 : 3) + i) % 2, down = stairs(x - 2, 8), y = FLOOR - 6 - hop + down, { sprite, rect } = facing(p, x, y, 4, right);
    sprite(0, 0, ['c...', 'cc..', '.ccc', '.fff', '.www', '.www'], tinted({ c: [...COATS, RED, [232, 226, 214]][i], f: SKIN, w: [238, 234, 228] }, dim));
    // Pickaxes, and lanterns for the way home
    if (i % 2) rect(-1, 1, 1, 6, dim([150, 100, 62])), rect(-2, 0, 3, 1, dim(STONE));
    else if (dark && down < 6) lamp(p, right ? x + 5 : x - 2, y + 2);
  }));
  const lead = right ? left + time * pace - 4 : end - time * pace;
  if (lead > left + 10 && lead < end - 10) tune(p, scene, lead, FLOOR - 10, right ? -1.5 : 1.5, 2);
}

const DONKEY = [['.....g.g.', '.....g.g.', '.....ggg.', '.....gkgw', '.ggggggww', 'gggggg...', 'g.gggg...', '..g..g...', '..g..g...'], ['.....g.g.', '.....g.g.', '.....ggg.', '.....gkgw', '.ggggggww', 'gggggg...', 'g.gggg...', '..g.g....', '...gg....']];
const HOUND = ['...bb.', '...bkb', 'b.bbb.', '.bbbb.', '.b..b.'], TOM = ['..k.k', '..kkk', 'k.kkk', '.kkk.', '.k.k.'], ROOSTER = ['..rr.', '..wwo', 't.ww.', 'twww.', '..o..'];

/** The musicians of Bremen: one on top of the other, and then all at once. */
function paintMusicians(p, scene, { time, takes }) {
  const { clock, tick } = scene, dim = scene.dim(0, 0.2), { x: at, walks, right, since, rest } = stroll(time, takes, 128, 6), x = Math.round(at), down = stairs(x, 9, 19), beat = tick >> 1 & 1, loud = since > 9 && rest > 1.5, floor = FLOOR - 9 + down;
  const colours = tinted({ g: [142, 138, 150], w: [232, 226, 220], b: [226, 184, 122], k: [48, 44, 58], r: [222, 62, 54], o: [240, 170, 60], t: [52, 124, 108] }, dim), shake = loud && beat ? 1 : 0;
  onstage(p, () => {
    const tools = facing(p, x, 0, 9, right);
    tools.sprite(0, floor, DONKEY[walks ? beat : 0], colours);
    // Each one runs up and jumps onto the back of the one before
    [[HOUND, 0, floor - 1, 1.5], [TOM, 1, floor - 5, 3.8], [ROOSTER, 1, floor - 10, 6]].forEach(([rows, dx, y, start], i) => {
      const way = clamp((since - start) / 1.8), run = clamp(way / 0.55), jump = clamp((way - 0.55) / 0.45);
      const aside = Math.round(dx - (1 - run) * 24 - (jump < 1 ? 5 * (1 - jump) : 0)), ground = FLOOR - 5 + (jump ? down : stairs(x + aside));
      if (way) tools.sprite(aside, Math.round(ground + (y - ground) * jump - Math.sin(jump * Math.PI) * 6) - (shake && i % 2 === beat ? 1 : 0), rows, colours);
    });
  });
  if (!loud) return;
  tune(p, scene, x + 9, floor - 12, 2.5, 3), tune(p, scene, x - 2, floor - 8, -2.5, 2);
  // It hurts the ears
  range(3, i => {
    const age = (clock * 1.3 + i / 3) % 1;
    p.faded(1 - age, () => p.rect(x + 11 + age * 9, floor - 6 + i * 3, 2, 1, dim(GOLD)));
  });
}

/** The children of the king, not every ball hits. */
function paintSnowballs(p, scene, { time, takes }) {
  const { colours } = scene, throws = 2.1, begin = 6.5, number = Math.floor((time - begin) / throws), share = clamp((time - begin) / throws % 1), playing = number >= 0 && number < Math.floor((takes - 8 - begin) / throws);   // the last one arrives, too
  const kids = [stroll(time, takes, 118), stroll(time, takes, 154, 9)], thrower = number % 2 ? 1 : 0, hits = chance(number, 39) < 0.6, high = 8 + chance(number, 40) * 7;
  onstage(p, () => kids.forEach(({ x, walks, right }, i) => {
    const struck = playing && i !== thrower && hits && share > 0.62, aims = playing && i === thrower && share < 0.2, looks = walks ? right : i === 0, ducks = playing && i !== thrower && !hits && share > 0.4 && share < 0.8 ? 2 : 0;
    royal(p, scene, { x, down: stairs(x) + ducks, right: looks, walks }, i, { aims: aims && colours.snow, struck });
  }));
  if (!playing) return;
  const [a, b] = thrower ? [kids[1].x, kids[0].x] : [kids[0].x, kids[1].x], flight = clamp((share - 0.15) / 0.47), goal = a + (b - a) * (hits ? 1 : 1.2), lands = FLOOR - (hits ? 5 : 1), y = FLOOR - 5 - Math.sin(flight * Math.PI * (hits ? 0.86 : 1)) * high + (hits ? 0 : 4 * flight);
  if (flight > 0 && flight < 1) p.rect(a + 2 + (goal - a) * flight, y, 2, 2, colours.snow);
  const burst = (share - 0.62) * 3;
  if (burst > 0 && burst < 1) p.faded(1 - burst, () => range(9, i => p.dot(goal + 2 + (i - 4) * (0.4 + burst), lands - Math.sin(burst * 2.4) * (3 + i % 3), colours.snow)));
}
