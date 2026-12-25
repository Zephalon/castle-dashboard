// Two bows to the cinema of the eighties, small scenes: a board without wheels, a guitar that is too loud, and a hungry ghost with those who catch it. See moments.js for how the scenes take turns, cinema.js has the great events.
import { BOARD, BOY, GOLD, HAIR, STEEL, WOOD, board, burst, chap, dizzy, ghost, guard, proton } from './cast.js';
import { flame } from './fire.js';
import { GLOW, INK, WHITE, clamp, facing, puff, ramp, range, tinted } from './pixels.js';
import { call, guest, onstage, shown, tune, whole } from './stages.js';
import { FLOOR } from './watch.js';

const PATH = 159, WALL = 110;                             // row of the path in the village, and the column where it disappears behind the terrace
const WIDE = { place: whole, crowds: 214 };               // the guard goes to the other side, see watch.js
const SLIME = [120, 214, 92];
const CREW = [{ hair: HAIR[2] }, { hair: HAIR[0] }];

/** Stage -> scenes, see `STAGES` in moments.js. */
export const FILMS = {
  terrace: {
    hoverboard: { takes: 40, paint: paintHoverboard, ...WIDE },
    guitar: { takes: 42, paint: paintGuitar, ...WIDE },
    trap: { takes: 44, paint: paintTrap, ...WIDE },
  },
  banks: {
    wagon: { layer: 'path', takes: 40, paint: paintWagon, place: ({ left }) => left < -20 ? null : 0 },
  },
};

/* ---------- The board without wheels ---------- */

/** The boy shows what it can do. The guard wants to have a go, too, and it has a mind of its own. */
function paintHoverboard(p, scene, { time, takes }) {
  const { clock } = scene, rides = [6, 17], tries = 21, flies = 23.6, lands = 29, home = 134, dim = scene.dim(0, 0.6);
  const boy = guest(time, 0, takes, home, false, 10), rider = guest(time, 11, takes - 2, 172, true, 16), way = clamp((time - rides[0]) / (rides[1] - rides[0])), glides = way > 0 && way < 1;
  const swing = angle => home + 14 - Math.cos(angle) * 14 + Math.sin(angle / 2) ** 2 * 12, angle = way * Math.PI * 6, x = glides ? swing(angle) : boy.x, hop = glides ? Math.max(0, Math.sin(way * Math.PI * 10)) ** 2 * 11 : 0;
  onstage(p, () => {
    if (boy.here) {
      const forth = Math.sin(angle) >= 0;
      if (glides) range(7, i => p.faded(0.5 - i * 0.07, () => p.rect(x + (forth ? -4 - i * 3 : 6 + i * 3), FLOOR - 2 - hop, 2, 1, BOARD))), board(p, scene, x - 1, FLOOR - 3 - hop);
      else if (time < 5 || time > 35) facing(p, boy.x, FLOOR - 7 + boy.down, 5, boy.right).rect(4, 1, 1, 7, dim(BOARD));
      else if (time < tries - 1.6 || time > lands + 3) board(p, scene, time < rides[0] ? 144 : time < tries ? 144 + ramp(time, 18, 19) * 12 : 144, FLOOR - 3);
      chap(p, scene, { ...boy, x, right: glides ? forth : boy.walks ? boy.right : true }, { ...BOY, lift: glides ? 4 + hop : 0, cheers: glides && hop > 5 });
    }
    // Now the guard
    const on = time > tries && time < flies, air = clamp((time - flies) / (lands - flies)), falls = ramp(air, 0.62, 1);
    if (time > tries - 1.6 && time < tries) board(p, scene, 156, FLOOR - 3);
    if (on) board(p, scene, 156 + Math.sin(clock * 11) * 1.5, FLOOR - 3), guard(p, scene, { x: 158 + Math.sin(clock * 11), right: Math.floor(clock * 4) % 2 > 0 }, { hop: 4 });
    else if (air > 0 && air < 1) {
      const turn = air * Math.PI * 5, up = ramp(air, 0, 0.5) * 58, gx = 156 + Math.sin(turn) * 26 * (1 - falls), gy = up * (1 - falls ** 2);
      board(p, scene, 152 + Math.sin(turn) * 26 * (1 - falls), FLOOR - 3 - up + Math.min(up, falls * 30));
      range(8, i => { const old = turn - i * 0.16; if (air < 0.62 && old > 0) p.faded(0.6 - i * 0.07, () => p.rect(156 + Math.sin(old) * 26, FLOOR - 2 - Math.max(0, up - i * 3), 2, 1, BOARD)); });
      guard(p, scene, { x: gx + 2, right: Math.cos(turn) > 0 }, { hop: 4 + gy });
    } else if (time > lands && time < lands + 4.4) {
      guard(p, scene, { x: 158 }, { flat: true });
      dizzy(p, scene, 164, FLOOR - 7);
      if (time < lands + 3) board(p, scene, 152 - ramp(time, lands, lands + 3) * 8, FLOOR - 3 - (1 - ramp(time, lands, lands + 3)) * 28);
    } else if (rider.here) guard(p, scene, { ...rider, x: time > lands && !rider.walks ? 158 + ramp(time, lands + 4.4, lands + 6) * 14 : rider.x - ramp(time, tries - 1.6, tries) * (time < tries ? 14 : 0), right: rider.walks && rider.right });
  });
  burst(p, 161, FLOOR - 1, time - lands, [[214, 200, 180], WHITE], 20, 14, 1);
}

/* ---------- The guitar ---------- */

const GUITAR = ['.....nk', 'rr..n..', 'rrrn...', 'rwrr...', '.rr....'], PASTEL = [[255, 170, 196], [150, 214, 230], [246, 222, 130], [176, 224, 160]];

/** The ball was so nice. Then he plays what nobody will understand for another thirty years. */
function paintGuitar(p, scene, { time, takes }) {
  const { clock } = scene, dim = scene.dim(0, 0.55), wild = time > 17 && time < 27, bang = 27, quiet = time > bang && time < 33, party = time > 33 && time < takes - 5, plays = time > 5 && time < bang || party, boy = guest(time, 0, takes - 0.4, 150, false, 13), stage = shown(time, takes, 1.6);
  onstage(p, () => {
    // The loudspeaker, afterwards it is only a black one
    p.faded(stage, () => {
      const jumps = wild ? Math.floor(clock * 9) % 2 : 0, burnt = time > bang;
      p.rect(163, FLOOR - 11 - jumps, 12, 11, dim(burnt ? [44, 40, 46] : [58, 52, 72])).rect(164, FLOOR - 10 - jumps, 10, 7, dim(burnt ? INK : [120, 104, 88]));
      if (!burnt) p.blob(169, FLOOR - 7 - jumps, 2 + (plays ? Math.floor(clock * 6) % 2 : 0), [[84, 78, 96], [52, 46, 62], INK].map(dim)).rect(165, FLOOR - 2 - jumps, 1, 1, [255, 80, 70]).rect(167, FLOOR - 2 - jumps, 1, 1, [120, 255, 140]);
      else p.line(165, FLOOR - 10, 169, FLOOR - 5, dim([96, 88, 96])).line(173, FLOOR - 9, 169, FLOOR - 5, dim([96, 88, 96])), range(3, i => puff(p, 167 + Math.sin(clock + i * 2) * 2, FLOOR - 14 - (clock * 6 + i * 6) % 18, 2 + i % 2, scene.steam(0.45)));
    });
    [112, 121, 130, 139].forEach((goal, i) => {
      const who = guest(time, 0.6 + i * 0.5, takes - 0.4 - (3 - i) * 0.4, goal, false, 14), dances = !who.walks && time > 5 && (time < 17 || party), beat = Math.floor(clock * 3) % 2;
      if (!who.here) return;
      chap(p, scene, { ...who, x: who.x + (dances ? (i % 2 ? -1 : 1) * beat * 2 : 0), right: who.walks ? who.right : dances ? (i % 2 === 0) === (Math.floor(clock * 1.5) % 2 === 0) : true }, { hair: HAIR[(i + 1) % 4], coat: PASTEL[i], trousers: i % 2 ? [70, 66, 90] : PASTEL[i], lift: dances ? beat * (party ? 3 : 1) : 0, cheers: party && beat > 0, blown: wild || quiet });
    });
    if (!boy.here) return;
    const knees = wild && time > 21, x = boy.x + (wild ? Math.sin(time * 2.2) * 5 : 0), hop = wild && !knees ? Math.abs(Math.sin(clock * 8)) * 5 : plays && !wild ? Math.floor(clock * 4) % 2 : 0;
    chap(p, scene, { ...boy, x, down: boy.down + (knees ? 2 : 0), right: boy.walks ? boy.right : quiet || !wild || Math.floor(clock * 2) % 2 === 0 }, { ...BOY, lift: hop });
    if (time > 3) facing(p, Math.round(x) - 1, Math.round(FLOOR - (knees ? 5 : 6) + boy.down - hop), 7, true).sprite(0, wild && !knees ? -4 : 0, GUITAR, tinted({ r: [214, 42, 50], w: WHITE, n: WOOD, k: INK }, dim));
  });
  if (plays) tune(p, scene, 150, FLOOR - 12, -2), tune(p, scene, 170, FLOOR - 16, 2);
  if (wild) range(4, i => { const age = (clock * 1.6 + i / 4) % 1; p.faded((1 - age) * 0.7, () => range(9, n => { const angle = Math.PI + (n - 4) * 0.2; p.rect(162 + Math.cos(angle) * (4 + age * 46), FLOOR - 7 + Math.sin(angle) * (4 + age * 46), 1, 2, [255, 226, 130]); })); });
  if (time > bang && time < bang + 1.4) p.glow(169, FLOOR - 8, 30, 1.4 - (time - bang), [255, 190, 110]);
  burst(p, 169, FLOOR - 7, time - bang, [GOLD, [255, 130, 60], WHITE, [90, 84, 96]], 50, 34, 2);
  range(3, i => { const age = time - bang - i * 0.15; if (age > 0 && age < 2) flame(p, scene, 165 + i * 4, FLOOR - 10, 4, 6 * (1 - age / 2), 660 + i); });
}

/* ---------- The hungry ghost ---------- */

const FOOD = [['.rr.', 'wwww', 'wppw'], ['.g..', 'rrr.', '.r..'], ['bbbb', 'rrrr', 'bbbb'], ['.ww.', 'oooo', 'oooo']], BITES = [6, 7.6, 9.2, 10.6], TRAP = 154;

/** It eats up the whole buffet. Two in overalls have the right tool for that. */
function paintTrap(p, scene, { time, takes }) {
  const { clock } = scene, dim = scene.dim(0, 0.5), table = 165, dives = [15, 17.2], caught = 19, opens = 27, gone = 30.4, held = time > caught && time < gone;
  const eaten = BITES.filter(at => time > at).length, dive = clamp((time - dives[0]) / (dives[1] - dives[0])), sucked = ramp(time, opens + 0.6, gone), pulls = held ? 1 - sucked : 0;
  const gx = (time < BITES[3] + 0.6 ? 190 - ramp(time, 1.6, 4.6) * (20 - eaten * 3) : 177) - Math.sin(dive * Math.PI) * 36 + Math.sin(clock * (held ? 9 : 1.4)) * (held ? 2 : 3) * (1 - sucked) + (TRAP + 3 - 177) * Math.max(ramp(time, 23, 26), sucked), gy = FLOOR - 18 + Math.sin(clock * 2.1) * 2 + Math.sin(dive * Math.PI) * 10 - ramp(time, caught, 22) * 12 + sucked * 27;
  const crew = [guest(time, 7.6, takes, 129, false, 12), guest(time, 6.4, takes - 0.8, 142, false, 12)], slid = ramp(time, 23.4, 25), thrown = time > 23.4 && time < 37;
  onstage(p, () => {
    p.faded(shown(time, takes, 1.6), () => {
      p.rect(table - 1, FLOOR - 7, 24, 2, dim(WHITE)).rect(table, FLOOR - 5, 22, 2, dim([224, 226, 238])).rect(table + 1, FLOOR - 3, 1, 3, dim(WOOD)).rect(table + 20, FLOOR - 3, 1, 3, dim(WOOD));
      range(6, i => p.rect(table + i * 4, FLOOR - 5 + i % 2, 2, 1, dim([214, 72, 72])));
      FOOD.forEach((rows, i) => { if (i >= eaten) p.sprite(table + 1 + i * 6, FLOOR - 10, rows, tinted({ r: [222, 74, 66], w: [252, 240, 222], p: [240, 150, 180], g: [96, 170, 84], b: [226, 168, 92], o: [240, 176, 70] }, dim)); });
    });
    BITES.forEach((at, i) => burst(p, table + 3 + i * 6, FLOOR - 9, time - at, [[252, 240, 222], [226, 168, 92], [222, 74, 66]], 12, 8, 0.8));
    if (thrown) {
      const tx = Math.round(144 + (TRAP - 144) * slid), open = time > opens && time < gone;
      p.line(134, FLOOR - 2, tx, FLOOR - 1, dim(INK));
      if (open) range(26, row => p.faded(0.7 - row * 0.022, () => p.rect(tx + 3 - 2 - row * 0.34, FLOOR - 4 - row, 5 + row * 0.68, 1, row % 3 ? [255, 250, 210] : [200, 220, 255]))), p.glow(tx + 3, FLOOR - 8, 24, 0.6, [220, 230, 255]);
      p.rect(tx, FLOOR - 3, 8, 3, dim([52, 48, 60])).rect(tx, FLOOR - 3, 8, 1, dim(GOLD)).rect(tx + 2, FLOOR - 3, 1, 1, dim(INK)).rect(tx + 5, FLOOR - 3, 1, 1, dim(INK));
      if (open) p.rect(tx - 1, FLOOR - 6, 1, 3, dim(GOLD)).rect(tx + 8, FLOOR - 6, 1, 3, dim(GOLD));
      if (time > gone) p.rect(tx + 7, FLOOR - 2, 1, 1, Math.floor(clock * 4) % 2 ? [255, 60, 50] : INK), range(3, i => { const age = (clock * 0.7 + i / 3) % 1; p.faded((1 - age) * 0.6, () => puff(p, Math.round(tx + 3 + Math.sin(age * 5 + i) * 2), Math.round(FLOOR - 5 - age * 14), 1 + Math.round(age * 2), SLIME)); });
    }
    const size = (1 + eaten * 0.12) * (1 - sucked);
    if (time > 1.4 && size > 0.12) p.faded(ramp(time, 1.4, 3), () => ghost(p, scene, gx, gy, size, { right: dive > 0.5, eats: time > 4.8 && time < 11.4 || dive > 0 && dive < 1, scared: held }));
    crew.forEach((who, i) => {
      if (!who.here) return;
      const aims = !who.walks && time > 12.6 && time < gone, slimed = i === 1 && time > dives[0] + 0.9, tip = chap(p, scene, { ...who, right: who.walks ? who.right : true }, { ...CREW[i], pack: true, aims: aims ? 0.45 : undefined, cheers: time > gone + 0.8 && time < gone + 4 && Math.floor(clock * 4) % 2 > 0, goo: slimed ? 0.7 : 0, slime: SLIME });
      if (tip && pulls) proton(p, scene, tip, [gx + (i ? -3 : 3), gy + 2], i);
    });
    // The rays tie it up
    if (pulls) range(18, i => { const angle = i * 0.349 + clock * 6; p.rect(gx + Math.cos(angle) * 11 * size, gy + 1 + Math.sin(angle) * 6 * size, 1, 1, i % 3 ? [255, 170, 80] : [130, 180, 255]); });
  });
  burst(p, 144, FLOOR - 6, time - dives[0] - 0.9, [SLIME, [170, 240, 130], [80, 160, 70]], 34, 20, 1.4);
  if (time > gone && time < gone + 0.5) p.glow(TRAP + 3, FLOOR - 3, 26, 0.9, [220, 230, 255]);
  call(p, scene, 'RÜLPS!', 177, FLOOR - 32, time - 11.8, 2, { colour: [170, 240, 130] });
}

/* ---------- Its hunters on the road ---------- */

const WAGON = ['........b..ss..b..........', '......wwwwwwwwwwwwww......', '..r..wggwggggwggggwgw.....', '.rrwwwggwggggwggggwggwww..', 'rrwwwwwwwwwwwwwwwwwwwwwwwl', 'rwwwwwwwwwwwwwwwwwwwwwwwwl', 'rrrkkkkrrrrrrrrrrkkkkrrrrk', '..kkookkddddddddkkookkddd.', '..kkookk........kkookk....', '...kkkk..........kkkk.....'];

/** At first they chase the ghost. It seems to like the car. */
function paintWagon(p, scene, { time, takes }) {
  const { left, clock, state } = scene, dim = scene.distant(0.15, 0.4), from = Math.max(-left, -100) - 34, turn = 18, comes = time < turn, x = Math.round(comes ? from + (time - 1) * 17 : WALL + 8 - (time - turn - 1) * 17), blue = Math.floor(clock * 6) % 2;
  p.within([[-left, 118, left + WALL, 46]], () => p.faded(shown(time, takes), () => {
    const bumps = Math.floor(clock * 7) % 3 === 0 ? 1 : 0, y = PATH - 9 - bumps, { sprite, at } = facing(p, x, y, 26, comes);
    sprite(0, 0, WAGON, tinted({ w: [244, 242, 236], r: [206, 48, 44], g: [70, 88, 112], s: STEEL, b: [70, 130, 255], l: GLOW, k: INK, o: [214, 214, 222], d: [46, 42, 54] }, dim));
    p.glow(at(blue ? 8 : 15, 1), y, 12, 0.75, [90, 150, 255]).rect(at(blue ? 8 : 15, 1), y, 1, 1, [190, 220, 255]);
    if (state.night > 0.2) p.glow(at(26, 1), y + 5, 13, 0.6);
    range(3, i => { const age = (clock * 1.3 + i / 3) % 1; p.faded((1 - age) * 0.5, () => puff(p, at(-3 - Math.round(age * 9), 2), PATH - 2 - Math.round(age * 3), 1 + Math.round(age * 2), scene.steam(0.6))); });
    if (comes) ghost(p, scene, x + 44 + Math.sin(clock * 2) * 3, PATH - 12 + Math.sin(clock * 5) * 2, 1, { right: true, scared: true });
    else {
      // Somebody else is driving now
      p.rect(at(17, 4), y + 2, 4, 2, SLIME).rect(at(19, 1), y + 2, 1, 1, INK), p.glow(at(18, 2), y + 3, 6, 0.5, SLIME);
      range(3, i => { const lift = Math.floor(clock * 6 + i) % 2; chap(p, scene, { x: x + 34 + i * 9, right: false, walks: true }, { ...CREW[i % 2], pack: true, cheers: i === 0, lift: FLOOR - PATH + lift }); });
    }
  }));
  if (x > 4 - left && x < WALL - 20) call(p, scene, 'TATÜ TATA!', x + 13, PATH - 24, time - 4, 3, { colour: [150, 196, 255] });
}
