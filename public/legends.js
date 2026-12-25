// Great stories around the castle: a giant looks into the tower, a beanstalk grows into the clouds, and five young dragons paint the sky.
// 'sky' lies behind the houses and the castle, 'castle' before its walls. Everything counts from the corner of the picture.
import { MIDDLE } from './castle.js';
import { whelp } from './dragon.js';
import { shout } from './letters.js';
import { bend, unroof } from './magic.js';
import { GLOW, INK, WHITE, chance, clamp, facing, mix, ramp, range, tinted } from './pixels.js';
import { SKIN } from './village.js';

/** Three tones of a colour: in the light, usual, in the shade. */
export const tones = colour => [mix(colour, WHITE, 0.24), colour, mix(colour, INK, 0.34)];

/* ---------- The giant ---------- */

const COMES = 13, GRIPS = [17, 19], LIFTS = [19.5, 22], DROPS = [32, 34], GOES = [40, 50];   // seconds
const STAND = 84, TOWER = 135, STRIDE = 1.45, HIGH = 24;                                      // columns, seconds of a step, rows by which the roof is lifted
const FELT = [74, 126, 78], HAIR = [150, 84, 50], SHIRT = [198, 88, 62], LEATHER = [112, 76, 54];

/** Only where there is room for him beside the castle. */
export const hall = ({ left }) => left + STAND < 14 ? null : 0;
const walking = time => time < COMES || time > GOES[0];
const lifted = time => (ramp(time, ...LIFTS) - ramp(time, ...DROPS)) * HIGH;

/** Every step can be felt in the castle. */
export function quake(p, stage, scene, { time }) {
  const step = time % STRIDE, near = walking(time) ? clamp(time < COMES ? time / COMES : (GOES[1] - time) / 9) : 0, laughs = time > 35.4 && time < 38.6 ? 0.5 : 0, up = lifted(time);
  const hats = up > 0.3 ? unroof(stage, scene, i => i ? [0, 0] : [-up * 0.35, -up]) : stage;
  bend(p, hats, scene, { rise: near * Math.max(0, 0.35 - step) * 7, lean: h => (Math.exp(-step * 5) * near * 2.4 + laughs) * (scene.tick % 2 ? 1 : -1) * h });
}

/** A thick arm or leg between two points. */
export const limb = (p, [x0, y0], [x1, y1], thick, [lit, base, dark]) => range(Math.ceil(Math.hypot(x1 - x0, y1 - y0)) + 1, (i, _, share = i / Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0)))) => {
  const x = Math.round(x0 + (x1 - x0) * share - thick / 2), y = Math.round(y0 + (y1 - y0) * share - thick / 2);
  p.rect(x, y, thick, thick, base).rect(x, y, thick, 1, lit).rect(x, y + thick - 2, thick, 2, dark);
});

export function paintGiant(p, scene, { time, takes }, layer) {
  const { left, top, clock } = scene, dim = scene.distant(0.25, 0.12), away = left + STAND + 44, come = clamp(time / COMES), go = clamp((time - GOES[0]) / (GOES[1] - GOES[0])), step = time % (STRIDE * 2) / STRIDE;
  const peeks = ramp(time, ...LIFTS) - ramp(time, DROPS[0] - 0.6, DROPS[0] + 0.6), laughs = time > 35.4 && time < 38.6, bob = walking(time) ? Math.abs(Math.sin(step * Math.PI)) * 4 : laughs ? Math.abs(Math.sin(clock * 9)) * 2 : Math.sin(clock * 1.6) * 0.8;
  const x = left + STAND - away * (1 - come) - away * go + (walking(time) ? Math.sin(step * Math.PI) * 2 : 0), y = top + 56 - bob, hx = x + peeks * 11, hy = y + peeks * 3, right = time < GOES[0] + 0.5;
  const shoulder = [x + 17, y + 26], goal = [left + TOWER - 9 - lifted(time) * 0.35, top + 55 - lifted(time)], holds = ramp(time, ...GRIPS) - ramp(time, DROPS[1], DROPS[1] + 1.4), waves = ramp(time, 38, 39) * (1 - ramp(time, 47, 48));
  if (layer === 'castle') {
    // His arm reaches in front of the tower
    if (holds > 0.05) {
      const hand = [shoulder[0] + (goal[0] - shoulder[0]) * holds, shoulder[1] + 20 + (goal[1] - shoulder[1] - 20) * holds], bow = [(shoulder[0] + hand[0]) / 2 - 1, (shoulder[1] + hand[1]) / 2 + 9];
      limb(p, shoulder, bow, 9, tones(dim(SHIRT))), limb(p, bow, hand, 8, tones(dim(SHIRT)));
      p.blob(Math.round(hand[0]), Math.round(hand[1]), 5, tones(dim(SKIN)));
      range(3, i => p.rect(Math.round(hand[0]) + 2, Math.round(hand[1]) - 4 + i * 3, 6, 2, dim(mix(SKIN, WHITE, 0.12))).dot(Math.round(hand[0]) + 7, Math.round(hand[1]) - 3 + i * 3, dim(mix(SKIN, INK, 0.25))));
    }
    return paintUnderRoof(p, scene, time);
  }
  // Body, belt and braces
  const cloth = tones(dim(FELT)), red = tones(dim(SHIRT));
  for (let row = 0; y + 14 + row < top + 140; row++) {
    const half = Math.round(row < 8 ? 11 + row * 1.1 : 20 + Math.sin(clamp(row / 60) * Math.PI) * 5), line = Math.round(y + 14 + row), suit = row > 30, [lit, base, dark] = suit ? cloth : red;
    p.rect(x - half, line, half * 2, 1, base).rect(x - half, line, 5, 1, lit).rect(x + half - 8, line, 8, 1, dark);
    if (!suit) p.rect(x - 11, line, 3, 1, cloth[1]).rect(x + 8, line, 3, 1, cloth[2]);
    if (row > 28 && row < 33) p.rect(x - half, line, half * 2, 1, dim(LEATHER)).rect(x - 3, line, 6, 1, dim([236, 196, 92]));
  }
  p.rect(x - 15, y + 58, 8, 8, dim(SHIRT)).rect(x - 14, y + 59, 6, 6, dim([222, 170, 96]));                 // a patch
  // The other arm swings, scratches the head or waves
  const thinks = time > COMES + 0.6 && time < GRIPS[0], swing = walking(time) && !waves ? Math.sin(step * Math.PI) * 9 : 0, elbow = waves > 0.2 ? [x - 30, y + 18] : thinks ? [x - 28, y + 24] : [x - 24, y + 42];
  const fist = waves > 0.2 ? [x - 30 + Math.sin(clock * 7) * 7, y - 6] : thinks ? [hx - 13 + Math.sin(clock * 9), hy - 8] : [x - 22 + swing, y + 60];
  limb(p, [x - 17, y + 26], elbow, 9, red), limb(p, elbow, fist, 8, red), p.blob(Math.round(fist[0]), Math.round(fist[1]), 5, tones(dim(SKIN)));
  if (holds < 0.05) limb(p, shoulder, [x + 23, y + 42], 9, red), limb(p, [x + 23, y + 42], [x + 21 - swing, y + 60], 8, red), p.blob(Math.round(x + 21 - swing), Math.round(y + 62), 5, tones(dim(SKIN)));
  paintGiantHead(p, scene, Math.round(hx), Math.round(hy), right, { laughs, looks: peeks > 0.2 ? 1 : 0, time }, dim);
  const say = (text, begins, lasts, size = 2) => shout(p, scene, text, x + 4, y - 40, time - begins, lasts, { size });
  if (walking(time)) shout(p, scene, 'BUMM', x + 6, top + 118, time % STRIDE, 0.6, { size: 1 });
  say('HALLO?', 23, 3), say('OH, PARDON!', 29.5, 3), say('HO HO HO!', 35.4, 3.2), say('BIS BALD!', 40.5, 4);
}

function paintGiantHead(p, { clock }, x, y, right, { laughs, looks, time }, dim) {
  const { rect } = facing(p, x - 14, y - 14, 29, right), skin = tones(dim(SKIN)), hair = tones(dim(HAIR)), felt = tones(dim(FELT)), blinks = clock % 4.7 < 0.2 || laughs;
  p.blob(x, y, 14, skin);
  // Ear, hair, beard with a mouth
  rect(1, 11, 4, 7, skin[2]), rect(0, 3, 6, 9, hair[1]), rect(1, 2, 3, 12, hair[0]);
  range(13, row => { const half = Math.round(13 - row * row * 0.06); rect(16 - half, 17 + row, half * 2 - 2, 1, hair[row % 4 ? 1 : 2]), rect(16 - half, 17 + row, 3, 1, hair[0]); });
  rect(12, 19, laughs || looks ? 9 : 10, laughs ? 5 : looks ? 4 : 1, dim([120, 44, 48]));
  if (laughs) rect(13, 19, 7, 1, dim(WHITE));
  // Nose, cheeks, eyes with bushy brows
  rect(15, 10, 6, 7, skin[0]), rect(16, 9, 4, 1, skin[0]), rect(15, 16, 6, 1, skin[2]), rect(8, 14, 5, 2, dim([238, 142, 120])), rect(23, 14, 4, 2, dim([238, 142, 120]));
  for (const dx of [9, 21]) {
    rect(dx, 4 - (time > 22 && time < 32 ? 1 : 0), 6, 2, hair[2]);
    if (blinks) rect(dx, 9, 5, 1, dim(INK));
    else rect(dx, 7, 5, 5, dim(WHITE)), rect(dx + 1 + looks * 2, 8, 2, 3, INK), rect(dx + 1 + looks * 2, 8, 1, 1, WHITE);
  }
  // A felt hat with a feather
  rect(-2, 1, 33, 3, felt[1]), rect(-2, 1, 33, 1, felt[0]), rect(3, -7, 23, 8, felt[1]), rect(5, -10, 19, 3, felt[1]), rect(5, -10, 6, 10, felt[0]), rect(20, -8, 6, 8, felt[2]), rect(3, -1, 23, 2, dim(LEATHER));
  range(11, i => rect(3 - (i >> 1), -3 - i, 3, 2, dim(i % 3 ? [232, 74, 66] : [255, 150, 110])));
}

/** Light falls out of the open tower, and somebody in there is not amused. */
function paintUnderRoof(p, scene, time) {
  const { left, top, clock } = scene, open = lifted(time) / HIGH, x = left + TOWER, y = top + 63, dim = scene.dim(0, 0.4);
  if (open < 0.1) return;
  p.glow(x, y - 2, 24, open * 0.5).faded(open * 0.3, () => range(Math.round(open * HIGH), row => p.rect(x - 8 - row * 0.2, y - row, 17 + row * 0.4, 1, GLOW)));
  const pops = Math.round(9 * ramp(time, 25, 25.6) * (1 - ramp(time, 31, 31.8))), shakes = Math.floor(clock * 6) % 2;
  if (pops) p.within([[0, 0, scene.width, y + 1]], () => p.sprite(x - 3, y - pops, ['...m...', '..mmm..', '..mym..', '.mmmmm.', '..fkf..', '..www..', '.mwwwm.', '.mmwmm.', '.mmmmm.'], tinted({ m: [104, 84, 196], y: [255, 226, 110], f: SKIN, k: INK, w: WHITE }, dim)).rect(x + 4, y - pops + 3 - shakes * 2, 2, 3, dim(SKIN)).rect(x - 5, y - pops + 1 + shakes * 2, 2, 3, dim(SKIN)));
  range(10, i => { const age = (clock * 0.7 + i / 10) % 1; p.faded((1 - age) * open, () => p.dot(x + Math.sin(i * 4 + age * 3) * 8, y - age * 20, [[170, 110, 255], [96, 232, 168], GLOW][i % 3])); });
  shout(p, scene, 'HE! MEIN DACH!', x + 44, y - 18, time - 26, 3.4, { size: 1, colour: [226, 206, 255] });
}

/* ---------- Jack and the beanstalk ---------- */

const ROOT = 265, GROWS = [2.5, 13], CLIMBS = [15, 26], SLIDES = [32, 36.5], WILTS = [39.5, 46], STEPS = 230, TURNS = 3.6;   // column, seconds, points of the stalk and how often it goes round the tower
const GREEN = [[150, 214, 96], [84, 166, 72], [44, 112, 66]], PETALS = [[255, 120, 160], [255, 214, 92], [255, 255, 255], [170, 130, 255], [255, 150, 90]];
const JACK = [['.gg.', '.ff.', 'jjjj', '.jj.', '.pp.', 'p..p'], ['.gg.', '.ff.', 'jjjj', '.jj.', '.pp.', '.pp.']], GOOSE = ['.yy..', 'oyy..', '..yyy', '..yyy'];
const LEAF = [['.ll', 'lgg', '.dg'], ['..lll.', '.lgggl', 'lgggg.', '.ddd..']];
/** First and last row of the wall behind a column, that is how high ivy can climb there. */
const wallTop = x => Math.abs(Math.abs(x - MIDDLE) - 65) < 12 ? 66 : Math.abs(x - 184) < 8 ? 60 : Math.abs(Math.abs(x - 200) - 37) < 8 ? 66 : Math.max(82, 112 - Math.max(0, 30 - Math.abs(x - MIDDLE) * 1.6));
const IVY = [118, 128, 141, 152, 164, 176, 188, 211, 222, 235, 248].map((from, i) => ({ from, i, points: range(30, n => { const x = from + Math.sin(n * 0.5 + i * 2) * 4 + n * 0.1; return [x, 140 - n * 3.6]; }).filter(([x, y]) => y > wallTop(x)) }));

/** A point of the stalk by its share of the height: column, row, thickness, and whether it runs in front of the tower. */
function twine(scene, share) {
  const { left, top } = scene, high = Math.max(scene.clearance(left + ROOT, 14) + 8, top - 6), y = top + 141 + (high - top - 141) * share, free = clamp((top + 62 - y) / 26), angle = share * TURNS * 2 * Math.PI + 0.6;
  return { x: left + ROOT + Math.cos(angle) * (14 - free * 9) + Math.sin(share * 9) * free * 3, y, thick: Math.round(7 - share * 3.5), front: Math.sin(angle) > 0 || y < top + 38 };
}

export function paintBeanstalk(p, scene, { time }, layer) {
  const { left, top, clock } = scene, dim = scene.dim(0, 0.12), green = GREEN.map(dim), up = clamp((time - GROWS[0]) / (GROWS[1] - GROWS[0])) ** 0.8, gone = clamp((time - WILTS[0]) / (WILTS[1] - WILTS[0])), before = layer === 'castle', tip = twine(scene, 1);
  if (before && time < GROWS[0]) p.faded(ramp(time, 0, 1), () => p.glow(left + ROOT + 13, top + 139, 9, 0.5 + Math.sin(clock * 8) * 0.3, [190, 255, 140]).rect(left + ROOT + 12, top + 138, 2, 2, [190, 255, 140]));
  // From behind the tower to its front and back again
  range(STEPS, i => {
    const share = i / STEPS;
    if (share > up || share < gone) return;
    const { x, y, thick, front } = twine(scene, share), sprout = clamp((up - share) * 9);
    if (front !== before) return;
    p.rect(x - thick / 2, y - 1, thick, 3, green[1]).rect(x - thick / 2, y - 1, 1 + (thick > 3 ? 1 : 0), 2, green[0]).rect(x + thick / 2 - 1, y, 1, 2, green[2]);
    if (i % 11 === 5 && sprout > 0.3) facing(p, Math.round(x) + (i % 2 ? 1 : -6), Math.round(y) - 3 + Math.round(Math.sin(clock * 2 + i) * 0.6), 6, i % 2 === 1).sprite(0, 0, LEAF[sprout > 0.7 ? 1 : 0], { l: green[0], g: green[1], d: green[2] });
    if (i % 23 === 14) bloom(p, Math.round(x), Math.round(y), clamp((time - GROWS[1] - share * 3) * 1.5), i, dim, 3);
  });
  if (before) paintIvy(p, scene, time, gone, green, dim);
  else return;
  if (gone > 0 && gone < 1) { const { x, y } = twine(scene, gone); range(16, i => p.dot(x + (chance(i + scene.tick, 361) - 0.5) * 18, y + (chance(i + scene.tick, 362) - 0.5) * 12, i % 2 ? GLOW : PETALS[i % 5])); }
  paintCloud(p, scene, tip, ramp(time, GROWS[1] - 3, GROWS[1]) * (1 - ramp(time, WILTS[1] - 2, WILTS[1])), time > 28 && time < 32);
  // Up empty-handed, down with a goose
  const climb = clamp((time - CLIMBS[0]) / (CLIMBS[1] - CLIMBS[0])) - clamp((time - SLIDES[0]) / (SLIDES[1] - SLIDES[0])), down = time > SLIDES[0], at = twine(scene, climb * 0.97), runs = down ? clamp((time - SLIDES[1]) * 9 / 40) : 0;
  if (time > CLIMBS[0] - 3 && climb < 0.94 && runs < 1 && (at.front || climb < 0.02)) {
    const come = clamp((time - CLIMBS[0] + 3) / 3), x = Math.round(climb ? at.x : left + ROOT + 13 - (1 - come) * 30 - runs * 40), y = Math.round(climb ? at.y - 4 : top + 132), { sprite } = facing(p, x - 2, y, 4, !down);
    p.faded(Math.min(come * 4, (1 - runs) * 5), () => (sprite(0, 0, JACK[Math.floor(clock * (climb || runs || come < 1 ? 7 : 0)) % 2], tinted({ g: [214, 72, 62], f: SKIN, j: [246, 214, 120], p: [92, 84, 140] }, dim)), down && sprite(-4, 1, GOOSE, { y: [255, 222, 92], o: [255, 150, 60] })));
    if (down) p.glow(x - 2, y + 3, 9, 0.5);
  }
  shout(p, scene, 'HAU RUCK!', left + ROOT - 34, top + 126, time - CLIMBS[0] - 0.4, 2.4), shout(p, scene, 'WER STIEHLT MEINE GANS?', tip.x - 10, tip.y + 16, time - 28, 3.6, { size: 1, colour: [255, 200, 190] }), shout(p, scene, 'JUHU!', left + ROOT - 30, top + 122, time - SLIDES[1], 2.6, { size: 2, colour: [255, 226, 110] });
}

/** A flower that opens: `open` from 0 to 1. */
function bloom(p, x, y, open, kind, dim, large = 2) {
  if (open <= 0) return;
  const colour = dim(PETALS[kind % 5]), reach = open > 0.6 ? large : 1, wide = reach > 2 ? 3 : 2;
  for (const [dx, dy] of [[-1, 0], [1, 0], [0, -1], [0, 1]]) p.rect(x + dx * reach - (dy ? 1 : 0), y + dy * reach - (dx ? 1 : 0), dy ? wide : wide - 1, dx ? wide : wide - 1, colour);
  p.rect(x - 1, y - 1, 2, 2, dim([255, 206, 80]));
}

/** Leaves and flowers creep over the whole castle, in the end the wind takes the petals along. */
function paintIvy(p, scene, time, gone, green, dim) {
  const { left, top, clock } = scene, wind = Math.min(scene.state.wind, 6);
  for (const { from, i, points } of IVY) points.forEach(([x, y], n) => {
    const age = (time - 6 - (ROOT - from) * 0.045 - n * 0.22) * 1.4, leaves = age - 0, falls = time - WILTS[0] - 0.4 - chance(i * 40 + n, 363) * 3;
    if (leaves <= 0) return;
    if (falls <= 0) {
      p.rect(left + x, top + y, 1, 4, green[2]).rect(left + x + (n % 2 ? 1 : -2), top + y + 1, 2, age > 1 ? 2 : 1, green[n % 3 ? 1 : 0]);
      if (n % 3 === i % 3) bloom(p, Math.round(left + x + (n % 2 ? 2 : -1)), Math.round(top + y), clamp((age - 3) / 2), i + n, dim);
    } else if (falls < 5 && n % 3 !== 1) p.faded(1 - falls / 5, () => p.rect(left + x + falls * (3 + wind * 2) + Math.sin(falls * 3 + n) * 4, top + y + falls * 7 - Math.sin(falls) * 5, 2, 1, dim(n % 2 ? PETALS[(i + n) % 5] : GREEN[1])));
  });
}

/** The land of the giant lies on it. */
function paintCloud(p, scene, { x, y }, seen, shakes) {
  if (seen <= 0) return;
  const cloud = [0.95, 0.72, 0.5].map(share => scene.steam(share)), dx = Math.round(x) + (shakes ? scene.tick % 2 * 2 - 1 : 0);
  p.faded(seen, () => { for (const [cx, cy, radius] of [[-20, 3, 5], [20, 3, 5], [-11, 0, 7], [11, 0, 7], [0, -2, 8]]) p.blob(dx + cx, Math.round(y) + cy - 4, radius, cloud, 6 - cy); });
}

/* ---------- Five young dragons ---------- */

const CREW = [[255, 92, 92], [255, 184, 64], [104, 214, 110], [88, 172, 255], [196, 120, 255]];
const PASS = [0.5, 12.5], HEART = [16, 25], ARROW = [26.5, 31], FAN = [33.5, 39], LASTS = { pass: 7, heart: 15, arrow: 9, fan: 6 };   // seconds: who flies when, and how long the smoke stays

/** Middle and size of the heart: in the free sky beside the castle, on narrow screens above it. */
function canvas({ left, top, width }) {
  const room = left + 113;
  return room > 46 ? [Math.max(28, room / 2), top + 82, Math.min(1.45, room / 40)] : [width / 2 + 10, top + 52, 1.1];
}

/** Where a dragon is, or nothing while it rests: column, row, and the flight it belongs to. */
function course(scene, i, time) {
  const { width, left, top } = scene, share = ([from, to]) => (time - from) / (to - from), within = span => time >= span[0] && time <= span[1];
  if (within(PASS)) {
    // In a wedge, the first one leads
    const behind = Math.ceil(i / 2), side = i % 2 ? -1 : 1, way = share(PASS), x = -30 + way * (width + 110) - behind * 13;
    return { flight: 'pass', x, y: scene.aloft(x, 8, Math.sin(way * 9) * 9 - 7) + behind * side * 7 + 7 + Math.sin(way * 14) * 3 };
  }
  const [cx, cy, size] = canvas(scene);
  if (i < 2 && within(HEART)) {
    // Each of them paints one half, from the notch down to the tip
    const angle = share(HEART) * Math.PI, side = i ? -1 : 1;
    return { flight: 'heart', x: cx + side * 16 * Math.sin(angle) ** 3 * size, y: cy - (13 * Math.cos(angle) - 5 * Math.cos(2 * angle) - 2 * Math.cos(3 * angle) - Math.cos(4 * angle)) * size };
  }
  if (i === 2 && within(ARROW)) { const way = share(ARROW); return { flight: 'arrow', x: -24 + way * (width + 60), y: cy + 14 - (-24 + way * (width + 60) - cx) * 0.18 }; }
  if (within(FAN)) {
    const way = share(FAN), angle = -Math.PI / 2 + (i - 2) * 0.42;
    return { flight: 'fan', x: left + MIDDLE + Math.cos(angle) * way * 190 + Math.sin(way * 12) * 4, y: top + 104 + Math.sin(angle) * way * 150 };
  }
  return null;
}

export function paintSquadron(p, scene, { time, takes }) {
  const { clock, state } = scene, dim = scene.dim(0.2, 0.3), bright = state.night > 0.3;
  const smoke = CREW.map(colour => bright ? mix(colour, WHITE, 0.2) : mix(scene.steam(1), colour, 0.72));
  // Coloured smoke, the older the wider and paler
  CREW.forEach((_, i) => {
    let last = null;
    range(150, n => {
      const age = n * 0.1 + clock % 0.1, at = course(scene, i, time - age), from = last?.flight === at?.flight ? last : null;
      last = at;
      if (!from || age > LASTS[at.flight] || at.x < -8 || at.x > scene.width + 8) return;
      // The heart fades as a whole, everything else from its end
      const old = at.flight === 'heart' ? ramp(time, 29, 36) : age / LASTS[at.flight], size = (at.flight === 'arrow' ? 2 : 4) + Math.round(old * 2);
      p.faded((1 - old ** 2) * 0.85 * clamp((takes - time) / 3) * clamp((at.y - scene.clearance(at.x, 3) + 6) / 6), () =>
        p.rect(Math.min(at.x, from.x) - size / 2, Math.min(at.y, from.y) + 1 - size / 2 + old * 2, Math.ceil(Math.abs(at.x - from.x)) + (at.flight === 'pass' ? 0 : size), size + Math.floor(Math.abs(at.y - from.y)), smoke[at.flight === 'arrow' ? 1 : at.flight === 'heart' ? 0 : i]));
    });
    // They vanish in a burst of sparks
    const end = course(scene, i, FAN[1]), age = time - FAN[1];
    if (age > 0 && age < 2.5) range(22, n => { const angle = n * 0.2856, far = Math.sqrt(age) * (n % 2 ? 17 : 11); p.faded(1 - age / 2.5, () => p.rect(end.x + Math.cos(angle) * far, Math.max(end.y, scene.clearance(end.x, 14) + 8) + Math.sin(angle) * far + age * age * 3, 2, 2, n % 3 ? smoke[i] : WHITE)); });
  });
  CREW.forEach((colour, i) => {
    const at = course(scene, i, time), next = course(scene, i, time + 0.15) ?? at;
    if (!at || at.y < scene.clearance(at.x, 6) - 4) return;
    whelp(p, scene, Math.round(at.x), Math.round(at.y), next.x >= at.x, tinted({ g: colour, l: mix(colour, WHITE, 0.4), k: mix(colour, INK, 0.45), y: [255, 232, 176], s: [255, 240, 200], d: mix(colour, INK, 0.25), h: [240, 226, 196], e: WHITE }, dim), dim(mix(colour, INK, 0.2)), i);
    if (bright) p.glow(Math.round(at.x), Math.round(at.y), 10, 0.35, colour);
  });
}
