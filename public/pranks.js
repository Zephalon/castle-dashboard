// Mishaps and acrobatics: a cat who does not need any help, a piano on its way up, gargoyles with too much rain, a bear on a log, a crocodile at the dentist's, a rainbow with hooves and a scarecrow without talent. See moments.js for how they take turns.
import { CHIMNEY, KEEP, WATER, crest } from './castle.js';
import { GOLD, HAIR, RED, SOOT, STEEL, WOOD, chap, dizzy, grown, guard } from './cast.js';
import { GLOW, INK, WHITE, chance, clamp, facing, puff, ramp, range, tinted } from './pixels.js';
import { calm, free, guest, love, onstage, river, shown, stairs, tune } from './stages.js';
import { MILL } from './town.js';
import { SKIN } from './village.js';
import { FLOOR } from './watch.js';
import { BANK, splash, surface } from './water.js';

/** Stage -> scenes, see `STAGES` in moments.js. */
export const PRANKS = {
  terrace: {
    kitten: { plane: null, takes: 45, paint: paintKitten, place: free, crowds: true },
    piano: { plane: null, takes: 46, paint: paintPiano, place: free, crowds: true },
  },
  towers: {
    gargoyles: { plane: 'corners', takes: 36, paint: paintGargoyles, place: calm },
  },
  river: {
    lumberjack: { ...river(38, 36), paint: paintLumberjack },
    crocodile: { ...river(40, 44), paint: paintCrocodile },
  },
  banks: {
    unicorn: { layer: 'hills', takes: 20, paint: paintUnicorn, place: (scene, start, takes) => scene.visitors.expects(scene, 'sky', start, start + takes) ? null : 0 },
    scarecrow: { layer: 'path', takes: 40, paint: paintScarecrow, place: ({ left }) => left + FIELD < 16 ? null : 0 },
  },
};

/* ---------- Castle ---------- */

const [ROOF, SOOTY] = [CHIMNEY[1] - 5, { hair: SOOT, coat: SOOT, trousers: SOOT, skin: SOOT }], RUNG = 160, RESCUE = 14.8, LEAPS = 19.4;
const CAT = { sits: ['....o.o', '....ooo', '....gog', '..ooooo', '.ooooo.', '.ooooo.', 'oooooo.'], walks: [['.....o.o', 'o....ooo', 'o....gog', 'oooooopo', '.ooooo..', '.o.o.o..'], ['.....o.o', '.o...ooo', '.o...gog', 'oooooopo', '.ooooo..', '.oo.oo..']], licks: ['....o.o', '....ooo', '...oooo', '..opooo', '.ooooo.', '.ooooo.', 'oooooo.'] };

/** Everybody can see that she cannot get down on her own. Everybody but the cat. */
function paintKitten(p, scene, { time, takes }) {
  const { clock } = scene, dim = scene.dim(0, 0.32), fur = tinted({ o: [240, 156, 70], g: [96, 200, 96], p: [255, 170, 170] }, dim), eaves = 99, stands = ramp(time, 6.4, 7.6), tips = ramp(time, 23.4, 24.6), stuck = time > 23.4, falls = 31.6, sits = [CHIMNEY[0] - 2, ROOF - 2];
  // First the ladder, on his shoulder and against the roof
  const bearer = guest(time, 0, 99, RUNG - 5, false, 8, 6, 9), climb = ramp(time, 8, RESCUE), wood = dim(WOOD), top = FLOOR - 1 - stands * (FLOOR - eaves);
  if (stands < 1 && bearer.here) p.within([[108, 60, 180, FLOOR - 60]], () => range(26, i => p.dot(bearer.x - 9 + i, FLOOR - 7 + bearer.down - Math.round(stands * i * 1.2), wood).dot(bearer.x - 9 + i, FLOOR - 5 + bearer.down - Math.round(stands * i * 1.2), wood)));
  if (stands === 1 && tips < 1) p.faded((1 - tips) * 3, () => range(FLOOR - eaves, i => { const lean = tips * i * 0.8, y = FLOOR - 1 - Math.round(i * (1 - tips * 0.8)); p.dot(RUNG + lean, y, wood).dot(RUNG + 4 + lean, y, wood); if (i % 4 === 0) p.rect(RUNG + 1 + lean, y, 3, 1, wood); }));
  // The guard climbs up to the ridge, stays there, and there is only one way down
  if (time < falls) p.within([[108, 40, 180, FLOOR - 40]], () => {
    const shuffles = ramp(time, RESCUE, RESCUE + 1.6), gx = climb === 1 ? RUNG - 1 - shuffles * 1 : climb ? RUNG - 1 : bearer.x, sways = stuck ? Math.round(Math.sin(clock * 9)) : 0, lift = Math.round(climb * (FLOOR - eaves + 1)), plunge = ramp(time, falls - 1.1, falls), leapsUp = Math.sin(plunge * Math.PI) * 5;
    guard(p, scene, { x: gx + sways - plunge * 8, down: climb ? 0 : bearer.down, right: climb < 1 && (climb > 0 || !shuffles) && time < RESCUE, walks: climb ? climb < 1 : bearer.walks }, { bare: plunge > 0.3, hop: lift + leapsUp - plunge * plunge * 1 });
    if (time > RESCUE + 1 && time < LEAPS) p.rect(gx - 3, eaves - 4, 3, 1, dim([66, 92, 176])).dot(gx - 4, eaves - 4, dim(SKIN));      // here, kitty
    if (stuck && time < falls - 1.2) p.rect(gx - 1 + sways, eaves - 8 - Math.floor(clock * 5) % 2, 1, 3, dim([66, 92, 176])).rect(gx + 5 + sways, eaves - 8 - Math.floor(clock * 5 + 1) % 2, 1, 3, dim([66, 92, 176]));
  });
  // The cat takes the short way
  const hops = [[LEAPS, sits, [172, 105]], [LEAPS + 1.2, [172, 105], [178, 126]], [LEAPS + 2.4, [178, 126], [140, FLOOR - 6]]], hop = hops.find(([from]) => time >= from && time < from + 0.9), landed = time >= LEAPS + 3.3, before = hops.findLast(([from]) => time >= from + 0.9)?.[2] ?? sits, off = clamp((time - 35) / 5);
  if (time < LEAPS) p.within([[CHIMNEY[0] - 12, ROOF - 12, 30, 16]], () => { const y = ROOF - 3 + Math.round(8 * (1 - clamp(time))); facing(p, sits[0] - 1, y, 7, time > 8 && time < 14 || time > 17).sprite(0, 0, time > 11 && time < 13.4 || time > 17 ? CAT.licks : CAT.sits, fur), Math.floor(clock * 1.4) % 3 || p.rect(sits[0] - 3, y + 4, 2, 1, fur.o); });
  else if (hop) { const [from, [x1, y1], [x2, y2]] = hop, way = (time - from) / 0.9; facing(p, Math.round(x1 + (x2 - x1) * way) - 2, Math.round(y1 + (y2 - y1) * way - Math.sin(way * Math.PI) * 9) - 3, 8, x2 > x1).sprite(0, 0, CAT.walks[0], fur); }
  else if (!landed) facing(p, before[0] - 2, before[1] - 3, 8, before[0] < 176).sprite(0, 0, CAT.walks[1], fur);
  else onstage(p, () => { const x = Math.round(140 - off * 34), walks = off > 0 && off < 1; if (off < 1) facing(p, x, FLOOR - (walks ? 6 : 7) + stairs(x, 8, 8), walks ? 8 : 7, !off).sprite(0, 0, walks ? CAT.walks[Math.floor(clock * 6) % 2] : time < 27 ? CAT.licks : CAT.sits, fur); });
  // Soot, and somebody who has seen enough for today
  const age = time - falls;
  if (age > -0.2 && age < 3) range(9, i => p.faded((3 - age) / 3, () => puff(p, CHIMNEY[0] + (chance(i, 851) - 0.5) * age * 13, CHIMNEY[1] - 1 - age * (5 + chance(i, 852) * 6), 2 + Math.round(age), dim([74, 70, 84]))));
  const comes = time - falls - 2.4;
  if (comes > 0) onstage(p, () => {
    const x = 190 - Math.max(0, comes - 1.6) * 9.6, down = stairs(x, 6, 8);
    if (x < DEN_EDGE) return;
    p.faded(comes * 3, () => chap(p, scene, { x, down, right: false, walks: comes > 1.6 }, { ...SOOTY, blown: true })), p.dot(Math.round(x) + 1, FLOOR - 5 + down, WHITE);
    range(3, i => { const smoke = (clock * 0.8 + i / 3) % 1; p.faded((1 - smoke) * 0.6, () => puff(p, x + 2 + Math.sin(i + clock), FLOOR - 9 + down - smoke * 8, 1 + Math.round(smoke), dim([74, 70, 84]))); });
  });
}
const DEN_EDGE = 107;

const PIANO = ['...............', 'kkkkkkkkk......', 'krrrrrrrk......', 'kkkkkkkkk......', 'kkwwwwwww......', 'kkkkkkkkk......', 'k.......k......', 'o.......o......'], PLAYER = ['.hhh.', '.fff.', 'tttt.', 'ttttf', 'tttt.', '.pp..', '.ss..'], BEAM = 64, HOIST = 163;

/** The new piano has to go up to the keep. Whether somebody is still playing on it was not in the order. */
function paintPiano(p, scene, { time, takes }) {
  const { clock } = scene, dim = scene.dim(0, 0.25), rolls = clamp(time / 7), tied = time > 8.4, low = FLOOR - 8, high = 66, slips = 18, caught = 18.9;
  const height = time < 9.4 ? 0 : time < slips ? ramp(time, 9.4, slips) * 0.72 : time < caught ? 0.72 - ((time - slips) / (caught - slips)) ** 2 * 0.52 : time < 22 ? 0.2 : 0.2 + ramp(time, 22, 34) * 0.8, jolt = time > caught && time < caught + 0.7 ? Math.round(Math.sin((time - caught) * 30)) : 0, squeezes = ramp(time, 34.6, 36);
  const x = Math.round(DEN_EDGE + (HOIST - DEN_EDGE) * rolls), y = Math.round(low - (low - high) * height + jolt), plays = squeezes < 1, beam = shown(time - 6.6, takes - 7.4, 1);
  if (time > 6.6) p.faded(beam, () => { p.rect(HOIST + 2, BEAM - 4, KEEP.x - KEEP.half - HOIST - 2, 2, dim(WOOD)).rect(HOIST + 4, BEAM - 2, 1, 1, dim(STEEL)); });
  const tone = tinted({ k: [46, 40, 52], w: [246, 242, 230], r: [120, 40, 46], o: GOLD }, dim), man = tinted({ h: [214, 210, 206], f: SKIN, t: [52, 60, 100], p: [52, 60, 100], s: INK }, dim), sways = Math.round(Math.sin(clock * 1.6) * height * 1.4), slides = time > slips && time < caught;
  if (tied && squeezes < 1) p.faded(1 - squeezes, () => p.rect(HOIST + 4, BEAM - 1, 1, Math.max(0, y - BEAM), dim([222, 200, 160])).rect(x + 3, y - 1, 6, 1, dim([222, 200, 160])));
  const draw = (pen, left, row) => { pen.sprite(left, row, PIANO, tone); facing(pen, left + 9, row + 1 - (slides ? 2 : 0), 5, false).sprite(0, 0, PLAYER, man); if (Math.floor(clock * 7) % 2) pen.rect(left + 8, row + 4, 2, 1, man.f); };
  if (!squeezes) p.within([[107, 40, 90, height ? FLOOR - 40 : FLOOR - 40]], () => draw(p, x + sways, y + (height ? 0 : stairs(x, 14, 9))));
  else if (squeezes < 1) grown(p, HOIST + 8 + squeezes * 11, y + 4 + squeezes * 1, 15, 8, [Math.max(0.12, 1 - squeezes), 1 + Math.sin(squeezes * Math.PI) * 0.3], pen => draw(pen, 0, 0));      // it does fit through
  if (time > 34.4 && time < takes - 1) p.faded(shown(time - 34.4, takes - 35.4, 0.8), () => p.glow(181, 72, 13, 0.6).rect(180, 70, 3, 5, GLOW));
  // Two men and one rope, and for a moment one of them is lighter than a piano
  onstage(p, () => [0, 1].forEach(i => {
    const who = guest(time, i ? 0.6 : 0, takes - i * 0.8, 144 - i * 11, false, 7), flies = i === 0 && time > slips && time < 22 ? ramp(time, slips, caught) - ramp(time, 20.6, 22) : 0, pulls = tied && time < 34.4 && !who.walks && !flies;
    if (!who.here) return;
    const lift = Math.round(flies * 34), wx = Math.round(who.x + flies * 14 + (pulls ? Math.sin(clock * 3 + i) * 1.2 : 0)), sneezes = i === 1 && time > slips - 1 && time < slips + 0.4;
    chap(p, scene, { ...who, x: wx, right: who.walks ? who.right : true, walks: who.walks || flies > 0 }, { hair: HAIR[i + 1], coat: [[108, 128, 92], [150, 104, 78]][i], sleeves: [226, 216, 196], trousers: [84, 80, 104], cheers: flies > 0 || time > 36 && !who.walks && Math.floor(clock * 3 + i) % 2 === 0, lift });
    if (sneezes) range(6, n => p.faded(0.8, () => p.dot(wx + 6 + n * 1.5, FLOOR - 6 + (n * 3 + Math.floor(clock * 9)) % 4, scene.steam(1))));
    if (pulls || flies) p.line(wx + 4, FLOOR - 4 - lift, i ? 149 : HOIST + 4, i ? FLOOR - 5 - lift * 0 : BEAM, dim([222, 200, 160]));
  }));
  if (plays && time > 2) tune(p, scene, x + 6, y - 4, 2.4, 3);
  else if (time > 36 && time < takes - 3) tune(p, scene, 178, 66, -2.4, 3);
}

const GARGOYLE = { closed: ['..s.s...', '.lssss..', 'wsseses.', 'wwsssss.', '.wsssd..', '.ssss...', 'sssss...'], full: ['..s.s...', '.lssss..', 'wssesess', 'wwssssss', '.wssssss', '.sssss..', 'sssss...'], spits: ['..s.s...', '.lssss..', 'wsseses.', 'wwssskk.', '.wssskk.', '.ssssd..', 'sssss...'] };
const PERCH = { left: 147, right: 253, y: 78 }, SHOTS = [[4, 6.6, 0], [9.4, 12, 1], [14.6, 17.6, 0], [19.6, 22.6, 1], [25, 31.6, 2]];

/** All year long they only look grim. When it pours, they remember what they were made for. */
function paintGargoyles(p, scene, { time, takes }) {
  const { clock } = scene, dim = scene.dim(0, 0.2), wakes = shown(time, takes, 1.4), { left, right, y } = PERCH, wet = [dim([150, 196, 240]), dim([214, 234, 252])], both = SHOTS.at(-1);
  const shot = side => SHOTS.find(([from, to, who]) => (who === side || who === 2) && time > from - 1.4 && time < to), hit = side => SHOTS.some(([from, to, who]) => who === 1 - side && time > from + 0.9 && time < to + 0.8);
  p.faded(wakes, () => [0, 1].forEach(side => {
    const now = shot(side), spits = now && time > now[0], fills = now && !spits, soaked = hit(side), { sprite, rect } = facing(p, side ? right - 7 : left, y + (soaked ? Math.floor(clock * 12) % 2 : 0), 8, !side);
    sprite(0, 0, GARGOYLE[spits ? 'spits' : fills ? 'full' : 'closed'], tinted({ s: soaked ? [112, 122, 146] : [142, 144, 156], l: [186, 188, 200], d: [98, 98, 114], w: [120, 122, 138], e: soaked || time > 32 ? [142, 144, 156] : [255, 214, 92], k: [60, 40, 60] }, dim));
    if (soaked) range(5, i => rect((i * 3 + Math.floor(clock * 8)) % 9 - 1, 5 + (i * 5 + Math.floor(clock * 14)) % 9, 1, 2, wet[0]));
  }));
  // Water in high arcs, every time a little higher. In the end the two streams meet
  SHOTS.forEach(([from, to, who], n) => (who === 2 ? [0, 1] : [who]).forEach(side => {
    const age = time - from, reach = who === 2 ? 0.5 : 1, bow = 14 + n * 5, begin = side ? right - 8 : left + 8, end = side ? left + 4 : right - 4;
    if (age < 0 || time > to + 1) return;
    range(66, i => {
      const way = i / 66, starts = way * 0.95;
      if (way > reach || age < starts || time > to + starts) return;
      const fx = begin + (end - begin) * way, fy = y + 4 - Math.sin(way * Math.PI) * bow - (1 - way) * 0 + Math.sin(clock * 11 - i * 0.7) * 0.6;
      p.rect(fx, fy, 2, 1 + (Math.floor(clock * 12) + i) % 3 % 2, wet[(i + Math.floor(clock * 14)) % 4 ? 0 : 1]);
    });
  }));
  if (time > both[0] + 0.7 && time < both[1] + 0.6) range(34, i => { const age = (clock * 0.9 + chance(i, 861)) % 1, side = (chance(i, 862) - 0.5) * 2; p.faded(1 - age * 0.7, () => p.rect(200 + side * age * 22, y - 30 - Math.sin(age * 2.6) * 9 + age * age * 46, 1, 2, wet[i % 3 ? 0 : 1])); });
  love(p, 199, y - 40, time - both[0] - 2.4), love(p, 199, y - 40, time - both[0] - 4.4);
}

/* ---------- River ---------- */

const BEAR = [['.bb.bb.', '.bbbbb.', '.bkbkb.', '.blnlb.', 'bbbbbbb', 'bblllbb', 'bblllbb', '.bbbbb.', '.bb.bb.'], ['.bb.bb.', '.bbbbb.', '.bkbkb.', '.blnlb.', 'bbbbbbb', 'bblllbb', 'bblllbb', '.bbbbb.', '..bbbb.']];

/** Two on one log. The bear has done this before. */
function paintLumberjack(p, scene, { turn, x: start, time, takes }) {
  const { top, clock, state } = scene, dim = scene.dim(0.35, 0.12), long = 28, line = top + WATER + BANK + 1, up = ramp(time, 0.4, 2) - ramp(time, takes - 2, takes - 0.4), x = Math.round(start + 4 + Math.sin(time * 0.5) * 2), falls = 23.6, speed = time < 6 ? 0 : 1 + ramp(time, 8, 21) * 7 - ramp(time, 27, 31) * 6, spun = time < 6 ? 0 : time * speed;
  const floats = up * 4, deck = Math.round(line - floats), bark = [[126, 84, 58], [154, 106, 70], [104, 68, 50]].map(dim), fall = clamp((time - falls) / 0.8), wet = time > falls + 0.8, right = turn % 2 === 0;
  if (up > 0.05) surface(p, scene, line, x, long, floats, () => {
    range(4, row => p.rect(x, deck + row, long, 1, bark[(row + Math.floor(spun * 1.6)) % 3]));
    range(4, i => { const row = (i * 1.4 + spun * 1.6) % 4; p.rect(x + 3 + i * 7, deck + Math.floor(row), 3, 1, dim([82, 54, 44])); });
    p.rect(right ? x + long : x - 1, deck + 1, 1, 2, dim([226, 190, 140])).rect(right ? x + long - 1 : x, deck, 1, 4, dim([240, 208, 160]));
  });
  const step = Math.floor(clock * (1 + speed * 1.4)) % 2, wobble = Math.round(Math.sin(clock * (2 + speed)) * Math.min(2, speed * 0.4));
  // The lumberjack in his checked shirt, until he is not
  const lx = x + 4 + wobble, climbs = clamp((time - 2.4) / 0.8);
  if (climbs && !wet) p.within([[0, 0, scene.width, line]], () => {
    const rows = ['.kkk..', '.fff..', '.hhh..', 'rdrdr.', 'drdrd.', '.bbb..', step ? '.b.b..' : '..bb..'], y = deck - 7 + (1 - climbs) * 10 - Math.sin(climbs * Math.PI) * 5 - Math.sin(fall * Math.PI) * 5 + fall * 14;
    p.sprite(Math.round(lx - fall * 7), Math.round(y), fall ? rows.toReversed() : rows, tinted({ k: [92, 70, 120], f: SKIN, h: [150, 84, 50], r: RED, d: [120, 40, 44], b: [70, 92, 150] }, dim));
    if (speed > 3 && !fall) { const beat = Math.floor(clock * 7) % 2; p.rect(lx - 2, deck - 5 - beat, 2, 1, dim(RED)).rect(lx + 5, deck - 6 + beat, 2, 1, dim(RED)); }
  });
  splash(p, scene, x + 4, line, time - 2.4), splash(p, scene, x + 24, line, time - 4), splash(p, scene, x - 1, line, time - falls - 0.6, 2.4);
  // Only his cap comes up again, and then he
  if (wet && time < takes - 3) { const bob = Math.sin(clock * 1.7) > 0 ? 1 : 0, up2 = ramp(time, falls + 2, falls + 2.8); p.within([[0, 0, scene.width, line + 1]], () => p.sprite(x - 9, Math.round(line - 1 - up2 * 2) + bob, ['.kkk.', '.fff.', '.hhh.'], tinted({ k: [92, 70, 120], f: SKIN, h: [150, 84, 50] }, dim))); }
  const jumps = clamp((time - 4) / 0.8), bows = time > 28 && time < 33 && Math.floor(clock * 1.2) % 2, dives = clamp((time - takes + 3) / 0.9);
  if (jumps && dives < 1) p.within([[0, 0, scene.width, line]], () => {
    const cheers = time > falls + 0.6, y = deck - 9 + (1 - jumps) * 12 - Math.sin(jumps * Math.PI) * 6 + bows - Math.sin(dives * Math.PI) * 9 + dives * 15, bx = x + 17 - Math.round(wobble / 2) + Math.round(dives * 10);
    p.sprite(bx, Math.round(y), BEAR[speed > 0.5 ? step : 0], tinted({ b: [122, 80, 54], l: [196, 150, 104], k: INK, n: INK }, dim));
    if (cheers && !dives) p.rect(bx - 1, y + 1 + Math.floor(clock * 4) % 2, 1, 4, dim([122, 80, 54])).rect(bx + 7, y + 1 + Math.floor(clock * 4 + 1) % 2, 1, 4, dim([122, 80, 54]));
  });
  splash(p, scene, x + 29, line, time - takes + 2.2, 1.8);
  if (time > falls + 1.4 && time < takes - 4) tune(p, scene, x + 24, deck - 13, 2, 2);
}

const BIRD = [['.ww...', 'wwwk..', 'bbwwoo', '.bw...', '..o...'], ['b.....', 'bbww..', '.bwwk.', '..wwoo', '......']];

/** Somebody has to do it. He holds still, he does not bite, and in the end his smile dazzles the whole river. */
function paintCrocodile(p, scene, { turn, x: start, time, takes }) {
  const { top, clock } = scene, right = turn % 2 === 0, dim = scene.dim(0.35, 0.15), line = top + WATER + BANK, wide = 38, x = Math.round(start + 3), up = ramp(time, 0.5, 3) - ramp(time, takes - 3, takes - 0.6), opens = ramp(time, 5, 7) - ramp(time, 26.6, 27.4), works = time > 9.4 && time < 25, tooth = Math.floor((time - 9.4) / 2.6), smiles = time > 31 && time < takes - 3.6;
  const skin = [[96, 150, 84], [70, 118, 68], [140, 184, 104]].map(dim), ivory = dim(WHITE), dirty = dim([226, 206, 130]), jaw = 17, hinge = 19;
  if (up > 0.02) surface(p, scene, line, x, wide, up * 9, () => {
    const { rect } = facing(p, x, Math.round(line - up * 8), wide, right), gargles = time > 27.6 && time < 30, nods = gargles ? Math.floor(clock * 9) % 2 : 0;
    // Back and tail with their ridges
    range(18, i => { const high = i < 8 ? 6 - Math.floor(i / 3) : 3; rect(i, high, 1, 9 - high, skin[0]); if (i % 3 === 1) rect(i, high - 1, 1, 1, skin[1]); });
    rect(15, 2 - nods, 6, 6, skin[0]), rect(16, 0 - nods, 4, 3, skin[0]), rect(17, 0 - nods, 3, 2, ivory), rect(18 + (works ? 1 : 0), 0 - nods + (time % 5 < 0.2 ? 1 : 0), 1, 1, INK);
    // Lower jaw, and the upper one as far as it goes
    rect(hinge, 6, jaw, 2, skin[0]), rect(hinge, 5, jaw - 1, 1, dim([214, 110, 120]));
    range(jaw, i => { const lift = Math.round(opens * (2 + i * 0.62)) + nods, fat = i > jaw - 4 ? 3 : 2; rect(hinge + i, 4 - lift - (fat - 2) + 0, 1, fat, i === jaw - 2 ? skin[1] : skin[0]); if (opens > 0.4) rect(hinge + i, 6 - lift, 1, 1, dim([214, 110, 120])); });
    range(6, i => {
      const at = hinge + 2 + i * 2.5, lift = Math.round(opens * (2 + (at - hinge) * 0.62)) + nods, clean = time > 9.4 + (i + 1) * 2.6 || smiles, tone = clean ? ivory : dirty;
      rect(Math.round(at), 6 - lift + (opens > 0.4 ? 1 : 0), 1, opens > 0.4 ? 2 : 1, tone);
      if (opens > 0.4) rect(Math.round(at) + 1, 3, 1, 2, tone);
      if (clean && opens > 0.4 && Math.floor(clock * 4 + i * 1.7) % 7 === 0) rect(Math.round(at), 5 - lift, 1, 1, WHITE);
    });
  });
  const mouth = facing(p, x, line - 8, wide, right), comes = clamp((time - 6.4) / 2.4), goes = clamp((time - 25.4) / 3);
  // The dentist with a brush that is larger than he is
  if (comes && goes < 1) {
    const at = clamp(tooth, 0, 5), dx = hinge + 1 + (works ? at * 2.5 : tooth < 0 ? 0 : 12), out = (1 - comes) * 46 + goes * 60, flies = comes < 1 || goes > 0, y = -2 - (flies ? Math.sin((comes < 1 ? 1 - comes : goes) * 1.6) * 34 : 0), scrubs = works ? Math.floor(clock * 9) % 2 : 0;
    const by = Math.round(y + (flies ? 0 : 3)), bx = Math.round(dx - 3 - (comes < 1 ? out : 0) + (goes ? out : 0));
    if (line - 8 + by > scene.clearance(mouth.at(bx, 6), 4)) {
      mouth.sprite(bx, by, BIRD[flies ? Math.floor(clock * 8) % 2 : 0], tinted({ w: [246, 244, 238], b: [80, 110, 160], k: INK, o: [240, 160, 60] }, dim));
      if (!flies || comes < 1) mouth.rect(bx + 5, by + 1 - scrubs, 1, 5, dim([236, 96, 120])), mouth.rect(bx + 6, by + 4 - scrubs, 1, 2, dim(WHITE));
      if (works) range(5, i => { const age = (clock * 0.7 + i / 5) % 1; p.faded(1 - age, () => mouth.rect(Math.round(bx + 6 + Math.sin(i * 2 + clock) * 2), Math.round(by + 4 - age * 9), i % 2 + 1, i % 2 + 1, WHITE)); });
    }
  }
  // Rinse, please
  if (time > 27.6 && time < 30) range(5, i => p.faded(0.8, () => mouth.rect(hinge + 4 + i * 3, 1 - (Math.floor(clock * 8) + i * 2) % 5, 1, 1, scene.steam(1))));
  if (time > 30 && time < 31.4) range(26, i => { const way = i / 26, age = time - 30; if (age > way * 0.5 && age < way * 0.5 + 0.9) p.faded(0.9, () => mouth.rect(hinge + jaw + way * 11, 4 - Math.round(Math.sin(way * 2.7) * 9), 1, 2, dim([170, 212, 246]))); });
  splash(p, scene, mouth.at(hinge + jaw + 11, 1), line, time - 30.5, 1.2);
  if (smiles) { const shine = 0.7 + Math.sin(clock * 5) * 0.3, sx = mouth.at(hinge + 12, 1), sy = line - 2; p.glow(sx, sy, 16, 0.55 * shine, [255, 250, 220]).rect(sx - 3, sy, 7, 1, WHITE).rect(sx, sy - 3, 1, 7, WHITE).dot(sx - 1, sy - 1, WHITE).dot(sx + 1, sy + 1, WHITE).dot(sx + 1, sy - 1, WHITE).dot(sx - 1, sy + 1, WHITE); }
  splash(p, scene, x + wide / 2, line, time - takes + 1.8, 1.4);
}

/* ---------- Hills and banks ---------- */

const UNICORN = [['..........y..', '.........y...', '.......mww...', '......mmwkw..', 't.wwwwmwwwww.', 'tmwwwwwww....', 't.wwwwwww....', '..w.w..w.w...', '.w...ww...w..'], ['..........y..', '.........y...', '.......mww...', '......mmwkw..', '..wwwwmwwwww.', 'tmwwwwwww....', 't.wwwwwww....', '...ww..ww....', '...w.ww.w....']];
const COLOURS = [[240, 96, 104], [250, 170, 84], [252, 226, 110], [120, 208, 132], [104, 166, 240], [176, 124, 226]];

/** The rainbow does not come from the rain. */
function paintUnicorn(p, scene, { turn, time, takes }) {
  const { left, width, clock, top } = scene, right = turn % 2 === 0, dim = scene.dim(0.1, 0.4), runs = takes - 5, edge = right ? -left - 20 : width - left + 20, goal = right ? width - left + 24 : -left - 24, at = clock => edge + (goal - edge) * clamp(clock / runs);
  const jumps = [[MILL.x, 44, 38], [56, 34, 26], [200, 90, 10]], high = x => jumps.reduce((sum, [middle, half, rows]) => Math.max(sum, Math.abs(x - middle) < half ? Math.cos((x - middle) / half * Math.PI / 2) * rows : 0), 0), foot = x => Math.max(crest(clamp(x, -left, width - left)) - high(x), scene.clearance(x + left, 8) - top + 14);
  const x = Math.round(at(time)), fades = 1 - ramp(time, runs - 1, takes - 0.4), back = right ? -1 : 1, trail = Math.ceil(Math.abs(x - edge) / 2);
  // What remains behind it hangs in the air for a while
  p.faded(fades * 0.72, () => range(Math.min(trail, 210), i => { const px = x + back * (5 + i * 2), row = foot(px) - 9, thin = clamp(1.15 - i / 210); if (thin > 0.1) COLOURS.forEach((tone, n) => (i * 7 + n * 3) % 11 < thin * 11 && p.rect(px, row + n, 2, 1, dim(tone))); }));
  if (time > runs) return;
  const y = Math.round(foot(x) - 9 - (high(x) < 2 ? Math.abs(Math.sin(clock * 7)) * 2 : 0));
  p.glow(x, y + 4, 14, 0.4, [255, 214, 250]);
  facing(p, x - 6, y, 13, right).sprite(0, 0, UNICORN[high(x) > 4 ? 0 : Math.floor(clock * 8) % 2], tinted({ w: WHITE, m: [250, 130, 196], t: [176, 124, 226], y: GOLD, k: INK }, dim));
  range(10, i => { const age = chance(i + scene.tick, 871); p.faded(1 - age, () => p.dot(x + back * (4 + age * 22) + Math.sin(i) * 3, y + chance(i, 872) * 12 - 1, i % 2 ? WHITE : GLOW)); });
}

const FIELD = 78, CROW = [['kk..kk.', '.kkkkk.', '...kkko'], ['.......', 'kkkkkk.', '.kkkkko', 'k....k.']], PERCHES = [[-8, -11], [7, -11], [-1, -19]];

/** He was meant to frighten them. But nobody else has ever asked him to dance. */
function paintScarecrow(p, scene, { time, takes }) {
  const { clock } = scene, dim = scene.distant(0.35, 0.15), base = 158, seen = shown(time, takes, 1.6), tries = time > 11 && time < 15, dances = time > 17.5 && time < 32, sway = dances ? Math.sin(clock * 3.2) : 0, x = FIELD + Math.round(sway * 2), arms = tries ? Math.floor(clock * 6) % 2 * 3 : dances ? Math.round(sway * 3) : 0;
  p.faded(seen, () => {
    p.rect(FIELD, base - 7, 1, 7, dim(WOOD));
    const straw = dim([236, 200, 104]), coat = dim([92, 116, 160]), patch = dim([208, 120, 70]);
    p.line(x - 8, base - 9 - arms, x, base - 10, coat).line(x, base - 10, x + 8, base - 9 + (tries ? -arms : arms), coat).line(x - 8, base - 8 - arms, x, base - 9, coat).line(x, base - 9, x + 8, base - 8 + (tries ? -arms : arms), coat);
    p.rect(x - 9, base - 9 - arms, 1, 2, straw).rect(x + 9, base - 9 + (tries ? -arms : arms), 1, 2, straw);
    p.rect(x - 2, base - 10, 5, 6, coat).rect(x - 1, base - 7, 2, 2, patch).rect(x - 2 + Math.round(sway), base - 4, 1, 2, straw).rect(x + 1 + Math.round(sway), base - 4, 2, 2, straw);
    p.rect(x - 1, base - 14, 4, 4, dim([232, 206, 158])).dot(x, base - 13, INK).dot(x + 2, base - 13, INK).rect(x, base - 11, 2, 1, dim(tries ? INK : [170, 70, 60]));
    const lost = time > 32.6 ? ramp(time, 32.6, 38) : 0, hat = dim([124, 84, 62]), hx = x - 3 + lost * 70, hy = base - 17 - lost * 60 - Math.sin(clock * 3) * lost * 3;
    if (lost < 1) p.faded((1 - lost) * 4, () => p.rect(hx, hy + 2, 8, 1, hat).rect(hx + 2, hy, 4, 2, hat).rect(hx + 2, hy + 1, 4, 1, dim(RED)));
    // Three crows come and stay. On his arms, and one on his hat
    PERCHES.forEach(([dx, dy], i) => {
      const comes = clamp((time - 3 - i * 1.3) / 3), goes = i === 2 ? lost : clamp((time - 33.4 - i * 0.7) / 3.6), startled = tries && Math.floor(clock * 3 + i) % 2 ? 2 : 0, side = i % 2 ? 1 : -1;
      if (!comes || goes === 1) return;
      const px = i === 2 ? hx + 1 + (1 - comes) * 50 : x + dx + side * ((1 - comes) * 70 + goes * 80), py = i === 2 ? hy - 3 - Math.sin((1 - comes) * 1.5) * 34 : base + dy - (i ? -1 : 1) * (dances ? arms : 0) - Math.sin((1 - comes) * 1.5) * 36 - goes * 48, flies = comes < 1 || goes > 0;
      facing(p, Math.round(px) - 3, Math.round(py - startled - (dances ? Math.floor(clock * 4 + i) % 2 : 0)), 7, flies ? (goes > 0 ? side > 0 : side < 0) : i !== 1).sprite(0, 0, CROW[flies ? Math.floor(clock * 8 + i) % 2 : 1], tinted({ k: [44, 42, 60], o: [232, 170, 80] }, dim));
    });
  });
  if (dances) tune(p, scene, x + 12, base - 18, 2, 3);
  if (tries) dizzy(p, scene, x, base - 18);
}
