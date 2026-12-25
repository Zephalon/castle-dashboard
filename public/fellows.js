// The road goes ever on, small scenes: a black rider, a birthday, nine on their way, a door with a riddle, a bet and somebody with his treasure. See moments.js for how the scenes take turns, quest.js has the great events.
import { DWARF, ELF, GOLD, GREY, HAIR, SMALL, STEEL, WOOD, burst, chap, creeper, halfling, mount, pupil } from './cast.js';
import { WATER } from './castle.js';
import { FIRE, flame } from './fire.js';
import { SPARKS } from './guests.js';
import { GLOW, INK, WHITE, chance, clamp, facing, lamp, puff, ramp, range, tinted } from './pixels.js';
import { call, guest, onstage, river, shown, whole } from './stages.js';
import { BANK, afloat, splash } from './water.js';
import { FLOOR } from './watch.js';

const PATH = 159, WALL = 110;                             // row of the path in the village, and the column where it disappears behind the terrace
const WIDE = { place: whole, crowds: 214 };               // the guard goes to the other side, see watch.js
const MOON = [170, 214, 255];

/** Stage -> scenes, see `STAGES` in moments.js. */
export const FELLOWS = {
  terrace: {
    rider: { takes: 42, paint: paintRider, ...WIDE },
    birthday: { takes: 46, paint: paintBirthday, ...WIDE },
    moondoor: { takes: 44, paint: paintMoondoor, ...WIDE },
    contest: { takes: 36, paint: paintContest, ...WIDE },
  },
  river: {
    treasure: { ...river(40, 44), paint: paintTreasure },
  },
  banks: {
    nine: { layer: 'path', takes: 48, paint: paintNine, place: ({ left }) => left < -20 ? null : 0 },
  },
};

/* ---------- The black rider ---------- */

/** He sniffs, they do not dare to breathe. Luckily his horse is hungry. */
function paintRider(p, scene, { time, takes }) {
  const { clock } = scene, dim = scene.dim(0, 0.55), bush = 126, throws = 22.6, lands = 24, bolts = 24.8, comes = guest(time, 5, 99, 146, true, 11, 15, 14), leaves = guest(time, -99, takes - 6, 146, true, 26, 15, 14), horse = time < bolts ? comes : { ...leaves, x: Math.min(292, 146 + Math.max(0, time - bolts) ** 1.5 * 9), walks: true, right: true };
  const sniffs = time > 13 && time < 21.4, bows = sniffs ? Math.max(0, Math.sin((time - 13) * 1.5)) : 0, rests = !horse.walks, shakes = rests && time < bolts ? Math.floor(clock * 9) % 2 : 0;
  onstage(p, () => {
    // They run, and duck behind the bush
    [0, 1, 2].forEach(i => {
      const goal = bush - 3 + i * 5, who = guest(time, 0.4 + i * 0.35, takes - i * 0.5, goal, false, 14, 5, 8), hidden = time > 6 && time < 27, peeks = time > 8 && time < 12.4 || time > 21.6;
      if (who.here) halfling(p, scene, { ...who, x: who.x + (hidden ? shakes : 0), right: who.walks ? who.right : true }, { ...SMALL[i], lift: hidden ? peeks ? 4 : -1 : time > 28 && time < 33 ? 4 + Math.floor(clock * 6 + i) % 2 * 2 : 0, cheers: time > 28 && time < 33 });
    });
    p.faded(shown(time, takes, 1.4), () => [[3, 4, 5], [-5, 3, 4], [11, 3, 4]].forEach(([dx, up, radius], i) => p.blob(bush + dx + (time < 27 ? shakes : 0), FLOOR - up, radius, (i ? [[118, 168, 88], [72, 126, 70], [44, 86, 58]] : [[128, 178, 92], [82, 136, 74], [48, 92, 60]]).map(dim))));
    if (time > 5 && horse.x < 291) {
      if (rests) p.faded(0.35, () => range(9, i => p.rect(horse.x - 2 + chance(i, 701) * 18, FLOOR - 1 - chance(i, 702) * 4 + Math.sin(clock + i), 3, 1, [150, 160, 196])));
      mount(p, scene, horse, { horse: [92, 84, 106], robe: [38, 34, 50], hood: true, gallops: time > bolts, bows, grazes: bows > 0.3 });
      if (time > 14 && bows > 0.4) range(3, i => { const age = (clock * 1.4 + i / 3) % 1; p.faded(1 - age, () => p.rect(horse.x + 2 - (1 - age) * 9, FLOOR - 9 + (i - 1) * 2, 2, 1, WHITE)); });
    }
    // A carrot flies over his head
    const flight = clamp((time - throws) / (lands - throws)), cx = flight < 1 ? 132 + flight * 48 : horse.x + 20 + Math.abs(Math.sin(clock * 5)) * 2, cy = flight < 1 ? FLOOR - 8 - Math.sin(flight * Math.PI) * 30 : FLOOR - 3 - Math.abs(Math.sin(clock * 7)) * 3;
    if (flight > 0 && cx < 288) p.rect(cx, cy, 4, 2, dim([244, 138, 52])).rect(cx - 2, cy - 1, 2, 2, dim([110, 190, 90]));
  });
  call(p, scene, 'SCHNÜFF!', 150, FLOOR - 27, time - 14.6, 2.2, { colour: [190, 196, 226] });
}

/* ---------- The birthday ---------- */

/** The two youngest guests have found the biggest rocket. It turns out to be a dragon, and the host uses the chance. */
function paintBirthday(p, scene, { time, takes }) {
  const { clock } = scene, dim = scene.dim(0, 0.55), stage = shown(time, takes, 1.6), lit = 13, starts = 16.4, bursts = 25, vanishes = 32, way = clamp((time - starts) / (bursts - starts)), tones = [[255, 226, 110], [255, 150, 60], [236, 70, 56], [130, 220, 120]];
  const flies = when => { const t = clamp(when); return [150 + Math.sin(t * 9.5) * 62 + t * 30, FLOOR - 10 - Math.sin(clamp(t * 1.4) * Math.PI / 2) * 62 + Math.sin(t * 13) * 13]; };
  onstage(p, () => {
    // Table, cake and coloured lamps
    p.faded(stage, () => {
      range(8, i => { const x = 118 + i * 9, y = FLOOR - 21 + Math.round(Math.sin(i / 7 * Math.PI) * 4); p.rect(x, y, 9, 1, dim([80, 72, 84])), lamp(p, x + 4, y + 1, SPARKS[i % 5]); });
      p.rect(117, FLOOR - 21, 1, 21, dim(WOOD)).rect(190, FLOOR - 21, 1, 21, dim(WOOD)).rect(154, FLOOR - 6, 18, 2, dim(WHITE)).rect(156, FLOOR - 4, 1, 4, dim(WOOD)).rect(169, FLOOR - 4, 1, 4, dim(WOOD));
      p.rect(158, FLOOR - 10, 10, 4, dim([250, 220, 232])).rect(160, FLOOR - 13, 6, 3, dim([244, 160, 190])).rect(158, FLOOR - 8, 10, 1, dim([236, 120, 160]));
      range(3, i => p.rect(160 + i * 2, FLOOR - 15, 1, 2, dim(WHITE)).dot(160 + i * 2, FLOOR - 16 - Math.floor(clock * 5 + i) % 2, GLOW));
    });
    [121, 128, 176, 183].forEach((goal, i) => {
      const who = guest(time, 0.3 + i * 0.5, takes - i * 0.4, goal, false, 17, 5, 8), ducks = time > starts + 3 && time < bursts - 2.6, party = !who.walks && (time < lit || time > bursts && time < vanishes || time > vanishes + 4);
      if (who.here) halfling(p, scene, { ...who, right: who.walks ? who.right : i < 2 }, { ...SMALL[i % 4], lift: party ? Math.floor(clock * 4 + i) % 2 * 2 : ducks ? -4 : 0, cheers: party && Math.floor(clock * 2 + i) % 2 > 0 });
    });
    // The two rascals
    const caught = time > starts && time < starts + 8;
    [138, 144].forEach((goal, i) => { const who = guest(time, 6 + i * 0.4, takes - 1.6, goal, false, 12, 5, 8); if (who.here) halfling(p, scene, { ...who, right: who.walks ? who.right : !i }, { ...SMALL[2 + i], sooty: caught, lift: time > lit - 1.4 && time < lit ? Math.floor(clock * 5) % 2 : 0 }); });
    if (time > 9 && time < starts) { p.rect(142, FLOOR - 12, 2, 12, dim([206, 60, 52])).rect(141, FLOOR - 14, 4, 2, dim(GOLD)).rect(142, FLOOR - 15, 2, 1, dim(GOLD)); if (time > lit) p.glow(143, FLOOR - 2, 8, 0.8).rect(142 + Math.floor(clock * 9) % 2, FLOOR - 2 + Math.floor(clock * 7) % 2, 2, 1, WHITE); }
    // The host stands on a chair, puts on a ring and is gone
    const host = guest(time, 26.4, 99, 160, false, 20, 5, 8), gone = time > vanishes;
    if (host.here && !gone) halfling(p, scene, { ...host, right: true }, { hair: [226, 224, 230], coat: [190, 60, 60], lift: host.walks ? 0 : 9 });
    if (!gone && time > 30.4) p.glow(165, FLOOR - 12, 6, 0.8, GOLD).rect(165, FLOOR - 12, 2, 2, GOLD);
    if (gone && time < 42) range(2, i => { const x = 160 - (time - vanishes) * 5; if (x > 112) p.faded(0.7, () => p.rect(x + i * 2 + Math.floor(clock * 4) % 2, FLOOR - 1, 1, 1, WHITE)); });
  });
  if (time > vanishes && time < vanishes + 1.4) range(7, i => { const age = time - vanishes; p.faded(1.3 - age, () => puff(p, Math.round(162 + Math.cos(i * 0.9) * age * 9), Math.round(FLOOR - 13 + Math.sin(i * 0.9) * age * 7), 3, [236, 232, 246])); });
  // A dragon of nothing but sparks
  if (way > 0 && way < 1) {
    const [hx, hy] = flies(way), [nx] = flies(way + 0.01), right = nx > hx;
    range(64, i => { const [x, y] = flies(way - i * 0.0036), thick = 8 - i * 0.11; if (way - i * 0.0036 > 0) range(i < 40 ? 4 : 2, n => p.rect(x + (chance(i * 5 + n + Math.floor(clock * 9), 703) - 0.5) * thick, y + (chance(i * 5 + n, 704) - 0.5) * thick, 2, 2, tones[(i + n) % 3])); });
    const [wx, wy] = flies(way - 0.05), flap = Math.sin(clock * 11) * 9;
    [-1, 1].forEach(side => range(14, i => p.rect(wx - i * 0.9 * (right ? 1 : -1) + side * 3, wy - 2 - i * 1.2 - flap * i / 14 * (side > 0 ? 1 : 0.6), 2, 2 + (14 - i >> 1), tones[i % 3 ? 1 : 0])));
    p.glow(Math.round(hx), Math.round(hy), 24, 0.7).blob(Math.round(hx), Math.round(hy), 4, [WHITE, tones[0], tones[1]]).rect(hx + (right ? 3 : -7), hy, 5, 2, tones[0]).rect(hx + (right ? 1 : -2), hy - 2, 1, 1, INK);
    range(24, i => { const age = (clock + chance(i, 705)) % 1, [x, y] = flies(way - age * 0.12); p.faded(1 - age, () => p.dot(x + (chance(i, 706) - 0.5) * 10, y + age * 12, tones[i % 4])); });
  }
  const end = flies(1);
  range(4, i => burst(p, end[0] + (i - 1.5) * 24, end[1] - (i % 2) * 14, time - bursts - i * 0.35, [tones[i], WHITE, GOLD], 60, 40, 2.4));
}

/* ---------- The door with the riddle ---------- */

/** Hours of the best spells, and then somebody small simply asks nicely. */
function paintMoondoor(p, scene, { time, takes }) {
  const { clock } = scene, door = { x: 164, wide: 20, tall: 26 }, middle = door.x + 10, shows = ramp(time, 6, 9.4) * (1 - ramp(time, takes - 5, takes - 2.4)), tries = [11, 14.4, 17.8], opens = ramp(time, 26, 28.6) * (1 - ramp(time, takes - 8.6, takes - 6.4)), dim = scene.dim(0, 0.5), beat = 0.75 + Math.sin(clock * 2.4) * 0.2;
  const line = (x, y, wide = 1, tall = 1) => p.rect(x, y, wide, tall, MOON), arch = i => { const angle = Math.PI * i / 28; return [middle - Math.cos(angle) * 9.6, FLOOR - 16 - Math.sin(angle) * 10]; };
  if (opens) p.faded(opens, () => { p.rect(door.x + 1, FLOOR - 17, 18, 17, [246, 188, 104]).glow(middle, FLOOR - 12, 22, 0.25); range(9, row => { const half = Math.sqrt(1 - (row / 9.5) ** 2) * 9; p.rect(middle - half, FLOOR - 18 - row, half * 2, 1, [250, 200, 120]); }); });
  if (shows) p.faded(shows * beat, () => {
    // Arch, pillars, two trees, a star and seven little ones
    p.glow(middle, FLOOR - 15, 24, 0.5, MOON);
    range(29, i => { if (time > 6 + i * 0.09) line(...arch(i)); });
    [door.x, door.x + 19].forEach(x => line(x, FLOOR - 16, 1, 16));
    if (!opens) { line(middle, FLOOR - 13, 1, 5), line(middle - 2, FLOOR - 11, 5), line(middle - 1, FLOOR - 12, 3, 3), range(7, i => line(middle - 6 + i * 2, FLOOR - 19 - Math.round(Math.sin(i / 6 * Math.PI) * 3))), line(middle, FLOOR, 1, 1), line(middle, FLOOR - 7, 1, 7), [door.x + 4, door.x + 15].forEach(x => { line(x, FLOOR - 10, 1, 10), line(x - 1, FLOOR - 12), line(x + 1, FLOOR - 12), line(x - 2, FLOOR - 9), line(x + 2, FLOOR - 9), line(x, FLOOR - 13); }); }
  });
  onstage(p, () => {
    const wizard = guest(time, 1, takes - 1, 148, false, 10, 5, 10), enters = ramp(time, 29.4, 32), casts = tries.some(at => time > at && time < at + 1.6), knocks = time > 21 && time < 24 ? Math.floor(clock * 3) % 2 : 0;
    [128, 134, 140].forEach((goal, i) => {
      const who = guest(time, 0.2 + (2 - i) * 0.4, takes - i * 0.5, goal, false, 11, 5, 8), asks = i === 2 && time > 24.4 && time < 27;
      if (who.here) halfling(p, scene, { ...who, x: who.x + (asks ? 2 : 0), right: who.walks ? who.right : true }, { ...SMALL[i], lift: time > 28.6 && time < 33 ? Math.floor(clock * 5 + i) % 2 * 3 : 0, cheers: time > 28.6 && time < 33 });
    });
    if (wizard.here) {
      const tip = pupil(p, scene, { ...wizard, x: wizard.x + (wizard.walks ? 0 : 5 * ramp(time, 20, 21) + knocks), right: wizard.walks ? wizard.right : true }, { ...GREY, wand: casts ? 0.4 : wizard.walks || knocks ? undefined : 0.9 });
      if (tip) p.glow(...tip, casts ? 12 : 6, 0.4, MOON).rect(tip[0], tip[1], 1, 1, WHITE);
    }
    // Whoever lived inside is just as surprised
    if (enters && time < takes - 6.6) { const out = enters - ramp(time, takes - 9.6, takes - 8); p.within([[door.x + 1, FLOOR - 26, 18, 26]], () => chap(p, scene, { x: middle - 2 + (1 - out) * 12, right: false }, { hair: [250, 250, 255], coat: [206, 92, 128], trousers: [206, 92, 128], cheers: Math.floor(clock * 3) % 3 === 0 })), p.faded(out, () => p.rect(middle - 5, FLOOR - 6, 2, 4, WHITE).rect(middle - 5, FLOOR - 8, 1, 2, FIRE[1])); }
  });
  tries.forEach((at, i) => { burst(p, middle, FLOOR - 13, time - at - 0.5, [[MOON, WHITE], [SPARKS[1], WHITE], [SPARKS[4], GOLD]][i], 26, 18, 1.2); if (time > at + 1.2 && time < at + 2.8) puff(p, Math.round(middle - 3), Math.round(FLOOR - 16 - (time - at - 1.2) * 8), 3, dim([140, 136, 150])); });
  call(p, scene, 'FREUND?', 142, FLOOR - 15, time - 24.6, 2.2);
}

/* ---------- The bet ---------- */

const HITS = [[6, 0], [9, -4], [12, 3]], AXE = 21;

/** Two of them, always counting. One target, two very different ways to win. */
function paintContest(p, scene, { time, takes }) {
  const { clock } = scene, dim = scene.dim(0, 0.45), target = 178, stage = shown(time, takes, 1.4), broken = time > AXE + 1.1, elf = guest(time, 1, takes, 122, false, 12), dwarf = guest(time, 0, takes - 0.8, 137, false, 12, 6, 6), flight = clamp((time - AXE) / 1.1), swings = time > AXE - 2.4 && time < AXE;
  const score = [39 + HITS.filter(([at]) => time > at).length, 42 + (broken ? 1 : 0)];
  const disc = (dx, dy, from = -7, wide = 15) => p.within([[target + 3 + from + dx, FLOOR - 19 + dy, wide, 17]], () => [[7, [WHITE, [240, 236, 226], [210, 200, 190]]], [5, [[226, 80, 66], [206, 58, 50], [170, 44, 44]]], [3, [WHITE, [240, 236, 226], [226, 216, 200]]], [1, [GOLD, GOLD, GOLD]]].forEach(([radius, colours]) => p.blob(target + 3 + dx, FLOOR - 11 + dy, radius, colours.map(dim))));
  onstage(p, () => {
    p.faded(stage, () => {
      if (!broken) p.rect(target + 1, FLOOR - 6, 1, 6, dim(WOOD)).rect(target + 5, FLOOR - 6, 1, 6, dim(WOOD)), disc(0, 0);
      else { const falls = ramp(time, AXE + 1.1, AXE + 1.6); disc(Math.round(-falls * 6), Math.round(falls * 4), -7, 7), disc(Math.round(falls * 7), Math.round(falls * 4), 0, 8); }
      // Two boards with their numbers
      [[118, ELF.coat], [136, DWARF.beard]].forEach(([x, colour], i) => { const won = i === 1 && broken, jumps = won && time < AXE + 4 ? Math.floor(clock * 6) % 2 : 0; p.rect(x - 1, FLOOR - 27 - jumps, 12, 10, dim(colour)).rect(x, FLOOR - 26 - jumps, 10, 8, INK); [...String(score[i])].forEach((digit, n) => p.digit(x + 1 + n * 4, FLOOR - 25 - jumps, digit, won ? GOLD : WHITE)); });
    });
    if (!broken) HITS.forEach(([at, y]) => { const since = time - at; if (since > 0) p.rect(target - 5, FLOOR - 11 + y, 8, 1, dim([90, 70, 62])).rect(target - 7, FLOOR - 11 + y, 2, 1, dim([150, 220, 130])); else if (since > -0.5) p.rect(127 + (since + 0.5) * 2 * 46, FLOOR - 6 + (y - 5) * (since + 0.5) * 2, 7, 1, dim([240, 226, 180])); });
    if (elf.here) { const aims = !elf.walks && time < 13.6, tip = chap(p, scene, { ...elf, right: elf.walks ? elf.right : true }, { ...ELF, aims: aims ? 0.05 : undefined, lift: 0 }); if (!elf.walks) p.line(elf.x + 7, FLOOR - 9, elf.x + 8, FLOOR - 5, dim([150, 104, 60])).line(elf.x + 8, FLOOR - 5, elf.x + 7, FLOOR - 1, dim([150, 104, 60])); }
    if (dwarf.here) chap(p, scene, { ...dwarf, right: dwarf.walks ? dwarf.right : true, down: dwarf.down }, { ...DWARF, lift: swings ? Math.floor(clock * 6) % 2 : broken && time < AXE + 6 ? Math.abs(Math.sin(clock * 7)) * 4 : 0, cheers: swings || broken && time < AXE + 6 });
    // His axe
    if (time > 2 && time < AXE && dwarf.here) { const turn = swings ? clock * 16 : -0.9, ax = dwarf.x + 3, ay = FLOOR - 6 + dwarf.down; p.line(ax, ay, ax + Math.cos(turn) * 7, ay + Math.sin(turn) * 7, dim(WOOD)).rect(ax + Math.cos(turn) * 7 - 1, ay + Math.sin(turn) * 7 - 1, 3, 3, dim(STEEL)); }
    else if (flight > 0 && flight < 1) { const x = 142 + flight * 38, y = FLOOR - 8 - Math.sin(flight * Math.PI) * 12, turn = clock * 24; p.line(x - Math.cos(turn) * 4, y - Math.sin(turn) * 4, x + Math.cos(turn) * 4, y + Math.sin(turn) * 4, dim(WOOD)).rect(x + Math.cos(turn) * 4 - 1, y + Math.sin(turn) * 4 - 1, 3, 3, dim(STEEL)); }
    else if (broken) p.faded(stage, () => p.rect(target + 7, FLOOR - 7, 1, 7, dim(WOOD)).rect(target + 5, FLOOR - 3, 5, 3, dim(STEEL)));
  });
  burst(p, target + 3, FLOOR - 9, time - AXE - 1.1, [WOOD, WHITE, [206, 58, 50], [214, 196, 150]], 40, 24, 1.5);
}

/* ---------- Nine on their way ---------- */

/** Two tall ones, an elf, a dwarf, a wizard, four small ones and a pony. The small ones insist on a second breakfast. */
function paintNine(p, scene, { time, takes }) {
  const { left, clock, state } = scene, dim = scene.distant(0.15, 0.4), rest = [19, 31], from = Math.max(-left, -96) - 8, speed = 6.4, head = Math.round(from + Math.max(0, Math.min(time, rest[0]) + Math.max(0, time - rest[1])) * speed), rests = time > rest[0] && time < rest[1], y = FLOOR - PATH, dark = state.night > 0.2;
  const line = [[0, GREY, 'wizard'], [-9, { hair: HAIR[0], coat: [74, 72, 66], trousers: [70, 56, 48] }, 'tall'], [-18, ELF, 'elf'], [-26, DWARF, 'dwarf'], [-34, SMALL[0], 'small'], [-40, SMALL[1], 'small'], [-46, SMALL[2], 'small'], [-52, SMALL[3], 'small'], [-73, {}, 'pony'], [-82, { hair: HAIR[1], coat: [152, 74, 58], trousers: [80, 62, 56] }, 'tall']];
  p.within([[-left, 122, left + WALL, 42]], () => p.faded(shown(time, takes), () => {
    line.forEach(([behind, looks, kind], i) => {
      const x = head + behind, waits = rests && kind !== 'small', who = { x: rests && kind === 'small' ? head - 43 + (i % 2 ? -1 : 1) * (i < 6 ? 6 : 11) : x, right: rests && kind === 'small' ? i % 2 > 0 : !rests || i > 3 || Math.floor(clock * 0.7) % 2 > 0, walks: !rests };
      if (x > WALL + 6) return;
      if (kind === 'small') return void halfling(p, scene, who, { ...looks, lift: y - (rests && Math.floor(clock * 3 + i) % 4 === 0 ? -1 : 0) });
      if (kind === 'pony') return void mount(p, scene, { ...who, right: true }, { horse: [176, 122, 80], pack: true, lift: y, grazes: rests });
      if (kind === 'wizard') { const tip = pupil(p, scene, who, { ...looks, lift: y, wand: 0.9 }); return void (dark && p.glow(...tip, 12, 0.7, MOON).rect(tip[0], tip[1] - 1, 1, 1, WHITE)); }
      chap(p, scene, who, { ...looks, lift: y + (waits && kind === 'dwarf' ? Math.floor(clock * 2) % 2 : 0) });
      if (dark && kind === 'tall') lamp(p, Math.round(x) + 6, PATH - 5);
    });
    // Sausages, tomatoes, crispy bacon
    if (rests) { const fire = ramp(time, rest[0] + 0.6, rest[0] + 1.6) * (1 - ramp(time, rest[1] - 1.6, rest[1] - 0.4)), x = head - 41; flame(p, scene, x, PATH, 5, fire * 6, 708); p.faded(fire, () => p.rect(x - 4, PATH - 7, 8, 1, dim(INK)).rect(x + 4, PATH - 7, 4, 1, dim(WOOD)).rect(x - 3, PATH - 8 - Math.floor(clock * 3) % 3 * 2, 2, 1, dim([226, 90, 70])).rect(x + 1, PATH - 8, 2, 1, dim([250, 220, 130]))); range(3, i => { const age = (clock * 0.6 + i / 3) % 1; p.faded((1 - age) * fire * 0.7, () => puff(p, Math.round(x + Math.sin(age * 5 + i) * 2), Math.round(PATH - 12 - age * 14), 2, scene.steam(0.7))); }); }
  }));
}

/* ---------- The treasure ---------- */

/** It fishes with its hands. The fish is stronger, and his ring is not a good bait. */
function paintTreasure(p, scene, { x: start, time, takes }) {
  const { top, clock } = scene, dim = scene.dim(0.3, 0.45), base = top + WATER + BANK - 1, x = start + 12, bites = 12, pulls = 15.4, slaps = [17.4, 18.2, 19], steals = 24.4, dives = 29.6, fish = tinted({ b: [120, 170, 200], l: [206, 226, 236], k: INK, t: [96, 140, 176] }, dim), FISH = ['t...bbb..', 'tt.bbbbk.', '.tbbbbbbb', 'tt.lllll.', 't...lll..'];
  p.faded(shown(time, takes, 1.6), () => afloat(p, scene, { x, line: base, width: 20, height: 5, right: true, wake: false }, ({ rect }) => { rect(0, 1, 20, 4, dim([118, 84, 58])), rect(1, 1, 18, 1, dim([168, 126, 86])), rect(3, 3, 6, 1, dim([88, 62, 48])), rect(18, 1, 2, 4, dim([206, 168, 118])), rect(2, 0, 1, 1, dim([110, 170, 90])), rect(3, -1, 2, 1, dim([140, 200, 104])); }));
  const holds = time > pulls && time < 20, away = time > dives, leaps = ramp(time, dives - 0.9, dives);
  if (!away) creeper(p, scene, x + 6 + leaps * 16, base - 10 - Math.sin(leaps * Math.PI) * 9 + (holds ? Math.floor(clock * 8) % 2 : 0), true, { reaches: time > 5 && time < pulls || leaps > 0, holds: time < steals && time > 20.4 });
  if (time > 20.4 && time < steals) p.glow(x + 15, base - 9, 8, 0.6 + Math.sin(clock * 4) * 0.2, GOLD).rect(x + 14, base - 10, 3, 3, GOLD).rect(x + 15, base - 9, 1, 1, dim([118, 84, 58]));
  // First the fish slaps his face, then it takes the ring along
  const jump = clamp((time - steals + 0.7) / 2), slap = slaps.some(at => time > at && time < at + 0.3);
  if (holds) facing(p, x + 13 + (slap ? -4 : 0), base - 13 + Math.floor(clock * 7) % 2, 9, slap).sprite(0, 0, FISH, fish);
  if (jump > 0 && jump < 1) { const fx = x + 2 + jump * 34, fy = base - Math.sin(jump * Math.PI) * 20; if (fy < base - 2) p.sprite(Math.round(fx), Math.round(fy) - 3, FISH, fish), time > steals && p.glow(Math.round(fx) + 9, Math.round(fy), 7, 0.7, GOLD).rect(fx + 9, fy - 1, 2, 2, GOLD); }
  if (time > 6 && time < bites) range(3, i => { const age = (clock * 0.5 + i / 3) % 1; p.faded(1 - age, () => p.rect(x + 24 - age * 4, base + 1, 2 + age * 8, 1, scene.colours.trim)); });
  slaps.forEach(at => burst(p, x + 13, base - 9, time - at, [WHITE, [150, 200, 230]], 9, 8, 0.6));
  splash(p, scene, x + 20, base, time - pulls), splash(p, scene, x + 36, base, time - steals - 1.2), splash(p, scene, x + 26, base, time - dives, 2);
  if (time > dives + 0.8) range(4, i => { const age = (clock * 0.8 + i / 4) % 1; p.faded((1 - age) * shown(time, takes, 1.6), () => p.rect(x + 30 + Math.min(30, (time - dives) * 5) + chance(i, 709) * 6, base - 1 - age * 3, 1, 1, WHITE)); });
}
