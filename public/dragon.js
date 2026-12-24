// The dragon lives on the hill beside the castle. By day it flies a round every few minutes, otherwise it sleeps.
import { crest } from './castle.js';
import { GLOW, WHITE, chance, clamp, facing, puff, range, tinted } from './pixels.js';

export const ROUND = { every: [420, 110], takes: 54, rise: 5, land: 4 };   // seconds, `every` is [usually, on the children's page]
const HOME = 292, TALL = 9;
const FIRE = [[255, 246, 190], [255, 206, 92], [255, 138, 52], [214, 66, 46], [96, 84, 92]];
const GREEN = { g: [78, 158, 98], l: [122, 194, 116], k: [46, 104, 82], y: [232, 202, 126], R: [190, 82, 62], s: [206, 96, 66], d: [190, 82, 62], h: [240, 226, 196], e: [255, 224, 92] };
const WING = [208, 98, 68], VEIL = [150, 62, 60], BONE = [112, 44, 50];

const FLYING = [
  '......................h..h..',
  '......................llll..',
  '.....................lgeggk.',
  '.....................gggggggg',
  '....................ggkyyyy.',
  '..............s..s.ggg......',
  'd...........s.lllllggy......',
  'dd.......sllllgggggyy.......',
  '.dgg..llllggggggggyyy.......',
  '...gggggggggggggyyyk........',
  '.....kkkggyyyyyyyk..........',
  '........gk.....gk...........',
  '.........gk.....gk..........',
];
const SLEEPING = [
  '.......s..s...........',
  '.....llllllll.........',
  '...lllRRRllggss.......',
  '..llRRRRRRgggggg.h.h..',
  '..gRRRRRRRRggggllll...',
  '.ggRRRRRRRggggllggggg.',
  '.gggRRRRRggggggkkgggg.',
  'gggggkkkkgggggggyyyyyy',
  'gkkgggggggggggddd.....',
];
const AWAKE = [
  '................h.h...',
  '...............llll...',
  '..............lgegggg.',
  '..............gggggggg',
  '..............ggyyyy..',
  '.......s..s..lgg......',
  '.....lllllll.lgy......',
  '...llRRRlllgslgy......',
  '..llRRRRRRgggggy......',
  '..gRRRRRRRRggggy......',
  '.ggRRRRRRRgggggy......',
  '.gggRRRRRgggggyy......',
  'gggggkkkkggggggyy.....',
  'gkkggggggggggddd......',
];
// The little one only lives on the children's page
const CHILD = {
  behind: 2.6,      // seconds
  flying: ['.........h.h.', '........llll.', '........lgegg', 'd..s.s.lgyyy.', '.dlllllggy...', '..ggggggy....', '....k..k.....'],
  sitting: ['...h.h.', '..llll.', 'dlgegg.', 'ggggyy.'],
};
const HAT = ['w....', '.rr..', 'rrrr.', 'wwwww'], ZED = ['zzz', '.z.', 'zzz'];

/** What is the dragon up to? */
export const dragon = (now, { storm, fog }) => !storm && !fog && now.getHours() >= 6 && now.getHours() < 22 ? 'lively' : 'asleep';

/** Does it fly the present round? The answer stays the same until it is back. */
const awake = scene => scene.comes('dragon', Math.floor(scene.clock / scene.interval(ROUND)));

/** Where it is on its round, or nothing while it is at home. `over` tells that it is above the town. */
export function flight(scene, behind = 0) {
  const { clock, left } = scene, time = clock % scene.interval(ROUND) - behind, way = (time - ROUND.rise) / (ROUND.takes - ROUND.rise - ROUND.land);
  if (way <= 0 || way >= 1 || !awake(scene)) return null;
  const turn = way * way * (3 - 2 * way), far = clamp(18 - left, 40, 84);
  return { turn, right: turn >= 0.5, over: turn > 0.3 && turn < 0.68, x: HOME - (1 - Math.cos(turn * 2 * Math.PI)) / 2 * (HOME - far) };
}

export function paintDragon(p, scene) {
  // At home it is as pale as the hill, in the air it is closer
  const { left, top, state } = scene, at = flight(scene), dim = scene.distant(at ? 0.5 : 0.95, at ? 0.5 : 1);
  const colours = tinted(GREEN, dim);
  p.origin(left, top);
  if (at) paintFlight(p, scene, at, colours, dim);
  else paintHome(p, scene, colours, dim);
  if (state.busy) paintChild(p, scene, !at, colours, dim);
  p.origin();
}

/** Middle of a dragon in the air that reaches `half` to both sides. */
function place(scene, { turn, x }, half) {
  const { left, top } = scene, height = Math.sin(turn * Math.PI) ** 0.55, home = crest(HOME) - TALL;
  const free = home + (scene.aloft() - top + 10 - home) * height + Math.sin(turn * 4 * Math.PI) * 5;
  return [Math.round(x), Math.round(Math.max(free, scene.clearance(x + left, half) + 12 - top))];
}

const wear = (sprite, x, y, dim) => sprite(x, y, HAT, { w: dim(WHITE), r: dim([208, 62, 46]) });

function paintFlight(p, scene, at, colours, dim) {
  const { turn, right } = at, { clock, state } = scene, [cx, middle] = place(scene, at, 17), y = middle - 6, beat = Math.sin(clock * 5.5);
  const { sprite } = facing(p, cx - 14, y, 28, right), point = (dx, dy) => [cx + (right ? dx - 14 : 14 - dx), y + dy];

  // A wing: arm from the shoulder to the bend, finger to the tip, skin back to the body
  const wing = (shift, skin, reach) => {
    const shoulder = point(15 + shift, 7), hip = point(7 + shift, 8), bend = point(13 + shift, 7 - reach * 0.7 - 2), tip = point(1 + shift, 7 - reach);
    const notch = point(5 + shift, 8 - reach * 0.35);
    p.triangle(shoulder, bend, hip, skin).triangle(bend, notch, hip, skin).triangle(bend, tip, notch, skin);
    for (const [from, to] of [[shoulder, bend], [bend, tip], [bend, notch]]) range(13, i => p.dot(from[0] + (to[0] - from[0]) * i / 12, from[1] + (to[1] - from[1]) * i / 12, dim(BONE)));
  };
  wing(4, dim(VEIL), 3 + beat * 10);
  sprite(0, 0, FLYING, colours);
  wing(0, dim(WING), 2 + beat * 12);
  if (state.festive) wear(sprite, 20, -3, dim);
  if (turn > 0.38 && turn < 0.46 || turn > 0.7 && turn < 0.79) paintFire(p, scene, point(28, 4), right ? 1 : -1);
}

/** Follows the big one in little loops, at home it sits on its back. */
function paintChild(p, scene, resting, colours, dim) {
  const { clock } = scene, at = flight(scene, CHILD.behind);
  if (!at) {
    const asleep = clock % scene.interval(ROUND) > ROUND.takes + CHILD.behind || !awake(scene);
    return void p.sprite(HOME - 7, crest(HOME) - (resting ? asleep ? 11 : 10 : 3), CHILD.sitting, asleep ? { ...colours, e: colours.k } : colours);
  }
  const [cx, middle] = place(scene, at, 8), y = middle - 2 + Math.round(Math.sin(clock * 2.1) * 3), { sprite } = facing(p, cx - 6, y, 13, at.right);
  const point = (dx, dy) => [cx + (at.right ? dx - 6 : 6 - dx), y + dy], beat = Math.sin(clock * 9);
  sprite(0, 0, CHILD.flying, colours);
  p.triangle(point(7, 4), point(3, 4), point(2, 3 - beat * 5), dim(WING));
}

function paintFire(p, { clock, state }, [x, y], side) {
  if (state.night > 0.1) p.faded(0.2, () => p.blob(x + side * 9, y + 2, 9, [GLOW, GLOW, GLOW]));
  range(46, i => {
    const age = (clock * 1.5 + chance(i)) % 1, away = age * 24;
    p.faded(1.1 - age * 0.75, () => p.rect(x + side * away, y + away * 0.22 + (chance(i, 1) - 0.5) * age * 11, age > 0.35 ? 2 : 1, age > 0.5 ? 2 : 1, FIRE[Math.min(4, Math.floor(age * 5.4))]));
  });
}

function paintHome(p, scene, colours, dim) {
  const { clock, state } = scene, pale = share => scene.hazy(0.8)(scene.steam(share)), time = clock % scene.interval(ROUND), up = time < ROUND.takes && awake(scene), rows = up ? AWAKE : SLEEPING;
  const x = HOME - 11, y = crest(HOME) - rows.length + 1 - (up || Math.sin(clock * 1.3) < 0.4 ? 0 : 1), { sprite } = facing(p, x, y, 22, true);
  sprite(0, 0, rows, colours);
  if (state.festive) wear(sprite, up ? 14 : 15, up ? -2 : 1, dim);
  if (up) return void (time > 2 && time < ROUND.rise && paintFire(p, scene, [x + 22, y + 3], 1));
  // Smoke from the nose, and a snore now and then
  const breath = clock % 5 / 3;
  if (breath < 1) p.faded(0.7 - breath * 0.5, () => puff(p, x + 22 + breath * 4, y + 4 - breath * 7, 1 + Math.ceil(breath * 2), pale(0.6)));
  range(2, i => {
    const age = (clock / 6 + i / 2) % 1;
    p.faded(0.85 - age * 0.8, () => p.sprite(x + 15 + Math.round(age * 5 + Math.sin(age * 9)), y - 1 - Math.round(age * 13), ZED, { z: pale(0.75) }));
  });
}
