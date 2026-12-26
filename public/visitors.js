// Visitors that share their opportunities: only one of them is there at a time, and only while the dragon is at home.
import { MIDDLE, WATER, crest, near } from './castle.js';
import { ROUND } from './dragon.js';
import { duel } from './knights.js';
import { glaze, paintMarshmallow, paintTimecar, wobble } from './cinema.js';
import { paintBlaze } from './blaze.js';
import { blast, crash, paintAsteroid, paintShrink, paintVolcano, redden, scorch, shrinks, summit, tremble } from './calamities.js';
import { audience } from './court.js';
import { EDGE } from './depths.js';
import { blocky, paintBlocks } from './cubes.js';
import { bake, dance, face, flash, launch, nibble, paintDisco, paintGingerbread, paintLiftoff, paintSneeze, sneeze } from './enchanted.js';
import { Programme, during, loose, on } from './events.js';
import { paintFlood, sways, tide } from './flood.js';
import { gateShow } from './gate.js';
import { hall, paintBeanstalk, paintGiant, paintSquadron, quake } from './legends.js';
import { haunt, paintPhantom, scare } from './haunted.js';
import { BREEZE, SPARKS, balloonAt, cargo, swimmers } from './guests.js';
import { CALL, PIRATES, STEAMER, beware, paintPirates, paintSteamer, welcome } from './harbour.js';
import { bend } from './magic.js';
import { GLOW, WHITE, chance, clamp, facing, mirrored, mix, puff, ramp, range, tinted } from './pixels.js';
import { chill, colour, drape, paintBroomball, paintExpress, paintHousecup, paintSerpent, paintShield, paintWraiths, plain, shiver, squeeze } from './school.js';
import { batter, paintBridge, paintEye, paintElephant, paintSiege, rumble, stomps } from './quest.js';
import { shown } from './stages.js';
import { BANK, splash, surface } from './water.js';
import { raid } from './watch.js';
import { ROPE, glide, paintAirship, paintCarpet, paintDino, paintDuckie, paintJumpers, paintKraken, paintRocket, paintRope, paintWhale, paintWindsurfer, sparkle } from './wonders.js';

const VISITS = { ...ROUND, after: ROUND.takes + 4, notice: 6 }, REST = 12;   // seconds: one after every round of the dragon, and turns until the same may come again
const LONGEST = 50;                                                                                    // no visitor stays longer
const BARN = 98, MEADOW = 100, HOVER = 80, TOWER = [124, 72];                                           // columns and rows

const SKIN = [240, 190, 150], CORK = [186, 134, 84], PAPER = [246, 238, 216];

const TOY = ['hb', 'bb', 'bd'];
const PLANE = { level: ['w...', 'swww'], down: ['w...', 'sww.', '..ww'], up: ['..ww', 'sww.', 'w...'] };
const SUBMARINE = [
  '............tt..........',
  '............t...........',
  '............t...........',
  '.........lyyyyy.........',
  '.........yowyoy.........',
  't........yyyyyy.........',
  't..llllllllllllllllll...',
  'tyyyowyyyowyyyowyyyowyy.',
  '.yyyyyyyyyyyyyyyyyyyyyyy',
];
const SAILOR = [['.ww..', '.ff.f', '.bbb.'], ['.ww.f', '.ff.b', '.bbb.']];
const BOTTLE = [['gpgc', 'ggg.'], ['..c', 'gp.', 'gg.']];
const FISH = ['.sss.', 'tsssk', '.www.'];
const HEAD = ['..k.k..', '..llll.', '.lgegg.', '.gggggg', '.gyyy..'], NECK = ['lgy.', 'lgy.', 'lgg.', 'lggy', 'lggy', 'lggg'], HUMPS = [['..lll..', '.lgggg.', 'lggggggg', 'gggggggg'], ['.ll..', 'lggg.', 'ggggg']];
const WITCH = [
  '.....k.....',
  '....kk.....',
  '...kkkk....',
  '...hff.....',
  '..hddd.c.c.',
  '..ddddsccc.',
  'bbrrrrrrrrr',
  'bb..d......',
];
const SAUCER = ['.....ccccc.....', '....ceaecccc...', '....caaacccc...', '..mmmmmmmmmmm..', 'mmmmmmmmmmmmmmm', '..ddddddddddd..'];
const MACHINE = [
  '..........hh......',
  't.........egg.....',
  'tt.......jff......',
  'tt......jjjj.....a',
  'ttwwwwwwjjjwwwwwaa',
  '.t..w....pp..w...a',
  '....w....pp..w....',
  '...ooo......ooo...',
  '...ooo......ooo...',
];
const WINGS = [[-5, ['vvvv.......', '.vvvvv.....', '..vrvvvv...', '...vvrvvvv.', '....vvvrvvv', '.....rrrrrr']], [0, ['.vvvvvvvv..', 'vvvrvvrvvvv', '..rrrrrrrrr']], [4, ['....rrrrrrr', '...vvvrvvv.', '..vvrvvv...', '.vvvvv.....', 'vvvv.......']]];
const COW = ['.....h', 'wwkwwp', 'wkkww.', 'w..w..'];

/** Left edge of a stretch of the river that stays free of boat and ducks the whole time, or nothing. */
export function berth(scene, turn, start, takes, span, from = 4, to = scene.width - 4) {
  if (raid(scene, start, start + takes)) return null;
  const taken = range(takes / 4 + 1, i => swimmers(scene, start + i * 4)).flat();
  const free = range(Math.max(0, Math.floor((to - from - span) / 5) + 1), i => from + i * 5).filter(x => taken.every(([a, b]) => x + span + 4 < a || x - 4 > b));
  return free.length ? free[Math.floor(chance(turn, 57) * free.length)] : null;
}

/** Does somebody at the column `at(time)` come too close to the hot-air balloon? */
const meets = (scene, start, takes, at, gap) => range(takes / 2 + 1, i => i * 2).some(time => {
  const balloon = balloonAt(scene, start + time);
  return balloon !== null && Math.abs(balloon - at(time)) < gap;
});

const river = (takes, span, bounds = () => []) => ({ layer: 'river', takes, place: (scene, turn, start) => berth(scene, turn, start, takes, span, ...bounds(scene)) });

/** Left edge of a ship while its gangway lies at the gate, or nothing: the bow points to the side where it is not in the way of anybody, and no cargo ship passes between ship and gate. */
function calls({ long, gang }) {
  const { takes, lands, leaves } = CALL, stays = leaves - lands;
  return (scene, turn, start) => {
    const gate = scene.left + MIDDLE, passes = i => { const ship = cargo(scene, start + lands - 1 + i * 2); return ship && ship.x < gate + 12 && ship.x + ship.length > gate - 12; };
    if (raid(scene, start, start + takes) || during(scene, start, takes, gateShow) || range(stays / 2 + 2, passes).some(Boolean)) return null;
    const places = [gate - gang, gate + gang - long + 1];
    return (turn % 2 ? places : places.reverse()).find(x => berth(scene, turn, start + lands, stays, long, x, x + long) !== null) ?? null;
  };
}

/** `place` gives the column or nothing if there is no room, `paint` gets the seconds since the arrival. All columns and rows count from the corner of the picture. */
const VISITORS = {
  party: {
    layer: 'sky', takes: 50, paint: paintParty,
    place(scene, turn, start) {
      const x = scene.left + BARN;
      return meets(scene, start, 50, () => x, 26) ? null : x;
    },
  },
  // Turns round earlier if the hot-air balloon is in the way
  inventor: { layer: 'sky', takes: 50, paint: paintInventor, place: (scene, turn, start) => [290, 250, 210, 170].find(far => !meets(scene, start, 50, time => scene.left + round(time / 50, far).x, 30)) ?? null },
  ufo: { layer: 'sky', takes: 46, paint: paintSaucer, place: ({ left }) => left + MEADOW },
  witch: { layer: 'sky', takes: 30, paint: paintWitch, place: () => 0 },
  plane: { layer: 'castle', takes: 21, paint: paintPlane, place: ({ left }) => left + TOWER[0] },
  submarine: { ...river(48, 52), paint: paintSubmarine },
  monster: { ...river(42, 38), paint: paintMonster },
  bottle: { ...river(48, 44, ({ left }) => [left + 114, left + 286]), paint: paintBottle },   // somebody throws it from the terrace
  rope: { layer: 'castle', takes: ROPE.takes, paint: paintRope, place: () => 0 },
  jumpers: { layer: 'castle', takes: 40, paint: paintJumpers, place: (scene, turn, start) => during(scene, start, 40, duel) || raid(scene, start, start + 45) ? null : 0 },
  airship: { layer: 'sky', takes: 50, paint: paintAirship, place: () => 0 },
  carpet: { layer: 'sky', takes: 34, paint: paintCarpet, place: () => 0 },
  rocket: { layer: 'sky', takes: 24, paint: paintRocket, place: ({ left }) => left + MEADOW - 5 },
  dino: { layer: 'sky', takes: 50, paint: paintDino, place: () => 0 },
  duckie: { ...river(46, 40), paint: paintDuckie },
  whale: { ...river(40, 46), paint: paintWhale },
  kraken: { ...river(44, 52), paint: paintKraken },
  // The roof burns and the fireboat comes, so both need room. Neither king nor thief gets in the way
  blaze: { layer: 'castle', also: 'river', crowds: true, takes: 50, paint: paintBlaze, place: undisturbed() },
  // Spells on the castle: `enchant` puts its canvas into the picture, before that `dress` paints on the dark castle, `lights` on the lit one (see scene.js), `face` wakes the one above the gate
  phantom: { layer: 'castle', also: 'sky', crowds: true, takes: 50, paint: paintPhantom, lights: haunt, enchant: scare, place: undisturbed() },
  sneeze: { layer: 'castle', also: 'river', takes: 31, paint: paintSneeze, enchant: sneeze, face, place: undisturbed(duel) },
  disco: { layer: 'castle', also: 'sky', crowds: true, takes: 50, paint: paintDisco, lights: flash, enchant: dance, place: undisturbed(duel) },
  gingerbread: { layer: 'castle', crowds: true, takes: 50, paint: paintGingerbread, dress: bake, lights: nibble, enchant: bend, place: undisturbed(duel) },
  liftoff: { layer: 'castle', also: 'river', takes: 46, paint: paintLiftoff, enchant: launch, place: undisturbed(duel) },
  giant: { layer: 'castle', also: 'sky', crowds: true, takes: 50, paint: paintGiant, enchant: quake, place: (scene, ...when) => hall(scene) === null ? null : undisturbed()(scene, ...when) },
  beanstalk: { layer: 'castle', also: 'sky', takes: 50, paint: paintBeanstalk, place: undisturbed(duel) },
  volcano: { layer: 'clouds', also: 'castle', keeps: 'sky', crowds: true, takes: 50, paint: paintVolcano, lights: redden, enchant: tremble, place: within(summit) },
  asteroid: { layer: 'space', also: ['castle', 'river'], keeps: 'sky', crowds: true, takes: 48, paint: paintAsteroid, lights: scorch, enchant: blast, place: within(crash) },
  shrink: { layer: 'castle', keeps: 'sky', crowds: true, takes: 46, paint: paintShrink, enchant: shrinks, place: undisturbed(duel) },
  broomball: { layer: 'sky', also: 'castle', crowds: 240, takes: 50, paint: paintBroomball, place: undisturbed(duel) },
  express: { layer: 'sky', also: 'castle', crowds: 240, takes: 46, paint: paintExpress, place: undisturbed(duel) },
  serpent: { layer: 'castle', also: 'sky', crowds: 240, takes: 50, paint: paintSerpent, enchant: squeeze, place: undisturbed(duel) },
  wraiths: { layer: 'castle', also: 'sky', crowds: true, takes: 50, paint: paintWraiths, lights: chill, enchant: shiver, place: undisturbed() },
  shield: { layer: 'castle', also: 'sky', crowds: 240, takes: 50, paint: paintShield, place: undisturbed(duel) },
  housecup: { layer: 'castle', keeps: 'sky', crowds: 240, takes: 50, paint: paintHousecup, dress: drape, lights: colour, enchant: plain, place: undisturbed(duel) },
  timecar: { layer: 'castle', also: 'sky', crowds: 240, takes: 49, paint: paintTimecar, place: undisturbed(duel) },
  marshmallow: { layer: 'castle', also: 'sky', crowds: 240, takes: 50, paint: paintMarshmallow, dress: glaze, enchant: wobble, place: undisturbed(duel) },
  eye: { layer: 'castle', also: 'sky', crowds: 214, takes: 50, paint: paintEye, place: undisturbed(duel) },
  bridge: { layer: 'castle', also: 'sky', takes: 50, paint: paintBridge, enchant: rumble, place: undisturbed(duel) },
  siege: { layer: 'castle', also: 'sky', crowds: 240, takes: 50, paint: paintSiege, enchant: batter, place: undisturbed(duel) },
  elephant: { layer: 'castle', also: 'sky', crowds: 214, takes: 50, paint: paintElephant, enchant: stomps, place: undisturbed(duel) },
  flood: { layer: 'river', also: 'castle', keeps: 'sky', takes: 50, paint: (p, scene, visit, layer) => layer === 'river' && paintFlood(p, scene, visit), enchant: sways, tide, place: undisturbed(duel) },
  blocks: { layer: 'castle', also: ['sky', 'river'], crowds: 276, takes: 50, paint: paintBlocks, enchant: blocky, place: undisturbed(duel) },
  squadron: { layer: 'sky', takes: 43, paint: paintSquadron, place: () => 0 },
  // Ships that stop at the gate and keep it to themselves, `bars` are the rows of the portcullis that show meanwhile
  steamer: { layer: 'river', takes: CALL.takes, paint: paintSteamer, bars: welcome, keeps: 'gate', place: calls(STEAMER) },
  pirates: { layer: 'river', takes: CALL.takes, paint: paintPirates, bars: beware, keeps: 'gate', place: calls(PIRATES) },
  surfer: { layer: 'river', takes: 36, paint: paintWindsurfer, place: (scene, turn, start) => scene.state.wind < BREEZE || during(scene, start, 36, gateShow) ? null : 0 },   // without wind he follows the cargo ship
};

/** Neither thief nor king plays at the castle meanwhile, and none of the `others`. */
function undisturbed(...others) {
  return (scene, turn, start) => raid(scene, start, start + LONGEST) || [gateShow, audience, ...others].some(show => during(scene, start, LONGEST, show)) ? null : 0;
}

/** The same, where `room(scene, turn)` finds a column. */
function within(room) {
  const free = undisturbed(duel);
  return (scene, turn, start) => free(scene, turn, start) === null ? null : room(scene, turn);
}

export class Visitors {
  visit = null;                                            // who is on the way or there
  programme = new Programme(Object.keys(VISITORS), REST, (scene, turn) => this.start(scene, turn), (scene, name, turn) => {
    const x = VISITORS[name].place(scene, turn, this.start(scene, turn));
    return x === null ? null : { ...VISITORS[name], x };
  });

  /** One step of the animation. */
  move(scene) {
    const { clock, state } = scene, turn = Math.floor(clock / scene.interval(VISITS)), time = clock - this.start(scene, turn);
    this.visit = time < -VISITS.notice || !state.events ? null : this.programme.at(scene, turn);
    if (this.visit) this.visit.time = time;
  }

  start(scene, turn) {
    return turn * scene.interval(VISITS) + VISITS.after;
  }

  /** From 0 to 1: how far the kite has to come down, because somebody flies by. */
  hush() {
    const { visit } = this;
    return visit && visit.layer !== 'river' ? ramp(visit.time, -VISITS.notice, 0) - ramp(visit.time, visit.takes, visit.takes + 6) : 0;
  }

  /** From 1 (the castle stands still) to 0 (somebody enchants it). */
  still() {
    const { enchant, time, takes } = this.here() ?? {};
    return enchant ? 1 - ramp(time, 0, 1.5) + ramp(time, takes - 1.5, takes) : 1;
  }

  /** How far the parts of the castle are from each other, see `loose()`. */
  apart() {
    return this.visit && on(this.visit, 'castle') ? loose(this.visit) : 1;
  }

  /** Row of the water line at the front, it only moves in the great flood. */
  tide() {
    return this.here()?.tide?.(this.visit.time) ?? EDGE;
  }

  /** Rows of the portcullis that show for whoever comes to the gate, or nothing. */
  bars() {
    return this.here()?.bars?.(this.visit.time);
  }

  /** Does it wake the face above the gate? With 'wide' eyes or with 'shut' ones. */
  mood() {
    return this.here()?.face?.(this.visit.time);
  }

  /** Who is there right now? */
  here() {
    const { visit } = this;
    return visit && visit.time >= 0 && visit.time < visit.takes ? visit : null;
  }

  /** Will somebody be on the given layer between two moments? */
  expects(scene, layer, from, to) {
    return [from, to].some(clock => {
      const turn = Math.floor(clock / scene.interval(VISITS)), start = this.start(scene, turn), visit = start < to && start + LONGEST > from && this.programme.at(scene, turn);
      return visit && (on(visit, layer) || visit.keeps === layer);
    });
  }

  /** `layer`: 'space' is behind the mountains, 'clouds' before them, 'sky' behind houses and castle, 'castle' before its walls and behind the terrace, 'river' on the water. */
  paint(p, scene, layer) {
    const visit = this.here();
    if (visit && on(visit, layer)) visit.paint(p, scene, visit, layer);
  }
}

/* ---------- Sky ---------- */

/** Somebody in the town did not hold them tight enough. */
function paintParty(p, scene, { x, time, takes }) {
  const { top, state } = scene, dim = scene.distant(0.5, 0.35);
  range(9, i => {
    const age = time - chance(i, 21) * 3.5;
    if (age < 0) return;
    const at = x + (i - 4) * 1.2 + Math.sin(age * 0.8 + i * 2) * 1.6 + age * Math.min(state.wind, 6) * 0.09, y = top + 134 - age * (3.9 + chance(i, 22) * 0.9), colour = SPARKS[i % 5];
    // They are gone before they reach the texts
    p.faded(Math.min((y - scene.clearance(at, 4)) / 10, (takes - time) / 3), () => {
      p.faded(0.7, () => range(3, k => p.dot(at + 0.5 + Math.sin(age * 2 + k * 0.7 + i) * 0.6, y + 3 + k, dim(WHITE))));
      p.sprite(Math.round(at), Math.round(y), TOY, tinted({ b: colour, h: mix(colour, WHITE, 0.55), d: mix(colour, [30, 20, 50], 0.25) }, dim));
    });
  });
}

/** Where the inventor is after the given share of the flight, `height` from 0 (barn) to 1 (above the castle). */
function round(way, far) {
  const turn = way * way * (3 - 2 * way);
  return { x: BARN + (1 - Math.cos(turn * 2 * Math.PI)) / 2 * (far - BARN), right: turn < 0.5, height: Math.sin(turn * Math.PI) ** 0.7 };
}

/** Takes off behind the houses, the machine flaps and sputters, but it holds. */
function paintInventor(p, scene, { x: far, time, takes }) {
  const { left, top, clock, colours, state } = scene, { x: at, right, height } = round(time / takes, far), x = Math.round(left + at), low = near(BARN) + 4, choke = clock % 11, sag = choke < 2 ? Math.sin(choke / 2 * Math.PI) * 5 : 0;
  const y = Math.round(Math.max(top + low + (scene.aloft() - top + 8 - low) * height + Math.sin(clock * 1.9) * 2 + sag, scene.clearance(x, 13) + 9)), dim = scene.distant(0.4, 0.25), { sprite } = facing(p, x - 9, y - 5, 18, right);
  const [shift, wing] = WINGS[[0, 1, 2, 1][Math.floor(clock * 6) % 4]], colour = tinted({ v: [240, 222, 180], r: [172, 122, 78], w: [172, 122, 78], t: [206, 82, 62], h: [122, 82, 52], e: [60, 70, 90], g: [150, 210, 226], f: SKIN, j: [92, 122, 88], p: [70, 62, 84], o: [70, 58, 60], a: [214, 220, 228] }, dim);
  range(4, i => {
    const age = (clock * 0.8 + i / 4) % 1;
    if (choke < 3.5) p.faded((1 - age) * 0.7 * shown(time, takes), () => puff(p, x + (right ? -10 : 10) - (right ? 1 : -1) * age * 12, y - 2 - age * 5, 1 + Math.ceil(age * 2), mix(colours.sky1, [70, 66, 80], 0.45)));
  });
  p.faded(shown(time, takes), () => (sprite(0, 0, MACHINE.map(row => Math.floor(clock * 8) % 2 ? row : row.replace(/a/g, '.')), colour), sprite(2, 3 + shift, wing, colour)));
}

/** Lifts a cow, has a look at it and puts it back. */
function paintSaucer(p, scene, { x: hover, time, takes }) {
  const { width, top, clock } = scene, come = ramp(time, 0, 9), leave = clamp((time - 38) / 7) ** 2, sky = scene.aloft(), wobble = Math.sin(clock * 1.7) * 1.2;
  const x = Math.round(leave ? hover - leave * (hover + 20) : width + 12 - come * (width + 12 - hover)), y = Math.round(Math.max(scene.clearance(x, 9), top + HOVER + (sky - top - HOVER) * (leave || 1 - come)) + wobble);
  const ground = top + crest(MEADOW) + 8, beam = ramp(time, 10, 11) * (1 - ramp(time, 34, 35)), lift = ramp(time, 12, 19) * (1 - ramp(time, 24, 32)), dim = scene.dim(0.6, beam * 0.45);
  if (beam) p.faded(beam * (0.26 + Math.sin(clock * 9) * 0.04), () => range(ground - y - 5, row => p.rect(hover - 2 - row * 0.14, y + 6 + row, Math.round(5 + row * 0.28), 1, [170, 255, 190])));
  p.faded(Math.min(time / 3, (takes - time) / 3), () => {
    const floats = lift > 0.05, tint = floats ? colour => mix(dim(colour), [170, 255, 190], 0.3) : dim, turned = floats && Math.floor(clock * 1.5) % 2;
    p.sprite(hover - 2, Math.round(ground - 4 - lift * (ground - y - 13)), turned ? mirrored(COW) : COW, tinted({ w: [248, 244, 234], k: [172, 104, 70], h: [172, 104, 70], p: [236, 160, 160] }, tint));
  });
  const metal = scene.dim(0, 0.45);
  p.sprite(x - 7, y, SAUCER, { c: [126, 196, 210], e: [24, 30, 40], a: [132, 226, 120], m: metal([176, 184, 204]), d: metal([104, 110, 138]) });
  range(5, i => p.dot(x - 6 + i * 3, y + 4, (Math.floor(clock * 5) + i) % 3 ? [255, 120, 104] : [255, 246, 170]));
}

function paintWitch(p, scene, { turn, time, takes }) {
  const { clock } = scene, way = time / takes, path = glide(scene, { turn }, 7, 4), { right } = path, x = Math.round(path.at(way)), y = Math.round(path.height(way) + Math.sin(clock * 2.2));
  sparkle(p, scene, path, way, 6, 6, [GLOW, [196, 150, 255]]);
  paintHag(p, scene, x, y, right);
}

export function paintHag(p, scene, x, y, right) {
  facing(p, x - 5, y, 11, right).sprite(0, 0, WITCH, tinted({ k: [104, 74, 158], h: [222, 122, 62], f: [176, 214, 140], d: [82, 60, 130], s: [176, 214, 140], b: [214, 172, 98], r: [150, 104, 66], c: [58, 52, 74] }, scene.dim(0, 0.3)));
}

/* ---------- Castle ---------- */

/** Sails out of a window of the left tower, makes a wide bend and lands on the terrace. */
function paintPlane(p, scene, { x: start, time, takes }) {
  const { left, top } = scene, reach = clamp(TOWER[0] + left - 8, 24, 66), path = way => [start - Math.sin(way * Math.PI) * reach + way * way * 24, top + TOWER[1] + way * 67 + Math.sin(way * 19) * 5 * (1 - way)];
  const way = time / takes, [x, y] = path(way), [nextX, nextY] = path(way + 0.01), slope = (nextY - y) / Math.max(0.2, Math.abs(nextX - x)), rows = slope > 0.9 ? PLANE.down : slope < -0.25 ? PLANE.up : PLANE.level, dim = scene.dim();
  range(9, i => p.faded(0.5 - i * 0.05, () => way > i * 0.012 && p.dot(...path(way - i * 0.012), dim(WHITE))));
  p.faded(time * 2, () => facing(p, Math.round(x) - 2, Math.round(Math.max(y, scene.clearance(x, 3))) - 1, 4, nextX > x).sprite(0, 0, rows, { w: dim(WHITE), s: dim([176, 190, 214]) }));
}

/* ---------- River ---------- */

/** First the periscope has a look around, then the captain. */
function paintSubmarine(p, scene, { turn, x: start, time }) {
  const { top, clock, state } = scene, right = turn % 2 === 0, line = top + WATER + BANK, dim = scene.dim(0.5), lit = state.night > 0.3;
  const height = 3 * (ramp(time, 1, 3) - ramp(time, 43, 45)) + 6 * (ramp(time, 9, 13) - ramp(time, 34, 38)), way = time * 0.55, x = Math.round(right ? start + way : start + 28 - way), y = Math.round(line - height);
  const colours = { t: dim([96, 104, 124]), y: dim([240, 190, 62]), l: dim([252, 222, 120]), o: lit ? GLOW : dim([70, 110, 150]), w: lit ? GLOW : dim([150, 200, 224]) };
  surface(p, scene, line, x, 24, height, () => {
    const { sprite, rect } = facing(p, x, y, 24, right);
    sprite(0, 0, SUBMARINE, colours);
    // The periscope turns to the other side for a moment
    if (time % 9 > 6) rect(12, 0, 2, 1, scene.colours.water0), rect(11, 0, 2, 1, colours.t);
    if (time > 16 && time < 31) sprite(8, 3 - Math.round(3 * Math.min(ramp(time, 16, 17), 1 - ramp(time, 30, 31))), SAILOR[time > 19 && time < 28 ? Math.floor(clock * 3) % 2 : 0], { w: dim(WHITE), f: dim(SKIN), b: dim([52, 76, 132]) }), rect(9, 3, 6, 1, colours.l);
  });
  if (time > 38) p.faded(0.7, () => range(5, i => (Math.floor(clock * 3) + i) % 3 && p.dot(x + 6 + i * 3, line + i % 2, scene.steam(1))));
}

/** Friendly, but shy. */
function paintMonster(p, scene, { turn, x: start, time }) {
  const { top, clock } = scene, right = turn % 2 === 0, line = top + WATER + BANK, dim = scene.dim(0.4), up = ramp(time, 3, 9) - ramp(time, 33, 39), x = Math.round(start + (right ? time : 42 - time) * 0.2);
  const colours = tinted({ g: [132, 98, 176], l: [176, 142, 214], y: [236, 204, 168], k: [92, 66, 132], e: clock % 4 < 0.25 ? [132, 98, 176] : [255, 246, 200] }, dim), bob = i => Math.sin(clock * 1.4 - i * 1.1) * 0.8;
  surface(p, scene, line, x, 29, up * 11, () => {
    const tools = facing(p, x, 0, 29, right), rise = (tall, i, late) => Math.round(line - tall * clamp(up * 1.5 - late) + bob(i) * up);
    const neck = rise(11, 0, 0);
    tools.sprite(20, neck + 5, NECK, colours);
    // Looks back for a while
    tools.sprite(time > 17 && time < 24 ? 17 : 20, neck, time > 17 && time < 24 ? mirrored(HEAD) : HEAD, colours);
    tools.sprite(10, rise(4, 1, 0.2), HUMPS[0], colours), tools.sprite(2, rise(3, 2, 0.4), HUMPS[1], colours);
  });
}

/** Somebody throws a message into the river, in the end a fish swallows it. */
function paintBottle(p, scene, { turn, x: start, time }) {
  const { top, clock, colours } = scene, right = turn % 2 === 0, line = top + WATER + BANK + 1, dim = scene.dim(0.5), { fall, gulp } = { fall: 1.4, gulp: 44 };
  const at = seconds => right ? start + 6 + seconds * 0.6 : start + 34 - seconds * 0.6, x = Math.round(at(time)), glass = tinted({ g: [92, 176, 132], p: PAPER, c: CORK }, dim), flies = time < fall, thrown = time / fall;
  if (time < gulp + 0.55) {
    const y = flies ? top + 137 - Math.sin(thrown * Math.PI) * 9 + thrown ** 2 * (line - top - 138) : line - 2 + (Math.sin(clock * 1.5) > 0.3 ? 1 : 0), rows = BOTTLE[Math.floor(clock * (flies ? 9 : 0.7)) % 2];
    p.within([[0, 0, scene.width, flies ? line : line + 1]], () => p.sprite(x - 2, Math.round(y) + 3 - rows.length, right ? rows : mirrored(rows), glass));
    if (!flies) p.faded(0.5, () => p.rect(x - 3, line + 1, 6, 1, colours.trim).rect(x - (right ? 7 : -4), line + 2, 3, 1, colours.trim));
  }
  splash(p, scene, x, line, time - fall);
  const leap = (time - gulp) / 1.1;
  if (leap > 0 && leap < 1) p.within([[0, 0, scene.width, line + 1]], () => facing(p, Math.round(at(gulp) + (leap - 0.5) * (right ? 13 : -13)) - 2, Math.round(line + 2 - Math.sin(leap * Math.PI) * 8), 5, right).sprite(0, 0, FISH, tinted({ s: [120, 160, 196], w: [230, 236, 240], k: [30, 34, 50], t: [226, 128, 84] }, dim)));
  splash(p, scene, at(gulp) - (right ? 5 : -5), line, time - gulp), splash(p, scene, at(gulp) + (right ? 5 : -5), line, time - gulp - 1);
}
