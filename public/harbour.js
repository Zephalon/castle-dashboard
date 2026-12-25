// Ships that stop at the gate: a paddle steamer with travellers, and pirates who are easy to please.
// `visit` holds the seconds since the arrival (`time`) and the column of the ship at the gate (`x`), counted from the corner of the picture. See `calls()` in visitors.js for who may come when.
import { GATE, MIDDLE, WATER } from './castle.js';
import { GOLD, HAIR, SMALL, SOOT, STEEL, WOOD, burst, chap, guard, halfling } from './cast.js';
import { SPARKS } from './guests.js';
import { GLOW, INK, WHITE, chance, clamp, facing, mix, puff, ramp, range, tinted } from './pixels.js';
import { love, tune } from './stages.js';
import { BANK, NEAR, afloat, splash } from './water.js';
import { FLOOR } from './watch.js';

export const CALL = { takes: 50, lands: 16, leaves: 34 };      // seconds
/** `long` and `high` are their size, before the column `gang` lies the gangway, `deck` is the row of its foot and `cabin` where everybody comes from. All of it for a ship that looks to the right. */
export const STEAMER = { long: 62, high: 32, gang: 53, deck: 27, cabin: 43 }, PIRATES = { long: 42, high: 32, gang: 35, deck: 25, cabin: 20 };
const SOFT = 0.4, PACE = 7, CLIMB = 1.1, PLANK = [16.6, 32];    // share of the way for braking, columns a second, seconds on the gangway, and when it lies there
const CREAM = [246, 238, 220], RED = [208, 62, 46], NAVY = [48, 56, 88], SKIN = [240, 190, 150], VIOLET = [150, 98, 168];

/** Share of the way that is left, it brakes gently before the end. */
const drive = left => left < SOFT ? left ** 2 / (SOFT * (2 - SOFT)) : (2 * left - SOFT) / (2 - SOFT);

/** Is the portcullis up or down for the ship? Rows that show of it, or nothing if nobody cares. */
export const welcome = time => time > 11 && time < CALL.leaves + 2 ? 1 : undefined;
export const beware = time => time > 9 && time < 20.9 ? GATE.height : time < CALL.leaves + 1 && time > 20 ? 1 : undefined;   // it takes a while to go up

/**
 * Comes in front of all others, stays at the gate and sails on. `draw` gets the drawing tools and paints the ship, `ashore` everybody on the gangway, both know `sails` from 0 (at the gate) to 1.
 * For `ashore` columns and rows count from the corner of the castle, `door` is the column of the cabin.
 */
function moor(p, scene, { x: berth, time }, { long, high, gang, deck, cabin }, draw, ashore) {
  const { left, top, width, clock } = scene, right = berth + gang === left + MIDDLE, { takes, lands, leaves } = CALL, west = berth + long + 26, east = width - berth + 26;
  const way = time < lands ? -drive(1 - time / lands) * (right ? west : east) : time > leaves ? drive((time - leaves) / (takes - leaves)) * (right ? east : west) : 0, sails = 1 - ramp(time, lands - 5, lands) + ramp(time, leaves, leaves + 5);
  const x = Math.round(berth + (right ? way : -way)), line = top + WATER + Math.round(BANK + (NEAR - BANK) * clamp(Math.abs(way) / 26)) + (Math.sin(clock * 1.1) > 0.5 ? 1 : 0), ship = { x, line, right, sails, night: scene.state.night > 0.3, y: line - high, at: (dx, size = 1) => facing(p, x, 0, long, right).at(dx, size) };
  afloat(p, scene, { x, line, width: long, height: high, right, wake: sails > 0.1 }, tools => draw(tools, ship));
  p.origin(left, top);
  const foot = line - top - high + deck, lies = Math.round((ramp(time, PLANK[0], PLANK[0] + 0.7) - ramp(time, PLANK[1], PLANK[1] + 0.7)) * (foot - WATER + 1)), dim = scene.dim(0.2, 0.3);
  range(lies, i => p.rect(MIDDLE - 3, foot - i, 7, 1, dim(i % 2 ? WOOD : mix(WOOD, INK, 0.3))));
  ashore({ ...ship, door: ship.at(cabin) - left, foot: foot - FLOOR });
  p.origin();
}

/** From the cabin over the gangway into the castle or, on the way `home`, back again. `who` paints somebody, as in cast.js. */
function walks(p, { door, foot }, time, home, who) {
  const deck = Math.abs(MIDDLE - door) / PACE, all = deck + CLIMB, step = home ? all - time : time, up = clamp((step - deck) / CLIMB);
  if (time > 0 && time < all) p.faded(Math.min(1, step * 3, (1 - up) * 2.5), () => who({ x: door + (MIDDLE - door) * clamp(step / deck) - 2, down: foot - Math.round(up * 6), right: MIDDLE > door !== home, walks: true }));
}

/** Tools for what somebody carries, column and row count from the upper left corner of that person. */
const beside = (p, { x, down, right }) => facing(p, Math.round(x), Math.round(FLOOR - 7 + down), 5, right);

/* ---------- Paddle steamer ---------- */

const PARASOL = ['..www..', '.wpwpw.', 'wpwwwpw'], SUIT = [66, 74, 104];
const suitcase = ({ rect }, dim) => (rect(4, 4, 3, 2, dim(WOOD)), rect(5, 3, 1, 1, dim(WOOD)));
/** Out: a lady with a parasol, a gentleman, a child with a balloon and somebody who plays the horn. Back: two from the castle who need a holiday. */
const ARRIVING = [
  (p, scene, pose, dim) => (chap(p, scene, pose, { hair: HAIR[1], coat: VIOLET }), beside(p, pose).sprite(0, -4, PARASOL, { w: dim(WHITE), p: dim([255, 150, 170]) }), beside(p, pose).rect(3, -1, 1, 4, dim(WOOD))),
  (p, scene, pose, dim) => { chap(p, scene, pose, { hair: HAIR[0], coat: SUIT }); const tools = beside(p, pose); tools.rect(1, -3, 3, 3, dim(INK)), tools.rect(0, -1, 5, 1, dim(INK)), suitcase(tools, dim); },
  (p, scene, pose, dim) => { halfling(p, scene, pose, SMALL[1]); const tools = beside(p, pose), sway = Math.sin(scene.clock * 3) > 0 ? 1 : 0; tools.rect(4, -2, 1, 6, dim(CREAM)), tools.rect(3 + sway, -6, 3, 4, dim(RED)), tools.rect(4 + sway, -6, 1, 1, dim(WHITE)); },
  (p, scene, pose, dim) => { chap(p, scene, pose, { hair: HAIR[3], coat: [70, 140, 130], trousers: SUIT }); const tools = beside(p, pose); tools.rect(4, 2, 3, 1, dim(GOLD)), tools.rect(7, 1, 1, 3, dim(GOLD)); },
];
const LEAVING = [
  (p, scene, pose, dim) => (chap(p, scene, pose, { hair: WHITE, coat: WHITE, trousers: NAVY }), beside(p, pose).rect(1, -2, 4, 2, dim(WHITE)), suitcase(beside(p, pose), dim)),
  (p, scene, pose, dim) => (guard(p, scene, pose), range(7, i => beside(p, pose).rect(i - 1, 4, 1, 2, dim(Math.floor(i / 2) % 2 ? WHITE : RED)))),
];

/** Music on board, and everybody has time until the whistle blows. Nearly everybody. */
export function paintSteamer(p, scene, visit) {
  const { clock, colours } = scene, { time } = visit, dim = scene.dim(0.3), bright = scene.dim(0, 0.6), late = time - CALL.leaves + 0.5;
  moor(p, scene, visit, STEAMER, ({ rect }, { x, y, sails, right, night, at }) => {
    const [cream, shade, red, navy, soot, gold] = [CREAM, [214, 202, 182], RED, NAVY, SOOT, GOLD].map(dim), glass = night ? GLOW : dim([110, 160, 180]), spin = -time * (0.4 + sails * 3.4);
    // The wheel at the stern
    range(8, i => { const angle = spin + i * Math.PI / 4, [dx, dy] = [Math.cos(angle), Math.sin(angle)]; range(6, r => rect(Math.round(7 + dx * (r + 1)), Math.round(23 + dy * (r + 1)), 1, 1, dim([150, 46, 40]))), rect(Math.round(6.5 + dx * 7), Math.round(22.5 + dy * 7), 2, 2, red); });
    rect(6, 22, 3, 3, gold), rect(8, 23, 6, 1, soot);
    // Two decks with a roof each, the bridge on top
    rect(14, 19, 30, 8, cream), rect(14, 26, 30, 1, shade), range(6, i => rect(16 + i * 4, 21, 2, 3, glass)), rect(41, 21, 3, 6, dim(WOOD)), rect(12, 18, 37, 1, red), range(3, i => rect(46, 19 + i * 3, 1, 2, cream));
    rect(16, 12, 24, 6, cream), range(5, i => rect(18 + i * 4, 13, 2, 3, glass)), range(18, i => rect(12 + i * 2, 16, 1, 2, shade)), rect(12, 16, 36, 1, dim(WHITE)), rect(14, 11, 30, 1, red);
    rect(27, 6, 9, 5, cream), rect(28, 7, 7, 2, glass), rect(26, 5, 11, 1, red);
    for (const dx of [40, 44]) rect(dx, 1, 2, dx === 40 ? 10 : 17, soot), rect(dx - 1, 0, 4, 1, soot), rect(dx, 3, 2, 1, gold);
    // Who stays on board waves
    range(3, i => { const up = Math.floor(clock * 2.5 + i * 1.3) % 3 ? 0 : 1; rect(16 + i * 7, 13 - up, 2, 1, dim([HAIR[1], HAIR[0], HAIR[3]][i])), rect(16 + i * 7, 14 - up, 2, 1, dim(SKIN)), rect(16 + i * 7, 15 - up, 2, 1 + up, dim([VIOLET, RED, NAVY][i])); });
    // Hull, and a pennant at the bow
    rect(11, 27, 51, 1, dim(WHITE)), rect(11, 28, 50, 1, cream), rect(12, 29, 47, 1, red), rect(13, 30, 44, 2, navy);
    rect(59, 20, 1, 7, shade), range(5, i => rect(54 + i, 20 + Math.round(Math.sin(clock * 4 + i) * 0.6), 1, 2, red));
    if (night) for (const dx of [20, 32, 58]) p.glow(at(dx), y + 20, 12, 0.35);
    range(12, i => rect(13 + i * 4, 10 + Math.abs(i - 6) % 2, 1, 1, night ? SPARKS[i % 5] : dim(SPARKS[i % 5])));
    const back = right ? -1 : 1;
    for (const dx of [40, 44]) range(6, i => { const age = (clock * 0.42 + i / 6 + dx * 0.11) % 1; p.faded((1 - age) * (0.35 + sails * 0.4), () => puff(p, at(dx) + back * age * (3 + sails * 20) + Math.sin(age * 9 + i), y - 2 - age * 17, 2 + Math.floor(age * 2.6), mix(colours.sky1, [70, 64, 78], 0.55))); });
    // The whistle, before it lands and before it leaves
    for (const blows of [11.5, 30.5]) range(5, i => { const age = time - blows - i * 0.22; if (age > 0 && age < 1.2) p.faded(1.2 - age, () => puff(p, at(37) - back * age * 5, y + 4 - age * 8, 1 + Math.ceil(age * 2), scene.steam(1))); });
    if (sails > 0.3) range(4, i => { const age = (clock * 1.7 + i / 4) % 1; p.faded(0.8 - age * 0.7, () => rect(1 - Math.round(age * 6), 30 - Math.round(Math.sin(age * Math.PI) * 5), 2, 1, scene.steam(1))); });
  }, ship => {
    const { door, foot, at, y } = ship;
    ARRIVING.forEach((who, i) => walks(p, ship, time - 17.6 - i * 1.8, false, pose => who(p, scene, pose, bright)));
    LEAVING.forEach((who, i) => walks(p, ship, time - 25.6 - i * 1.7, true, pose => who(p, scene, pose, bright)));
    if (time > 14 && time < 31) tune(p, scene, at(24) - scene.left, y - scene.top + 4, 1.4);
    // Has to jump
    if (late > 0 && late < 1.6) {
      const way = clamp(late), goal = door + (MIDDLE - door) * 0.45, pose = { x: MIDDLE - 2 + (goal - MIDDLE) * way, down: foot - Math.round(6 * (1 - way) + Math.sin(way * Math.PI) * 9), right: MIDDLE < door, walks: true };
      p.faded(Math.min(late * 6, (1.6 - late) * 3), () => (chap(p, scene, pose, { hair: HAIR[2], coat: [226, 168, 66], trousers: SUIT, cheers: true }), suitcase(beside(p, pose), bright)));
    }
  });
}

/* ---------- Pirates ---------- */

const SKULL = ['.www.', 'wkwkw', 'wwwww', '.w.w.'], CAKE = ['..f..', '..c..', '.ppp.', 'wwwww', 'ppppp'], CHEST = ['.dddd.', 'dwwwwd', 'gggggg', 'dwyywd', 'dddddd'];
const MATES = [{ hair: RED, coat: [226, 220, 210], trousers: NAVY }, { hair: [70, 116, 176], coat: [92, 142, 88], trousers: [96, 74, 62], beard: HAIR[1] }];

/** The captain, `cheers` with both arms. */
function captain(p, scene, pose, dim, cheers) {
  chap(p, scene, pose, { hair: HAIR[0], coat: [186, 46, 60], trousers: NAVY, cheers });
  const { rect } = beside(p, pose), felt = dim([84, 76, 116]); rect(1, 2, 3, 1, dim(HAIR[0])), rect(2, 4, 1, 1, dim(GOLD)), rect(1, -2, 3, 1, felt), rect(-1, -1, 7, 1, felt), rect(2, -1, 1, 1, dim(WHITE));
}

/** They want to storm the castle, but somebody has baked a cake. The ship sails on with a salute of confetti. */
export function paintPirates(p, scene, visit) {
  const { clock } = scene, { time } = visit, dim = scene.dim(0.3), bright = scene.dim(0, 0.6), wood = [[176, 116, 70], [132, 84, 54], [92, 58, 44]].map(dim), sail = [[250, 242, 224], [216, 204, 186]].map(dim), black = dim([52, 46, 60]), shot = time - 37;
  moor(p, scene, visit, PIRATES, ({ rect, sprite }, { x, y, line, sails, right, night, at }) => {
    for (const [mast, tall] of [[13, 29], [27, 25]]) rect(mast, 32 - 6 - tall + 1, 1, tall, wood[2]);
    // Sails belly in the wind, at the gate they are furled
    const canvas = (mast, y, wide, full) => { const tall = Math.max(2, Math.round(full * sails)); range(tall, row => {
      const belly = Math.round(Math.sin((row + 0.5) / tall * Math.PI) * (1.6 + Math.sin(clock * 1.3) * 0.6) * sails), half = Math.round((wide >> 1) * (0.6 + sails * 0.4));
      rect(mast - half + belly, y + row, half * 2 + wide % 2, 1, sail[row > tall - 3 || row === 0 ? 1 : 0]);
    }); };
    canvas(13, 5, 13, 6), canvas(13, 12, 17, 9), canvas(27, 8, 11, 6), canvas(27, 15, 14, 7);
    if (sails > 0.8) sprite(12, 14, SKULL, { w: black, k: sail[0] });
    if (sails > 0.5) range(6, i => rect(33 + i, 24 - i, 1, 1 + i, sail[1]));
    range(7, i => rect(6 + i, -3 + Math.round(Math.sin(clock * 5 + i) * Math.min(1, (7 - i) / 4)), 1, 4, black));
    rect(9, -2, 1, 1, dim(WHITE)), rect(11, -2, 1, 1, dim(WHITE)), rect(10, -1, 1, 1, dim(WHITE));
    // Hull with a high stern
    rect(1, 21, 9, 5, wood[1]), rect(0, 20, 10, 1, wood[0]), rect(3, 22, 2, 2, night ? GLOW : dim([110, 160, 180])), rect(6, 22, 2, 2, night ? GLOW : dim([110, 160, 180]));
    rect(1, 25, 38, 1, wood[0]), rect(2, 26, 36, 2, wood[1]), rect(3, 28, 33, 2, wood[2]), rect(5, 30, 29, 2, wood[2]), rect(38, 24, 4, 1, wood[0]), rect(2, 27, 36, 1, dim([214, 172, 90]));
    range(5, i => rect(12 + i * 5, 28, 2, 1, INK));
    range(sails > 0.5 ? 3 : 1, i => { const up = Math.floor(clock * 2 + i) % 3 === 0 ? 1 : 0; rect(16 + i * 5, 22 - up, 2, 1, dim([RED, [70, 116, 176], [92, 142, 88]][i])), rect(16 + i * 5, 23 - up, 2, 1, dim(SKIN)), rect(16 + i * 5, 24, 2, 1, dim([[226, 220, 210], RED, [226, 220, 210]][i])); });
    if (night) p.glow(right ? x + 4 : x + 37, line - 9, 12, 0.4);
    const muzzle = [at(20), line - 6];
    if (shot > 0 && shot < 4) {
      if (shot < 0.3) p.glow(...muzzle, 14, 0.8);
      range(9, i => p.faded((1 - shot / 2.4) * 0.8, () => puff(p, muzzle[0] + (chance(i, 151) - 0.5) * 12 * clamp(shot), muzzle[1] - 2 - shot * 4 * chance(i, 152), 2 + Math.floor(shot), scene.steam(0.8))));
      range(40, i => {
        const angle = -Math.PI * (0.15 + chance(i, 153) * 0.7), speed = 12 + chance(i, 154) * 18;
        p.faded(3.6 - shot, () => p.dot(muzzle[0] + Math.cos(angle) * speed * (1 - Math.exp(-shot * 1.6)), Math.min(line + 2, muzzle[1] + Math.sin(angle) * speed * (1 - Math.exp(-shot * 2.2)) + shot ** 2 * 2), SPARKS[i % 5]));
      });
    }
  }, ({ door, foot, right }) => {
    const side = right ? 1 : -1, back = 30, stand = (from, goal, comes) => { const out = clamp((time - comes) / 1.6), home = clamp((time - back - (comes - 17.4) * 0.4) / 1.4); return { shown: Math.min(out * 4, (1 - home) * 4), pose: { x: from + (goal - from) * (out - home) - 2, right: home > 0 ? !right : right, walks: out < 1 || home > 0 } }; };
    const happy = time > 25.4 && time < back, hop = i => happy && Math.sin(time * 9 + i * 2) > 0 ? 2 : 0;
    // Two with sabres stay on deck, the captain knocks
    MATES.forEach((who, i) => {
      const { shown, pose } = stand(door, MIDDLE - side * (9 + i * 7), 17.4 + i * 0.7), stands = { ...pose, down: foot - hop(i) }, tools = beside(p, stands);
      p.faded(shown, () => (chap(p, scene, stands, { ...who, cheers: happy }), happy || range(4, k => tools.rect(5 + (k >> 1), 2 - k, 1, 1, bright(STEEL)))));
    });
    const { shown: seen, pose } = stand(door, MIDDLE, 19), at = { ...pose, down: foot - Math.round(clamp((time - 20.2) / 0.5) * (1 - clamp((time - back + 0.5) / 0.5)) * 4) - hop(2) }, knocks = time > 20.4 && time < 21.4 && Math.floor(clock * 6) % 2;
    // Somebody comes out with a cake and gets a chest for it
    const comes = ramp(time, 23, 24.2) - ramp(time, 27.6, 28.8), host = { x: MIDDLE - 2 + side * 4, down: foot - 6 + Math.round(comes * 2), right: !right, walks: comes > 0 && comes < 1 }, given = time > 25;
    p.faded(comes, () => { guard(p, scene, host); if (time > 25.8) beside(p, host).sprite(1, 2, CHEST, tinted({ d: [92, 58, 44], w: WOOD, g: GOLD, y: [255, 236, 150] }, bright)); });
    p.faded(seen, () => captain(p, scene, { ...at, x: at.x + (knocks ? side : 0) }, bright, happy));
    if (time > 23 && time < 33) {
      p.faded(given ? seen : comes, () => beside(p, given ? at : host).sprite(0, given ? -7 : -4, CAKE, { f: Math.floor(clock * 6) % 2 ? GLOW : [255, 160, 60], c: bright(WHITE), p: bright([244, 130, 160]), w: bright(WHITE) }));
    }
    range(3, i => love(p, MIDDLE - side * (2 + i * 7), WATER - 9, time - 25.4 - i * 0.5));
    if (time > 25.8 && time < 28.8) burst(p, host.x + 3, WATER - 6, time - 25.9, [GOLD, WHITE], 10, 7);
  });
  if (time > CALL.leaves && time < CALL.leaves + 1.2) splash(p, scene, scene.left + MIDDLE, scene.top + WATER + BANK, time - CALL.leaves);
}
