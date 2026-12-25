// Two bows to the cinema of the eighties, great events: a car that travels through time, and somebody far too sweet. The small scenes are in films.js.
// Everything counts from the corner of the picture, only `glaze` from that of the castle. See visitors.js for how they get into the picture.
import { BOARD, BOY, GOLD, HAIR, STEEL, board, burst, chap, grown, proton, ray } from './cast.js';
import { MIDDLE } from './castle.js';
import { EAVES } from './enchanted.js';
import { flame } from './fire.js';
import { limb, tones } from './legends.js';
import { shout } from './letters.js';
import { bend } from './magic.js';
import { GLOW, INK, Painter, WHITE, chance, clamp, facing, mix, puff, ramp, range, tinted } from './pixels.js';
import { gloom, orbit, seen } from './school.js';
import { guest, onstage } from './stages.js';
import { FLOOR } from './watch.js';

const COLD = [150, 206, 255], CLOCK = [200, 91];

/* ---------- The car from another time ---------- */

const CAR = [
  '..........kkkkkkkkk...........', '.vv......kgggggkgggk..........', 'vvvvv..sskgggggkggggks........', 'vvvvvssssskkkkkkkkkkksssss....', 'rsssssssssssssskssssssssssssl.', 'rsssssssssssssskssssssssssssll', 'kbbbbbbbbbbbbbbbbbbbbbbbbbbbk.', '.ddkookddddddddddddddkookddd..',
];
const WHEELS = ['...kook..............kook.....', '....kk................kk......'], HOVERS = ['..bbbbbb............bbbbbb....', '...bbbb..............bbbb.....'];
const ARRIVES = 4, STARTS = 15, STRIKES = 28, RETURNS = 35.6, LEAVES = 45.4, SPOT = -0.47, FIGURE = { hair: [240, 240, 246], coat: [236, 238, 244], trousers: [204, 206, 220], wild: true };

/** Its way around the castle, faster with every lap. It hits the clock tower's cable exactly when the lightning does. */
const driven = time => clamp((time - STARTS) / (STRIKES - STARTS));
const drives = (scene, time) => orbit(scene, SPOT + (6 * Math.PI - SPOT) * driven(time) ** 2, 84);
const soars = (scene, time) => { const path = orbit(scene, -1 + (time - RETURNS) * 0.76, Math.min(94, scene.width / 2 - 22)); return { ...path, y: scene.top + 74 + Math.sin(time * 0.9) * 14 - ramp(time, LEAVES - 2.4, LEAVES) * 20 }; };

/** `ice` from 1 to 0, `flies` with its wheels turned down, `lit` when it is fast enough. (x, y) is the middle of its floor. */
function paintCar(p, scene, x, y, right, size, { ice = 0, flies, lit, door = 0 } = {}) {
  const { clock } = scene, dim = scene.dim(0, 0.35), colours = Object.fromEntries(Object.entries(tinted({ s: STEEL, g: [54, 66, 92], k: [40, 40, 52], d: [92, 94, 108], v: [116, 118, 134], r: [240, 60, 50], l: GLOW, o: [150, 154, 170], b: [70, 74, 90] }, dim)).map(([key, colour]) => [key, mix(colour, [214, 236, 255], ice * 0.75)]));
  const [wide, tall] = Array.isArray(size) ? size : [size, size];
  if (lit || flies) colours.b = Math.floor(clock * 12) % 2 ? COLD : WHITE;
  grown(p, x, y - 5 * tall, 30, 11, [wide, tall], pen => facing(pen, 0, 0, 30, right).sprite(0, 0, [...CAR, ...(flies ? HOVERS : WHEELS)], colours));
  if (door > 0) range(2, i => p.line(x + (right ? 1 : -1) * (2 + i), y - 9, x + (right ? 1 : -1) * (2 + i - door * 6), y - 10 - door * 7, colours.s));
  if (lit || flies) p.glow(Math.round(x), Math.round(y - 3), Math.round(20 * tall), lit ? 0.7 : 0.4, COLD);
  if (flies) [-9, 10].forEach(at => p.glow(Math.round(x + at * wide), Math.round(y), 8, 0.6, COLD));
  if (scene.state.night > 0.2) p.glow(Math.round(x + (right ? 15 : -15) * wide), Math.round(y - 5 * tall), 12, 0.55);
}

/** Three flashes, that is how it comes and goes. */
const flash = (p, x, y, age) => range(3, i => {
  const since = age - i * 0.28, size = 6 + i * 5;
  if (since > 0 && since < 0.34) p.glow(Math.round(x), Math.round(y), 22 + i * 12, 1, COLD).rect(x - size * 2, y, size * 4, 2, WHITE).rect(x, y - size, 2, size * 2, WHITE).line(x - size, y - size * 0.6, x + size, y + size * 0.6, COLD).line(x - size, y + size * 0.6, x + size, y - size * 0.6, COLD);
});

/** Its tracks burn for a while. */
const tracks = (p, scene, from, to, y, age, lasts = 6) => age > 0 && age < lasts && range(Math.ceil((to - from) / 7), i => flame(p, scene, from + i * 7, y - i % 2 * 2, 5, 8 * (1 - age / lasts) * (0.6 + chance(i, 671) * 0.5), 671 + i, 0.24));

/** A scientist with a cable, a thunderstorm and exactly one chance. */
export function paintTimecar(p, scene, visit, layer) {
  const { time, takes } = visit, { left, top, width, clock } = scene, storm = ramp(time, 0, 5) * (1 - ramp(time, STRIKES + 1, STRIKES + 5)), floor = top + FLOOR, half = age => time < STRIKES && time > age;
  if (layer === 'sky') {
    gloom(p, scene, storm * 0.5);
    range(16, i => { const x = left + MIDDLE + (i - 7.5) * 13 + Math.sin(clock * 0.5 + i) * 4, y = top - 2 + chance(i, 672) * 18 - (1 - storm) * 60; p.faded(storm, () => p.blob(Math.round(x), Math.round(y), 9 + Math.floor(chance(i, 673) * 6), [[92, 92, 122], [62, 62, 92], [40, 40, 66]].map(scene.dim(0, 0.3)))); });
    if (half(9) && Math.floor(clock * 8) % 23 === 0) p.glow(Math.round(left + 130 + clock * 37 % 140), Math.round(top + 8), 40, 0.8, COLD);
  }
  // It flies now
  if (time > RETURNS && time < LEAVES) {
    const at = soars(scene, time), late = soars(scene, time - 0.42), size = 1 + at.near * 0.5, bob = Math.sin(clock * 3) * 2, y = late.y + 13 * (1 + late.near * 0.4) + bob;
    if (time > RETURNS + 0.5 && seen(layer, late)) {
      if (seen(layer, at)) p.line(at.x - (at.right ? 14 : -14) * size, at.y - 3, late.x + (late.right ? 3 : -2), y - 9, scene.dim(0, 0.5)([226, 220, 206]));
      board(p, scene, Math.round(late.x) - 3, Math.round(y) - 1);
      chap(p.origin(left, top), scene, { x: Math.round(late.x) - 2 - left, right: late.right }, { ...BOY, lift: FLOOR - (y - top) + 2, cheers: Math.floor(clock * 2) % 3 === 0 }), p.origin();
      range(8, i => p.faded(0.5 - i * 0.06, () => p.rect(late.x + (late.right ? -8 - i * 4 : 8 + i * 4), y - i % 2, 3, 1, i % 2 ? BOARD : COLD)));
    }
    if (seen(layer, at)) paintCar(p, scene, at.x, at.y, at.right, size, { flies: true });
  }
  if (layer === 'sky') return;
  p.origin(left, top);
  // The cable from the clock down to where the car will pass
  const hung = ramp(time, 15.4, 17.4), bright = scene.dim(0, 0.4);
  if (hung && time < STRIKES + 6) p.rect(MIDDLE, 72, 1, 7, bright(STEEL)).line(MIDDLE, 100, MIDDLE + Math.sin(clock * 2) * (time > STRIKES ? 3 : 1), 100 + hung * 26, bright([40, 38, 50]));
  // The hands of the clock do not know what time it is any more
  const spins = ramp(time, STRIKES, STRIKES + 0.4) * (1 - ramp(time, STRIKES + 5.4, STRIKES + 6));
  if (spins) p.faded(spins, () => { p.blob(...CLOCK, 5, [[255, 252, 232], [250, 240, 206], [226, 208, 170]]); [[clock * 13, 4], [clock * -7, 3]].forEach(([angle, long]) => p.line(...CLOCK, CLOCK[0] + Math.sin(angle) * long, CLOCK[1] - Math.cos(angle) * long, [150, 40, 44])); });
  // How fast it is
  if (half(STARTS - 1)) {
    const shows = ramp(time, STARTS - 1, STARTS), speed = Math.round(88 * driven(time)), hot = speed > 80 && Math.floor(clock * 6) % 2;
    p.faded(shows, () => p.rect(225, 104, 23, 17, bright(STEEL)).rect(226, 105, 21, 15, INK).glow(236, 112, 18, 0.35, [255, 70, 50]));
    p.faded(shows, () => grown(p.origin(), left + 236, top + 112, 7, 5, 2, pen => [...String(speed).padStart(2, '0')].forEach((digit, i) => pen.digit(i * 4, 0, digit, hot ? WHITE : [255, 84, 60]))));
    p.origin(left, top);
  }
  onstage(p, () => {
    // The scientist comes running, and later slides down his cable
    const comes = guest(time, 4.8, 99, 186, true, 15), stays = guest(time, STRIKES + 1.6 - 86 / 15, takes - 0.4, 200, true, 15), waves = Math.floor(clock * 5) % 2 > 0;
    if (comes.here && time < 12.4) p.faded(1 - ramp(time, 11.8, 12.4), () => chap(p, scene, { ...comes, x: comes.x + ramp(time, 11, 12.4) * 12, right: time > 11, walks: comes.walks || time > 11 }, { ...FIGURE, cheers: !comes.walks && waves }));
    if (time > STRIKES + 1.6 && stays.here) chap(p, scene, { ...stays, right: stays.walks ? stays.right : waves }, { ...FIGURE, cheers: !stays.walks, blown: time < STRIKES + 4, lift: stays.walks ? 0 : Math.abs(Math.sin(clock * 6)) * 3 });
    const out = ramp(time, 7, 8.2) - ramp(time, 12.6, 13.6);
    if (time > 7 && time < 13.6) chap(p, scene, { x: 168 + out * 11, right: time < 12.6, walks: out < 1 }, BOY);
  });
  if (time > 14.6 && time < STRIKES + 1.6) chap(p, scene, { x: 201 + Math.sin(clock * 2.4) * 1.4, right: false }, { ...FIGURE, lift: 38 * (1 - ramp(time, STRIKES + 0.6, STRIKES + 1.6)) * ramp(time, 14.6, 15.2), cheers: true });
  p.origin();
  // It comes out of nowhere, covered with ice, and later drives faster and faster
  if (time > ARRIVES && time < STRIKES) {
    const waits = time < STARTS, at = drives(scene, time), ice = 1 - ramp(time, ARRIVES + 1, STARTS - 1), x = waits ? left + 128 + ramp(time, ARRIVES, ARRIVES + 1.4) * (at.x - left - 128) : at.x, speed = driven(time), turned = Math.max(0.35, Math.abs(Math.cos(SPOT + (6 * Math.PI - SPOT) * speed ** 2))), y = floor - (at.front ? 0 : 5);
    const car = () => paintCar(p, scene, x, y, at.right, waits ? 1 : [turned, 1], { ice, lit: speed > 0.72, door: ramp(time, 6.2, 7) - ramp(time, 13.4, 14) });
    if (at.front) range(Math.round(speed * 9), i => p.faded(0.5 - i * 0.05, () => p.rect(x - 16 - i * 7, floor - 3 - i % 3 * 3, 6, 1, i % 2 ? COLD : WHITE))), car();
    else p.within([[0, 0, left + 122, scene.height], [left + 279, 0, width, scene.height]], car);
    if (ice > 0.1) range(7, i => { const age = (clock * 0.6 + i / 7) % 1; p.faded((1 - age) * ice * 0.8, () => puff(p, Math.round(x - 12 + i * 4), Math.round(floor - 8 - age * 14), 1 + Math.round(age * 3), scene.steam(0.8))); });
  }
  flash(p, left + 140, floor - 8, time - ARRIVES + 0.7);
  tracks(p, scene, left + 116, left + 140, floor, time - ARRIVES, 4);
  // One strike
  const age = time - STRIKES, peak = [left + MIDDLE, top + 72];
  if (age > -0.3 && age < 0.7) {
    ray(p, scene, [left + MIDDLE + 16, Math.max(0, top - 6)], peak, [170, 200, 255], 7), ray(p, scene, [left + MIDDLE - 10, Math.max(0, top - 6)], peak, [130, 160, 255], 9);
    ray(p, scene, peak, [left + MIDDLE, floor - 9], COLD, 2), p.glow(...peak, 40, 0.9, COLD).glow(left + MIDDLE, floor - 6, 40, 0.9, COLD);
    p.faded(clamp(0.55 - Math.abs(age) * 0.8), () => p.rect(0, 0, width, scene.height, [226, 236, 255]));
  }
  burst(p, left + MIDDLE, floor - 5, age, [COLD, WHITE, GOLD], 50, 46, 1.6);
  tracks(p, scene, left + 116, left + 288, floor, age);
  // Only its number plate stays behind
  if (age > 0 && age < 5) { const long = Math.max(1, Math.round(Math.abs(Math.cos(age * 9)) * 6 * (1 - ramp(age, 3, 3.6)) + 6 * ramp(age, 3, 3.6))), high = Math.sin(clamp(age / 1.2) * Math.PI) * 16; p.rect(left + 216 - long / 2, floor - 3 - high, long, 2, scene.dim(0, 0.5)([250, 226, 150])); }
  const [come, go] = [soars(scene, RETURNS), soars(scene, LEAVES)];
  flash(p, come.x, come.y - 4, time - RETURNS + 0.7), flash(p, go.x, go.y - 4, time - LEAVES + 0.2);
  tracks(p, scene, go.x - (go.right ? 62 : 0), go.x + (go.right ? 0 : 62), go.y + 2, time - LEAVES, 2.4);
}

/* ---------- Somebody far too sweet ---------- */

const PLACE = 211, STOPS = 12, FIRES = 18, CROSSES = 25, BANG = 29, STRIDE = 1.5, SUGAR = [[255, 255, 255], [238, 238, 246], [198, 202, 226]], TOAST = [214, 156, 92], HUNTERS = [[122, false], [136, false], [259, true], [273, true]];
const steps = time => time < STOPS ? Math.max(0, 1 - time % STRIDE / 0.5) * ramp(time, 2, 8) : 0;
/** The castle feels every step, and the bang even more. */
export const wobble = (p, stage, scene, { time }) => { const shakes = steps(time) * 1.6 + ramp(time, CROSSES, BANG) * (time < BANG ? 1.6 : 0) + (time > BANG ? Math.max(0, 1 - (time - BANG) / 2) * 5 : 0); return bend(p, stage, scene, { lean: h => (scene.tick % 2 ? 1 : -1) * shakes * h, tall: time > BANG ? 1 - Math.max(0, 1 - (time - BANG) / 0.6) * 0.06 : 1 }); };
export const gapes = time => time > STOPS - 4 && time < BANG + 6 ? 'wide' : null;

const reader = new Painter(undefined, { willReadFrequently: true }), outline = { key: null, rows: [] };
/** For every column of the terrace the first row with something of the castle in it. */
function skyline({ width, height, left, top, castle, drawnFor, turning }) {
  const key = `${drawnFor} ${turning.from}`;
  if (outline.key !== key) {
    const { data } = reader.reset(width, height).stamp(castle.shown).context.getImageData(0, 0, width, height), filled = (x, y) => data[(y * width + x) * 4 + 3] > 127;
    Object.assign(outline, { key, rows: range(184, i => { const x = left + 108 + i; let y = 0; while (y < height && !(x >= 0 && x < width && filled(x, y))) y++; return y - top; }) });
  }
  return outline.rows;
}

/** Everything is covered with it, and slowly it runs down. */
export function glaze(p, scene, { time }) {
  const covers = ramp(time, BANG + 0.4, BANG + 2.6), melts = ramp(time, 40, 48.5), dim = scene.dim(0, 0.45), [lit, base, dark] = SUGAR.map(dim);
  if (!covers || melts === 1) return;
  const roofs = skyline(scene), run = (x, y, thick) => {
    const drip = chance((x >> 1) + y, 674) > 0.7 ? 3 + chance((x >> 1) + y, 675) * 12 : 0, long = Math.round((thick + Math.sin(x * 0.42 + y) * 1.4 + drip * (0.4 + melts)) * covers * (1 - melts)), from = Math.round(y + melts * 22);
    if (long > 0) p.rect(x, from, 1, long, base).rect(x, from, 1, 1, lit).rect(x, from + long - 1, 1, 1, dark);
  };
  roofs.forEach((y, i) => y < 128 && run(108 + i, y, 4));
  for (const [from, to, y] of EAVES) range(to - from + 1, i => run(from + i, y, 3));
  p.faded(1 - melts, () => range(30, i => {
    const x = Math.round(114 + chance(i, 676) * 170), y = Math.round(70 + chance(i, 677) * 60 + melts * 8), size = 2 + Math.floor(chance(i, 678) * 3), long = Math.round((3 + chance(i, 679) * 9) * covers + melts * 8);
    if (range(size * 2 + 1, dx => roofs[x - size + dx - 108]).every(row => row < y - size)) p.blob(x, y, Math.round(size * covers), [lit, base, dark]).rect(x - 1, y + size - 1, 2, long, base).rect(x, y + size - 1 + long, 1, 1, dark);
  }));
}

/** He is big, he is friendly, and he is standing in the wrong place. */
export function paintMarshmallow(p, scene, visit, layer) {
  const { time, takes } = visit, { left, top, width, clock } = scene, walks = time < STOPS, step = time % (STRIDE * 2) / STRIDE, x = Math.round(left + PLACE - (left + PLACE + 56) * (1 - clamp(time / STOPS)) + (walks ? Math.sin(step * Math.PI) * 3 : 0)), bob = walks ? Math.abs(Math.sin(step * Math.PI)) * 4 : Math.sin(clock * 1.8), burns = ramp(time, FIRES + 0.6, BANG), cross = time > CROSSES;
  if (layer === 'sky') {
    if (time > BANG) return;
    const dim = scene.distant(0.12, 0.2, 0.3), swells = 1 + ramp(time, CROSSES + 1, BANG) * 0.16, sugar = SUGAR.map(tone => dim(mix(tone, TOAST, burns * 0.42))), y = Math.round(top + 40 - bob), size = n => Math.round(n * swells);
    const blue = tones(dim([70, 104, 190])), red = dim([214, 54, 52]);
    range(3, i => p.blob(x, y + 80 - i * 19 + size(4), size(35 - i * 4), sugar));
    // Arms like balloons, he waves until somebody shoots at him
    const waves = !walks && time < FIRES + 0.6, arm = (side, up) => { const swing = Math.sin(clock * 6) * 5 * up, elbow = [x + side * 36, y + 40 - up * 16], fist = [x + side * (38 + up * 2) + swing, y + 62 - up * 62]; limb(p, [x + side * 22, y + 32], elbow, size(13), sugar), limb(p, elbow, fist, size(12), sugar), p.blob(Math.round(fist[0]), Math.round(fist[1]), size(8), sugar); };
    arm(-1, waves ? 1 : cross ? 0.8 : 0), arm(1, cross ? 0.8 : 0);
    // Collar and scarf
    p.rect(x - 20, y + 19, 41, 4, blue[1]).rect(x - 24, y + 22, 49, 4, blue[1]).rect(x - 24, y + 25, 49, 1, dim(WHITE)).rect(x - 20, y + 19, 41, 1, blue[0]).triangle([x - 7, y + 22], [x + 7, y + 22], [x, y + 36], red).rect(x - 3, y + 23, 7, 4, dim([240, 96, 84]));
    p.blob(x, y + 6, size(17), sugar).blob(x - 7, y + 11, size(12), sugar).blob(x + 8, y + 11, size(12), sugar);
    // His hat
    p.rect(x - 14, y - 13, 29, 5, sugar[1]).rect(x - 14, y - 9, 29, 2, blue[1]).rect(x - 11, y - 18, 23, 6, sugar[0]).rect(x - 7, y - 20, 15, 2, sugar[0]).rect(x + 8, y - 18, 4, 6, sugar[2]).rect(x + 12, y - 7, 3, 7, red);
    // First friendly, then no longer
    const angry = time > FIRES + 1.4, blinks = clock % 3.4 < 0.16, dark = dim(INK);
    [-1, 1].forEach(side => {
      p.rect(x + side * 7 - 1, y + (blinks ? 4 : 2), 3, blinks ? 1 : 4, dark);
      if (angry) p.line(x + side * 11, y - 3, x + side * 4, y, dark).line(x + side * 11, y - 2, x + side * 4, y + 1, dark); else p.rect(x + side * 7 - 2, y - 2, 5, 1, dark).rect(x + side * 13 - 2, y + 9, 4, 2, dim([255, 190, 200]));
    });
    if (angry) p.rect(x - 7, y + 12, 15, 5, dark).rect(x - 6, y + 12, 13, 1, dim(WHITE)).rect(x - 3, y + 15, 7, 2, dim([200, 70, 80]));
    else p.rect(x - 7, y + 10, 1, 2, dark).rect(x + 7, y + 10, 1, 2, dark).rect(x - 6, y + 12, 13, 1, dark).rect(x - 4, y + 13, 9, 2, dim([200, 70, 80]));
    // He starts to brown
    if (burns) range(9, i => { const fx = x - 34 + chance(i, 680) * 68, fy = y - 12 + chance(i, 681) * 70; p.faded(burns, () => p.blob(Math.round(fx), Math.round(fy), 3 + i % 3, [mix(TOAST, WHITE, 0.2), TOAST, [150, 92, 54]].map(dim))); flame(p, scene, fx, fy, 6, burns * (8 + i % 4 * 2), 682 + i, 0.3); });
    return;
  }
  p.origin(left, top);
  const goal = i => cross ? [left + PLACE - 3, top + 66] : [left + PLACE - 21 + i * 14 + Math.sin(clock * 2 + i) * 4, top + 62 + i % 2 * 14 + Math.cos(clock * 2.6 + i) * 3], goo = ramp(time, BANG + 0.8, BANG + 2) * (1 - ramp(time, 43, 47)), tips = [];
  onstage(p, () => {
    HUNTERS.forEach(([column, right], i) => {
      const who = guest(time, 9 + (i % 2 ? 0 : 0.9), takes - (i % 2 ? 0.8 : 0), column, right, 13), shoots = !who.walks && time > FIRES - 3 && time < BANG;
      if (who.here) tips[i] = chap(p, scene, { ...who, right: who.walks ? who.right : !right }, { hair: HAIR[i], pack: true, aims: shoots ? 0.6 : undefined, goo, lift: time > BANG + 6 && time < 38 ? Math.floor(clock * 5 + i) % 2 : 0, cheers: time > BANG + 6 && time < 38 && Math.floor(clock * 3 + i) % 2 > 0, blown: time > BANG && time < BANG + 0.8 });
    });
    // What do you do with so much marshmallow?
    if (time > 34) {
      const heat = ramp(time, 35.4, 36.4) * (1 - ramp(time, 45, 46.4));
      flame(p, scene, 158, FLOOR, 7, heat * 9, 691);
      p.faded(heat, () => p.rect(153, FLOOR - 1, 11, 1, scene.dim(0, 0.5)([110, 74, 50])));
      [[145, false], [166, true]].forEach(([column, right], i) => {
        const who = guest(time, 33 + i * 0.4, takes - 0.4, column, right, right ? 26 : 13);
        const tip = who.here && chap(p, scene, { ...who, right: who.walks ? who.right : !right }, { hair: HAIR[3 - i], coat: [[92, 150, 210], [220, 110, 150]][i], aims: who.walks ? undefined : 0.1 });
        if (tip) p.rect(tip[0] - 1 + (right ? -1 : 1), tip[1] - 1, 3, 3, scene.dim(0, 0.6)(mix(SUGAR[0], TOAST, ramp(time, 38, 43)))).dot(tip[0] + (right ? -1 : 1), tip[1] - 1, WHITE);
      });
    }
  });
  p.origin();
  if (time > FIRES && time < BANG) {
    tips.forEach((tip, i) => tip && proton(p, scene, [left + tip[0], top + tip[1]], goal(i), i, cross ? 3 : 2));
    // Never cross the rays!
    if (cross) { const [cx, cy] = goal(0), grows = ramp(time, CROSSES, BANG); p.glow(Math.round(cx), Math.round(cy), 20 + Math.round(grows * 50), 0.5 + grows * 0.5, [255, 214, 255]); range(8, i => ray(p, scene, [cx, cy], [cx + Math.cos(i * 0.785 + clock) * (8 + grows * 40), cy + Math.sin(i * 0.785 + clock) * (8 + grows * 34)], i % 2 ? [255, 160, 90] : [160, 170, 255], 4)); p.blob(Math.round(cx), Math.round(cy), 3 + Math.round(grows * 7), [WHITE, [255, 236, 214], [255, 200, 150]]); }
  }
  const age = time - BANG;
  if (age < 0) return;
  if (age < 0.7) p.faded(0.8 - age * 1.15, () => p.rect(0, 0, width, scene.height, [255, 250, 240]));
  range(90, i => {
    const angle = i * 2.4, fast = 30 + chance(i, 692) * 90, px = left + PLACE + Math.cos(angle) * fast * age, py = top + 56 + Math.sin(angle) * fast * 0.7 * age - 26 * age + 34 * age * age, size = 2 + Math.floor(chance(i, 693) * 4);
    if (py < top + FLOOR - size && age < 5) puff(p, Math.round(px), Math.round(py), size, scene.dim(0, 0.5)(i % 5 ? SUGAR[i % 2] : TOAST));
  });
  burst(p, left + PLACE, top + 60, age, [WHITE, [255, 200, 120], [255, 160, 210]], 70, 90, 1.8);
  shout(p, scene, 'BUMM!', left + MIDDLE, top + 70, age, 1.8, { size: 4, colour: [255, 236, 214] });
}
