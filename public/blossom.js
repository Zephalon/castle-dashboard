// Everything about the tree on the terrace and other cherry trees: the queen reads below it, her children play around it, an old man makes it grow above the roofs while it blooms, a picnic below, and who hides the eggs at Easter. When the whole country blooms by itself is in seasons.js.
import { BENCH, DOORS, FLANK, TREE, WATER, crest } from './castle.js';
import { HAIR, RED, WOOD, chap, queen, royal } from './cast.js';
import { GLOW, INK, Painter, WHITE, bayer, chance, clamp, facing, mix, ramp, range, tinted } from './pixels.js';
import { PETALS, paintTree, windfall } from './seasons.js';
import { DEN, free, guest, love, onstage, stairs, tune } from './stages.js';
import { HARE } from './tales.js';
import { REMOTE } from './town.js';
import { COATS, SKIN } from './village.js';
import { FLOOR } from './watch.js';

/** Stage -> scenes, see `STAGES` in moments.js. */
export const BLOSSOM = {
  terrace: {
    blossom: { also: ['path', 'hills'], takes: 48, paint: paintBlossom, place: free, crowds: 192 },
    queen: { takes: 44, paint: paintQueen, place: free, crowds: 194 },
    royals: { takes: 40, paint: paintRoyals, place: free, crowds: 192 },
    picnic: { takes: 37, paint: paintPicnic, place: free, crowds: true },
    eggs: { takes: 42, paint: paintEggs, place: free, crowds: true },
  },
};

/* ---------- The great cherry tree ---------- */

const GROWS = [5.4, 10], THROWS = [10.6, 12.2, 13.8], BLOOMS = [11.4, 18], WIND = [38, 43];      // seconds
const PINK = [[255, 240, 246], [255, 202, 220], [240, 150, 184]], LANTERNS = [[-31, -27], [-21, -37], [-9, -29], [1, -39], [10, -28]];

/** Limbs from the trunk to the twigs and every single petal of the crown, counted from the foot of the tree. `born` is when it is their turn. */
const { limbs: LIMBS, crown: CROWN } = (() => {
  const limbs = [], twigs = [], petals = new Map();
  const grow = (x, y, angle, long, thick, depth, salt) => {
    const end = [x + Math.cos(angle) * long, y - Math.sin(angle) * long];
    limbs.push({ from: [x, y], to: end, thick, born: depth });
    if (depth) twigs.push(end);
    if (depth < 4) range(depth ? 2 : 3, i => grow(...end, angle + (depth ? i - 0.5 : (i - 1) * 0.8) * 0.95 + (chance(salt * 7 + i, 801) - 0.5) * 0.35 - Math.cos(angle) * 0.08, long * (0.68 + chance(salt * 7 + i, 802) * 0.14), Math.max(1, thick - 1 - (depth > 0)), depth + 1, salt * 3 + i));
  };
  grow(0, 0, 2.05, 15, 4, 0, 1);
  // Flat clouds, the front ones over those behind them
  twigs.sort((a, b) => a[1] - b[1]).forEach(([cx, cy], i) => {
    const wide = 4.6 + chance(i, 803) * 2.6, tall = wide * 0.72;
    for (let y = -Math.ceil(tall); y <= tall; y++) for (let x = -Math.ceil(wide); x <= wide; x++) {
      const px = Math.round(cx + x), py = Math.round(cy + y);
      if ((x / wide) ** 2 + (y / tall) ** 2 > 0.86 + chance(px * 31 + py, 804) * 0.3 || chance(px * 57 + py * 13, 805) < 0.05) continue;
      const light = (x * 0.7 + y * 1.5) / wide + (bayer(px & 3, py & 3) - 0.5) * 0.8;
      petals.set(`${px} ${py}`, { x: px, y: py, tone: light < -0.5 ? 0 : light < 0.55 ? 1 : 2, born: clamp((px + 46) / 68) * 0.7 + chance(px * 91 + py, 806) * 0.3 });
    }
  });
  return { limbs, crown: [...petals.values()].sort((a, b) => a.tone - b.tone) };
})();

const WIDTH = 56;                                        // columns of it to the left of the root
const crown = { sheet: new Painter(), key: null };
/** The tree itself: `grown` and `open` from 0 to 1. While nothing changes, all its petals come as one picture. */
function paintCrown(p, scene, root, grown, open) {
  const dim = scene.dim(0, 0.22), bark = [dim([112, 78, 72]), dim([84, 56, 58])], tones = PINK.map(dim), full = `${tones} ${open.toFixed(2)}`;
  LIMBS.forEach(({ from, to, thick, born }) => {
    const share = clamp(grown * 5 - born);
    if (share) range(thick, i => p.line(root + from[0] + i - (thick >> 1), FLOOR - 1 + from[1], root + from[0] + (to[0] - from[0]) * share + (i - (thick >> 1)) * 0.6, FLOOR - 1 + from[1] + (to[1] - from[1]) * share, bark[i > thick / 2 ? 1 : 0]));
  });
  if (!open) return;
  if (crown.key !== full) {
    crown.sheet.reset(92, 72, WIDTH, 64), crown.key = full;
    for (const { x, y, tone, born } of CROWN) if (born < open) crown.sheet.dot(x, y, tones[tone]);
  }
  p.stamp(crown.sheet, root - WIDTH, FLOOR - 65);
}

const GARDENER = ['...yy...', '..yyyy..', 'yyyyyyyy', '..fff...', '.wwff...', '.wwgg...', '.gwggg..', '.ggggg..', '.ggggg..', '..b.b...'], BOWING = ['........', '........', '.....yy.', '....yyyy', '..gwffyy', '.gggwf..', '.gggg...', '.gggg...', '.ggg....', '..b.b...'];

/** An old tale from far away: whoever is kind to everybody can make withered trees bloom. Only in spring, when the whole country joins in. */
function paintBlossom(p, scene, { time, takes }, layer) {
  const { clock, colours, left, top, planes, village, state } = scene, root = TREE.x, blows = ramp(time, ...WIND), open = ramp(time, ...BLOOMS);
  // One tree after the other, and in the end the wind takes it all along
  const reached = (x, begins = 13.5) => { const far = Math.abs(x - root); return ramp(time, begins + far / 26, begins + 4 + far / 26) * (1 - ramp(time, WIND[0] + far / 70, WIND[1] + far / 70)); };
  const blooms = (to, tones, [x, base, size, kind]) => { const share = reached(x); if (share > 0.02 && kind < 3) paintTree(to, { ...tones, season: { leaves: share, blossom: share, cherry: share } }, x, base, size, kind % 2); };
  if (layer === 'hills') return REMOTE.forEach(([x, size, kind]) => blooms(p, colours.sakura.remote, [x, crest(x) + 3, size, kind]));
  if (layer === 'path') {
    for (const tree of FLANK) blooms(p, colours.sakura.near, tree), p.glow(tree[0], tree[1] - 15, 15, reached(tree[0]) * state.night * 0.4, [255, 150, 200]);
    return flurry(p, scene, open * (1 - ramp(time, takes - 4, takes)), blows);
  }
  const bank = planes.bank.origin(left, top), dim = scene.dim(0, 0.25);
  for (const tree of village.trees) blooms(bank, colours.sakura.garden, tree);
  p.origin(left, top);
  // The small tree on the terrace becomes the great one
  blooms(p, colours.sakura.near, [root, TREE.base - 1, TREE.size, 0]);
  const grown = ramp(time, ...GROWS) - ramp(time, WIND[1] - 0.6, takes - 1.4), petals = open * (1 - blows), shine = petals * (0.1 + state.night * 0.16);
  if (grown > 0) paintCrown(p, scene, root, grown, Math.round(petals * 40) / 40);
  if (shine) p.glow(root - 12, FLOOR - 32, 40, shine, [255, 170, 205]);
  // In the dark somebody has hung lanterns into it
  if (state.night > 0.2) LANTERNS.forEach(([dx, dy], i) => p.faded(petals * 1.5 - 0.5, () => { const x = Math.round(root + dx + Math.sin(clock * 1.1 + i) * 0.6), y = FLOOR + dy; p.glow(x + 1, y + 1, 12, 0.6, [255, 190, 130]).rect(x, y, 3, 3, [255, 224, 170]).rect(x, y - 1, 3, 1, RED).rect(x, y + 3, 3, 1, RED); }));
  // Its petals cover the floor
  const carpet = ramp(time, 15, 34) * (1 - blows);
  range(64, i => i / 64 < carpet && p.dot(root - 45 + chance(i, 811) * 64, FLOOR - 1 - (i % 9 === 0), dim(PETALS[i % 3])));

  onstage(p, () => {
    const first = root - 9 - DEN, x = Math.round(DEN + first * clamp(time / 4.7) - 19 * clamp((time - 6.4) / 2.6) - (first - 19) * clamp((time - 41.5) / 4)), walks = time < 4.7 || time > 6.4 && time < 9 || time > 41.5, sows = time > 4.9 && time < 6.2, bows = time > 36 && time < 38.5, home = time > 6.4 && time < 9 || time > 41.5;
    const { sprite, rect, at } = facing(p, x, FLOOR - 10 + stairs(x, 8, 10), 8, !home), beat = walks && Math.floor(clock * 4) % 2, rows = sows || bows ? BOWING : GARDENER, tosses = THROWS.some(begins => time > begins - 0.3 && time < begins + 0.5);
    sprite(0, 0, beat ? [...rows.slice(0, 9), '..bb....'] : rows, tinted({ y: [226, 196, 120], f: SKIN, w: WHITE, g: [96, 128, 112], b: [92, 66, 56] }, dim));
    if (rows === GARDENER) rect(5, 6, 3, 3, dim(WOOD)), rect(5, 5, 3, 1, dim([236, 226, 214])), rect(tosses ? 6 : 5, tosses ? 2 : 5, 1, 3, dim(SKIN));
    // Ashes, and what becomes of them
    THROWS.forEach((begins, n) => range(16, i => {
      const age = (time - begins - chance(i, 812 + n) * 0.3) / 1.7, far = 8 + chance(i, 813 + n) * 46;
      if (age > 0 && age < 1) p.faded((1 - age) * 1.6, () => p.rect(at(7, 1) + far * age, FLOOR - 8 - Math.sin(age * 1.9) * (22 + chance(i, 814 + n) * 26), 1 + i % 2, 1, i % 3 ? dim(PETALS[i % 3]) : GLOW));
    }));
    // Whoever lives here comes to see it
    [[root + 14, 18.4, HAIR[1], COATS[1]], [root + 7, 17.4, HAIR[2], COATS[3]], [root - 17, 16.4, HAIR[3], COATS[4]]].forEach(([goal, begins, hair, coat], i) => {
      const who = guest(time, begins, 46.5 - i * 1.2, goal, false, 11), glad = !who.walks && time < 40;
      if (who.here) chap(p, scene, { ...who, right: who.walks ? who.right : i !== 0 }, { hair, coat, trousers: [92, 84, 112], cheers: glad && Math.floor(clock * 1.2 + i * 0.4) % 3 !== 0, lift: glad ? Math.round(Math.abs(Math.sin(clock * 3 + i * 1.3)) * 2) : 0 });
    });
  });
  love(p, root + 1, FLOOR - 13, time - 27), love(p, root + 13, FLOOR - 14, time - 30);
}

/** Petals over the whole picture, `share` of them. When the wind `blows`, they dance away. */
function flurry(p, scene, share, blows) {
  const { width, left, top, clock, colours } = scene, tall = top + WATER, dim = scene.dim(0, 0.2), tones = PETALS.map(dim);
  if (share > 0) range(width * 0.42 * share, i => {
    const fall = (chance(i, 821) * tall + clock * (6 + chance(i, 822) * 5)) % tall, sway = Math.sin(clock * 1.3 + i * 2) * 5, x = (chance(i, 823) * width + clock * (2 + i % 3) + sway + blows * (60 + fall * 0.6)) % width, y = fall - blows * Math.sin(x / width * 5 + i % 4) * 16;
    p.rect(x - left, y - top, Math.floor(clock * 3 + i) % 3 ? 2 : 1, 1, tones[i % 3]);
  });
}

/* ---------- Every day below the tree ---------- */

const ROBIN = [['.bb..', 'bkbo.', 'brrb.', '.rr..', '..l..'], ['bbb..', '.bbko', '.brr.', '..r..', '.....']];

/** What the season shakes out of the crown, `count` pieces at a time. */
function falls(p, scene, count, seed) {
  const tones = windfall(scene.state).map(scene.dim(0, 0.25));
  range(count, i => {
    const age = (scene.clock * 0.13 + chance(i, seed)) % 1, turn = Math.floor(scene.clock * 0.13 + chance(i, seed));
    p.faded(clamp((1 - age) * 5), () => p.dot(TREE.x - 9 + chance(i * 7 + turn, seed + 1) * 20 + Math.sin(age * 11 + i) * 2, FLOOR - 16 + age * 15, tones[i % tones.length]));
  });
}

/** A bench, a book and a robin who likes to be read to. */
function paintQueen(p, scene, { time, takes }) {
  const { clock, state } = scene, door = DOORS[0] - 2, goal = BENCH.x + 2, dim = scene.dim(0, 0.35), out = clamp((time - 1) / 3.4), home = clamp((time - takes + 4.6) / 3.4), x = door + (goal - door) * (out - home), sits = out === 1 && !home, opens = clamp(1.2 - Math.abs(time - 1) / 1.6) + clamp(1.2 - Math.abs(time - takes + 1) / 1.6);
  if (opens > 0) p.rect(door, 131, Math.max(1, Math.round(clamp(opens) * 5)), 11, mix(GLOW, scene.colours.shade, 0.35));
  if (!state.festive && sits) falls(p, scene, 5, 885);
  if (time > 0.8 && time < takes - 0.8) p.faded(clamp(Math.min(time - 0.8, takes - 0.8 - time) * 3), () => queen(p, scene, { x, right: sits ? false : home > 0, walks: !sits }, { sits }));
  // She turns a page now and then, and looks up when somebody comes
  const lands = 13, leaves = 31, visits = time > lands && time < leaves, page = time % 5 < 0.4;
  if (sits) p.rect(goal - 1, FLOOR - 5, 2, page ? 1 : 2, dim(WHITE)).rect(goal - 2, FLOOR - (page ? 6 : 5), 1, 2, dim([250, 240, 214])).rect(goal - 2, FLOOR - 3, 3, 1, dim([92, 120, 190]));
  if (sits && state.night > 0.3) p.glow(goal + 6, FLOOR - 7, 13, 0.6).rect(goal + 6, FLOOR - 8, 1, 2, GLOW);
  const comes = ramp(time, lands - 3, lands), goes = ramp(time, leaves, leaves + 3), share = 1 - comes + goes, bx = Math.round(BENCH.x - 1 - share * 58), by = Math.round(FLOOR - 11 - Math.sin(share * 1.5) * 48), seat = [BENCH.x - 1, FLOOR - 11];
  if (comes && goes < 1) p.faded(clamp((1 - share) * 5), () => facing(p, visits ? seat[0] : bx, visits ? seat[1] - (time % 3 < 0.3 ? 1 : 0) : by, 5, visits || !goes).sprite(0, 0, ROBIN[visits ? 0 : Math.floor(clock * 8) % 2], tinted({ b: [128, 98, 78], r: [236, 110, 60], k: INK, o: [90, 70, 60], l: [90, 70, 60] }, dim)));
  if (visits && time > lands + 2 && time < lands + 11) tune(p, scene, BENCH.x, FLOOR - 13, -1.8, 3);
  love(p, goal + 1, FLOOR - 12, time - lands - 10), love(p, BENCH.x - 2, FLOOR - 14, time - lands - 12);
}

/** Their ball ends up in the tree. Whoever shakes it gets more than that. */
function paintRoyals(p, scene, { time, takes }) {
  const { clock, state } = scene, dim = scene.dim(0, 0.35), places = [122, 152], stuck = 18.4, shakes = 22.4, drops = 26, throws = 1.7, begins = 7, ends = takes - 7.4;
  const number = Math.floor((time - begins) / throws), share = clamp((time - begins) / throws % 1), plays = time > begins && time < stuck - 1 || time > drops + 2.6 && time < ends, last = time >= stuck - 1 && time < stuck, away = ramp(time, stuck + 0.6, shakes - 1) - ramp(time, drops + 0.8, drops + 2.4), shaking = time > shakes && time < drops;
  const ball = (x, y) => p.rect(x, y, 3, 3, dim(RED)).rect(x + 1, y, 1, 3, dim(WHITE)).dot(x, y, dim([255, 150, 140])), kids = [0, 1].map(i => guest(time, i * 0.9, takes - i * 0.9, places[i], false, 9, 4, 8)), spots = kids.map(({ x }, i) => x + away * (i ? 7 : 47));      // to both sides of the trunk
  onstage(p, () => kids.forEach((who, i) => {
    if (!who.here) return;
    const runs = away > 0 && away < 1, jumps = plays && number % 2 === (i ? 0 : 1) && share > 0.8 || shaking, lift = jumps ? Math.abs(Math.sin(clock * 7 + i)) * 2 : 0;
    royal(p, scene, { ...who, x: spots[i] + (shaking ? Math.floor(clock * 9 + i) % 2 : 0), right: who.walks ? who.right : runs ? time < shakes : away === 1 ? true : i === 0, walks: who.walks || runs }, i, { lift });
  }));
  const [a, b] = number % 2 ? [places[1], places[0]] : places, crownAt = [TREE.x - 3, FLOOR - 19];
  if (plays) ball(Math.round(a + 1 + (b - a) * share), Math.round(FLOOR - 5 - Math.sin(share * Math.PI) * 15));
  else if (time > 5 && time <= begins) ball(places[0] + 4, FLOOR - 4);
  else if (last) { const way = time - stuck + 1; ball(Math.round(places[0] + 3 + (crownAt[0] - places[0] - 3) * way), Math.round(FLOOR - 5 - Math.sin(way * 1.9) * 24 + way * 8)); }
  else if (time >= stuck && time < drops) ball(crownAt[0] + (shaking ? Math.floor(clock * 9) % 2 : 0), crownAt[1]);
  else if (time >= drops && time <= drops + 2.6) { const age = time - drops, hop = age < 0.5 ? 1 - (age / 0.5) ** 2 : Math.abs(Math.sin((age - 0.5) * 3.4)) * 0.3 * (1 - age / 2.8); ball(Math.round(crownAt[0] - age * 6), Math.round(FLOOR - 3 - hop * 16)); }
  // Everything else that was up there
  if (shaking || time > drops && time < drops + 2) falls(p, scene, 16, 887);
  if (time > drops + 0.3) love(p, spots[1] + 1, FLOOR - 10, time - drops - 0.6);
}

/* ---------- A picnic ---------- */

const SITTING = ['.hh.', '.ff.', 'jjjj', 'jjjf', 'pppp'], CAKE = ['..r..', 'wwwww', 'ppppp', 'wwwww'], BLANKET = { x: 126, wide: 32 }, STEALS = 20;

/** Tea, sunshine and a cake that suddenly has legs. */
function paintPicnic(p, scene, { time, takes }) {
  const { clock } = scene, dim = scene.dim(0, 0.12), rolled = ramp(time, 5.6, 7) - ramp(time, takes - 7, takes - 6), sits = time > 7.2 && time < takes - 7.4, notices = time > STEALS + 5.4;
  range(Math.round(BLANKET.wide * rolled), i => p.rect(BLANKET.x + i, FLOOR - 1, 1, 1, dim((i >> 1) % 2 ? WHITE : RED)));
  onstage(p, () => {
    [[154, 0, HAIR[1], COATS[1]], [127, 1.4, HAIR[2], COATS[3]]].forEach(([goal, late, hair, coat], i) => {
      const who = guest(time, late, takes - late, goal, false, 9), looks = notices ? true : i === 1, colours = tinted({ h: hair, f: SKIN, j: coat, p: [84, 88, 128] }, dim);
      if (!who.here) return;
      if (!sits) return void chap(p, scene, who, { hair, coat, trousers: [84, 88, 128], aims: i ? -0.6 : undefined });
      const { sprite, rect } = facing(p, goal, FLOOR - 6, 4, looks), sips = !notices && Math.floor(clock * 0.6 + i * 0.5) % 2;
      sprite(0, 0, SITTING, colours);
      if (notices) rect(-1, 0, 1, 3, colours.j), rect(4, 0, 1, 3, colours.j);
      else rect(4, sips ? 1 : 3, 2, 2, dim(WHITE)), rect(4, sips ? 1 : 3, 1, 1, dim([150, 90, 60]));
    });
    // The ants come in single file, and nobody notices anything
    const carried = Math.max(0, time - STEALS) * 4.4, lifted = time > STEALS ? 1 : 0, cx = 139 + carried, seen = ramp(time, 8.4, 9) * clamp((183 - cx) / 8);
    range(9, i => {
      const x = Math.max(cx - 1 + i * 0.85, 184 - (time - 10.5 - i * 0.45) * 5.4), legs = Math.floor(clock * 9 + i) % 2;
      if (time > 10.5 + i * 0.45) p.faded(clamp((184 - x) / 8), () => p.rect(x, FLOOR - 2, 1, 1, dim(INK)).dot(x + legs, FLOOR - 1, dim(INK)));
    });
    p.faded(seen, () => p.sprite(Math.round(cx), FLOOR - 5 - lifted * 1 - (lifted && Math.floor(clock * 6) % 2 ? 1 : 0), CAKE, tinted({ r: RED, w: [255, 246, 236], p: [250, 156, 184] }, dim)));
  });
  love(p, 143, FLOOR - 11, time - STEALS - 6.4), love(p, 133, FLOOR - 11, time - STEALS - 7.4);
}

/* ---------- Easter ---------- */

const EGG = ['.a.', 'aba', 'bab', 'aaa'], CHICK = [['.aa.', '.ako', 'baa.', '.o..'], ['.aa.', '.ako', 'baa.', '..o.']], HEN = [['...rr..', '...wwo.', 't..wwr.', 'ttwwww.', '.wwwww.', '..o.o..'], ['...rr..', '...wwo.', 't..wwr.', 'ttwwww.', '.wwwww.', '...oo..']], BROODING = ['...rr..', '...wwo.', 't..wwr.', 'ttwwwww', 'wwwwwww'];
const PAINTS = [[[240, 92, 104], [255, 226, 130]], [[96, 160, 236], WHITE], [[250, 206, 84], [240, 130, 70]], [[126, 200, 110], [252, 244, 170]], [[188, 128, 220], [255, 206, 236]], [[250, 150, 90], WHITE]];
const HATCHES = 25.5;

/** The hare is proud of his hiding places. The hen thinks they are her eggs, and somehow she is right. */
function paintEggs(p, scene, { time, takes }) {
  const { clock } = scene, dim = scene.dim(0, 0.12), hides = 7.5, nest = i => 116 + i * hides, fur = tinted({ b: [186, 142, 100], w: WHITE, k: INK }, dim), goal = 159;
  onstage(p, () => {
    // Eggs, one behind every hop, and in the end what is inside of them
    PAINTS.forEach((paint, i) => {
      const laid = 1.6 + i * 1.75, tones = tinted({ a: paint[0], b: paint[1], k: INK, o: [240, 150, 60] }, dim), age = time - HATCHES - i * 0.3, trembles = time > HATCHES - 3 && Math.floor(clock * 9 + i) % 2 ? 1 : 0;
      if (time < laid) return;
      if (age < 0) return void p.sprite(Math.round(nest(i)) + trembles, FLOOR - 4 - Math.round(Math.max(0, 1 - (time - laid) * 2) * 4), EGG, tones);
      if (age < 1.2) range(6, n => p.faded(1.2 - age, () => p.dot(nest(i) + 1 + (n - 2.5) * age * 3, FLOOR - 3 - Math.sin(age * 2.6) * (3 + n % 3), tones[n % 2 ? 'a' : 'b'])));
      // They line up behind the hen
      const x = nest(i) - Math.max(0, time - 31.4 - i * 0.12) * 8.5, hops = Math.abs(Math.sin(clock * 7 + i)) * (time > 31.4 ? 1 : 2.4);
      if (x > DEN - 8) facing(p, Math.round(x), Math.round(FLOOR - 4 - hops + stairs(x, 4, 4)), 4, time < 31.4).sprite(0, 0, CHICK[Math.floor(clock * 6 + i) % 2], tones);
    });
    const hops = clamp(time / 12) * (goal - DEN), back = Math.max(0, time - 35) * 10.5, x = Math.round(DEN + hops - back), runs = time < 12 || back > 0;
    if (x > DEN - 9) {
      const down = stairs(x, 9, 8), tools = facing(p, x, FLOOR - (runs ? 6 + Math.round(Math.abs(Math.sin(clock * 5)) * 3) : 7) + down, runs ? 9 : 7, !back && time < 12);
      tools.sprite(0, 0, runs ? HARE.run[Math.floor(clock * 6) % 2] : HARE.sit, fur);
      if (runs) tools.rect(1, 0, 3, 3, dim(WOOD)), !back && range(3, n => tools.rect(1 + n, -1, 1, 1, dim(PAINTS[(n + Math.floor(time / 1.75)) % 6][0])));
    }
    const comes = clamp((time - 13.5) / 5.6), leaves = Math.max(0, time - 31) * 8.5, hx = Math.round(DEN + (nest(3) - 2 - DEN) * comes - leaves), sits = time > 19.6 && time < 30.4, walks = comes > 0 && comes < 1 || leaves > 0;
    if (time > 13.5 && hx > DEN - 7) facing(p, hx, FLOOR - (sits ? 8 : 6) + stairs(hx, 7, 6), 7, !leaves).sprite(0, 0, sits ? BROODING : HEN[walks ? Math.floor(clock * 6) % 2 : 0], tinted({ r: [222, 62, 54], w: [250, 244, 234], o: [240, 170, 60], t: [214, 196, 178] }, dim));
  });
  love(p, 141, FLOOR - 12, time - HATCHES - 2), love(p, goal + 2, FLOOR - 12, time - HATCHES - 3.4);
}
