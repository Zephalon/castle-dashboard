// The school of magic, a bow to the most famous one: lessons, post, pets and everything that goes wrong. See moments.js for how the scenes take turns, school.js has the great events.
import { GOLD, HAIR, HOUSES, PALE, RED, ROBE, STEEL, WOOD, burst, dizzy, guard, motorcar, pupil, ray } from './cast.js';
import { CHIMNEY, WATER } from './castle.js';
import { flame } from './fire.js';
import { write } from './letters.js';
import { INK, WHITE, chance, clamp, facing, lamp, mix, puff, ramp, range, tinted } from './pixels.js';
import { DEN, call, calm, free, guest, love, onstage, river, shown, sky, stairs, tune, whole } from './stages.js';
import { PATH, SKIN, road } from './village.js';
import { BANK, afloat, splash, surface } from './water.js';
import { FLOOR, UNIFORM } from './watch.js';
import { glide } from './wonders.js';


/** They need the left half of the terrace up to the gate, so the guard goes to the other side. */
const WIDE = { place: whole, crowds: 214 };

/** Stage -> scenes, see `STAGES` in moments.js. */
export const WIZARDS = {
  towers: {
    owlpost: { takes: 38, paint: paintOwlpost, place: calm },
  },
  terrace: {
    feathers: { takes: 40, paint: paintFeathers, ...WIDE },
    wands: { takes: 36, paint: paintWands, ...WIDE },
    sorting: { takes: 48, paint: paintSorting, ...WIDE },
    cloak: { takes: 39, paint: paintCloak, ...WIDE },
    pillar: { takes: 37, paint: paintPillar, ...WIDE },
    hound: { takes: 46, paint: paintHound, ...WIDE },
    chess: { takes: 43, paint: paintChess, ...WIDE },
    mandrakes: { takes: 39, paint: paintMandrakes, ...WIDE },
    howler: { takes: 33, paint: paintHowler, place: free, crowds: true },
  },
  river: {
    ferries: { ...river(48, 70), paint: paintFerries },
  },
  banks: {
    keeper: { layer: 'path', takes: 43, paint: paintKeeper, place: ({ left }) => left < -20 ? null : 0 },
  },
  sky: {
    car: { layer: 'sky', takes: 26, paint: paintCar, place: sky },
  },
};

/* ---------- Lessons on the terrace ---------- */

const FEATHER = ['..ww', 'www.', 's...'], TEACHER = { hair: [214, 212, 220], beard: [226, 224, 230], hat: [86, 62, 140], robe: [86, 62, 140] };

/** The first lesson: a feather has to fly. One of them takes it too seriously, another one means somebody else. */
function paintFeathers(p, scene, { time, takes }) {
  const { clock } = scene, dim = scene.dim(0, 0.3), bang = 19, rises = 23, falls = 29.5, high = Math.round((ramp(time, rises, rises + 2.5) - ramp(time, falls, falls + 0.4)) * 30 + (time > rises + 2 && time < falls ? Math.sin(clock * 3) * 2 : 0));
  const teacher = guest(time, 1.4, takes, 120, false, 9, 5, 10), class_ = [140, 154, 168].map((goal, i) => guest(time, (2 - i) * 0.9, takes - 1.4 - (2 - i) * 0.5, goal, false, 11)), looks = who => ({ ...who, right: who.walks && who.right });
  const feather = (x, y, sways = 0) => p.sprite(Math.round(x + Math.sin(clock * 1.6 + x) * sways), Math.round(y), FEATHER, { w: dim([252, 246, 236]), s: dim([190, 180, 206]) });
  onstage(p, () => {
    const show = ramp(time, 10, 12) - ramp(time, 14, 15.4), tip = teacher.here && pupil(p, scene, teacher, { ...TEACHER, lift: high, wand: time > 9 && time < 15 ? 0.3 + show * 0.4 : undefined });
    if (time > 8 && time < 31) feather(127, FLOOR - 3 - show * 20, show * 2);
    if (tip && show > 0.1) p.glow(...tip, 8, show * 0.4, [110, 130, 255]);
    class_.forEach((who, i) => {
      if (!who.here) return;
      const tries = [time > 15.4 && time < 30, time > 16 && time < bang, time > 21.6 && time < falls][i], pokes = i === 1 ? Math.sin(clock * 14) * 0.5 : Math.sin(clock * 3) * 0.15;
      const at = pupil(p, scene, looks(who), { hair: HAIR[i], scarf: HOUSES[0].colour, wand: tries ? (i === 2 ? 0.35 : 0.2) + pokes : undefined, sooty: i === 1 && time > bang && time < takes - 7 });
      if (tries) p.glow(...at, 6, 0.35, [110, 130, 255]).dot(...at, [226, 214, 255]);
      if (time > 8 && time < 31 && !(i === 1 && time > bang)) feather(who.x - 6, FLOOR - 3 - (i ? 0 : (ramp(time, 16, 19) - ramp(time, 28, 30)) * 24) - (i === 1 && tries ? Math.floor(clock * 12) % 2 : 0), i ? 0 : 3);
    });
    if (time > bang && time < bang + 3) p.faded((bang + 3 - time) / 2, () => range(5, i => puff(p, 150 + (i - 2) * (time - bang) * 3, FLOOR - 6 - (time - bang) * 7 - i % 2 * 3, 3 + i % 2, dim([90, 84, 96]))));
    // Nobody has aimed at the feather
    if (time > rises && time < falls) range(9, i => { const age = (clock * 0.8 + i / 9) % 1; p.faded(1 - age, () => p.dot(118 + chance(i, 603) * 9, FLOOR - high + age * 10, [200, 160, 255])); });
  });
  burst(p, 150, FLOOR - 4, time - bang, [[255, 190, 90], [255, 120, 70], WHITE], 26, 18);
  call(p, scene, 'LEVIOSA!', 130, FLOOR - 32, time - 9, 2.6, { colour: [214, 180, 255] });
}

/** Two wands, one bridge of light between them, and a loser who gets his wand back. */
function paintWands(p, scene, { time, takes }) {
  const { clock } = scene, from = 11, ends = 20.4, hero = guest(time, 1.6, takes, 122, false, 9), rival = guest(time, 0, takes - 1, 176, false, 12), bows = time > 8.2 && time < 9.4 ? 1 : 0, fights = time > from && time < ends;
  const robbed = time > ends && time < 28.4, back = clamp((time - 27.4) / 1), flies = clamp((time - ends) / 1.6), [red, green] = [[255, 92, 72], [92, 240, 130]];
  onstage(p, () => {
    const aims = time > 9.6 && time < ends + 0.3, a = hero.here && pupil(p, scene, { ...hero, down: hero.down + bows }, { hair: HAIR[0], scarf: HOUSES[0].colour, wand: aims ? 0.1 : time > 7 && time < 29.6 ? 0.8 : undefined });
    const b = rival.here && pupil(p, scene, { ...rival, down: rival.down + bows, right: rival.walks && rival.right }, { hair: HAIR[3], scarf: HOUSES[1].colour, wand: robbed || time < 7 || time > 29.6 ? undefined : aims ? 0.1 : 0.8, sooty: time > ends && time < 25 });
    if (fights && a && b) {
      const meet = 150 + Math.sin((time - from) * 1.5) * 13 * ramp(time, from, from + 2) + ramp(time, ends - 1.4, ends) * 20, ball = [meet, a[1] + Math.sin(clock * 9)];
      ray(p, scene, a, ball, red, 1.6), ray(p, scene, b, ball, green, 1.6);
      const pulse = 2 + Math.floor(clock * 10) % 2;
      p.glow(meet, ball[1], 20, 0.75, [255, 236, 170]).rect(meet - pulse, ball[1] - pulse, pulse * 2 + 1, pulse * 2 + 1, [255, 226, 130]).rect(meet - 1, ball[1] - 1, 3, 3, WHITE);
      range(14, i => { const age = (clock * 1.5 + chance(i, 604)) % 1, angle = i * 2.4; p.faded(1 - age, () => p.dot(meet + Math.cos(angle) * age * 15, ball[1] + Math.sin(angle) * age * 11 + age * age * 5, i % 2 ? red : green)); });
    }
    // The wand of the loser makes a long flight, and later a short one
    if (robbed) {
      const way = back || flies, x = back ? 128 + way * 46 : 174 - way * 46, y = FLOOR - 4 - Math.sin(way * Math.PI) * (back ? 14 : 44), turn = way < 1 && way > 0 ? clock * 14 : 0.3;
      if (flies < 1 || back) p.line(x - Math.cos(turn) * 2, y - Math.sin(turn) * 2, x + Math.cos(turn) * 2, y + Math.sin(turn) * 2, scene.dim(0, 0.4)([206, 156, 96]));
      else if (a) p.line(a[0] + 2, a[1], a[0] + 2, a[1] + 4, scene.dim(0, 0.4)([206, 156, 96]));
    }
  });
  burst(p, 174, FLOOR - 5, time - ends, [red, GOLD, WHITE], 34, 22, 1.6);
  call(p, scene, 'EXPELLIARMUS!', 128, FLOOR - 18, time - 9.8, 2.6, { colour: [255, 170, 150] });
}

const OLDHAT = [
  '......kk..',
  '....kkk...',
  '...kkk....',
  '...kkkk...',
  '..kkkkkk..',
  '..kekkek..',
  '..kkkkkk..',
  '.kkmmmmkk.',
  'kkkkkkkkkk',
], TURN = { from: 7.4, every: 8 }, STOOL = 148;

/** An old hat looks into every head and calls what it finds there. Who has been first the last time is not the first today. */
function paintSorting(p, scene, { turn, time, takes }) {
  const { clock } = scene, dim = scene.dim(0, 0.35), bright = scene.dim(0, 0.75), leaves = takes - 8, teacher = guest(time, 0, takes, 160, false, 12, 5, 10), there = ramp(time, 5.4, 6) * (1 - ramp(time, leaves, leaves + 0.8));
  const step = Math.floor((time - TURN.from) / TURN.every), age = (time - TURN.from) % TURN.every, sits = step >= 0 && step < 4 && age > 1.2 && age < 5.6, thinks = sits && age > 1.8, speaks = thinks && (age < 3.4 || age > 4.2) && Math.floor(clock * 7) % 2;
  onstage(p, () => {
    if (teacher.here) pupil(p, scene, { ...teacher, right: teacher.walks && teacher.right }, { ...TEACHER, robe: [44, 104, 82], hat: [44, 104, 82], beard: undefined, hair: [70, 58, 66], wand: time > 4.8 && time < 6.2 ? 0.3 : undefined });
    p.faded(there, () => p.rect(STOOL - 1, FLOOR - 4, 7, 1, dim(WOOD)).rect(STOOL, FLOOR - 3, 1, 3, dim(WOOD)).rect(STOOL + 4, FLOOR - 3, 1, 3, dim(WOOD)));
    range(4, i => {
      const { colour } = HOUSES[(i + turn) % 4], begins = TURN.from + i * TURN.every, waits = 134 - i * 7, done = time > begins + 4.2, mine = i === step && sits;
      const comes = Math.min(waits, DEN + Math.max(0, time - 0.8 - i * 0.7) * 11), chair = comes + (STOOL - waits) * ramp(time, begins, begins + 1), goal = chair + (168 + i * 5 - STOOL) * ramp(time, begins + 5.6, begins + 6.8), goes = Math.max(0, time - leaves - (3 - i) * 0.45) * 13, x = goal - goes;
      const walks = comes < waits || goes > 0 || time > begins && time < begins + 1 || time > begins + 5.6 && time < begins + 6.8;
      if (time > 0.8 + i * 0.7 && x > DEN) pupil(p, scene, { x, down: stairs(x), right: !goes, walks }, { hair: HAIR[(i * 3 + turn) % 4], scarf: done ? colour : undefined, lift: mine ? 3 : done && !goes && time < begins + 7 ? Math.abs(Math.sin(clock * 9)) * 2 : 0 });
    });
    // It lies on the stool or sits on a head, and then it reaches down to the nose
    const y = Math.round(FLOOR - 13 - ramp(age, 1.2, 1.7) * (sits ? 5 : 0) - (sits && age < 1.8 ? 4 * (1 - ramp(age, 1.4, 1.8)) : 0)) + (speaks ? 1 : 0);
    p.faded(there, () => p.sprite(STOOL - 3, y, OLDHAT, { k: bright([146, 104, 68]), e: thinks && age > 1.9 && age < 3.6 ? bright([100, 70, 46]) : INK, m: speaks ? INK : bright([104, 70, 46]) }));
  });
  burst(p, STOOL + 2, FLOOR - 6, time - 5.4, [GOLD, WHITE], 16, 9);
  range(4, i => {
    const { colour, sign } = HOUSES[(i + turn) % 4], since = time - TURN.from - i * TURN.every, tone = mix(colour, WHITE, 0.35);
    burst(p, STOOL + 2, FLOOR - 16, since - 4.2, [tone, colour, WHITE], 34, 26, 2);
    // Its answer is no word, but the sign of a house
    if (since > 4.2 && since < 7) p.faded((7 - since) * 1.5, () => { const y = Math.round(FLOOR - 27 - ramp(since, 4.2, 4.8) * 9); p.rect(STOOL - 4, y - 2, 13, 11, INK).rect(STOOL - 3, y - 1, 11, 9, colour).sprite(STOOL - 1, y, sign, { g: WHITE }); });
  });
}

/** Two shoes go for a walk, a helmet flies, and the guard doubts his mind. */
function paintCloak(p, scene, { time, takes }) {
  const { clock } = scene, hides = 7.6, shows = 28, hero = guest(time, 1, takes, 126, false, 9), gone = ramp(time, hides, hides + 1) - ramp(time, shows, shows + 0.6), steals = 20, drops = 31;
  // Under the cloak: past the guard, back again and away with his helmet
  const way = time < hides ? hero.x : 126 + ramp(time, 9.4, 12.6) * 36 + ramp(time, 15.6, 17.2) * 17 - ramp(time, 20.6, 23.4) * 51 + ramp(time, 25, 26.4) * 8, walks = [[9.4, 12.6], [15.6, 17.2], [20.6, 23.4], [25, 26.4]].some(([from, to]) => time > from && time < to), x = time > 30 && hero.walks ? DEN + (hero.x - DEN) * (134 - DEN) / (126 - DEN) : way;
  const watch = guest(time, 0, takes - 1.4, 170, false, 11), chases = ramp(time, 22, 24.4) * 26, turned = time > 13.6 && time < 17.4 || time > 21.4, guardX = watch.walks ? watch.x - (time > 30 ? Math.min(26, watch.x - DEN) : 0) : watch.x - chases;
  const helmet = time > steals && time < drops, cap = time > steals + 0.6 ? [x, FLOOR - 13 - Math.abs(Math.sin(clock * 3)) * 5 * (time > 24 && time < shows ? 1 : 0.3)] : [170 + (x - 170) * ramp(time, steals, steals + 0.6), FLOOR - 9 - ramp(time, steals, steals + 0.6) * 4];
  const dim = scene.dim(0, 0.35);
  onstage(p, () => {
    if (watch.here) guard(p, scene, { ...watch, x: guardX, down: watch.walks ? stairs(guardX, 5, 7) : 0, right: watch.walks ? watch.right : !turned, walks: watch.walks || time > 22 && time < 24.4 }, { bare: helmet, hop: time > 24.4 && time < shows ? Math.abs(Math.sin(clock * 6)) * 3 : 0 });
    if (hero.here) {
      const who = { x, down: hero.walks ? stairs(x) : 0, right: hero.walks ? hero.right : time < 18 && !(time > 20.6 && time < 23.4), walks: hero.walks || walks };
      p.faded(1 - gone * 0.95, () => pupil(p, scene, who, { hair: HAIR[0], scarf: HOUSES[0].colour }));
      if (gone > 0.4) facing(p, Math.round(x), FLOOR - 1, 5, who.right).sprite(0, 0, [walks && Math.floor(clock * 5) % 2 ? '..kk.' : '.k.k.'], { k: dim([96, 70, 60]) });
      // The cloak flows over him from the head down
      if (gone > 0 && gone < 1) range(12, i => p.faded(0.9, () => p.dot(x - 1 + chance(i + Math.floor(clock * 9), 605) * 7, FLOOR - 9 + gone * 9 + chance(i, 606) * 2, i % 2 ? [190, 214, 255] : WHITE)));
      if (gone === 1 && walks) range(3, i => p.faded(0.5 - i * 0.14, () => p.dot(x + (who.right ? -3 - i * 4 : 7 + i * 4), FLOOR - 1, dim(WHITE))));
    }
    if (helmet) p.sprite(Math.round(cap[0] + 1), Math.round(cap[1] + (time > shows + 0.5 ? 5 : 0)), ['.h.', 'hhh'], { h: dim(UNIFORM.h) });
  });
  call(p, scene, '!', guardX + 2, FLOOR - 19, time - 24.8, 2, { size: 2, colour: [196, 220, 255] });
}

const TROLLEY = ['..oo....', '.oeeo...', '.owwo...', 'bbbbbbb.', 'cccccccs', 'cccccccs', '.k....k.'], PILLAR = { x: 171, wide: 13, tall: 27 }, RUNS = [3.6, 8, 12.4], DASH = 24;

/** Run straight at it and do not be afraid. That only works for some. */
function paintPillar(p, scene, { time, takes }) {
  const { clock } = scene, dim = scene.dim(0, 0.35), { x, wide, tall } = PILLAR, there = shown(time, takes, 1.4), top = FLOOR - tall, bonk = 25.9, brick = [[226, 172, 122], [196, 138, 96], [150, 98, 74]].map(dim);
  onstage(p, () => {
    p.faded(there, () => {
      p.rect(x, top + 2, wide, tall - 2, brick[1]).rect(x, top + 2, 1, tall - 2, brick[0]).rect(x + wide - 2, top + 2, 2, tall - 2, brick[2]).rect(x - 1, top, wide + 2, 2, dim([214, 200, 180])).rect(x - 1, FLOOR - 2, wide + 2, 2, dim([170, 156, 146]));
      range(tall / 3 - 2, row => range(3, i => p.rect(x + 1 + i * 4 + row % 2 * 2, top + 4 + row * 3, 1, 2, brick[2])));
      // Its sign: nine and three quarters
      p.rect(x - 3, top + 4, wide + 6, 11, dim([250, 244, 230])).digit(x - 1, top + 7, 9, dim(RED)).line(x + 7, top + 12, x + 10, top + 6, dim(RED)).sprite(x + 4, top + 5, ['rr', '.r', 'rr', '.r', 'rr'], { r: dim(RED) }).sprite(x + 11, top + 9, ['r.r', 'r.r', 'rrr', '..r', '..r'], { r: dim(RED) });
    });
    const enters = RUNS.map(from => from + (x - DEN - 9) / DASH);
    p.within([[DEN - 2, 60, x - DEN + 2, 90]], () => RUNS.forEach((from, i) => {
      const at = DEN - 6 + Math.max(0, time - from) * DASH;
      if (time < from || at > x + 8) return;
      const down = stairs(at + 6, 5, 7), hop = Math.floor(clock * 9) % 2;
      p.sprite(Math.round(at + 5), FLOOR - 7 + down - hop, TROLLEY, tinted({ o: GOLD, e: PALE, w: PALE, b: [[122, 70, 52], [70, 84, 130], [104, 60, 96]][i], c: [[150, 92, 62], [92, 110, 160], [134, 82, 122]][i], s: STEEL, k: INK }, dim));
      pupil(p, scene, { x: at, down, walks: true }, { hair: HAIR[[0, 1, 2][i]] });
    }));
    enters.forEach(at => { const age = time - at; if (age > 0 && age < 0.9) p.glow(x, FLOOR - 6, 18, (0.9 - age) * 0.9, [255, 240, 190]); });
    // Behind it somebody is under steam
    range(6, i => { const age = (clock * 0.5 + i / 6) % 1; p.faded(Math.sin(age * Math.PI) * 0.6 * (ramp(time, 5, 7) - ramp(time, 21, 23)), () => puff(p, x + wide - 2 + age * 6 + i % 2 * 2, top - 1 - age * 16, 2 + Math.round(age * 2), scene.steam(0.85))); });
    const copy = guest(time, 15.6, takes, 134, false, 9), rush = time > 24 && time < bonk ? (time - 24) / (bonk - 24) : 0, lies = time > bonk && time < 30.4;
    if (copy.here) guard(p, scene, { ...copy, x: lies ? 158 : copy.x + rush ** 1.4 * 31 - (time > 23 && time < 24 ? (time - 23) * 3 : 0) + (time > 30.4 ? 26 * (1 - ramp(time, 30.4, 32)) : 0), walks: copy.walks || rush > 0 || time > 30.4 }, { flat: lies });
    if (lies) dizzy(p, scene, 166, FLOOR - 6);
  });
  RUNS.forEach(from => burst(p, x, FLOOR - 6, time - from - (x - DEN - 9) / DASH, [GOLD, WHITE, [190, 214, 255]], 22, 14));
  burst(p, x, FLOOR - 7, time - bonk, [[176, 92, 70], STEEL], 14, 10);
}

/* ---------- The hound ---------- */

const HOUND = [
  '....oooooooooooooooo.......',
  '...obbbbbbbbbbbbbbbboo.....',
  '..obbbbbbbbbbbbbbbbbbbo....',
  '..obbbbbbbbbbbbbbbbbbbo....',
  '..obbbbbbbbbbbbbbbbbbbo....',
  '..osbbbbbbbbbbbbbbbbbbo....',
  '...osbbbssssssssbbbbbso....',
  '....oooooooooooooooooo.....',
], LEGS = [[
  '...obbbo.oso..obbbbo.oso...',
  '...obbo..oso...obbbo.oso...',
  '...obbo..oso....obbo.oso...',
  '..obbbo.osso...obbbo.osso..',
  '..ooooo.oooo...ooooo.oooo..',
], [
  '...osobbbo....osobbbbo.....',
  '..oso..obbo..oso..obbo.....',
  '..oso..obbo..oso...obbo....',
  '.osso.obbbo.osso..obbbo....',
  '.oooo.ooooo.oooo..ooooo....',
]], TAIL = [['....oo', '...obo', '...obo', '..obbo', '.obbo.', 'obbo..', 'boo...'], ['......', '......', '..oooo', '.obbbo', 'obboo.', 'bbo...', 'oo....']];
const MUZZLE = {
  calm: ['......ooooo...', '.....obbboddo.', '.....obbboddo.', '.ooooebbbodddo', 'okkbbbbbboddo.', 'okbbbbbbbbooo.', 'obbbbbbbbbbbo.', '.oollllbbbbo..', '...ooooooooo..'],
  barks: ['......ooooo...', '.....obbboddo.', '.ooooebbboddo.', 'okkbbbbbbodddo', 'okbbbbbbbboddo', '.owrwobbbbooo.', '.orrrrobbbbbo.', '.ollllbbbbbo..', '..ooooooooo...'],
  sleeps: ['......ooooo...', '.....obbboddo.', '.....obbboddo.', '.oooobbbbodddo', 'okkbbssbboddo.', 'okbbbbbbbbooo.', 'obbbbbbbbbbbo.', '.oollllbbbbo..', '...ooooooooo..'],
};
const NECKS = [[4, -14], [-6, -8], [-10, 1]], CHEST = [7, 3], DOZES = [18.6, 20.2, 21.8], WAKES = 28;   // of its three heads, the last one is in front, where they come together, and when they fall asleep

/** Three heads, one weakness: music. As soon as it stops, they are awake again, but not everybody who barks also bites. */
function paintHound(p, scene, { time, takes }) {
  const { clock } = scene, dim = scene.dim(0, 0.3), dog = guest(time, 0, takes, 150, true, 15, 25, 20), child = guest(time, 7, takes + 8, 122, false, 8), rides = time > 38.4, sneaks = ramp(time, 23.4, 26.6) * 14, lies = ramp(time, 22, 23) * (1 - ramp(time, WAKES - 0.2, WAKES)), plays = time > 16.4 && time < 26.8;
  const colours = tinted({ b: [112, 108, 142], s: [78, 74, 104], o: [38, 34, 56], d: [60, 54, 84], l: [176, 172, 200], k: INK, e: [255, 226, 120], w: WHITE, r: [240, 110, 120] }, dim), furs = [[90, 86, 118], [104, 100, 133], [122, 118, 152]].map(fur => dim(fur));
  const licks = time > 30.4 && time < 34, right = dog.walks && dog.right, y = Math.round(FLOOR - 12 + dog.down + lies * 4);
  onstage(p, () => {
    const { sprite, rect, at } = facing(p, dog.x, y, 27, !right), wags = !lies && time > 29 && Math.floor(clock * 9) % 2;
    const head = ([dx, dy], i) => {
      const asleep = time > DOZES[i] && time < WAKES + i * 0.2, barks = (time > 10 && time < 16 || time > WAKES && time < WAKES + 2) && Math.floor(clock * 5 + i * 1.7) % 3 === 0, low = i === 2 && licks ? 1 : 0;
      // Asleep it sinks onto the floor or onto the one below
      const x = dx - low, top = Math.round(dy + (asleep ? 4 - i : 0) + Math.sin(clock * (asleep ? 1.4 : 2.2) + i * 2) * 0.6), neck = (size, long, tone) => range(long, n => rect(Math.round(x + 9 + (CHEST[0] - x - 9) * n / 8 - size / 2), Math.round(top + 5 + (CHEST[1] - top - 5) * n / 8 - size / 2), size, size, tone(n)));
      // Down there it is one with the body
      neck(7, 7, () => colours.o), neck(5, 10, n => mix(furs[i], colours.b, clamp(n / 8)));
      sprite(x, top, MUZZLE[asleep ? 'sleeps' : barks ? 'barks' : 'calm'], { ...colours, b: furs[i] });
      if (low) rect(x - 2, top + 5 + Math.floor(clock * 6) % 2, 4, 2, colours.r);
      if (asleep) { const age = (clock * 0.4 + i / 3) % 1; p.faded(1 - age, () => write(p, 'Z', at(x, 3) - age * 5, y + top - 2 - age * 9, dim(PALE))); }
    };
    head(NECKS[0], 0);
    sprite(21, -4, TAIL[wags ? 1 : 0], colours);
    if (!lies) sprite(0, 7, LEGS[dog.walks ? Math.floor(clock * 6) % 2 : 0], colours);
    sprite(0, 0, HOUND, colours);
    if (rides) pupil(p, scene, { x: at(14, 5), right }, { hair: HAIR[2], scarf: HOUSES[3].colour, lift: 11 - dog.down });
    NECKS.slice(1).forEach((place, i) => head(place, i + 1));
    if (child.here && !rides) {
      const x = child.x + sneaks, hop = time > 36.8 ? Math.sin(clamp((time - 36.8) / 1.6) * Math.PI) * 18 : 0;
      pupil(p, scene, { ...child, x: x + clamp((time - 36.8) / 1.6) * 24, walks: child.walks || time > 23.4 && time < 26.6 }, { hair: HAIR[2], scarf: HOUSES[3].colour, lift: hop + clamp((time - 36.8) / 1.6) * 10 });
      // His flute
      if (plays) p.rect(x + 5, FLOOR - 5, 4, 1, dim(GOLD));
    }
  });
  if (plays) tune(p, scene, 128 + sneaks, FLOOR - 9, 3, 4);
  range(3, i => love(p, 140 + i * 7, FLOOR - 18 - i * 3, time - 33 - i * 0.6));
}

/* ---------- Chess ---------- */

const CHESSMEN = {
  pawn: ['.lb.', '.lb.', '..b.', '.lb.', '.lb.', 'lbbd', 'lbbd'].map(row => `.${row}..`),
  rook: ['lb.b.bd', 'lbbbbbd', '.lbbbd.', '..lbd..', '..lbd..', '..lbd..', '.lbbbd.', 'lbbbbbd', 'lbbbbbd'],
  horse: ['...l.b.', '..lbbb.', '.lbebbb', 'lbbbbbb', 'lbbdbbb', '...lbbb', '..lbbbd', '.lbbbd.', 'lbbbbbd', 'lbbbbbd'],
  queen: ['...g...', 'g..b..g', 'lb.b.bd', '.lbbbd.', '..lbd..', '..lbd..', '..lbd..', '..lbd..', '.lbbbd.', 'lbbbbbd', 'lbbbbbd'],
  king: ['...g...', '..ggg..', '...g...', '.lbbbd.', 'lbbbbbd', '.lbbbd.', '..lbd..', '..lbd..', '..lbd..', '.lbbbd.', 'lbbbbbd', 'lbbbbbd'],
};

/** A game in which the losers go to pieces. Afterwards they put themselves together again. */
function paintChess(p, scene, { time, takes }) {
  const { clock } = scene, dim = scene.dim(0, 0.3), hits = [12, 17.4], mate = 26, again = 32, slide = (from, to, begins, lasts = 0.8) => (to - from) * ramp(time, begins, begins + lasts);
  const white = tinted({ l: WHITE, b: [226, 220, 206], d: [174, 166, 166], g: GOLD, e: INK }, dim), black = tinted({ l: [112, 104, 138], b: [70, 64, 92], d: [44, 38, 62], g: [206, 160, 70], e: [255, 120, 90] }, dim);
  const hop = begins => Math.sin(clamp((time - begins) / 1.1) * Math.PI) * 14, shakes = (from, to) => time > from && time < to ? Math.floor(clock * 14) % 2 : 0;
  // Piece, its colours, column, rows above the floor, and when it goes to pieces
  const men = [
    ['king', white, 112, 0],
    ['queen', white, 122 + slide(122, 143, 16.6) + slide(143, 163, 21.4), 0],
    ['horse', white, 132 + slide(132, 146, 6.4, 1.1) + slide(146, 132, again, 1.6), hop(6.4), hits[0]],
    ['rook', black, 165 + slide(165, 150, 11.4, 0.6) + slide(150, 156, again, 1.6), 0, hits[1]],
    ['pawn', black, 158 + slide(158, 176, 19.6, 1.4) + shakes(17.6, 19.6), 0],
    ['king', black, 177 + shakes(22.4, mate + 1), 0],
  ];
  onstage(p, () => {
    p.faded(shown(time, takes, 1.4), () => range(19, i => p.rect(110 + i * 4, FLOOR - 1, 4, 1, (i % 2 ? white : black).b)));
    men.forEach(([name, colours, x, lift, breaks], i) => {
      const rows = CHESSMEN[name], up = clamp((time - 0.8 - i * 0.35) / 0.9) * clamp((takes - 0.4 - time - i * 0.2) / 0.9), whole_ = !breaks || time < breaks || time > again + 1.6, falls = name === 'king' && colours === black && time > mate + 1 && time < again;
      if (up <= 0) return;
      const y = Math.round(FLOOR - 1 - rows.length * up - lift);
      if (falls) return void p.sprite(Math.round(x) - 5, FLOOR - 7, rows.slice(3).reduce((lying, row) => lying.map((line, n) => row[n] + line), Array(7).fill('')), colours);
      if (whole_) return void p.within([[100, 60, 90, FLOOR - 61]], () => (breaks && time > again + 1.6 && time < again + 1.9 ? p.glow(x + 3, y + 5, 12, 0.6) : p).sprite(Math.round(x), y, rows, colours));
      // Its shards lie around and later fly back
      const back = ramp(time, again, again + 1.6), age = (time - breaks) * (1 - back);
      range(24, n => { const out = clamp(age * 2.4) * (chance(n, 607) - 0.5) * 34, flies = Math.max(0, Math.sin(clamp(age * 1.6) * Math.PI)) * (6 + chance(n, 608) * 16); p.rect(clamp(x + 3 + out, 110, 184), Math.round(FLOOR - 3 - flies - back * Math.sin(back * Math.PI) * 18 - (back ? n % 9 * back : 0)), 1 + n % 2, 1 + n % 2, colours['lbd'[n % 3]]); });
    });
    // The queen draws her sword
    if (time > 15.6 && time < 18.2 || time > 22.6 && time < 28) { const x = men[1][2] + 7, cuts = time > hits[1] - 0.3 && time < hits[1] + 0.6; p.line(x, FLOOR - 7, x + (cuts ? 6 : 2), FLOOR - (cuts ? 8 : 14), WHITE); }
  });
  hits.forEach(at => burst(p, 150, FLOOR - 7, time - at, [WHITE, STEEL, GOLD], 30, 22));
  call(p, scene, 'MATT!', 158, FLOOR - 34, time - mate, 2.6, { size: 2, colour: GOLD });
}

/* ---------- Herbs and post ---------- */

const ROOT = [['g.g.g', '.ggg.', '.rrr.', 'rkrkr', 'rrrrr', 'rmmmr', '.rrr.', '.r.r.'], ['.g.g.', 'gggg.', '.rrr.', 'rkrkr', 'rrrrr', '.rmr.', '.rrr.', 'r...r']], CRIES = [[11, 15], [18.6, 22], [30, 32.4]], SINGS = [24.6, 29.8];

/** Whoever pulls a mandrake should cover his ears. Everybody has been told, except the guard. */
function paintMandrakes(p, scene, { time, takes }) {
  const { clock } = scene, dim = scene.dim(0, 0.3), cries = CRIES.find(([from, to]) => time > from && time < to), pots = shown(time, takes, 2), muffs = time > 9 && time < takes - 6.6, pink = dim([250, 150, 180]);
  const crew = [[126, TEACHER], [144, { hair: HAIR[1], scarf: HOUSES[3].colour }], [160, { hair: HAIR[3], scarf: HOUSES[2].colour }]].map(([goal, look], i) => [guest(time, (2 - i) * 0.8, takes - 1 - (2 - i) * 0.4, goal, false, 11, 5, 10), look]), pulls = [CRIES[0], CRIES[1], [SINGS[0], CRIES[2][1]]];
  const watch = guest(time, 7.4, takes, 178, false, 12), flat = CRIES.some(([from, to]) => time > from + 0.9 && time < to + (to < 20 ? 1.6 : 1));
  onstage(p, () => {
    crew.forEach(([who, look], i) => {
      const [from, to] = pulls[i], out = ramp(time, from, from + 0.4) - ramp(time, to, to + 0.5), pot = [126, 144, 160][i] + 7;
      if (out > 0) p.sprite(pot, Math.round(FLOOR - 5 - out * 6), ROOT[Math.floor(clock * (cries ? 9 : 3)) % 2], tinted({ g: [96, 176, 84], r: [206, 164, 116], k: INK, m: [120, 40, 48] }, dim));
      p.faded(pots, () => p.rect(pot, FLOOR - 4, 5, 1, dim([206, 118, 78])).rect(pot, FLOOR - 3, 5, 2, dim([176, 92, 62])).rect(pot + 1, FLOOR - 1, 3, 1, dim([146, 74, 54])));
      if (out < 0.2) p.faded(pots, () => p.sprite(pot, FLOOR - 6, ['g.g.g', '.ggg.'], { g: dim([96, 176, 84]) }));
      if (!who.here) return;
      pupil(p, scene, who, { ...look, wand: undefined });
      if (out > 0.2) p.rect(who.x + 5, FLOOR - 5, 2, 1, dim(SKIN));
      if (muffs) p.rect(who.x + 1, FLOOR - 6 + who.down, 2, 2, pink).rect(who.x + 1, FLOOR - 8 + who.down, 3, 1, pink);
    });
    if (watch.here) guard(p, scene, { ...watch, right: watch.walks && watch.right }, { flat: flat && !watch.walks });
    if (flat && !watch.walks) dizzy(p, scene, 184, FLOOR - 6);
    // It can be seen how loud it is
    if (cries) range(4, i => { const age = (clock * 1.4 + i / 4) % 1, x = [135, 153, 169][CRIES.indexOf(cries)]; p.faded((1 - age) * 0.8, () => range(26, n => p.dot(x + Math.cos(n * 0.2417) * (4 + age * 28), FLOOR - 9 + Math.sin(n * 0.2417) * (3 + age * 20), [255, 236, 190]))); });
  });
  if (time > SINGS[0] && time < SINGS[1]) tune(p, scene, 169, FLOOR - 13, 2, 4);
  call(p, scene, 'WÄÄÄH!', 136, FLOOR - 34, time - CRIES[0][0] - 0.3, CRIES[0][1] - CRIES[0][0] - 0.4, { size: 2, colour: [255, 214, 130] });
}

const OWL = [['w.....w', 'ww.b.ww', '.wbbbw.', '..bob..'], ['...b...', '..bbb..', 'wwbbbww', 'w..o..w']], LETTER = ['ppp', 'prp'], PLUMAGE = [[236, 230, 220], [160, 120, 84], [122, 100, 88], [206, 170, 120]];

/** An owl on the wing, with or without a letter. */
export function owl(p, scene, x, y, i, letter, colour) {
  const dim = scene.dim(0.1, 0.35), fur = PLUMAGE[i % 4];
  p.sprite(Math.round(x) - 3, Math.round(y), OWL[Math.floor(scene.clock * 6 + i * 0.7) % 2], tinted({ w: mix(fur, INK, 0.15), b: fur, o: GOLD }, dim));
  if (letter) p.sprite(Math.round(x) - 1, Math.round(y) + 4, LETTER, { p: dim(colour ?? [250, 242, 222]), r: dim(RED) });
}

const RUMBLES = 19.4;

/** At first there is one letter, then there are a hundred. In the end they come out of the chimney again. */
function paintOwlpost(p, scene, { time }) {
  const { left, top, width, clock, windows } = scene, goals = windows.filter(({ y }) => y < 104), dim = scene.dim(0, 0.35), room = (x, y) => y + top > scene.clearance(x + left, 4);
  range(17, i => {
    const begins = 0.4 + (i ? 2.6 + i * 0.85 : 0), way = (time - begins) / 7, side = i % 2 ? 1 : -1, pane = goals[Math.floor(chance(i, 611) * goals.length)] ?? { x: 200, y: 80 }, home = side < 0 ? -left - 8 : width - left + 8;
    if (way <= 0 || way >= 1) return;
    const there = way < 0.55, share = there ? 1 - (1 - way / 0.55) ** 1.5 : ((way - 0.55) / 0.45) ** 1.5, x = there ? home + (pane.x - home) * share : pane.x + (-home + 400 - pane.x) * share, y = there ? 34 + chance(i, 612) * 40 + (pane.y - 8 - 34 - chance(i, 612) * 40) * share : pane.y - 8 - share * 50;
    if (room(x, y)) owl(p, scene, x, y + Math.sin(clock * 5 + i) * 1.5, i, there);
  });
  // The chimney has swallowed them all
  const [cx, cy] = CHIMNEY, grumbles = time > RUMBLES - 2.4 && time < RUMBLES;
  if (grumbles) range(5, i => p.rect(cx - 3 + chance(Math.floor(clock * 12) + i, 613) * 9, cy - 2 - chance(Math.floor(clock * 12) + i, 614) * 5, 2, 2, scene.steam(0.7)));
  if (time > RUMBLES) range(90, i => {
    const age = time - RUMBLES - i * 0.13, up = 34 + chance(i, 615) * 22, spread = (chance(i, 616) - 0.36) * 26, peak = up / 30;
    if (age < 0) return;
    const falls = Math.max(0, age - peak), x = cx + 2 + spread * Math.min(age, 6) + Math.sin(age * 2.6 + i) * 3 * clamp(falls), y = cy - up * Math.sin(Math.min(1, age / peak) * Math.PI / 2) + falls * 13;
    if (y < 136 && room(x, y)) p.faded(clamp((136 - y) / 8) * clamp((37.6 - time)), () => p.sprite(Math.round(x), Math.round(y), Math.floor(age * 4 + i) % 3 ? LETTER : ['pp', 'pp', 'pp'], { p: dim([250, 242, 222]), r: dim(RED) }));
  });
}

const SEALED = ['rrrrrrrrr', 'rdrrrrrdr', 'rrdrgrdrr', 'rrrdgdrrr', 'rrrrrrrrr', 'rrrrrrrrr'], ROARS = [['r.......r', 'rrrrrrrrr', 'rkrrrrrkr', 'wkwkwkwkw', 'kkkmmmkkk', 'kmmmmmmmk', 'wkwkwkwkw', 'rrrrrrrrr'], ['r.......r', 'rrrrrrrrr', 'rkrrrrrkr', 'wwwwwwwww', 'kmmmmmmmk', 'wwwwwwwww', 'rrrrrrrrr']], SCOLDS = [12.4, 25];

/** A red envelope is never a good sign. But mothers only mean well. */
function paintHowler(p, scene, { time, takes }) {
  const { clock } = scene, dim = scene.dim(0, 0.35), man = guest(time, 0, takes, 140, false, 9), [from, to] = SCOLDS, roars = time > from && time < to, x = 157, y = Math.round(FLOOR - 17 + Math.sin(clock * 2) * 1.5), flight = clamp((time - 4) / 3.6), leaves = clamp((time - 7.6) / 4), kind = time > 21.6;
  const blown = clamp((time - from) / 0.9), cap = [138 - blown * 16, FLOOR - 7 - Math.sin(blown * Math.PI) * 14 + blown * 5];
  onstage(p, () => {
    if (man.here) guard(p, scene, { ...man, x: man.x - (roars && !kind ? 2 + Math.floor(clock * 9) % 2 : 0) }, { bare: time > from && time < 27.6 });
    if (time > from && time < 27.6) p.sprite(Math.round(cap[0]), Math.round(cap[1]), ['.h.', 'hhh'], { h: dim(UNIFORM.h) });
    if (time > 7.6 && time < to + 0.2) {
      const shakes = time > 10.2 && time < from || roars && !kind ? Math.floor(clock * 14) % 2 : 0, colours = tinted({ r: kind ? [244, 120, 130] : [222, 48, 44], d: [150, 28, 36], g: GOLD, k: INK, w: WHITE, m: [250, 130, 130] }, dim), opens = roars && (kind ? Math.floor(clock * 3) % 2 : Math.floor(clock * 8) % 2);
      p.glow(x + 5, y + 4, 16, time > 10 ? 0.45 : 0, [255, 110, 80]).sprite(x + shakes, y, roars ? ROARS[opens ? 0 : 1] : SEALED, colours);
      if (time > 9.6 && !kind) range(5, i => { const age = (clock * 0.9 + i / 5) % 1; p.faded((1 - age) * 0.7, () => puff(p, x + i * 2, y - 1 - age * 9, 1 + Math.round(age * 2), dim([120, 110, 120]))); });
      if (roars && !kind) range(9, i => { const age = (clock * 2 + i / 9) % 1; p.faded(1 - age, () => p.rect(x - 2 - age * 14, y + 3 + (i - 4) * (0.4 + age * 1.1), 2, 1, [255, 200, 150])); });
    }
    const shreds = time - to;
    if (shreds > 0 && shreds < 4) range(20, i => p.faded(4 - shreds, () => p.rect(x + 4 + (chance(i, 617) - 0.5) * 26 * clamp(shreds) + Math.sin(shreds * 3 + i) * 2, Math.min(FLOOR - 1, y + 3 - Math.sin(clamp(shreds) * Math.PI) * 6 + shreds * (3 + chance(i, 618) * 3)), 1 + i % 2, 1, dim(i % 3 ? [222, 48, 44] : [250, 242, 222]))));
  });
  if (flight > 0 && leaves < 1) owl(p, scene, leaves ? x + 4 + leaves ** 1.4 * 130 : DEN - 60 + flight * (x + 4 - DEN + 60), leaves ? y - 5 - leaves * 60 : 60 + ramp(flight, 0, 1) * (y - 65), 1, !leaves, [222, 48, 44]);
  burst(p, x + 4, y + 3, time - to, [RED, GOLD, WHITE], 20, 14);
  call(p, scene, 'WO WARST DU?!', 156, y - 17, time - from, 2.8, { colour: [255, 150, 120] });
  range(2, i => love(p, x + 2 + i * 4, y - 4, time - 22.2 - i));
}

/* ---------- River ---------- */

const FERRY = ['....k....k...', '...kkk..kkk..', '...fff..fff..', '...rrr..rrr..', 'bwwwwwwwwwwwb', '.bbbbbbbbbbb.', '..ddddddddd..'], TENTACLE = 17;

/** The youngest come across the water. Somebody down there has been waiting for them. */
function paintFerries(p, scene, { turn, x: start, time, takes }) {
  const { top, clock, state } = scene, right = turn % 2 === 0, dim = scene.dim(0.4, 0.45), dark = state.night > 0.2, at = i => start + (right ? 1 : 57) + (right ? 1 : -1) * (i * 17 + time * 0.12), base = top + WATER + BANK - 2;
  const lost = 18, saved = 31, up = ramp(time, 23, 26) * (1 - ramp(time, 36, 39)), last = 0, boat = Math.round(at(last)), hat = [boat + (right ? 9 : 1), base - 7];
  // The arm belongs to somebody large
  const reach = up * TENTACLE, foot = boat + (right ? -7 : 18), swing = n => foot + Math.sin(clock * 1.5 - n * 0.22) * n * 0.16 + (right ? 1 : -1) * ramp(time, 28, 30) * (1 - ramp(time, saved, saved + 1.4)) * (n / TENTACLE) ** 2 * 14, tip = [swing(reach), base - reach], skin = [[186, 104, 128], [150, 76, 108]].map(dim);
  if (up > 0.02) surface(p, scene, base + 1, foot - 2, 5, reach, () => range(Math.ceil(reach) + 1, n => p.rect(swing(n) - (n < 8 ? 1 : 0), base - n, n < 8 ? 4 : n < 14 ? 3 : 2, 1, skin[n % 3 ? 0 : 1])));
  p.faded(shown(time, takes, 2.4), () => range(4, i => {
    const x = at(i), line = base + [0, 3, 1, 4][i], bob = Math.sin(clock * 1.5 + i * 1.9) > 0.3 ? 1 : 0, bare = i === last && time > lost && time < saved, looks = tinted({ k: ROBE, f: SKIN, r: HOUSES[i].colour, b: [124, 82, 56], w: [168, 118, 78], d: [92, 58, 44] }, dim);
    afloat(p, scene, { x, line, width: 13, height: 8, right }, ({ sprite, rect }) => {
      sprite(0, 1 - bob, bare ? [FERRY[0].replace(/k(?=\.*$)/, '.'), '...kkk..hhh..', ...FERRY.slice(2)] : FERRY, { ...looks, h: dim(HAIR[1]) });
      rect(12, -2 - bob, 1, 7, looks.d);
    });
    if (dark) lamp(p, Math.round(x) + (right ? 12 : 0), line - 11 - bob);
    else p.rect(Math.round(x) + (right ? 12 : 0), line - 11 - bob, 2, 2, dim(GOLD));
  }));
  // A gust takes a hat, the tentacle brings it back
  const flies = clamp((time - lost) / 2.4), brings = time > 25.6;
  if (time > lost && time < saved) {
    const [x, y] = brings ? [tip[0] - 1, tip[1] - 3] : [hat[0] + (right ? -1 : 1) * flies * 14, hat[1] - Math.sin(flies * Math.PI) * 13 + flies * 9];
    if (brings || flies < 1) p.sprite(Math.round(x), Math.round(y), ['.k.', 'kkk'], { k: dim(ROBE) });
  }
  splash(p, scene, foot + 1, base + 1, time - 23.4), splash(p, scene, foot + 1, base + 1, time - 38.6);
}

/* ---------- Village ---------- */

const KEEPER = ['..hhhhh..', '.hhhhhhh.', '.hffffhh.', '.hfkfkhh.', '.hhhhhhh.', 'cchhhhhcc', 'ccchhhccc', 'ccccccccc', 'ccccccccc', 'ccbbbbbcc', '.ccccccc.', '.ccccccc.', '.kk...kk.'], MASTIFF = [['.......dd.', 't.....dggk', 'tggggggggg', '.ggggggg..', '.g.g..g.g.'], ['.......dd.', '.t....dggk', 'tggggggggg', '.ggggggg..', '..gg..gg..']];
const EGG = ['.eee.', 'eelee', 'eeeee', 'eeeee', '.eee.'], HATCHED = [['v...g.', '.v.ggo', '..ggg.', 'gggy..', '.g.g..'], ['....g.', '..vggo', '.vggg.', 'gggy..', '.g.g..']], CRACKS = 15.4, SNEEZES = 24.6;

/** The gamekeeper is as tall as his heart is large. That does not make a dragon a pet. */
function paintKeeper(p, scene, { time, takes }) {
  const { left, clock, state } = scene, dim = scene.distant(0.3, 0.4, 0.5), stands = 58, x = Math.round(stands - (1 - ramp(time, 0, 7)) * 40 - ramp(time, 34, takes) * 40), walks = time < 6.6 || time > 34.4, right = time < 34.2, y = PATH - 13 + (walks ? Math.floor(clock * 3) % 2 : 0), nest = stands + 14, burns = ramp(time, SNEEZES + 0.6, SNEEZES + 1) * (1 - ramp(time, 28.6, 29.6));
  const green = tinted({ g: [74, 150, 92], v: [120, 196, 120], o: [255, 150, 90], y: [226, 214, 150] }, dim), flies = ramp(time, 30, 31.4);
  road(p, scene, () => p.faded(shown(time, takes, 1.6), () => {
    const dog = Math.round(x - 14 - (time > CRACKS + 1.6 && time < 32 ? 7 : 0));
    facing(p, dog, PATH - 5, 10, right).sprite(0, 0, MASTIFF[walks ? Math.floor(clock * 5) % 2 : time > SNEEZES ? Math.floor(clock * 9) % 2 : 0], tinted({ g: [128, 122, 134], d: [92, 86, 100], k: INK, t: [128, 122, 134] }, dim));
    const { sprite, rect, at } = facing(p, x, y, 9, right);
    sprite(0, 0, KEEPER, tinted({ h: [70, 52, 48], f: SKIN, k: INK, c: [134, 96, 66], b: [76, 54, 44] }, dim));
    if (burns) flame(p, scene, x + 4, y + 9, 4, 5 * burns, 3, 0.3), p.faded(burns, () => range(3, i => puff(p, x + 4 + i, y - 2 - (clock * 6 + i * 4) % 12, 2, dim([96, 90, 98]))));
    // In one hand his lantern, in the other one a pink umbrella
    rect(-1, 7, 1, 4, dim([240, 140, 176])), rect(-2, 5, 3, 2, dim([240, 140, 176]));
    if (state.night > 0.2) lamp(p, at(9, 2), y + 9); else rect(9, 9, 2, 2, dim(GOLD));
    if (time > 8 && time < CRACKS + 0.6) {
      const wobble = time > 11 ? Math.round(Math.sin(clock * 11) * ramp(time, 11, 14)) : 0;
      p.sprite(nest + wobble, PATH - 5, EGG, tinted({ e: [84, 70, 104], l: [150, 130, 176] }, dim));
      if (time > 13.4) p.line(nest + 1 + wobble, PATH - 4, nest + 2 + wobble, PATH - 3, WHITE).line(nest + 2 + wobble, PATH - 3, nest + 3 + wobble, PATH - 4, WHITE);
    } else if (time > CRACKS) {
      const circle = [x + 4 + Math.cos(clock * 2.4) * 11, y - 7 + Math.sin(clock * 4.8) * 3], bx = nest + (circle[0] - nest) * flies, by = PATH - 5 + (circle[1] - PATH + 5) * flies;
      facing(p, Math.round(bx), Math.round(by), 6, flies ? Math.sin(clock * 2.4) < 0 : time < 17).sprite(0, 0, HATCHED[Math.floor(clock * (flies ? 7 : 2)) % 2], green);
      if (time < 32) p.rect(nest - 1, PATH - 2, 2, 2, dim([84, 70, 104])).rect(nest + 5, PATH - 1, 2, 1, dim([84, 70, 104]));
      const spits = time - SNEEZES;
      if (spits > 0 && spits < 0.9) range(16, i => { const way = chance(i + Math.floor(clock * 12), 619); p.rect(nest - 1 - way * 9, PATH - 6 - way * 3 + (chance(i, 620) - 0.5) * way * 5, 1 + i % 2, 1 + i % 2, [[255, 236, 150], [255, 170, 70], [236, 90, 50]][i % 3]); });
    }
  }));
  burst(p, nest + 2, PATH - 4, time - CRACKS, [[150, 130, 176], WHITE, [120, 196, 120]], 16, 9);
  call(p, scene, 'MAMA?', nest + 3, PATH - 14, time - 17.6, 2, { colour: [180, 240, 180] });
  range(2, i => love(p, x + 2 + i * 5, y - 4, time - 20.4 - i));
  range(2, i => love(p, x + 2 + i * 5, y - 10, time - 31.6 - i * 0.8));
}

/* ---------- Sky ---------- */

/** It has a button that makes it invisible, but the button sticks. And the door does not close properly. */
function paintCar(p, scene, { turn, time, takes }) {
  const { clock } = scene, way = time / takes, path = glide(scene, { turn }, 12, 2, 9), { right } = path, coughs = Math.sin(clamp((way - 0.24) / 0.1) * Math.PI) * 7, x = path.at(way), y = path.height(way) + coughs + Math.sin(clock * 1.7) * 1.2, hidden = way > 0.36 && way < 0.5, flickers = hidden && (way < 0.39 || way > 0.47) && Math.floor(clock * 9) % 2, hangs = ramp(way, 0.55, 0.57) - ramp(way, 0.76, 0.78), dim = scene.dim(0, 0.35);
  p.faded(hidden && !flickers ? 0.12 : 1, () => motorcar(p, scene, x, y, right));
  if (hangs > 0) {
    const swing = Math.sin(clock * 3.4) * 2.5, hx = Math.round(x + (right ? -2 : 2));
    p.line(hx, y + 5, hx + swing, y + 9, dim(SKIN)).sprite(Math.round(hx + swing) - 2, Math.round(y + 9), ['.hhh.', '.fff.', 'rsssr', '.rrr.', '.rrr.', Math.floor(clock * 6) % 2 ? 'p...p' : '.p.p.'], tinted({ h: HAIR[0], f: SKIN, s: HOUSES[0].colour, r: ROBE, p: INK }, dim)).rect(hx - 1, y + 3, 3, 4, dim([84, 150, 190]));
  }
  if (coughs > 1) range(5, i => p.faded(0.7, () => puff(p, x + (right ? -12 - i * 3 : 12 + i * 3), y - 2 - i * 2, 2 + i % 3, dim([86, 80, 92]))));
}
