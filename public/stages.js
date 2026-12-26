// Rules and tools of the small scenes: who may play where (a column, or nothing if there is no room), and what several of them need.
import { TERRACE } from './castle.js';
import { flight } from './dragon.js';
import { during } from './events.js';
import { gateShow } from './gate.js';
import { duel } from './knights.js';
import { shout } from './letters.js';
import { INK, chance, clamp, mix, ramp, range } from './pixels.js';
import { NOTE } from './rooms.js';
import { berth } from './visitors.js';
import { raid } from './watch.js';

export const DEN = TERRACE.left + 1;                             // here everybody comes up the stairs
const HEART = ['h.h', 'hhh', '.h.'];
export const ROSE = [255, 112, 138];

/** From 0 to 1 at the beginning and back at the end. */
export const shown = (time, takes, lasts = 1.5) => ramp(time, 0, lasts) - ramp(time, takes - lasts, takes);

/** A heart that rises and fades, `age` in seconds. */
export const love = (p, x, y, age) => age > 0 && age < 3 && p.faded(3 - age, () => p.sprite(Math.round(x + Math.sin(age * 3)), Math.round(y - age * 4), HEART, { h: ROSE }));

/** Notes that rise and sway, `lean` is their drift to the side. */
export function tune(p, scene, x, y, lean = 2, count = 3) {
  range(count, i => {
    const age = (scene.clock / 3.2 + i / count) % 1;
    p.faded(clamp(age * 6) * (1 - age), () => p.sprite(Math.round(x + age * lean * 5 + Math.sin(age * 8 + i * 2)), Math.round(y - age * 14), NOTE, { n: scene.state.night > 0.3 ? [255, 236, 178] : mix(scene.colours.sky0, INK, 0.65) }));
  });
}

/**
 * Stairs lead down behind the wall at both ends of the terrace. Tells how many rows below the floor somebody is
 * whose left side is at `x`, `wide` columns and `tall` rows large: at the end of the terrace nothing of them shows any more.
 */
export function stairs(x, wide = 5, tall = 7) {
  const deep = tall + 4, long = deep * 0.8;
  return Math.round(clamp(Math.max(DEN + long - x, x + wide - TERRACE.right + 1 + long) / long) * deep);
}

/** Comes up the stairs, stays at `goal` and goes back. `since` counts from the arrival, `rest` are the seconds until the way back, `ahead` is how far others walk before. */
export function stroll(time, takes, goal, pace = 7, ahead = 0) {
  const den = DEN - ahead, walk = (goal - den) / pace, out = clamp(time / walk), back = clamp((time - takes + walk) / walk);
  return { x: den + (goal - den) * (out - back), walks: out < 1 || back > 0, right: !back, since: time - walk, rest: takes - walk - time };
}

/** Somebody comes up the stairs on one side (`right`), stays at `goal` and is gone again at the time `until`. `down` are the rows below the floor. */
export function guest(time, from, until, goal, right, pace = 9, wide = 5, tall = 7) {
  const home = right ? TERRACE.right - wide - 1 : DEN, walk = Math.abs(goal - home) / pace, out = clamp((time - from) / walk), back = clamp((time - until + walk) / walk), x = Math.round(home + (goal - home) * (out - back));
  return { here: out > 0 && back < 1, x, down: stairs(x, wide, tall), walks: out < 1 || back > 0, right: right === back > 0 };
}

/** Where somebody is who walks to and fro: `stops` are [second, column], one after the other. */
export function errand(time, stops) {
  const legs = stops.slice(1).map(([until, to], i) => ({ from: stops[i][0], until, start: stops[i][1], to })), now = legs.findLast(({ from }) => time >= from) ?? legs[0], way = clamp((time - now.from) / (now.until - now.from)), last = legs.findLast(({ from, start, to }) => time >= from && start !== to) ?? now;
  return { x: now.start + (now.to - now.start) * way, walks: way > 0 && way < 1 && now.to !== now.start, right: last.to >= last.start };
}

/** The same as `shout`, but column and row count from the corner of the castle. */
export const call = (p, scene, text, x, y, ...how) => shout(p, scene, text, scene.left + x, scene.top + y, ...how);

/** Only what is above the terrace shows, nothing beside it. */
export const onstage = (p, draw) => p.within([[TERRACE.left - 1, 60, TERRACE.right - TERRACE.left, 90]], draw);

/** Is the left half of the terrace free? */
export const free = (scene, start, takes) => raid(scene, start - 5, start + takes) || scene.visitors.expects(scene, 'castle', start, start + takes) ? null : 0;
/** And the right one, where the knights fight? */
export const whole = (scene, start, takes) => during(scene, start, takes, duel) ? null : free(scene, start, takes);
/** Is nobody expected before the walls of the castle? */
export const calm = (scene, start, takes) => scene.visitors.expects(scene, 'castle', start, start + takes) ? null : 0;
/** Room on the river for something that is `span` wide, if nobody else is expected there. */
export function river(takes, span) {
  const place = (scene, start, _, turn) => during(scene, start, takes, gateShow) || scene.visitors.expects(scene, 'river', start, start + takes) ? null : berth(scene, turn, start, takes, span);
  return { layer: 'river', takes, place };
}
/** From where to where something `wide` has room in the sky: beside the castle, on narrow screens above it. */
export function gaps({ left, width }, wide) {
  const spans = [[2, left + 114 - wide], [left + 286, width - wide - 14]].filter(([from, to]) => to >= from);
  return spans.length ? spans : [[4, width - wide - 14]];
}
/** A column there. */
export function beside(scene, turn, wide) {
  const spans = gaps(scene, wide), [from, to] = spans[Math.floor(chance(turn, 43) * spans.length)];
  return Math.round(from + (to - from) * chance(turn, 45));
}
/** The sky, as long as neither the dragon nor anybody else is up there. */
export const sky = (scene, start, takes) => during(scene, start, takes, moment => flight(moment)) || scene.visitors.expects(scene, 'sky', start, start + takes) ? null : 0;
/** Below the water line, where at least so many `rows` show above the menu. */
export const room = rows => ({ open }) => open >= rows ? 0 : null;
/** Several rules at once. */
export const both = (...rules) => (...when) => rules.some(rule => rule(...when) === null) ? null : 0;
