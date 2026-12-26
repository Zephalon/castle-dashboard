// A family of dogs who can make a game out of everything: a balloon that must not touch the ground, music that stops, two very old ladies in a hurry, and a father who is a machine. At night the smallest dreams of the planets. See moments.js for how they take turns.
import { TERRACE, TREE } from './castle.js';
import { GOLD, RED, WOOD, burst } from './cast.js';
import { GLOW, INK, WHITE, chance, clamp, facing, mix, puff, ramp, range, tinted } from './pixels.js';
import { beside, errand, free, love, onstage, shown, sky, stairs, tune } from './stages.js';
import { FLOOR } from './watch.js';

/** Stage -> scenes, see `STAGES` in moments.js. */
export const PUPS = {
  terrace: {
    keepup: { takes: 44, paint: paintBalloon, place: free, crowds: 192 },
    freezers: { takes: 42, paint: paintFreezers, place: free, crowds: 192 },
    grannies: { takes: 47, paint: paintGrannies, place: free, crowds: 192 },
    claw: { takes: 46, paint: paintClaw, place: free, crowds: 192 },
  },
  sky: {
    dreamer: { layer: 'sky', takes: 46, paint: paintDreamer, place: (scene, start, takes, turn) => sky(scene, start, takes) === null ? null : beside(scene, turn, 56) },
  },
};

const PUP = ['.d..d..', '.dddbb.', '.bbkbkb', '.bbblln', '.bbbll.', 'tbbbbb.', '.bbllb.', '.bbbbb.', '.b...b.'], PARENT = ['.dd..dd..', '.dd..dd..', '.ddddbb..', '.bbbkbkb.', '.bbblllln', '.bbbllll.', '..bbbbb..', 'tbbbbbbb.', 'tbbblllb.', '.bbblllb.', '.bbblllb.', '.bbbbbbb.', '.bb...bb.', '.dd...dd.'];
const STRIDES = { 7: '..b.b..', 9: '..dd.dd..' }, blue = { b: [116, 176, 224], d: [58, 76, 134], l: [210, 230, 242] }, rust = { b: [222, 132, 74], d: [160, 78, 48], l: [250, 224, 176] };
const coat = ({ b, d, l }, shade) => ({ b: mix(b, INK, shade), d: mix(d, INK, shade), t: mix(d, INK, shade), l, k: INK, n: INK });
/** The two sisters and their parents, each with [rows, colours]. */
const [ELDER, YOUNGER, FATHER, MOTHER] = [[PUP, coat(blue, 0)], [PUP, coat(rust, 0)], [PARENT, coat(blue, 0.16)], [PARENT, coat(rust, 0.12)]];

/** One of them. `down` comes from the stairs, `up` raises the arms, `flat` lies on the ground, `sleeps` has the eyes closed. */
function dog(p, scene, { x, right = true, walks = false }, [rows, colours], { lift = 0, up, flat, sleeps, dress } = {}) {
  const dim = scene.dim(0, 0.35), beat = walks && Math.floor(scene.clock * 7) % 2, wide = rows[0].length, tall = rows.length, tones = tinted(sleeps ? { ...colours, k: colours.d } : colours, dim);
  // Whoever lies on the back looks up into the sky
  const shape = flat ? range(wide, row => range(tall, column => rows[tall - 1 - column][row]).reverse().join('')) : beat ? [...rows.slice(0, -1), STRIDES[wide]] : rows;
  const { sprite, rect, at } = facing(p, Math.round(x), Math.round(FLOOR - shape.length + stairs(Math.round(x), wide, tall) - lift - (beat ? 1 : 0)), shape[0].length, right), neck = tall > 9 ? 7 : 5;
  if (up && !flat) rect(0, neck - 4, 1, 5, tones.d);
  sprite(0, 0, shape, tones);
  if (up && !flat) rect(wide - 1, neck - 3, 1, 4, tones.b);
  if (!flat) dress?.({ rect, at, dim, tones });
}

/* ---------- Do not let it fall ---------- */

const HITS = [[6, 126], [9.2, 149], [12.4, 131], [15.6, 157], [18.8, 125], [22, 147], [25.2, 128], [28.6, 152]], LANDS = 32.4, BANG = 34;

/** With every push it flies up again. In the end their father has to throw himself into the way, and the tree wins anyway. */
function paintBalloon(p, scene, { time, takes }) {
  const { clock } = scene, dim = scene.dim(0, 0.3), last = HITS.length - 1, saved = HITS[last], fall = time > BANG && time < BANG + 2.4;
  // Each of the sisters runs to where it comes down next
  const runs = (who, home) => errand(time, [[0, TERRACE.left - 4], [3.4, home], ...HITS.slice(0, -1).flatMap(([at, x], i) => i % 2 === who ? [[at - 2.4, i > 1 ? HITS[i - 2][1] - 3 : home], [at - 0.5, x - 3], [at + 0.7, x - 3]] : []), ...who ? [[26, 162]] : [], [takes - 6, who ? 162 : HITS[last - 1][1] - 3], [takes - 0.5, TERRACE.left - 6]]);
  const jump = who => HITS.slice(0, -1).reduce((most, [at], i) => i % 2 === who ? Math.max(most, 5 * clamp(1 - Math.abs(time - at) * 2.6)) : most, 0), father = errand(time, [[1, TERRACE.left - 8], [5, 136], [26.8, 136], [saved[0] - 0.1, saved[1] - 12], [takes - 8, saved[1] - 12], [takes - 0.5, TERRACE.left - 10]]), dives = time > saved[0] - 0.7 && time < saved[0] + 1.8;
  onstage(p, () => {
    const away = time > takes - 7.4;
    dog(p, scene, { ...father, right: away ? false : time < 26 ? Math.sin(time * 0.6) > 0 : true, walks: father.walks && !dives }, FATHER, { flat: dives || fall, lift: dives ? Math.max(0, (saved[0] - time) * 5) : 0, up: time > 38 && time < 40 });
    [ELDER, YOUNGER].forEach((who, i) => {
      const pose = runs(i, i ? 147 : 122), near = HITS.find(([at], n) => n < last && n % 2 === i && Math.abs(time - at) < 0.6);
      dog(p, scene, { ...pose, right: pose.walks ? pose.right : time > LANDS - 3 ? true : !i }, who, { lift: jump(i), up: Boolean(near) || time > LANDS && time < BANG, flat: fall });
    });
  });
  // Up it goes, over and over again
  const balloon = (x, y, size = 3) => {
    p.blob(x, y, size, [[255, 150, 150], [232, 62, 74], [170, 36, 60]].map(tone => dim(tone))).dot(x - 1, y - size + 1, WHITE);
    if (size > 2) p.dot(x, y + 4, dim([170, 36, 60])).dot(x + Math.round(Math.sin(clock * 3)), y + 5, dim(WHITE)).dot(x, y + 6, dim(WHITE));
  };
  const flight = [[3.4, 122], ...HITS, [LANDS, TREE.x]], n = flight.findLastIndex(([at]) => time >= at), low = i => FLOOR - (i === 0 ? 12 : i === last + 1 ? 6 : i === last + 2 ? TREE.height + 6 : 15);
  if (n >= 0 && time < BANG) {
    const [from, x1] = flight[n], [to, x2] = flight[n + 1] ?? [BANG, x1], way = clamp((time - from) / (to - from)), y1 = low(n), y2 = low(Math.min(n + 1, last + 2));
    balloon(Math.round(x1 + (x2 - x1) * way), Math.round(y1 + (y2 - y1) * way - (n > last + 1 ? 0 : Math.sin(way * Math.PI) * (n > last ? 20 : 15))));
  }
  burst(p, TREE.x, FLOOR - TREE.height - 6, time - BANG, [[232, 62, 74], [255, 150, 150], WHITE], 22, 13);
  // Never mind, somebody still has enough breath
  if (time > 37.4 && time < takes - 1) balloon(Math.round(father.x + (time > takes - 7.4 ? 12 : 11)), Math.round(FLOOR - 10 - ramp(time, 39.4, 40.6) * 12 + stairs(Math.round(father.x), 9, 14)), Math.max(1, Math.round(ramp(time, 37.4, 39.4) * 3)));
  love(p, 136, FLOOR - 18, time - 40);
}

/* ---------- When the music stops ---------- */

const SONGS = [[5, 11], [14.4, 19.4], [23, 28], [31.4, 37]], DANCERS = [[ELDER, 122], [YOUNGER, 133], [FATHER, 144]], BOX = 167;

/** Nobody may move as long as nothing plays. For a father on one leg that is quite long. */
function paintFreezers(p, scene, { time, takes }) {
  const { clock } = scene, dim = scene.dim(0, 0.35), song = SONGS.findLast(([from]) => time >= from), plays = song && time < song[1], round = song ? SONGS.indexOf(song) : -1, still = song && !plays && round < 3, beat = song ? Math.min(time, song[1]) : 0, quiet = still ? time - song[1] : 0;
  // A box with a horn, their mother has her hand on it
  onstage(p, () => {
    const comes = errand(time, [[0, TERRACE.left - 8], [4.2, BOX - 11], [takes - 4.6, BOX - 11], [takes - 0.2, TERRACE.left - 10]]), here = clamp(Math.min(time - 4, takes - 4.6 - time) * 3);
    p.faded(here, () => p.rect(BOX, FLOOR - 5, 8, 5, dim(WOOD)).rect(BOX, FLOOR - 5, 8, 1, dim(mix(WOOD, WHITE, 0.3))).rect(BOX + 1, FLOOR - 6, 6, 1, dim(INK)).line(BOX + 6, FLOOR - 7, BOX + 6, FLOOR - 9, dim(GOLD)).sprite(BOX + 3, FLOOR - 14, ['gg...', 'gggg.', 'ggggg', 'gggg.', 'gg...'], { g: dim(GOLD) }));
    dog(p, scene, { ...comes, right: comes.walks ? comes.right : true }, MOTHER, { up: round === 3 && plays });
    DANCERS.forEach(([who, spot], i) => {
      const pose = errand(time, [[0.4 + i * 0.5, TERRACE.left - 8], [3.4 + i * 0.4, spot], [takes - 5 + i * 0.6, spot], [takes - 1 + i * 0.4, TERRACE.left - 10]]), swing = Math.floor(beat * 4 + i) % 4, dances = song && time < takes - 5;
      // Who falls over? First the father, then the elder sister
      const wobbles = still && (i === 2 && round === 1 || i === 0 && round === 2) && quiet > 0.8, topples = wobbles && quiet > 2, flat = topples || i === 2 && round === 0 && quiet > 2.8;
      dog(p, scene, { x: pose.x + (dances ? [0, 1, 0, -1][swing] : 0) + (wobbles && !topples ? Math.sin(clock * 24) : 0), walks: pose.walks, right: pose.walks ? pose.right : dances ? swing % 4 < 2 : true }, who, { lift: dances && !flat ? Math.abs(Math.sin(beat * 6 + i)) * (i === 2 ? 2.4 : 3.4) : 0, up: dances && swing % 2 === 0, flat });
      if (flat) range(3, n => p.faded(clamp(1 - (quiet - 2) * 1.4), () => puff(p, Math.round(pose.x + n * 5), FLOOR - 2 - n % 2, 2, scene.steam(0.7))));
    });
  });
  if (plays) tune(p, scene, BOX + 8, FLOOR - 14, 2, 3), p.glow(BOX + 6, FLOOR - 12, 9, 0.3 + Math.abs(Math.sin(clock * 6)) * 0.2);
  // The smallest is the best at it
  if (round === 3) range(22, i => { const age = time - SONGS[3][0] - chance(i, 921) * 2.4; if (age > 0 && age < 3.6) p.faded(clamp(3.6 - age), () => p.rect(118 + chance(i, 922) * 44 + Math.sin(age * 4 + i) * 2, FLOOR - 32 + age * 9, 1 + i % 2, 1, [GOLD, [240, 100, 120], [110, 190, 230], [150, 210, 110]][i % 4])); });
  love(p, 135, FLOOR - 12, time - SONGS[3][0] - 1);
}

/* ---------- Two very old ladies ---------- */

const SHAWLS = [[170, 110, 190], [96, 170, 160]], CART = { spot: 148, wide: 14 }, RACE = [15.4, 27];

/** They need ages for a few steps, unless nobody looks: then they have a car. Whoever has to wait behind them learns patience. */
function paintGrannies(p, scene, { time, takes }) {
  const { clock } = scene, dim = scene.dim(0, 0.35), races = time > RACE[0] && time < RACE[1], lap = (time - RACE[0]) / (RACE[1] - RACE[0]) * Math.PI * 6, drives = CART.spot + Math.sin(lap) * 20 * (races ? 1 : 0), ahead = Math.cos(lap) > 0;
  const old = (shawl, bends = true) => ({ rect, tones }) => {
    // Shawl, glasses, a bun and a stick
    const tall = tones === undefined ? 0 : 1;
    rect(1, 5, 5, 2, dim(shawl)), rect(2, 7, 1, 1, dim(shawl)), rect(1, -1, 3, 1, dim([214, 214, 224])), rect(0, 0, 2, 1, dim([214, 214, 224])), rect(3, 2, 1, tall, WHITE), rect(5, 2, 1, 1, WHITE);
    if (bends) rect(7, 5, 1, 4, dim(WOOD)), rect(6, 5, 1, 1, dim(WOOD));
  };
  const cart = (x, y) => { const { rect } = facing(p, x, y, CART.wide, races ? ahead : true); rect(0, 0, 14, 4, dim([244, 120, 150])), rect(0, 0, 14, 1, dim([255, 180, 200])), rect(12, 1, 2, 1, GLOW), rect(5, -3, 1, 3, dim([90, 90, 110])); for (const wheel of [2, 9]) rect(wheel, 3, 3, 3, dim(INK)), rect(wheel + 1, 4, 1, 1, dim(WHITE)); };
  const father = errand(time, [[9, TERRACE.left - 10], [12.6, 124], [33, 124], [takes - 3, TERRACE.left - 10]]), passes = races ? clamp(1.6 - Math.abs(drives - 126) / 8) : 0, joins = time > 31;
  onstage(p, () => {
    const parked = clamp(Math.min(time - 1, takes - 9 - time)), bumps = races ? Math.floor(clock * 9) % 2 : 0;
    // He taps his foot, jumps aside, and at last does as the ladies do
    const waits = time > 12.6 && time < 15.4 && Math.floor(clock * 4) % 2;
    dog(p, scene, { ...father, right: !(joins && father.walks), walks: father.walks || Boolean(waits) }, FATHER, { lift: passes * 9, up: passes > 0.2 || time > 28 && time < 30, dress: joins ? ({ rect }) => (rect(1, 7, 7, 3, dim([214, 96, 110])), rect(1, -1, 5, 2, dim([214, 214, 224])), rect(4, 3, 1, 1, WHITE), rect(6, 3, 1, 1, WHITE), rect(9, 7, 1, 7, dim(WOOD))) : undefined });
    if (races) {
      [0, 1].forEach(i => dog(p, scene, { x: drives + (ahead ? 1 : 0) + i * 5, right: ahead }, i ? ELDER : YOUNGER, { lift: 4 + bumps, dress: old(SHAWLS[i], false) }));
      cart(Math.round(drives), FLOOR - 6 - bumps);
      range(4, i => { const age = (clock * 2 + i / 4) % 1; p.faded((1 - age) * 0.7, () => puff(p, Math.round(drives + (ahead ? -2 - age * 10 : 15 + age * 10)), Math.round(FLOOR - 3 - age * 4), 1 + Math.round(age * 2), scene.steam(0.7))); });
    } else [0, 1].forEach(i => {
      const pose = errand(time, [[0, TERRACE.left + 4 - i * 9], [13.6, 143 - i * 9], [14.6, 143 - i * 9], [RACE[0], CART.spot + 1 + (1 - i) * 5], [RACE[1], CART.spot + 1 + (1 - i) * 5], [RACE[1] + 0.8, 142 - i * 9], [32, 142 - i * 9], [takes - 0.6, TERRACE.left - 3 - i * 6]]), hops = time > 14.6 && time < RACE[0] ? Math.sin((time - 14.6) / 0.8 * Math.PI) * 5 : 0, creeps = !hops && time < 14 || time > 32 && time < takes - 4;
      dog(p, scene, { x: pose.x, right: time > 14 && time < 14.6 ? Boolean(Math.floor(clock * 4) % 2) : pose.right, walks: creeps ? Math.floor(clock * 1.4) % 2 === 0 && pose.walks : pose.walks }, i ? ELDER : YOUNGER, { lift: hops, dress: old(SHAWLS[1 - i]) });
    });
    if (!races) p.faded(parked, () => cart(CART.spot, FLOOR - 6));
  });
  love(p, 134, FLOOR - 14, time - 28.4);
}

/* ---------- The machine ---------- */

const CRATE = { x: 143, wide: 26 }, COINS = [6, 17, 28], TOYS = [[[250, 206, 90], 146], [[150, 210, 120], 152], [[190, 140, 220], 158], [[244, 140, 170], 163]];

/** Put a coin into his hand and he begins to hum. The toys always slip out of the claw, that is how such machines are. */
function paintClaw(p, scene, { time, takes }) {
  const { clock } = scene, dim = scene.dim(0, 0.35), round = COINS.findLastIndex(at => time >= at + 1.2), age = round < 0 ? 0 : time - COINS[round] - 1.2, works = round >= 0 && age < 8.6, grand = round === 2, jerk = v => Math.round(v * 5) / 5;
  // To the side, down, up again and over to the edge, all of it in jerks
  const spots = [[4, 13], [-1, 10], [-17, -17]][Math.max(0, round)], [aim, end] = spots, over = works ? jerk(ramp(age, 0.4, 2.2)) * aim + jerk(ramp(age, 5, 6.6)) * (end - aim) - jerk(ramp(age, 7.4, 8.4)) * end : 0, dips = works ? jerk(ramp(age, 2.4, 3.4) - ramp(age, 3.8, 4.8)) : 0;
  const father = errand(time, [[0, TERRACE.left - 10], [4.6, 151], [takes - 6.4, 151], [takes - 0.6, TERRACE.left - 10]]), fx = Math.round(father.x + over), slips = 5.8, holds = works && age > 3.4 && age < (grand ? 8.2 : slips), toy = grand ? null : TOYS[round === 0 ? 3 : 2];
  const crate = clamp(Math.min(time - 4, takes - 6.6 - time) * 3), happy = time > 38 && time < 41;
  const plush = (x, y, colour) => p.sprite(Math.round(x), Math.round(y), ['t.t', 'ttt', 'ktk', 'ttt'], { t: dim(colour), k: INK });
  onstage(p, () => {
    dog(p, scene, { x: fx, right: father.walks ? father.right : !grand || !works, walks: father.walks }, FATHER, { lift: father.walks ? 0 : 3 * crate * clamp((fx - CRATE.x + 6) / 6), up: happy });
    p.faded(crate, () => {
      TOYS.forEach(toyHere => { const [colour, x] = toyHere; if (!(toyHere === toy && holds)) plush(x, FLOOR - 9 + (toyHere === toy && works && age > slips ? -Math.max(0, 7 - (age - slips) * 16) : 0), colour); });
      range(CRATE.wide, i => p.rect(CRATE.x + i, FLOOR - 6, 1, 6, dim(i >> 2 & 1 ? WHITE : RED)));
      p.rect(CRATE.x - 1, FLOOR - 6, CRATE.wide + 2, 1, dim(GOLD)).rect(CRATE.x + CRATE.wide - 4, FLOOR - 4, 2, 2, GLOW);
      if (works) range(5, i => p.dot(CRATE.x + 3 + i * 5, FLOOR - 6, Math.floor(clock * 6 + i) % 2 ? WHITE : [255, 90, 90]));
    });
    // The claw is his paw, what else
    const hx = fx + (grand && works ? -1 : 9), hy = FLOOR - 13 + Math.round(dips * 5), paw = FATHER[1];
    if (works) {
      p.line(fx + (grand ? 1 : 7), FLOOR - 9, hx, hy - 1, dim(paw.b)).rect(hx - 1, hy - 1, 3, 1, dim(paw.d)).rect(hx - 2, hy, 1, 2, dim(paw.d)).rect(hx + 2, hy, 1, 2, dim(paw.d));
      if (holds && toy) plush(hx - 1 + Math.round(Math.sin(clock * 9) * 0.8), hy, toy[0]);
    }
    // They pay, wait, are disappointed, and pay again
    [[ELDER, 121], [YOUNGER, 130]].forEach(([who, spot], i) => {
      const pose = errand(time, [[1.4 - i * 0.6, TERRACE.left - 8], [4.6 - i * 0.6, spot], [takes - 5.6 + i, spot], [takes - 1.4 + i * 0.8, TERRACE.left - 8]]), sad = works && !grand && age > slips + 0.3 && age < 8.4, caught = i === 1 && grand && works && age > 3.4, hopes = works && age > 3.8 && age < slips;
      // In the end the machine catches one of the customers
      if (caught) { const rises = ramp(age, 3.8, 4.8) * (1 - ramp(age, 7.6, 8.6)); dog(p, scene, { x: spot + 1 + (rises > 0.5 ? Math.sin(clock * 10) : 0), right: true }, who, { lift: rises * 9, up: true }); }
      else dog(p, scene, { ...pose, right: pose.walks ? pose.right : true }, who, { lift: hopes || happy ? Math.abs(Math.sin(clock * 7 + i)) * 3 : 0, up: hopes || happy, flat: sad && i === 1, sleeps: sad });
    });
    for (const at of COINS) { const way = (time - at) / 1.1; if (way > 0 && way < 1) p.rect(136 + way * 15, FLOOR - 7 - Math.sin(way * Math.PI) * 8, 2, 2, GOLD); }
  });
  if (works && age < 7.4) tune(p, scene, CRATE.x + CRATE.wide, FLOOR - 9, 1.6, 2);
  burst(p, CRATE.x + 12, FLOOR - 12, time - 38, TOYS.map(([colour]) => colour), 24, 15);
  love(p, 131, FLOOR - 14, time - 38.4);
}

/* ---------- Among the planets ---------- */

const ASLEEP = ['.dd......', 'dbbbb.bb.', 'dbkblbbbb', '.lllbbbbt', 'nll.bb.bb'], RABBIT = ['w.w', 'w.w', 'www', 'kwk', 'www', '.w.'], PLANETS = [{ x: -24, y: -12, size: 5, tones: [[255, 214, 160], [226, 150, 96], [160, 92, 76]], ring: [240, 214, 170] }, { x: 14, y: -18, size: 3, tones: [[190, 230, 255], [104, 170, 226], [64, 104, 176]] }, { x: -10, y: 14, size: 4, tones: [[250, 190, 220], [214, 120, 176], [140, 74, 136]], moon: true }];

/** The smallest one dreams: she floats past the planets, her rabbit makes a trip of its own, and then somebody very warm is there. */
function paintDreamer(p, scene, { time, takes, x: column }) {
  const { clock, top, left } = scene, wide = left > 60, cx = column + 28, cy = top + (wide ? 58 : 34), here = shown(time, takes, 4), warm = ramp(time, 25, 32) * (1 - ramp(time, takes - 6, takes - 1)), dream = here * (1 - ramp(time, 26, 31));
  PLANETS.forEach(({ x, y, size, tones, ring, moon }, i) => p.faded(dream * ramp(time, 3 + i * 3, 6 + i * 3), () => {
    const px = Math.round(cx + x + Math.sin(clock * 0.2 + i) * 2), py = Math.round(cy + y + Math.cos(clock * 0.26 + i * 2) * 2), turn = clock * 0.9;
    if (ring) p.line(px - size - 4, py + 2, px, py - 1, ring);
    p.glow(px, py, size * 3, 0.22, tones[0]).blob(px, py, size, tones);
    if (ring) p.line(px, py + 1, px + size + 4, py - 3, ring).line(px - size - 4, py + 2, px, py + 1, ring);
    if (moon) p.rect(px + Math.cos(turn) * 8, py + Math.sin(turn) * 2.4, 2, 2, [230, 230, 240]);
  }));
  // The sun is large, it does not burn, and it hums
  const sx = cx + 22, sy = cy + 2, size = Math.round(warm * 11);
  if (size > 1) {
    p.glow(sx, sy, 46, warm * 0.75, [255, 190, 96]);
    range(12, i => { const angle = i * Math.PI / 6 + clock * 0.12, far = size + 3 + Math.sin(clock * 1.6 + i * 2) * 1.4; p.faded(warm * 0.8, () => p.line(sx + Math.cos(angle) * (size + 1), sy + Math.sin(angle) * (size + 1), sx + Math.cos(angle) * far, sy + Math.sin(angle) * far, [255, 214, 120])); });
    p.faded(clamp(warm * 2), () => p.blob(sx, sy, size, [[255, 244, 190], [255, 206, 96], [244, 160, 70]]));
    if (size > 8) p.rect(sx - 6, sy - 2, 3, 1, [190, 100, 50]).rect(sx, sy - 2, 3, 1, [190, 100, 50]).rect(sx - 4, sy + 2, 4, 1, [190, 100, 50]).dot(sx - 5, sy + 1, [190, 100, 50]).dot(sx, sy + 1, [190, 100, 50]).dot(sx - 7, sy, [255, 150, 110]).dot(sx + 3, sy, [255, 150, 110]);
  }
  // Around and around, and then she snuggles up
  const calms = ramp(time, 25, 31), way = time * 0.32, px = Math.round(cx + Math.cos(way + 2.4) * 17 * (1 - calms) + calms * 4 + (1 - ramp(time, 0, 6)) * -10), py = Math.round(cy + Math.sin(way + 2.4) * 11 * (1 - calms) + (1 - ramp(time, 0, 6)) * 26 + Math.sin(clock * 1.1) * 1.4 + ramp(time, takes - 5, takes) * 14), trip = ramp(time, 10, 13) * (1 - ramp(time, 21, 25)), dim = scene.dim(0, 0.6);
  p.faded(here, () => {
    p.glow(px + 4, py + 2, 11, 0.3, [170, 190, 255]);
    p.sprite(px, py, ASLEEP, tinted({ ...YOUNGER[1], k: YOUNGER[1].d }, dim));
    const rx = Math.round(px + 1 + trip * Math.cos(clock * 0.8) * 13), ry = Math.round(py + 4 + trip * (Math.sin(clock * 0.8) * 9 - 5));
    p.sprite(rx, ry, RABBIT, { w: dim([206, 220, 246]), k: INK });
    const z = (clock * 0.35) % 1; p.faded((1 - z) * clamp(z * 6), () => p.sprite(Math.round(px - 2 - z * 4), Math.round(py - 5 - z * 8), ['zzz', '.z.', 'zzz'], { z: [214, 226, 255] }));
  });
  love(p, cx + 6, cy - 8, time - 33);
}
