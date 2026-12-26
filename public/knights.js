// Two knights cross their swords on the terrace. Nobody gets hurt, but one of them has to sit down in the end.
import { DOORS } from './castle.js';
import { GLOW, INK, WHITE, chance, clamp, facing, mix, ramp, range, tinted } from './pixels.js';
import { FLOOR, raid } from './watch.js';

const DUEL = { every: [900, 140], walks: 8, salutes: 2.5, bouts: 11, bout: 2.2, rests: 7 };            // seconds, `every` is [usually, on the children's page]
const MIDDLE = 262, APART = 9, CLOSE = 4;                                                              // columns between a knight and the middle

const KNIGHT = { stand: ['.pp...', 'pssss.', '.skkk.', '.ccccs', '.cccc.', '..cc..', '.s.s..'], step: ['.pp...', 'pssss.', '.skkk.', '.ccccs', '.cccc.', '..cc..', '..ss..'], lunge: ['.pp...', 'pssss.', '.skkk.', '.ccccs', '.cccc.', '.ccc..', 's...s.'] };
const SITTING = ['.pssss', '..skkk', '.cccc.', 'ccccss'], SHIELD = ['bb', 'by', 'bb', '.b'];
const TEAMS = [{ p: [226, 66, 58], c: [206, 62, 54] }, { p: [80, 140, 226], c: [62, 104, 186] }], STEEL = [214, 222, 234];
const [LOW, READY, HIGH] = [0.1, 0.95, 2];                                                             // angles of the sword

/** What are the knights doing? Not while there is a thief about. */
export function duel(scene) {
  const { every, walks, salutes, bouts, bout, rests } = DUEL, length = scene.interval({ every }), time = (scene.clock + 200) % length, turn = Math.floor((scene.clock + 200) / length);
  const fights = bouts * bout, ends = walks + salutes + fights, end = ends + rests + walks;
  if (time > end || !scene.comes('duel', turn, length) || raid(scene, scene.clock - time - 20, scene.clock - time + end)) return null;
  const at = time - walks - salutes, number = clamp(Math.floor(at / bout), 0, bouts - 1);
  return { turn, time, at, number, share: clamp((at - number * bout) / bout), fighting: at > 0 && at < fights, rest: time - ends, leaving: time - ends - rests, loser: chance(turn, 121) < 0.5 ? 0 : 1, middle: MIDDLE + Math.sin(Math.max(0, Math.min(at, fights)) * 0.4) * 5 };
}

/** Position, pose and sword of both knights at this moment. */
function poses({ turn, time, number, share, fighting, rest, leaving, loser, middle }) {
  const { walks } = DUEL, both = make => [0, 1].map(make), home = i => middle + (i ? 1 : -1) * APART;
  if (time < walks) return both(i => ({ x: DOORS[1] + (home(i) - DOORS[1]) * clamp((time - (i ? 0 : 1.2)) / (walks - 1.4)), walks: true, right: true, sword: null, seen: clamp((time - (i ? 0 : 1.2)) * 2) }));
  if (leaving > 0) return both(i => ({ x: home(i) + (DOORS[1] - home(i)) * clamp((leaving - (i ? 0.8 : 0)) / (walks - 1.4)), walks: true, right: false, sword: null, seen: clamp((walks - 0.3 - leaving + (i ? 0.6 : 0)) * 2) }));
  if (!fighting && rest < 0) return both(i => ({ x: home(i), sword: Math.PI / 2 }));                    // they salute
  if (rest >= 0) return both(i => i === loser
    ? { x: home(i), sits: rest > 0.3 && rest < 5, sword: rest < 5 ? null : READY, dizzy: rest < 4.5 }
    : { x: home(i), sword: rest < 5 ? Math.PI / 2 + Math.sin(rest * 6) * 0.25 : READY, hop: rest < 4 ? Math.abs(Math.sin(rest * 5)) * 2 : 0 });
  const attacker = chance(turn * 31 + number, 122) < 0.5 ? 0 : 1, kind = chance(turn * 31 + number, 123), locked = kind < 0.22, leaps = kind > 0.78, last = number === DUEL.bouts - 1;
  const near = ramp(share, 0, 0.42) - ramp(share, 0.62, 0.95), shake = locked && share > 0.4 && share < 0.65 ? Math.sin(time * 40) * 0.8 : 0;
  const strike = share < 0.32 ? READY + (HIGH - READY) * ramp(share, 0.05, 0.32) : HIGH + (LOW - HIGH) * ramp(share, 0.32, 0.46);
  return both(i => ({
    x: middle + (i ? 1 : -1) * (APART - (APART - CLOSE) * near) + shake, lunges: near > 0.5,
    sword: locked ? READY + 0.25 * near : i === attacker ? share > 0.7 ? READY : strike : READY + near * (last ? -0.5 : 0.45),
    hop: leaps && i === attacker ? Math.sin(clamp((share - 0.12) / 0.36) * Math.PI) * 6 : 0, spark: share > 0.44 && share < 0.6,
  }));
}

export function paintDuel(p, scene) {
  const { duel: now, tick, clock } = scene;
  if (!now) return;
  const dim = scene.dim(0, 0.1), both = poses(now), beat = tick >> 1 & 1, open = now.time < 2.6 ? Math.min(1, now.time, 2.6 - now.time) : now.leaving > DUEL.walks - 3 ? clamp(Math.min(now.leaving - DUEL.walks + 3, DUEL.walks - now.leaving)) : 0;
  if (open > 0) p.rect(DOORS[1] - 2, 131, Math.max(1, Math.round(open * 5)), 11, mix(GLOW, scene.colours.shade, 0.35));
  both.forEach((pose, i) => p.faded(pose.seen ?? 1, () => paintKnight(p, pose, i, pose.right ?? i === 0, beat, dim, clock)));
  if (both[0].spark) {
    const y = FLOOR - 6;
    p.glow(now.middle, y, 9, 0.5);
    range(8, i => p.dot(now.middle + Math.cos(i * 0.8 + tick) * (1 + chance(tick, i) * 4), y + Math.sin(i * 0.8 + tick) * (1 + chance(tick, i + 9) * 3), i % 2 ? WHITE : GLOW));
  }
  // The sword of the loser flies away and gets stuck in the floor
  const { rest, loser } = now;
  if (rest >= 0 && rest < 5) {
    const way = clamp(rest / 1.1), x = both[loser].x + (loser ? 1 : -1) * way * 9, y = FLOOR - 5 - Math.sin(way * Math.PI) * 13, angle = way < 1 ? rest * 14 : -Math.PI / 2;
    p.line(x, y, x + Math.cos(angle) * 4, y - Math.sin(angle) * 4, dim(STEEL));
  }
}

function paintKnight(p, { x, walks, lunges, sits, dizzy, sword, hop = 0 }, team, right, beat, dim, clock) {
  const left = Math.round(x) - 3, colours = tinted({ ...TEAMS[team], s: STEEL, k: INK, b: TEAMS[team].p, y: GLOW }, dim);
  if (sits) {
    facing(p, left, FLOOR - 4, 6, right).sprite(0, 0, SITTING, colours);
    if (dizzy) range(3, i => p.dot(x + Math.cos(clock * 4 + i * 2.1) * 4, FLOOR - 7 + Math.sin(clock * 4 + i * 2.1), GLOW));
    return;
  }
  const y = Math.round(FLOOR - 7 - hop - (walks ? beat : 0)), { sprite } = facing(p, left, y, 6, right), hand = [right ? left + 5 : left, y + 3], side = right ? 1 : -1;
  sprite(0, 0, KNIGHT[lunges ? 'lunge' : walks && beat ? 'step' : 'stand'], colours);
  if (sword === null) return void sprite(1, 3, SHIELD, colours);
  p.line(hand[0] + side, hand[1], hand[0] + side + Math.cos(sword) * 5 * side, hand[1] - Math.sin(sword) * 5, dim(STEEL)).dot(hand[0] + side, hand[1], dim([196, 150, 70]));
  sprite(2, 3, SHIELD.slice(0, 3), colours);
}

/** The guard stays out of the way and watches. */
export const ARENA = MIDDLE - APART - 14;
