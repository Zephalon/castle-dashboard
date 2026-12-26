// The guard on the terrace, and now and then a thief who wants to climb in and is chased away.
import { TERRACE, WATER } from './castle.js';
import { ARENA } from './knights.js';
import { GLOW, chance, clamp, facing, mirrored, range, tinted } from './pixels.js';

const PROWL = { every: [675, 120], takes: 70, path: 10, climb: 15 };          // seconds, `every` is [usually, on the children's page]
export const FLOOR = TERRACE.top;                                               // everybody on the terrace stands right on its edge, so it is a stage
const BEAT = [112, 284], ROPE = 113, LOOT = 140;                  // columns, for the thief as seen from the left bank
const SEEN = 64;                                                               // steps until he is out of sight
const STAGE = 168;                                                             // up to this column the terrace belongs to the artists, see moments.js
const RESPECT = [7, 13];                                                       // distance at which the guard stands before the king
const PACE = { guard: 1 / 3, chase: 1.6, loot: 0.34, flight: 1.8, swim: 0.8 }; // pixels per step of the animation

export const GUARD = ['..h.s', '.hhhs', '.hffs', 'bbbbs', 'bbb.s', 'bbb.s'], RUNNING = ['..h.s', '.hhhs', '.hffs', 'bbbbs', '.bbbs', 'b..bs'];
const UMBRELLA = ['..uuu..', '.uuvuu.', 'uuvvvuu', '...s...', '...s...'];
/** Colours of the guards. */
export const UNIFORM = { h: [188, 198, 216], f: [240, 190, 150], b: [66, 92, 176], s: [222, 200, 160] };
export const paintUmbrella = (p, x, y, dim) => p.sprite(x, y, UMBRELLA, tinted({ u: [206, 70, 62], v: [240, 214, 190], s: UNIFORM.s }, dim));
const THIEF = [['...kk.', '...mf.', 'ssjwj.', 'sssjw.', 'ssppj.', '..p.p.'], ['...kk.', '...mf.', 'ssjwj.', 'sssjw.', 'ssppj.', '...pp.']];
const HAUL = ['.s..', 'sss.', 'ssss'], SWIMMING = ['.kk.', '.mf.', 'jj.j'], SLIDING = ['...jwjkk', 'pppwjwmf'];
const EMPTY = THIEF.map(rows => rows.map(row => row.replaceAll('s', '.')));

/** Is it time for thieves? Children may see him before they go to bed. */
export const prowling = (now, { storm, night, busy }) => !storm && (night > 0.3 || busy && now.getHours() > 15);

/** Does the thief flee into the river between two moments? */
export function raid(scene, from, to) {
  const every = scene.interval(PROWL);
  return scene.state.prowling && [from, to].some(clock => {
    const turn = Math.floor(clock / every), begin = turn * every;
    return begin + PROWL.path < to && begin + 50 > from && scene.comes('thief', turn, every);
  });
}

export class Watch {
  constructor() {
    this.guard = { x: BEAT[0], right: true, steps: 0 };
    this.thief = null;
  }

  /** One step of the animation. */
  move(scene) {
    const { clock, state, tick } = scene, every = scene.interval(PROWL), turn = Math.floor(clock / every), time = clock % every;
    if (this.thief && (time > PROWL.takes || this.thief.turn !== turn)) this.thief = null;
    if (!this.thief && state.prowling && time < 3 && scene.comes('thief', turn, every)) this.thief = { turn, left: chance(turn, 41) < 0.5, does: 'sneak', age: 0, x: 0 };
    const { thief, guard } = this;
    if (thief) this[thief.does](thief, guard, time, tick);

    if (thief?.alarm) {
      const goal = this.place(['jump', 'swim'].includes(thief.does) ? ROPE + 4 : thief.x + 9) - 2, way = goal - guard.x;
      guard.runs = Math.abs(way) > 1.5;
      if (guard.runs) this.walk(Math.sign(way) * PACE.chase);
      else guard.right = !thief.left;
    } else {
      const { king, duel, moments, visitors } = scene, crowds = moments.at('terrace')?.crowds || visitors.here()?.crowds, stage = crowds === true ? STAGE : crowds, [edge, side] = (duel || moments.at('towers')?.crowds) && guard.x > ARENA - 16 ? [ARENA, 1] : stage && guard.x < stage + 16 ? [stage, -1] : [], way = king?.waits ? king.x - guard.x - 2 : 0, away = Math.abs(way);
      guard.runs = false;
      if (side) (guard.x - edge) * side > 0 ? this.walk(-side * PACE.chase) : guard.right = side > 0;   // makes room and watches the knights or the artists
      else if (away >= RESPECT[0] && away <= RESPECT[1]) guard.right = way > 0;
      else this.walk(guard.right ? PACE.guard : -PACE.guard);
      if (guard.x <= BEAT[0] || guard.x >= BEAT[1]) guard.right = guard.x <= BEAT[0];
    }
  }

  walk(way) {
    const { guard } = this;
    guard.right = way > 0;
    guard.x = clamp(guard.x + way, ...BEAT);
    guard.steps += Math.abs(way);
  }

  /** Column in the picture, the thief comes from either bank. */
  place(x) {
    return this.thief.left ? x : 400 - x;
  }

  /* What the thief does, one after the other */

  sneak(thief, guard, time) {
    // On tiptoe: a few steps, then he listens
    const way = Math.floor(time) + clamp(time % 1 * 2);
    thief.x = 54 + Math.min(way / PROWL.path, 1) * (ROPE - 54);
    if (time > PROWL.path) thief.does = 'climb';
  }

  climb(thief, guard, time) {
    const { path, climb } = PROWL;
    thief.y = WATER - clamp((time - path) / (climb - path)) * (WATER - FLOOR);
    if (time > climb) thief.does = 'loot';
  }

  loot(thief, guard, time, tick) {
    if (thief.x < LOOT && thief.age++ % 8 < 5) thief.x += PACE.loot;
    const near = Math.abs(this.place(thief.x) - guard.x - 2);
    if (!thief.alarm && (thief.age > 28 || near < 50)) thief.alarm = tick;
    if (thief.alarm && tick - thief.alarm > 5 && near < 32) Object.assign(thief, { does: 'flee', haul: thief.x });
  }

  flee(thief) {
    thief.x -= PACE.flight;
    if (thief.x <= ROPE) Object.assign(thief, { does: 'jump', age: 0 });
  }

  jump(thief) {
    const share = ++thief.age / 9;
    thief.x -= PACE.flight;
    thief.y = FLOOR - Math.sin(share * Math.PI) * 8 + share ** 2 * (WATER + 5 - FLOOR);
    if (share >= 1) Object.assign(thief, { does: 'swim', age: 0 });
  }

  swim(thief) {
    thief.x -= PACE.swim;
    if (++thief.age > SEEN) Object.assign(thief, { does: 'hide', alarm: null, haul: null });
  }

  hide() {}

  /* ---------- Painting ---------- */

  tones(scene) {
    return tinted({ k: [44, 42, 58], m: [22, 20, 30], f: [240, 190, 150], j: [58, 56, 78], w: [226, 220, 208], s: [200, 162, 108], p: [50, 52, 80] }, scene.dim());
  }

  paintThief(p, scene, base, rows, inwards) {
    const { left, x } = this.thief;
    facing(p, Math.round(this.place(x)) - 3, Math.round(base) - rows.length, 6, left === inwards).sprite(0, 0, rows, this.tones(scene));
  }

  /** On the terrace. Is painted before `front`, so the gate hides both. */
  paintTerrace(p, scene) {
    const { thief } = this, { tick } = scene;
    if (thief?.haul) p.sprite(Math.round(this.place(thief.haul)) - 2, FLOOR - 3, HAUL, this.tones(scene));
    if (thief?.does === 'loot') this.paintThief(p, scene, FLOOR, THIEF[tick >> 2 & 1], true);
    if (thief?.does === 'flee') this.paintThief(p, scene, FLOOR, EMPTY[tick & 1], false);
    this.paintGuard(p, scene);
  }

  paintGuard(p, scene) {
    const { tick, state } = scene, { right, steps, runs } = this.guard, { thief } = this, x = Math.round(this.guard.x), dim = scene.dim();
    // Runs, shakes his halberd at the swimmer or walks his round
    const hop = runs ? tick & 1 : thief?.does === 'swim' ? tick >> 1 & 1 : Math.floor(steps) >> 1 & 1, y = FLOOR - 6 - hop, rows = runs && tick & 1 ? RUNNING : GUARD;
    p.sprite(x, y, right ? rows : mirrored(rows), tinted(UNIFORM, dim));
    if (thief?.alarm && tick - thief.alarm < 14) p.rect(x + 2, y - 7, 1, 3, GLOW).dot(x + 2, y - 3, GLOW);
    else if (state.rain && !state.snow && !runs) paintUmbrella(p, x - 1, y - 5, dim);
    // Breath in the cold
    const breath = tick % 26;
    if (state.cold && breath < 9) p.faded(0.7 - breath * 0.07, () => p.rect(right ? x + 5 + breath / 2 : x - 2 - breath / 2, 134 - breath / 4, breath > 4 ? 2 : 1, 1, scene.steam(1)));
  }

  /** On the path and at the wall. */
  paintWall(p, scene) {
    const { thief } = this, { clock, tick } = scene;
    if (!thief) return;
    const thrown = clamp((clock % scene.interval(PROWL) - PROWL.path + 1.2) * 1.4), x = Math.round(this.place(ROPE));
    if (thrown && !['jump', 'swim', 'hide'].includes(thief.does)) p.rect(x, WATER - thrown * (WATER - FLOOR), 1, Math.round(thrown * (WATER - FLOOR)), scene.dim()([222, 200, 160]));
    if (thief.does === 'sneak') this.paintThief(p, scene, WATER, THIEF[tick >> 2 & 1], true);
    if (thief.does === 'climb') this.paintThief(p, scene, thief.y, THIEF[tick >> 1 & 1], true);
  }

  /** His way out: a jump into the river, or onto the ice. */
  paintRiver(p, scene) {
    const { thief } = this, { tick, state, colours } = scene;
    if (thief?.does === 'jump') this.paintThief(p, scene, thief.y, EMPTY[tick & 1], false);
    if (thief?.does !== 'swim') return;
    const { age, left } = thief, x = Math.round(this.place(thief.x)), iced = state.frost > 1;
    p.faded(clamp((SEEN - age) / 20), () => {
      if (iced) facing(p, x - 4, WATER + 4, 8, !left).sprite(0, 0, SLIDING, this.tones(scene));
      else this.paintThief(p, scene, WATER + 5 + (tick >> 2 & 1), SWIMMING, false);
      p.faded(0.6, () => range(3, i => p.rect(x + (left ? 1 : -1) * (5 + i * 4) - 1, WATER + 5 + i % 2, 3, 1, colours.trim)));
    });
    if (age < 11) range(9, i => p.dot(x + (i - 4) * (0.6 + age * 0.35), WATER + 4 - (age * 2.1 - age ** 2 * 0.2) * (1 - Math.abs(i - 4) / 6), iced ? colours.snow : scene.steam(1)));
  }
}
