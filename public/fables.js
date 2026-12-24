// More small scenes: a knight and a windmill, a cat in boots, laundry day, an otter, and what glows on clear nights. See moments.js for how they take turns.
import { WATER, crest } from './castle.js';
import { GLOW, INK, WHITE, chance, clamp, facing, mix, puff, ramp, range, tinted } from './pixels.js';
import { DEN, calm, free, gaps, love, onstage, river, shown, stairs } from './stages.js';
import { across } from './sky.js';
import { constellations } from './stars.js';
import { MILL } from './town.js';
import { SKIN } from './village.js';
import { FLOOR } from './watch.js';
import { BANK, mirror, splash } from './water.js';

const RED = [208, 62, 46], GOLD = [246, 196, 74], WOOD = [150, 100, 62], STEEL = [186, 192, 208], BLUE = [96, 140, 206];
const EDGE = MILL.x + 32, IMPACT = MILL.x + 6;            // where the knight starts and where the windmill wins
const LINE = { from: 191, to: 231, y: 59, drop: 7 };       // from the keep down to the next tower, above the number of the gable
const MEADOW = 58;                                        // the glow-worms' garden on the left bank

/** Stage -> scenes, see `STAGES` in moments.js. */
export const FABLES = {
  towers: {
    laundry: { plane: 'towers', joins: true, takes: 46, paint: paintLaundry, place: calm },
  },
  terrace: {
    booted: { takes: 34, paint: paintBooted, place: free, crowds: true },
  },
  river: {
    otter: { ...river(42, 22), paint: paintOtter },
  },
  banks: {
    quixote: { layer: 'hills', takes: 33, paint: paintQuixote, place: (scene, start, takes) => scene.left + EDGE + 4 > scene.width || scene.visitors.expects(scene, 'sky', start, start + takes) ? null : 0 },
    glowworms: { layer: 'path', takes: 52, paint: paintGlowworms, place: ({ left }) => left + MEADOW < 22 ? null : 0 },
  },
  sky: {
    constellation: { layer: 'clouds', takes: 58, paint: paintConstellation, place: (scene, start, takes, turn) => figureOf(scene, turn).x ?? null },
  },
};

/* ---------- Castle ---------- */

// The king's are the ones with the hearts
const WASHING = [
  { rows: ['wwwwwww', 'wrwwwrw', 'wwwrwww', 'www.www', 'wrw.wrw'], colours: { w: [252, 246, 238], r: [236, 92, 112] } },
  { rows: ['bb', 'ww', 'bb', 'bww'], colours: { b: BLUE, w: [246, 244, 238] } },
  { rows: ['wwwwwwww', 'wwwwwwww', 'wwwwwwww', 'bbbbbbbb', 'wwwwwwww', 'wwwwwwww'], colours: { w: [250, 248, 242], b: [150, 186, 226] } },
  { rows: ['gg.gg', 'ggggg', '.ggg.', '.ggg.', 'ggggg'], colours: { g: [112, 172, 108] } },
];

/** The maid hangs out the washing between two towers. One sock always gets away. */
function paintLaundry(p, scene, { time, takes }) {
  const { clock, state } = scene, dim = scene.dim(0, 0.1), { from, to, y, drop } = LINE, seen = clamp(shown(time, takes, 1.5) * 1.5), out = ramp(time, 2, 15) - ramp(time, takes - 9, takes - 2), blow = 0.5 + Math.min(state.wind, 9) * 0.28;
  const line = x => y + (x - from) / (to - from) * drop + Math.sin((x - from) / (to - from) * Math.PI) * 1.5, free = 27;
  p.faded(seen, () => range(to - from + 1, i => p.dot(from + i, line(from + i), dim([214, 200, 172]))));
  let x = from + out * (to - from - 5);
  WASHING.forEach(({ rows, colours }, i) => {
    const wide = rows[0].length, sock = i === 1, gone = sock ? time - free : 0;
    x -= wide;
    const at = Math.round(x), tones = tinted(colours, dim);
    x -= 2;
    p.within([[from + 1, 40, to - from, 60]], () => {
      if (gone < 0 || !sock) rows.forEach((row, dy) => {
        const sway = Math.round(Math.sin(clock * (1.6 + blow * 0.5) + i * 1.3 - dy * 0.7) * blow * dy / rows.length * 0.9);
        [...row].forEach((cell, dx) => tones[cell] && p.dot(at + dx + sway, line(at + dx) + 1 + dy, tones[cell]));
      });
      if (gone <= 0 || !sock) p.dot(at, line(at), dim(WOOD)).dot(at + wide - 1, line(at + wide - 1), dim(WOOD));
    });
    // Off it goes with the wind
    if (gone > 0 && gone < 9) p.faded((9 - gone) / 3, () => p.sprite(Math.round(at + gone * (3 + blow * 2.4)), Math.round(line(at) - Math.sin(gone * 0.7) * 7 - gone * 1.6 + Math.sin(gone * 4) * 1.5), Math.floor(gone * 3) % 2 ? rows : ['b.b.', 'wbwb'], tones));
  });
  // The maid at the window of the keep, she waves after it
  const waves = time > free && time < free + 7;
  if (time > 1 && time < takes - 1) {
    p.rect(186, 64, 3, 5, dim([84, 56, 66])).sprite(186, 64, ['www', 'hfh', 'hfh', 'bwb', 'bwb'], tinted({ w: WHITE, h: [150, 90, 50], f: SKIN, b: [84, 110, 168] }, dim));
    if (waves) p.rect(189, 65 - Math.floor(clock * 5) % 2, 1, 2, dim(SKIN));
  }
}

const CAT = {
  struts: [['.w.rrr.', '..rrrrr', '...ooo.', '...oke.', '..vvvo.', 'o.vvv..', '.oooo..', '..b.b..', '..b.bb.'], ['.w.rrr.', '..rrrrr', '...ooo.', '...oke.', 'o.vvvo.', 'o.vvv..', '.oooo..', '...bb..', '...bbb.']],
  bows: ['.......', '.......', '..o.o..', '..ooo..', '..okoe.', '..vvoo.', 'o.vvvor', '.ooo.rr', '..bbwrr'],
  leaps: ['.......', '.......', '.....oo', 'o..oook', '.oovvoe', '.ooooo.', 'bb..bb.', '.......', '.......'],
};
const OGRE = [['..m.', 'mmmk', '.m.m'], ['..m.', 'mmmk', 'm.m.']];

/** Puss in Boots takes a bow. The ogre has just turned himself into a mouse, which he should not have done. */
function paintBooted(p, scene, { time, takes }) {
  const { clock } = scene, dim = scene.dim(0, 0.22), goal = 148, bows = time > 9 && time < 14.5, chase = 19, colours = tinted({ r: RED, w: WHITE, o: [226, 140, 62], k: INK, e: [250, 226, 196], v: [92, 72, 132], b: [92, 56, 44] }, dim), beat = Math.floor(clock * 4) % 2;
  const hunts = clamp((time - chase - 1.2) / 5), x = Math.round(DEN + (goal - DEN) * clamp(time / 7.5) + (hunts ? hunts * 22 - clamp((time - chase - 7) / 7) * (goal + 22 - DEN) : 0)), away = time > chase + 7;
  onstage(p, () => {
    const hops = hunts > 0 && hunts < 1, dy = hops ? Math.round(Math.abs(Math.sin(hunts * Math.PI * 3)) * 4) : 0;
    facing(p, x, FLOOR - 9 - dy + stairs(x, 7, 9), 7, !away).sprite(0, 0, hops ? CAT.leaps : bows ? CAT.bows : CAT.struts[time < 7.5 || away ? beat : 0], colours);
    // The mouse shows up behind his back, runs for its life and slips into the wall
    const flees = time - chase + 2, mx = Math.round(goal + 12 + Math.max(0, flees - 2) * 6.4);
    if (flees > 0 && hunts < 1) p.faded(clamp(flees * 2) * clamp((1 - hunts) * 8), () => p.sprite(mx, FLOOR - 3, OGRE[flees > 2 ? Math.floor(clock * 8) % 2 : 0], tinted({ m: [150, 140, 156], k: INK }, dim)));
    if (time > 15 && time < 17.5) p.rect(x + 7, FLOOR - 8, 1, 3, dim(GOLD)).dot(x + 7, FLOOR - 4, dim(GOLD));   // hold on, what was that?
  });
  if (bows) range(3, i => p.faded(clamp(Math.sin(clock * 3 + i * 2)), () => p.dot(x - 2 + i * 5, FLOOR - 11 - i % 2 * 2, GLOW)));
}

/* ---------- River ---------- */

const OTTER = ['.........oo..', 'o.o.....oeok.', 'ooolllllloonn', 'toooooooooo..'], DIVES = ['...oo...', '..oooo..', '.oo..oo.', 'oo....oo'];

/** An otter on his back cracks a mussel on his belly and finds a pearl. */
function paintOtter(p, scene, { turn, x: start, time, takes }) {
  const { top, clock } = scene, right = turn % 2 === 0, dim = scene.dim(0.5), line = top + WATER + BANK, leaves = takes - 5, up = ramp(time, 0.5, 2.5) * (time < leaves ? 1 : 0), x = Math.round(start + 4 + (right ? 1 : -1) * time * 0.12), bob = Math.sin(clock * 1.4) > 0.4 ? 1 : 0;
  const colours = tinted({ o: [128, 88, 62], l: [206, 172, 132], e: INK, k: [150, 106, 76], n: [60, 42, 44], t: [104, 70, 50] }, dim), cracks = time > 5 && time < 17, open = time > 17;
  if (up) p.within([[0, 0, scene.width, line + 1]], () => {
    const { sprite, rect, at } = facing(p, x, line - 3 + bob + Math.round((1 - up) * 5), 13, right), blow = cracks && Math.floor(clock * 4) % 2;
    sprite(0, 0, OTTER, colours);
    if (time > 3.5) {
      rect(4, 1, 3, 1, dim([92, 96, 128])), rect(5, blow ? 0 : -2, 1, 1, dim(open ? SKIN : [170, 170, 184]));
      if (open) rect(4, 0, 3, 1, dim([128, 132, 164]));
      if (blow) p.dot(at(3, 1), line - 5, GLOW).dot(at(7, 1), line - 5, GLOW);
    }
    if (open) {
      const lifted = Math.round(ramp(time, 18, 20) * 4), shine = 0.35 + Math.sin(clock * 3) * 0.15;
      p.glow(at(5, 1), line - 3 - lifted, 7, shine, [230, 236, 255]), rect(5, -lifted, 1, 1, WHITE);
    }
  });
  if (up) mirror(p, x - 1, line + 1, 15, 4, clock);
  love(p, x + 5, line - 9, time - 22), love(p, x + 7, line - 9, time - 24);
  // One somersault and he is gone
  const dives = (time - leaves) / 1.4;
  if (dives > 0 && dives < 1) p.within([[0, 0, scene.width, line + 1]], () => facing(p, x + 2, Math.round(line - Math.sin(dives * Math.PI) * 6 + dives * 3), 8, right).sprite(0, 0, DIVES, colours));
  splash(p, scene, x + 6, line, time - 0.4), splash(p, scene, x + (right ? 8 : 3), line, time - leaves - 1.1, 1.4);
}

/* ---------- Banks and hills ---------- */

const STEED = [['......gg.', 'm.....ggg', 'ggggggg..', '.gggggg..', '.g.g.g.g.'], ['......gg.', 'm.....ggg', 'ggggggg..', '.gggggg..', '..gg..gg.']], KNIGHT = ['.s.', 'sf.', 'sss', 'ss.'], SITS = ['.s..', 'sf..', 'sss.', 'sssb'];

/** Don Quixote charges the windmill. The windmill wins. */
function paintQuixote(p, scene, { time, takes }) {
  const { clock } = scene, dim = scene.distant(0.45, 0.35), colours = tinted({ g: [208, 200, 192], m: [120, 104, 100], s: STEEL, f: SKIN, b: [96, 74, 66] }, dim), wood = dim(WOOD);
  const begins = 9, hit = 11.2, lands = 12.8, mounts = 20, charge = clamp((time - begins) / (hit - begins)) ** 1.6, flight = clamp((time - hit) / (lands - hit)), rest = IMPACT + 16;
  const horse = time < hit ? EDGE - 6 * clamp(time / 3) - (EDGE - 6 - IMPACT) * charge : IMPACT + (rest - IMPACT) * clamp((time - 15) / 3) + (EDGE - rest) * clamp((time - mounts - 2) / (takes - mounts - 2));
  const moves = time < 3 || charge > 0 && time < hit || time > 15 && time < 18 || time > mounts + 2, right = time > 15, x = Math.round(horse), feet = crest(x) + 1, rides = time < hit || time > mounts, beat = moves ? Math.floor(clock * (charge > 0 && time < hit ? 8 : 4)) % 2 : 0;
  p.faded(shown(time, takes, 1.5), () => {
    const { sprite, rect } = facing(p, x - 4, feet - 5 - beat, 9, right);
    sprite(0, 0, STEED[beat], colours);
    if (rides) sprite(3, -3, KNIGHT, colours);
    // The lance: upright, lowered, and in the end only half of it
    if (time < begins - 1) rect(6, -7, 1, 9, wood);
    else if (time < hit) rect(5, -1, 9, 1, wood);
    else if (rides) rect(6, -3, 1, 4, wood);
    if (charge > 0 && time < hit) range(4, i => p.faded(0.6 - i * 0.13, () => puff(p, x + 6 + i * 4, feet - 2 - i % 2, 2, scene.steam(0.5))));
    if (!rides) {
      const kx = Math.round(IMPACT + 2 + (rest - 6 - IMPACT) * flight), ky = Math.round(feet - 7 - Math.sin(flight * Math.PI) * 13 + flight * 4);
      if (flight < 1) p.sprite(kx, ky, Math.floor(time * 6) % 2 ? KNIGHT : KNIGHT.toReversed(), colours);
      else {
        const sy = crest(kx) - 3;
        p.sprite(kx, sy, SITS, colours);
        if (time < mounts - 2) range(3, i => p.dot(kx + 1 + Math.cos(clock * 4 + i * 2.1) * 3.4, sy - 2 + Math.sin(clock * 4 + i * 2.1) * 1.3, GLOW));
      }
    }
    // Splinters
    const age = time - hit;
    if (age > 0 && age < 1.6) range(6, i => p.faded(1.6 - age, () => p.rect(IMPACT - 5 + (i - 1) * age * 4, feet - 7 - Math.sin(age * 2) * (3 + chance(i, 311) * 5) + age * 3, 2, 1, wood)));
  });
}

// Places on the outline of a heart, all equally far apart
const HEART = (() => {
  const path = range(241, i => i / 120 * Math.PI).map(a => [10 * Math.sin(a) ** 3, 5 * Math.cos(2 * a) / 1.6 + 1.2 * Math.cos(3 * a) + 0.6 * Math.cos(4 * a) - 8 * Math.cos(a)]), way = [0];
  path.slice(1).forEach(([x, y], i) => way.push(way[i] + Math.hypot(x - path[i][0], y - path[i][1])));
  return share => path[way.findIndex(length => length >= share * way.at(-1))];
})();

/** Glow-worms over the garden on a summer night. For a moment they agree on something. */
function paintGlowworms(p, scene, { time, takes }) {
  const { clock } = scene, count = 26, agree = ramp(time, 20, 26) * (1 - ramp(time, 35, 40));
  range(count, i => {
    const wander = [MEADOW + (chance(i, 321) - 0.5) * 78 + Math.sin(clock * 0.31 + i * 1.7) * 7, 146 + (chance(i, 322) - 0.5) * 22 + Math.sin(clock * 0.47 + i * 2.3) * 4], goal = HEART(i / count);
    const [x, y] = mix(wander, [MEADOW + goal[0], 134 + goal[1]], agree), blink = Math.max(agree * (0.75 + Math.sin(clock * 2 + i) * 0.2), clamp(Math.sin(clock * (0.8 + chance(i, 323) * 0.5) + i * 2.4) * 1.6));
    p.faded(shown(time, takes, 4) * blink, () => p.glow(Math.round(x), Math.round(y), 4, 0.55 - agree * 0.3, [190, 236, 96]).dot(x, y, [236, 255, 160]));
  });
}

/* ---------- Sky ---------- */

const ROOM = [42, 28];                                    // columns and rows for the largest constellation
let drawn = {};

/** One of the constellations that are up and have room, another one every time. It keeps its place until it has faded, unless the time jumps. */
function figureOf(scene, turn) {
  const { state: { now, place }, heaven, width } = scene;
  if (drawn.turn === turn && drawn.width === width && Math.abs(now - drawn.now) < 12e4) return drawn;
  const found = constellations(now, place, ROOM).flatMap(figure => {
    // Where it really stands, or as close to that as the castle allows
    const [wide] = figure.size, wish = across(figure.azimuth) * width - wide / 2, [x] = gaps(scene, wide).map(([from, to]) => clamp(wish, from, to)).sort((a, b) => Math.abs(a - wish) - Math.abs(b - wish));
    return heaven && Math.abs(heaven.x - x - wide / 2) < wide / 2 + 14 ? [] : { ...figure, x: Math.round(x) };     // not across the moon
  });
  return drawn = { turn, now, width, ...found[turn % found.length] };
}

/** Somebody connects the stars. */
function paintConstellation(p, scene, { turn, time, takes }) {
  const { x, points, lines, size: [wide, tall] = [], altitude } = figureOf(scene, turn), { clock, top } = scene;
  if (!points) return;
  const high = Math.max(scene.clearance(x + wide / 2, wide / 2) + 3, Math.min(top + 6, scene.aloft() - 12)), y = Math.round(high + Math.max(0, top + 66 - tall - high) * clamp((70 - altitude) / 60));
  const at = i => [x + points[i][0], y + points[i][1]], pace = 1.7, begins = 5;
  p.faded(shown(time, takes, 5), () => {
    lines.forEach(([a, b], i) => {
      const share = clamp((time - begins - i * pace) / pace), [from, to] = [at(a), at(b)];
      if (share) p.faded(0.5, () => p.line(...from, ...mix(from, to, share), [150, 170, 236]));
    });
    points.forEach((_, i) => {
      const [sx, sy] = at(i), twinkle = 0.75 + Math.sin(clock * 2.2 + i * 2.6) * 0.25;
      p.glow(sx, sy, 5, 0.3 * twinkle, [170, 190, 255]).dot(sx, sy, WHITE);
      if (Math.sin(clock * 1.3 + i * 1.9) > 0.55) for (const [dx, dy] of [[-1, 0], [1, 0], [0, -1], [0, 1]]) p.dot(sx + dx, sy + dy, [156, 170, 226]);
    });
  });
}
