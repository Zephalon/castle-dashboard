// The fisherman: rows from spot to spot and pulls out what bites. Mostly a fish, at times an old boot, seldom a shark that is too strong for him.
import { WATER } from './castle.js';
import { bulb } from './festive.js';
import { PITCH, RED, RIM, SKIN, WOOD, ducksAt } from './guests.js';
import { shine } from './lights.js';
import { INK, WHITE, chance, clamp, facing, lamp, ramp, range, tinted } from './pixels.js';
import { mirror, splash, surface } from './water.js';

const BOAT = { width: 25, spot: 420, row: 60, every: [45, 20] };                // seconds at one spot, on the way there, between two bites
const CATCH = { fish: 6, boot: 10, shark: 15 };                                  // seconds from the bite to the next cast
const HOOKED = 2, SNAP = 10.5, REACH = 28;                                        // the shark pulls from when to when, columns it needs in front of the boat

const FISHER = ['..ff..', '.jjjj.', 'jjjjff', 'jjjj..', '.pppp.'];
const HATS = { brim: ['..hh..', '.hhhhh'], festive: ['whh...', '.hhhh.'] };
const FISH = [['.s.', 'ss.', '.ss', 's.s'], ['.s.', '.ss', 'ss.', 's.s']];
const BOOT = ['bb..', 'bb..', 'bbbb', 'k.kk'];
// Looks to the left, towards the boat
const JAWS = [[
  '...lll......',
  '.llgggggg...',
  'ggggkggggg..',
  'ggggggggggg.',
  '.wtwtggcgcgg',
  '...rrrgcgcgg',
  '.wtwtwwwgggg',
  '..wwwwwwwggg',
], [
  '....lll.....',
  '..llggggg...',
  '.gggkggggg..',
  'ggggggggggg.',
  'gwtwtggcgcgg',
  '.wwwwwgcgcgg',
  '..wwwwwwgggg',
  '...wwwwwwggg',
]];
const FIN = ['...lg', '..lgd', '.lggd', 'lgggd'], TAIL = ['lg....', '.lg...', '..lg.l', '...lgd', '...gd.', '...gd.'];

/** Where the boat is: the fisherman tries several spots along the river, the empty boat lies at the terrace. */
function boatAt({ width, left }, clock, mode) {
  const place = n => 0.13 + chance(n) * 0.74, { spot, row } = BOAT, turn = Math.floor(clock / spot), from = place(turn - 1), to = place(turn), way = clamp(clock % spot / row);
  if (mode !== 'fishing') return { x: left + 258, right: true, way: 1 };
  return { x: Math.round((from + (to - from) * way * way * (3 - 2 * way)) * width) - 12, right: to >= from, way };
}

/** Stretch [from, to] of the river that the boat takes, `more` columns are added in front of it. */
function room(scene, clock, mode, more) {
  const { x, right } = boatAt(scene, clock, mode);
  return right ? [x - 8, x + 33 + more] : [x - 8 - more, x + 33];
}

/** What is on the hook at a moment and since how many seconds, or nothing. */
function bite(scene, clock) {
  const { state, width } = scene, { spot, row } = BOAT, every = scene.interval(BOAT), turn = Math.floor(clock / every), end = (turn + 1) * every, luck = chance(turn, 10);
  if (state.guests.boat !== 'fishing' || chance(turn, 9) >= (state.rain ? 1 : 0.7)) return null;
  let what = luck < 0.07 ? 'shark' : luck < 0.22 ? 'boot' : 'fish';
  if (what === 'shark') {
    // It needs the river in front of the boat for itself
    const start = end - CATCH.shark, [from, to] = room(scene, start, 'fishing', REACH);
    if (from < 0 || to > width || state.guests.ducks && range(6, i => ducksAt(scene, start + i * 3).stretch).some(([a, b]) => a < to && b > from)) what = 'fish';
  }
  const takes = CATCH[what], start = end - takes;
  return clock >= start && start % spot >= row && start % spot + takes <= spot ? { what, time: clock - start } : null;
}

/** Stretch of the river that is taken by the boat at a moment. */
export const berthed = (scene, clock, mode) => room(scene, clock, mode, bite(scene, clock)?.what === 'shark' ? REACH : 0);

/** A flat fishing boat, `mode` is fishing or moored. */
export function paintBoat(p, scene, mode) {
  const manned = mode === 'fishing', { top, clock, state } = scene, { rain, festive, cold } = state, night = state.altitude < -3, dim = scene.dim(0.4, night && manned ? 0.2 : 0), place = boatAt(scene, clock, mode), { right, way } = place;
  const caught = manned && way === 1 ? bite(scene, clock) : null, fight = caught?.what === 'shark' ? ramp(caught.time, 1, HOOKED + 1) - ramp(caught.time, SNAP - 0.1, SNAP) : 0;
  // The shark drags the boat along, afterwards it drifts back
  const jerk = fight && Math.sin(clock * 7) > 0.3 ? 1 : 0, haul = caught?.what === 'shark' ? Math.round(ramp(caught.time, HOOKED, SNAP) * 6 - ramp(caught.time, SNAP + 0.5, CATCH.shark) * 6) + jerk : 0;
  const x = place.x + (right ? haul : -haul), y = top + WATER + (manned ? 9 : 4) + (jerk || Math.sin(clock * 0.9) > 0.5 ? 1 : 0), tools = facing(p, x, y, BOAT.width, right), { rect, sprite } = tools;

  if (manned) {
    const coat = dim(rain ? [236, 190, 62] : cold ? [62, 88, 140] : [86, 122, 88]), hat = festive ? RED : rain ? [246, 206, 84] : cold ? [128, 62, 72] : [226, 196, 128], back = fight > 0.5 ? 4 : 5;
    sprite(back, -4, FISHER, { f: dim(SKIN), j: coat, p: dim([60, 58, 84]) });
    sprite(back, -6, festive ? HATS.festive : HATS.brim, { h: dim(hat), w: dim(WHITE) });
    if (way < 1) {
      // Rowing, the rod lies in the boat
      const stroke = Math.floor(clock * 2.5) % 4;
      range(7, i => rect(11 + Math.round((stroke - 1.5) * i * 0.7), -2 + i, 1, 1, dim(RIM)));
      rect(12, -1, 14, 1, dim(PITCH));
      p.faded(0.5, () => { rect(-7 - stroke, 4, 6, 1, scene.colours.trim); rect(-13 - stroke, 5, 4, 1, scene.colours.trim); });
    } else {
      paintRod(p, scene, tools, dim, caught, fight);
      // Shaking his fist at the shark
      if (caught?.what === 'shark' && caught.time > SNAP + 1) {
        const lift = Math.floor(clock * 5) % 2;
        rect(4, -5 - lift, 1, 3 + lift, coat), rect(4, -6 - lift, 1, 1, dim(SKIN));
      }
    }
  }
  rect(23, -1, 3, 1, dim(RIM)), rect(0, 0, 26, 1, dim(RIM)), rect(-1, -1, 2, 1, dim(RIM));
  rect(1, 1, 23, 1, dim(WOOD)), rect(2, 2, 20, 1, dim(PITCH));
  if (festive) p.faded(0.55 + shine(state) * 0.45, () => range(8, i => rect(2 + i * 3, i % 2, 1, 1, bulb(scene, i))));
  if (night && manned) {
    rect(1, -7, 1, 7, dim(PITCH));
    lamp(p, right ? x + 1 : x + BOAT.width - 3, y - 8);
  }
  mirror(p, x - 3, y + 3, BOAT.width + 6, 6, clock);
  if (jerk) p.faded(0.6, () => (rect(25, 3, 5, 1, scene.colours.trim), rect(-5, 3, 5, 1, scene.colours.trim)));
}

/** Rod and line with the float or whatever has bitten. */
function paintRod(p, scene, tools, dim, caught, fight) {
  const { clock, colours } = scene, { rect, sprite } = tools, what = caught?.what, time = caught?.time ?? 0, loose = what === 'shark' && time >= SNAP;
  // Without the shark the rod springs back
  const bend = loose ? Math.cos((time - SNAP) * 9) * -3 * clamp(1.6 - time + SNAP) : what === 'shark' ? 2 + fight * 4 + Math.sin(clock * 7) * fight * 0.6 : what && !(what === 'boot' && time > 8) ? 2 : 0;
  range(15, i => rect(11 + i, -2 - Math.round(i * 0.55 - bend * (i / 14) ** 2), 1, 1, dim(RIM)));
  const tip = Math.round(bend) - 10, up = what && what !== 'shark' ? clamp((time - HOOKED) / 4) : 0, end = up ? 4 - Math.round(up * 8) : 5;
  const thread = (x, y) => p.faded(0.6, () => {
    const steps = Math.max(Math.abs(x - 26), Math.abs(y - tip), 1);
    range(steps, i => rect(Math.round(26 + (x - 26) * i / steps), Math.round(tip + (y - tip) * i / steps), 1, 1, colours.trim));
  });

  if (loose) thread(27 + Math.round(Math.sin(clock * 5)), tip + 5);
  if (what === 'shark' && time > HOOKED) return paintShark(p, scene, tools, dim, time, thread);
  if (what === 'boot' && up) {
    // He looks at it for a while and throws it back
    const away = clamp((time - 8) / 1.1), side = 26 + (up === 1 && !away ? Math.round(Math.sin(clock * 3) * 0.6) : 0), colour = tinted({ b: [128, 84, 56], k: [58, 44, 48] }, dim);
    if (away < 1) sprite(Math.round(side + away * 14), Math.round(end + away * 7 - Math.sin(away * Math.PI) * 7), BOOT, colour);
    if (!away) thread(26, end), up > 0.4 && range(2, i => rect(side + i * 2, end + 4 + Math.floor((clock * 7 + i * 3) % 5), 1, 1, scene.steam(0.9)));
    else thread(26, tip + 4);
    return splash(p, scene, tools.at(42, 1), scene.top + WATER + 14, time - 9.1);
  }
  thread(26, end);
  if (up) return sprite(25, end, FISH[Math.floor(clock * 4) % 2], { s: dim([214, 226, 236]) });
  if (!what || Math.floor(clock * 4) % 2) rect(26, 4 + (Math.sin(clock * 1.4) > 0 ? 1 : 0), 1, 1, dim(RED));
  p.faded(0.45, () => rect(what ? 23 : 25, 6, what ? 7 : 3, 1, colours.trim));
}

/** Pulls at the line, raises its head twice and dives as soon as the line is torn. */
function paintShark(p, scene, { at, sprite }, dim, time, thread) {
  const { clock, top, colours } = scene, line = top + WATER + 14, colour = tinted({ l: [186, 200, 214], g: [112, 130, 152], d: [70, 84, 110], c: [84, 100, 124], w: [226, 232, 236], t: WHITE, r: [168, 52, 60], k: INK }, dim);
  const heave = [4, 7.6].reduce((sum, start) => sum + ramp(time, start, start + 0.5) - ramp(time, start + 1.7, start + 2.3), 0), swim = 33 + Math.round(Math.sin(time * 1.3) * 3), local = line - (scene.top + WATER + 9);
  const rise = (x, rows, high) => high > 0 && surface(p, scene, line, at(x, rows[0].length), rows[0].length, high, () => sprite(x, local - Math.round(high), rows, colour));
  const away = time - SNAP;
  if (away < 0) {
    if (heave > 0.05) rise(swim, JAWS[Math.floor(clock * 3) % 2], heave * 8);
    else rise(swim + 4, FIN, 4 * clamp((time - HOOKED) * 2));
    thread(heave > 0.3 ? swim + 1 : swim + 3, heave > 0.3 ? local - Math.round(heave * 8) + 5 : local);
  } else {
    // Off it goes, last of all the tail
    rise(swim + 4 + Math.round(away * 3), FIN, 4 * clamp(1.4 - away * 1.4));
    rise(swim + 9, TAIL, 6 * (ramp(away, 1, 1.5) - ramp(away, 2.1, 2.6)));
    splash(p, scene, at(swim + 12, 1), line, away - 2.2);
  }
  for (const start of [4, 7.6]) splash(p, scene, at(swim + 5, 1), line, time - start - 0.1);
  p.faded(0.5 * clamp(3 - away), () => p.rect(at(swim - 3 - Math.floor(clock * 3) % 3, 6), line + 1, 6, 1, colours.trim));
}
