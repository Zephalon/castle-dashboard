// Even more small scenes, most of them for bad weather and for the night, when others stay at home. See moments.js for how they take turns.
import { MIDDLE, SPIRES, WATER, crest } from './castle.js';
import { shout } from './letters.js';
import { GLOW, INK, WHITE, chance, clamp, facing, mix, puff, ramp, range, tinted } from './pixels.js';
import { beside, call, free, guest, love, onstage, river, shown, sky, stairs, stroll, tune } from './stages.js';
import { MILL } from './town.js';
import { COATS, SKIN, WALKING } from './village.js';
import { FLOOR } from './watch.js';
import { BANK, afloat, splash } from './water.js';

const RED = [208, 62, 46], GOLD = [246, 196, 74], WOOD = [150, 100, 62], STEEL = [186, 192, 208], SLIME = [140, 255, 130];

/** Stage -> scenes, see `STAGES` in moments.js. */
export const CAPERS = {
  terrace: {
    watchman: { takes: 34, paint: paintWatchman, place: free, crowds: true },
    creature: { takes: 40, paint: paintCreature, place: free, crowds: true },
    umbrellas: { takes: 36, paint: paintUmbrellas, place: free, crowds: true },
    snails: { takes: 46, paint: paintSnails, place: free, crowds: true },
  },
  river: {
    carp: { ...river(26, 14), paint: paintCarp },
  },
  banks: {
    yeti: { layer: 'hills', takes: 19, paint: paintYeti, place: (scene, start, takes) => scene.visitors.expects(scene, 'sky', start, start + takes) ? null : 0 },
  },
  sky: {
    bats: { layer: 'sky', takes: 34, paint: paintBats, place: (scene, start, takes, turn) => sky(scene, start, takes) === null ? null : beside(scene, turn, FLOCK[0].length * 2) },
  },
};

/* ---------- Terrace ---------- */

const WATCHMAN = ['.kkk..', 'kkkkk.', '.fff..', 'cccccc', 'cccccf', 'ccccc.', 'ccccc.', '.k.k..'];

/** The night watchman calls that everything is quiet. That is just the problem. */
function paintWatchman(p, scene, { time, takes }) {
  const { clock } = scene, dim = scene.dim(0, 0.25), { x: at, walks, right, since, rest } = stroll(time, takes, 142, 7), x = Math.round(at), y = FLOOR - 8 + stairs(x, 7, 12), shouts = 12.2, hit = shouts + 1.7;
  const { x: wx, y: wy } = scene.windows.reduce((best, pane) => Math.hypot(pane.x - 166, pane.y - 118) < Math.hypot(best.x - 166, best.y - 118) ? pane : best), stunned = since > hit && rest > 0;
  onstage(p, () => {
    const { sprite, rect, at: column } = facing(p, x, y + (stunned && since < hit + 0.5 ? 1 : 0), 6, right), swing = walks ? Math.floor(clock * 4) % 2 : 0;
    rect(-1, -3, 1, 11, dim(WOOD)), rect(-2, -4, 2, 3, dim(STEEL)), rect(-1, -5, 1, 1, dim(STEEL));
    sprite(0, 0, walks && swing ? [...WATCHMAN.slice(0, 7), '..kk..'] : WATCHMAN, tinted({ k: [44, 40, 58], f: SKIN, c: [72, 84, 124] }, dim));
    p.glow(column(6, 1), y + 6, 14, 0.55), rect(6, 4 + swing, 1, 1, dim(WOOD)), rect(5, 5 + swing, 3, 3, GLOW);
    if (since > 0.4 && since < 2.2 || since > 9.2 && since < 11) rect(4, 2, 3, 1, dim(GOLD)), rect(7, 1, 1, 3, dim(GOLD));   // his horn
  });
  // Somebody would like to sleep
  const wakes = ramp(since, shouts - 1, shouts - 0.4) - ramp(since, hit + 4, hit + 5);
  if (wakes > 0) p.faded(wakes, () => p.glow(wx + 1, wy + 2, 10, 0.6).rect(wx - 1, wy - 1, 5, 6, GLOW).sprite(wx, wy, ['.w.', 'www', 'fff', 'www'], tinted({ w: WHITE, f: SKIN }, dim)));
  const flies = (since - shouts - 0.9) / 0.8;
  if (flies > 0 && flies < 1) p.sprite(Math.round(wx + (x - wx) * flies), Math.round(wy + (y - 3 - wy) * flies ** 1.6 - Math.sin(flies * Math.PI) * 9), Math.floor(clock * 8) % 2 ? ['kk.', 'kk.', 'kkk'] : ['kkk', 'kk.', 'k..'], { k: dim([120, 74, 48]) });
  if (stunned) range(4, i => { const angle = clock * 5 + i * Math.PI / 2; p.faded((hit + 4 - since) * 2, () => p.rect(x + 2 + Math.cos(angle) * 5, y - 3 + Math.sin(angle) * 1.6, 1, 1, GOLD)); });
  call(p, scene, 'TUUUT!', x + 14, y - 12, since - 0.5, 1.7, { colour: GOLD });
  call(p, scene, 'HORCHT!', x, y - 13, since - 2.8, 2.4);
  call(p, scene, 'ALLES RUHT!', x, y - 13, since - 5.8, 2.8);
  call(p, scene, 'TUUUT!', x + 16, y - 18, since - 9.3, 1.7, { size: 2, colour: GOLD });
  call(p, scene, 'RUHE!', wx + 1, wy - 12, since - shouts, 2, { colour: [255, 170, 130] });
  call(p, scene, 'AUTSCH!', x, y - 14, since - hit, 2);
}

const CREATURE = ['.kkkkkk.', '.kkkkkk.', '.gkgggk.', 'bgegggeb', '.gggggg.', '.gkkkkg.', 'cccccccc', 'cccccccc', 'cccccccc', '.cccccc.', '.pp..pp.', '.pp..pp.', '.kk..kk.'];

/** Lightning strikes the tower, somebody has waited for that. And what comes out is afraid of thunderstorms. */
function paintCreature(p, scene, { time }) {
  const { clock, tick, top, planes: { corners }, windows } = scene, dim = scene.dim(0, 0.3), strikes = [2, 2.35, 3.1, 20], [tip, spire] = [135, SPIRES.zigbee[1]];
  strikes.forEach((begins, i) => {
    const age = time - begins, last = i === 3, column = last ? 104 : tip;
    if (age < 0 || age > 0.4) return;
    let x = column + (chance(i, 471) - 0.5) * 30;
    const from = 4 - top, to = last ? crest(column) : spire;
    range(Math.ceil((to - from) / 6), n => {
      const y = from + n * 6, next = y + 6 >= to ? column : x + (chance(i * 40 + n, 472) - 0.5) * 11 + (column - x) * 0.2;
      corners.line(x, y, next, Math.min(y + 6, to), [226, 238, 255]).line(x + 1, y, next + 1, Math.min(y + 6, to), WHITE);
      x = next;
    });
    corners.glow(column, to, 30, 0.8 - age * 2, [200, 220, 255]);
  });
  // The tower hums and boils
  const boils = ramp(time, 2, 2.6) - ramp(time, 12, 15);
  if (boils > 0) {
    const flicker = 0.55 + chance(tick, 473) * 0.45;
    windows.forEach(({ x, y, width, height }, i) => x < 150 && corners.faded(boils * (chance(tick + i, 474) > 0.25 ? 1 : 0.4), () => corners.rect(x, y, width, height, i % 3 ? SLIME : [214, 150, 255])));
    corners.glow(tip, 88, 34, boils * flicker * 0.5, SLIME);
    range(6, i => { const age = (clock * 0.5 + i / 6) % 1; corners.faded((1 - age) * boils, () => puff(corners, Math.round(tip + (i % 2 ? 12 : -13) + Math.sin(age * 6 + i) * 2), Math.round(84 - age * 22), 1 + Math.ceil(age * 2), i % 2 ? SLIME : [214, 150, 255])); });
  }
  call(p, scene, 'ES LEBT!', tip + 10, 62, time - 5, 3, { size: 2, colour: SLIME });
  const { here, x, down, walks, right } = guest(time, 9, 39.5, 146, false, 6, 8, 13), scared = time > 20 && time < 26, dry = ramp(time, 26, 26.8) * (1 - ramp(time, 35, 36)), step = walks ? Math.floor(clock * 3) % 2 : 0, y = FLOOR - 13 + down + (scared ? 3 : 0);
  if (!here) return;
  onstage(p, () => {
    const { sprite, rect } = facing(p, x + (scared ? tick % 2 : 0), y - step, 8, walks ? right : true), skin = dim([132, 190, 116]), coat = dim([86, 72, 102]);
    sprite(0, 0, step ? [...CREATURE.slice(0, 10), '..pppp..', '..pppp..', '..kkkk..'] : CREATURE, tinted({ k: [38, 36, 50], g: [132, 190, 116], b: STEEL, e: clock % 3 < 0.2 || scared ? [132, 190, 116] : WHITE, c: [86, 72, 102], p: [58, 56, 78] }, dim));
    if (scared) rect(0, 3, 2, 4, skin), rect(6, 3, 2, 4, skin);                    // hands on its eyes
    else if (!dry && (!walks || right)) rect(7, 6, 4, 2, coat), rect(11, 6, 2, 2, skin);
    else if (dry) {
      rect(7, 6, 3, 2, coat), rect(10, 5, 2, 2, skin), rect(10, -5, 1, 11, dim(STEEL));
      range(5, row => rect(10 - Math.round((row + 1) * 1.6 * dry), -9 + row, Math.round((row + 1) * 1.6 * dry) * 2 + 1, 1, dim(row % 2 ? [255, 190, 214] : [250, 120, 160])));
    }
  });
  call(p, scene, 'UAAAH!', x + 4, y - 14, time - 14.5, 2.6, { colour: SLIME });
  call(p, scene, 'MAMA!', x + 4, y - 12, time - 20.8, 2.4);
  if (dry === 1) love(p, x + 3, y - 12, time - 28), love(p, x + 9, y - 13, time - 30), tune(p, scene, x + 16, y - 6, 2, 2);
}

/** Whoever likes puddles does not mind the rain. The wind likes umbrellas. */
function paintUmbrellas(p, scene, { time, takes }) {
  const { clock } = scene, dim = scene.dim(0, 0.12);
  range(3, i => {
    const { here, x, down, walks, right } = guest(time, i * 1.3, takes - (2 - i) * 1.3, 156 - i * 17, false, 8, 7, 12), lifts = i === 1 ? ramp(time, 15, 19) - ramp(time, 23, 27) : 0;
    if (!here) return;
    const hop = walks || lifts ? 0 : Math.abs(Math.sin(clock * 3.4 + i * 1.1)), dx = Math.round(x + lifts * Math.sin((time - 15) * 0.8) * 12), y = Math.round(FLOOR - 6 + down - hop * 4 - lifts * 38), tones = [RED, GOLD, [86, 150, 214]], colour = dim(tones[i]), pale = dim(mix(tones[i], WHITE, 0.65)), turns = Math.floor(clock * (lifts ? 12 : 6)) % 2;
    p.within([[104, 40, 184, 110]], () => {
      const { sprite, rect } = facing(p, dx, y, 4, walks ? right : Math.floor(clock * 0.8 + i) % 2 === 0), kicks = Math.floor(clock * (lifts ? 7 : 5)) % 2;
      sprite(0, 0, WALKING[walks || lifts ? kicks : hop > 0.5 ? 0 : 1], tinted({ h: COATS[(i + 3) % 5], f: SKIN, j: COATS[(i + 1) % 5], p: i % 2 ? GOLD : RED }, dim));
      rect(4, -4, 1, 7, dim(STEEL));
      [1, 3, 4].forEach((half, row) => range(half * 2 + 1, n => rect(4 - half + n, -7 + row, 1, 1, (n + turns + row) % 2 ? pale : colour)));
    });
    // The puddle splashes at every landing
    if (!walks && !lifts && hop < 0.45) range(6, n => p.faded(0.9 - hop, () => p.dot(dx + 2 + (n - 2.5) * (1.4 + hop * 5), FLOOR - 1 - Math.sin(hop * 3) * (2 + n % 2 * 2), [206, 226, 250])));
    if (i === 1) call(p, scene, 'HUIII!', dx + 2, y - 16, time - 16.5, 3), call(p, scene, 'NOCHMAL!', dx + 2, y - 16, time - 27.6, 2.4);
  });
  if (time > 7 && time < takes - 9) tune(p, scene, 170, FLOOR - 14, 2, 2);
}

const SNAIL = ['.sss..e.', 'sttts.e.', 'ststsbb.', '.bbbbbb.'], TRACK = [113, 156], RACERS = [RED, [92, 142, 200], [150, 190, 80]];

/** The great race on the balustrade. The last one has thought of something. */
function paintSnails(p, scene, { time, takes }) {
  const { clock } = scene, dim = scene.dim(0, 0.15), [from, to] = TRACK, seen = shown(time, takes, 1.5), starts = 6, burst = 26, ends = 29, line = FLOOR - 4, won = time > ends;
  p.faded(seen, () => {
    // Finishing line with a flag
    range(9, row => p.rect(to + 9, FLOOR - 1 - row, 1, 1, dim(row % 2 ? WHITE : INK)));
    range(12, i => p.rect(to + 10 + i % 4, FLOOR - 10 + (i >> 2) + Math.round(Math.sin(clock * 4 + i % 4) * 0.6), 1, 1, dim((i + (i >> 2)) % 2 ? WHITE : INK)));
    RACERS.forEach((tone, i) => {
      const crawl = Math.max(0, time - starts), last = i === 2, way = last ? Math.min(0.12, crawl * 0.006) + ramp(time, burst, ends) * 0.95 : Math.min(0.9, crawl * (0.0235 + i * 0.003 + Math.sin(crawl * 0.7 + i * 2) * 0.0012)), x = Math.round(from + (2 - i) * 1.5 + way * (to - from)), fast = last && time > burst && time < ends;
      const y = line - (last && won ? Math.round(Math.abs(Math.sin(clock * 5)) * 3) : 0);
      p.sprite(x, y, i === 0 && time > 20 ? ['.sss....', 'sttts...', 'ststsbbe', '.bbbbbb.'] : SNAIL, tinted({ s: tone, t: mix(tone, WHITE, 0.45), b: [222, 190, 140], e: INK }, dim));
      if (last && time > 14) p.rect(x - 2, y - 1, 5, 2, dim(STEEL)).rect(x + 3, y - 1, 1, 2, dim(RED));       // a rocket on its back
      if (fast) range(16, n => { const age = chance(n + scene.tick, 481); p.faded(1 - age, () => puff(p, Math.round(x - 3 - age * 14), Math.round(y - 1 + (chance(n, 482) - 0.5) * 4 * age), 1 + Math.round(age * 2), age < 0.35 ? [255, 214, 92] : age < 0.6 ? [255, 130, 60] : scene.steam(0.6))); });
      if (last && won) range(10, n => { const age = (time - ends) * 0.8 + chance(n, 483) * 0.4; p.faded(1.6 - age, () => p.dot(x + 4 + (chance(n, 484) - 0.5) * 24 * age, y - 4 - Math.sin(Math.min(age, 1.6) * 2) * 9 * chance(n, 485), [RED, GOLD, WHITE][n % 3])); });
      if (i === 0) call(p, scene, 'ZZZ', x + 6, y - 9, time - 20.5, 4);
    });
  });
  call(p, scene, 'LOS!', from + 6, FLOOR - 16, time - starts + 0.4, 1.8);
  call(p, scene, 'ZISCH!', to - 22, FLOOR - 17, time - burst - 0.5, 2, { size: 2, colour: [255, 214, 92] });
  call(p, scene, 'GEWONNEN!', to + 2, FLOOR - 22, time - ends - 1.6, 4, { colour: [190, 255, 160] });
}

/* ---------- River ---------- */

const CARP = ['..oooo..', '.oooooo.', 'dwkddwkd', 'oooooooo', '.oorroo.', '.olrrlo.', '.ollllo.', '.ollllo.'];

/** There are fish who do not like to get wet. */
function paintCarp(p, scene, { x: start, time, takes }) {
  const { clock, top } = scene, dim = scene.dim(0.5), line = top + WATER + BANK, dives = takes - 3.5, up = ramp(time, 1, 2.6) - ramp(time, dives, dives + 0.8), x = start + 4, high = Math.round(up * 7 + (up === 1 ? Math.sin(clock * 1.5) * 0.7 : 0)), opens = ramp(time, 8, 8.6) - ramp(time, dives - 0.4, dives), sings = opens === 1;
  if (high > 0) afloat(p, scene, { x, line, width: 8, height: high, right: true, wake: false }, ({ sprite, rect }) => p.within([[0, 0, scene.width, line]], () => {
    if (time > 7) {
      rect(8, high - 11, 1, 10, dim(STEEL));
      [2, 4, 6].forEach((half, row) => { const wide = Math.max(0, Math.round(half * opens)); rect(8 - wide, high - 14 + row, wide * 2 + 1, 1, dim(row === 1 ? WHITE : [92, 150, 220])); });
      rect(7, high - 4, 2, 2, dim([226, 120, 60]));
    }
    sprite(0, 0, sings ? CARP.map((row, i) => i === 2 ? 'owkoowko' : row) : CARP, tinted({ o: [240, 144, 70], d: [170, 84, 44], w: WHITE, k: INK, r: sings && Math.floor(clock * 3) % 2 ? [240, 144, 70] : [150, 50, 56], l: [252, 220, 170] }, dim));
  }));
  splash(p, scene, x + 4, line, time - 1), splash(p, scene, x + 4, line, time - dives - 0.5, 1.6);
  shout(p, scene, 'IGITT!', x + 4, line - 18, time - 3.4, 1.8);
  shout(p, scene, 'NASS!', x + 4, line - 18, time - 5.4, 1.7);
  if (sings) tune(p, scene, x + 14, line - 10, 2, 2);
}

/* ---------- Hills and sky ---------- */

const YETI = ['..wwww...', '.wwbbbw..', '.wwkbkw..', 'swwbbbw..', 'srrrrrr..', 'swwwwww..', 'swwwwwwbb', 'swwwwww..', '.swwwww..', '.sww.ww..', '.sw...ww.'];

/** Nobody has ever seen a yeti, except on skis. */
function paintYeti(p, scene, { time, takes, turn }) {
  const { left, width, clock } = scene, right = turn % 2 === 0, dim = scene.dim(0.1, 0.25), edge = right ? -left - 16 : width - left + 16, goal = right ? width - left + 16 : -left - 16, x = Math.round(edge + (goal - edge) * clamp(time / takes)), jumps = [[MILL.x, 40, 36], [56, 26, 22]];
  const high = jumps.reduce((sum, [at, half, rows]) => sum + (Math.abs(x - at) < half ? Math.cos((x - at) / half * Math.PI / 2) * rows : 0), 0), foot = Math.round(crest(clamp(x, -left, width - left)) - high), { sprite, rect } = facing(p, x - 4, foot - 12, 9, right), flies = high > 3;
  sprite(0, flies ? 1 : 0, YETI, tinted({ w: [240, 246, 255], s: [160, 180, 216], b: [122, 160, 214], k: INK, r: RED }, dim));
  rect(-3, flies ? 11 : 12, 15, 1, dim(WOOD)), rect(12, flies ? 10 : 11, 1, 1, dim(WOOD)), rect(8, 5, 1, flies ? 5 : 7, dim(STEEL));
  rect(-3, 4 + Math.floor(clock * 6) % 2, 3, 1, dim(RED)), rect(-5, 4 + Math.floor(clock * 6 + 1) % 2, 2, 1, dim(RED));
  if (!flies) range(12, i => { const age = chance(i + scene.tick, 491); p.faded(1 - age, () => rect(-4 - Math.round(age * 12), 12 - Math.round(Math.sin(age * 2.6) * 6 * chance(i, 492)), 2, 1, WHITE)); });
  const cries = (goal - edge) / takes, over = at => time - (at - edge) / cries + 0.6;
  call(p, scene, 'JUHU!', MILL.x, crest(MILL.x) - 62, over(MILL.x), 2.2);
  call(p, scene, 'HUI!', 56, crest(56) - 48, over(56), 1.8);
}

const FLOCK = ['#.........#.#.........#', '##.......#####.......##', '####.....#####.....####', '######..#######..######', '#######################', '#######################', '.#####.#########.#####.', '..###...#######...###..', '...#.....#####.....#...', '...........#...........'];
const SWARM = FLOCK.flatMap((row, y) => [...row].flatMap((cell, x) => cell === '#' ? [[x - 11, y - 4]] : []));

/** All bats of the castle fly out, and for a while they are a single one. */
function paintBats(p, scene, { x: place, time, takes }) {
  const { left, top, clock, colours, state } = scene, x = place + FLOCK[0].length, above = Math.abs(x - left - MIDDLE) < 100, y = Math.max(scene.clearance(x, 26) + 20, top + (above ? 6 : 50)), tone = mix(mix(colours.sky0, INK, 0.75), [148, 128, 198], state.night * 0.65), wings = Math.sin(clock * 3.4);
  SWARM.forEach(([dx, dy], i) => {
    const out = clamp((time - 1 - chance(i, 501) * 5) / 4.5), away = clamp((time - takes + 9 + chance(i, 502) * 3) / 6), angle = chance(i, 503) * Math.PI * 2;
    if (!out || away === 1) return;
    const near = out * out * (3 - 2 * out), gone = away * away, spiral = (1 - near) * 34, fx = left + MIDDLE - 16 + (x + dx * 2 - left - MIDDLE + 16) * near + Math.cos(angle + near * 7) * spiral + Math.cos(angle) * gone * 190, fy = top + 74 + (y + dy * 2 + Math.abs(dx) * wings * 0.55 - top - 74) * near + Math.sin(angle + near * 7) * spiral * 0.6 - gone * 70 + Math.sin(angle) * gone * 50;
    const flaps = Math.floor(clock * 7 + chance(i, 504) * 6) % 2, column = Math.round(fx), row = Math.round(fy);
    if (row < scene.clearance(column, 3)) return;
    p.faded(clamp(out * 5) * clamp((1 - away) * 3), () => near === 1 && !gone ? p.rect(column, row, 2, 2 + flaps, tone) : p.sprite(column - 1, row, flaps ? ['b.b', '.b.'] : ['.b.', 'b.b'], { b: tone }));
  });
  // It has a look around and winks
  const seen = ramp(time, 11.5, 12) * (1 - ramp(time, takes - 9.6, takes - 9.2));
  if (seen) p.faded(seen, () => [-1, 1].forEach(side => p.rect(x + side * 4 - 1, y - 3 + (side > 0 && time > 18 && time < 18.6 ? 1 : 0), 3, side > 0 && time > 18 && time < 18.6 ? 1 : 3, [255, 226, 110]).rect(x + side * 4 + Math.round(Math.sin(time)), y - 2, 1, 1, INK).rect(x + side * 2, y + 4, 1, 2, WHITE)));
  shout(p, scene, 'BUH!', x, y + (above ? -26 : 26), time - 14, 2.4, { size: 2, colour: [214, 180, 255] });
}
