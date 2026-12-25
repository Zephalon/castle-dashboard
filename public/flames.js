// The small scenes with fire. They take turns with those in moments.js and tales.js, the great fire on the roof is in blaze.js.
import { WATER, near } from './castle.js';
import { ground } from './town.js';
import { FIRE, breathe, embers, flame } from './fire.js';
import { SPARKS } from './guests.js';
import { NEAR as PEAKS } from './mountains.js';
import { GLOW, INK, WHITE, chance, clamp, facing, lamp, mix, puff, ramp, range, tinted } from './pixels.js';
import { both, calm, free, love, onstage, river, shown, sky, stairs, stroll, tune } from './stages.js';
import { SKIN, WALKING } from './village.js';
import { FLOOR, GUARD, UNIFORM, raid } from './watch.js';
import { BANK, mirror } from './water.js';

const HAIR = [92, 62, 48], RED = [208, 62, 46], WOOD = [150, 100, 62], IRON = [74, 72, 88], STEEL = [176, 182, 198];
const HILL = 98, CORNER = 50;                             // columns of the fire on the hill and of the girl below the street lamp
const FORGE = [150, 163];                                 // arches in the wall of the terrace: hearth and smith
const BASKETS = [[126, 77], [274, 77]];                   // fire baskets on the great towers

/** Stage -> scenes, see `STAGES` in moments.js. */
export const FLAMES = {
  towers: {
    cake: { plane: 'hall', takes: 19, paint: paintCake, place: calm },
    phoenix: { takes: 36, paint: paintPhoenix, place: both(sky, calm) },
  },
  terrace: {
    salute: { takes: 30, paint: paintSalute, place: free, crowds: true },
    fireeater: { takes: 36, paint: paintFireEater, place: free, crowds: true },
  },
  river: {
    candles: { ...river(48, 66), paint: paintCandles },
  },
  banks: {
    smith: { layer: 'path', takes: 32, paint: paintSmith, place: (scene, start, takes) => raid(scene, start, start + takes) || scene.visitors.expects(scene, 'gate', start, start + takes) ? null : 0 },   // a ship at the gate would hide him
    rumpel: { layer: 'hills', takes: 32, paint: paintRumpel, place: (scene, start, takes) => scene.left + HILL < 18 || scene.visitors.expects(scene, 'sky', start, start + takes) ? null : 0 },
    matches: { layer: 'path', takes: 46, paint: paintMatches, place: ({ left, state }) => left + CORNER < 12 || state.village.lanterns ? null : 0 },
  },
  sky: {
    skylights: { layer: 'castle', takes: 56, paint: paintSkylights, place: both(sky, calm) },
    beacons: { layer: 'clouds', also: 'castle', takes: 44, paint: paintBeacons, place: both(({ left }) => left < -40 ? null : 0, calm) },
  },
};

/* ---------- Roofs and towers ---------- */

const COOK = ['.ww.', 'wwww', '.ff.', 'wwww', '.ww.', '.ww.', '.ww.'];

/** Smoke comes out of the kitchen, the cook waves it away and gets rid of what was meant to be a cake. */
function paintCake(p, scene, { time, takes }) {
  const { clock, colours } = scene, dim = scene.dim(0, 0.25), [x, y] = [220, 115], smoke = ramp(time, 0, 2) * (1 - ramp(time, takes - 5, takes)), throws = 13, flies = time - throws, here = time > 3 && time < takes - 1.5, burns = time < 10.5;
  p.rect(x, y, 3, 5, mix(dim([70, 40, 44]), FIRE[2], burns ? 0.35 + chance(Math.floor(clock * 7), 221) * 0.4 : 0.1));
  if (burns) p.glow(x + 1, y + 2, 11, 0.35 * ramp(time, 0, 2), [255, 156, 84]);
  range(18, i => {
    const age = (clock * 0.3 + i / 18) % 1;
    p.faded(clamp(smoke * 1.6 - chance(i, 222) * 0.6) * (1 - age), () => puff(p, Math.round(x + 1 + Math.sin(age * 8 + i) * 2.5 + age * (4 + Math.min(scene.state.wind, 6))), Math.round(y - age * 25), 1 + Math.round(age * 3), mix(colours.sky1, [46, 40, 50], 0.72)));
  });
  if (!here) return;
  p.within([[x - 1, y - 4, 5, 9]], () => p.sprite(x - 1, y - 2, COOK, tinted({ w: [250, 248, 242], f: SKIN }, dim)));
  if (time < 7) {
    const wave = Math.round(Math.sin(clock * 9) * 2);
    p.rect(x + 3, y + 1 + wave, 4, 1, dim(WHITE)).rect(x + 4, y + 2 + wave, 3, 1, dim([216, 222, 236]));
  } else {
    const fall = clamp(flies / 0.9), cx = x + 5 + (flies > 0 ? Math.min(flies, 1.4) * 15 : 0), cy = flies > 0 ? y + 1 + fall ** 2 * (FLOOR - y - 3) - (flies > 0.9 ? Math.abs(Math.sin((flies - 0.9) * 6)) * 4 * clamp(1.4 - flies) * 2 : 0) : y + 1;
    if (flies < 0) p.rect(x + 3, y + 3, 6, 1, dim(STEEL));
    p.faded(3.5 - flies, () => p.rect(cx - 1, cy, 4, 2, dim([52, 40, 42])).rect(cx, cy - 1, 2, 1, dim([74, 54, 50])));
    if (burns) flame(p, scene, cx, cy - 1, 3, 4, 223);
    else if (flies < 0) p.faded(0.7, () => puff(p, Math.round(cx), Math.round(cy - 2 - (clock * 4) % 5), 1, scene.steam(0.4)));
  }
}

const BIRD = {
  sits: ['....y.y..', '.....rr..', '....orkb.', '...oorr..', '..ooorr..', '.toorry..', 'tt.b.b...', 't........'],
  flies: [['....oo.....', '....ooo....', '.....ooo.y.', 'ttyorrrrrkb', '.tt.yyrr...'], ['.........y.', 'ttyorrrrrkb', '.tt.ooorr..', '....ooo....', '...oo......']],
  chick: ['.yy.', 'yykb', 'yyy.', '.b..'],
};

/** Settles on the roof, burns to ashes and comes out of them as a chick. */
function paintPhoenix(p, scene, { turn, time, takes }) {
  const { clock } = scene, dim = scene.dim(0, 0.65), [x, y] = [170, 93], side = turn % 2 ? 1 : -1, land = 6, lit = 11, ash = 17, born = 22, leaves = takes - 7;
  const colours = tinted({ r: [226, 74, 52], o: [250, 150, 60], y: [255, 220, 110], t: [255, 190, 80], k: INK, b: [236, 160, 70] }, dim);
  if (time < land || time > leaves) {
    const way = time < land ? 1 - time / land : (time - leaves) / 7, away = time < land ? side : -side, at = share => [x + 3 + away * share * 96, y + 2 - Math.sin(share * Math.PI * 0.62) * 40], [bx, by] = at(way);
    range(12, i => {
      const [tx, ty] = at(clamp(way + (time < land ? 1 : -1) * (i + 1) * 0.018));
      p.faded((1 - i / 12) * 4 * (1 - way), () => p.dot(tx + Math.sin(i * 3 + clock * 5), ty + 3 + i * 0.4 + chance(i, 224) * 2, FIRE[1 + i % 3]));
    });
    return void p.faded(4 * (1 - way), () => {
      p.glow(Math.round(bx), Math.round(by) + 2, 13, 0.35, [255, 170, 90]);
      facing(p, Math.round(bx) - 5, Math.round(by), 11, time < land ? side < 0 : side < 0).sprite(0, 0, BIRD.flies[Math.floor(clock * 6) % 2], colours);
    });
  }
  const blaze = ramp(time, lit - 1.5, lit + 1.5) * (1 - ramp(time, ash - 2, ash)), grown = ramp(time, born + 2, leaves - 0.5);
  p.glow(x + 4, y + 4, 14, 0.25 + blaze * 0.2, [255, 170, 90]);
  if (time < ash - 2.5) p.faded((ash - 2.5 - time) / 2.5, () => facing(p, x, y, 9, side < 0).sprite(0, 0, BIRD.sits, colours));
  if (blaze) flame(p, scene, x + 4, y + 7, 10 * blaze, 15 * blaze, 225), embers(p, scene, x + 4, y + 2, Math.round(blaze * 14), 24);
  if (time > lit + 2) p.faded(clamp((time - lit - 2) / 2) * clamp((leaves - time) / 2 + 0.3), () => p.rect(x + 1, y + 6, 7, 1, dim([120, 114, 122])).rect(x + 2, y + 5, 5, 1, dim([150, 144, 150])).dot(x + 3 + Math.floor(clock * 2) % 3, y + 6, FIRE[2]));
  if (time > born) {
    const hop = grown < 1 && Math.floor(clock * 3) % 2;
    if (grown < 0.6) p.sprite(x + 3, y + 2 - hop + Math.round((1 - clamp((time - born) / 0.8)) * 3), BIRD.chick, colours);
    else p.faded(1, () => facing(p, x, y - 1, 9, side < 0).sprite(0, 0, BIRD.sits, colours));
  }
}

/* ---------- Terrace ---------- */

const CANNON = ['......ss', '....ssss', '..sssss.', '.wwsss..', 'wkkw....', '.ww.....'];

/** Three shots over the river. The last one is loaded with flowers. */
function paintSalute(p, scene, { time, takes }) {
  const { clock } = scene, dim = scene.dim(0, 0.15), { x: at, walks, since } = stroll(time, takes, 136, 7, 11), x = Math.round(at), down = stairs(x, 8), beat = Math.floor(clock * 5) % 2, shots = [4, 9, 14.5], last = shots.findLast(shot => since >= shot), age = since - last, next = shots.find(shot => since < shot);
  const kick = age < 0.5 ? Math.round((0.5 - age) * 6) : 0, muzzle = [x - 1, FLOOR - 6];
  onstage(p, () => {
    // It points out over the village, he stands behind it
    facing(p, x + kick, FLOOR - 6 + down, 8, false).sprite(0, 0, CANNON, tinted({ s: IRON, w: WOOD, k: [96, 64, 44] }, dim));
    const { sprite, rect } = facing(p, x + 11, FLOOR - 6 + stairs(x + 11), 4, walks && time < takes / 2);
    sprite(0, 0, WALKING[walks ? beat : 1], tinted({ h: UNIFORM.h, f: SKIN, j: UNIFORM.b, p: [58, 60, 88] }, dim));
    if (!walks && next && next - since < 2) rect(4, 1, 3, 1, dim(WOOD)), rect(7, 1, 1, 1, FIRE[beat]);
    else if (age < 2.5) rect(0, 0, 1, 1, dim(SKIN)), rect(3, 0, 1, 1, dim(SKIN));                       // covers his ears
  });
  if (!walks && next && next - since < 1.2) p.glow(x + 8, FLOOR - 6, 5, 0.5).dot(x + 7 + beat, FLOOR - 6 - beat, FIRE[0]);
  if (last === undefined) return;
  if (age < 0.35) p.glow(...muzzle, 16, 0.9 - age * 2).rect(muzzle[0] - 4, muzzle[1] - 2, 4, 3, FIRE[0]).rect(muzzle[0] - 7, muzzle[1] - 3, 3, 3, FIRE[1]);
  if (age < 4) range(14, i => p.faded((1 - age / 4) * 0.85, () => puff(p, Math.round(muzzle[0] - 3 - chance(i, 226) * 20 * (1 - Math.exp(-age * 2)) - age * 1.5), Math.round(muzzle[1] - 2 + (chance(i, 227) - 0.6) * 9 * (1 - Math.exp(-age * 2)) - age * 3), 2 + Math.round(clamp(age)), scene.steam(0.8))));
  if (last === shots.at(-1) && age < 6) range(44, i => {
    const angle = Math.PI * (0.98 + chance(i, 228) * 0.42), speed = 18 + chance(i, 229) * 34, burst = 1 - Math.exp(-age * 1.7), fx = muzzle[0] + Math.cos(angle) * speed * burst + Math.sin(age * 3 + i) * 1.5, fy = muzzle[1] + Math.sin(angle) * speed * burst + age ** 1.6 * 2.6;
    p.faded(6 - age, () => i % 4 ? p.dot(fx, fy, dim(SPARKS[i % 5])) : p.dot(fx - 1, fy, dim(SPARKS[i % 5])).dot(fx + 1, fy, dim(SPARKS[i % 5])).dot(fx, fy - 1, dim(SPARKS[i % 5])).dot(fx, fy + 1, dim(SPARKS[i % 5])).dot(fx, fy, GLOW));
  });
}

const EATER = { stand: ['.rr.', '.ff.', 'ffff', '.ff.', '.bb.', 'b..b'], step: ['.rr.', '.ff.', 'ffff', '.ff.', '.bb.', '.bb.'], back: ['rr..', 'ff..', '.fff', '.ff.', '.bb.', 'b..b'] };

/** Juggles torches and breathes fire, to the side and once straight up. */
function paintFireEater(p, scene, { time, takes }) {
  const { clock, tick } = scene, dim = scene.dim(0, 0.45), { x: at, walks, right, since, rest } = stroll(time, takes, 132), x = Math.round(at), down = stairs(x), y = FLOOR - 6 + down, blasts = [[4, 6.4], [10.5, 12.9]], up = since > 17 && since < 20, side = blasts.some(([from, to]) => since > from && since < to), fires = side || up;
  onstage(p, () => {
    const { sprite, rect } = facing(p, x, y, 4, walks ? right : true);
    sprite(0, 0, walks ? tick >> 1 & 1 ? EATER.step : EATER.stand : up ? EATER.back : EATER.stand, tinted({ r: RED, f: SKIN, b: [84, 62, 130] }, dim));
    if (fires || walks || since < 1) rect(4, 0, 1, 3, dim(WOOD));
  });
  if (down < 7 && (fires || walks || since < 1)) flame(p, scene, !walks || right ? x + 4 : x - 1, y, 3, 4, 231);
  else if (!walks && rest > 0) range(3, i => {
    const way = (clock * 0.7 + i / 3) % 1, tx = x + 2 - 5 + way * 10, ty = y + 2 - Math.sin(way * Math.PI) * 17;
    p.rect(tx, ty, 1, 3, dim(WOOD)), flame(p, scene, tx, ty, 3, 4, 232 + i);
  });
  if (side) breathe(p, scene, [x + 5, y - 1], 1), p.glow(x + 15, y + 1, 18, 0.35, [255, 156, 84]);
  if (up) {
    const strength = ramp(since, 17, 17.6) * (1 - ramp(since, 19.4, 20));
    flame(p, scene, x + 2, y - 1, 7 * strength, 24 * strength, 236), embers(p, scene, x + 2, y - 12, 14, 26, 8);
  }
}

/* ---------- River ---------- */

const PETALS = [[250, 178, 200], [252, 240, 226], [250, 214, 130]];

/** Paper blossoms with candles drift down the river. */
function paintCandles(p, scene, { turn, x: start, time, takes }) {
  const { top, clock } = scene, dim = scene.dim(0.5, 0.35), way = (turn % 2 ? -1 : 1) * (time - takes / 2) * 0.14;
  p.faded(shown(time, takes, 4), () => [0, 5].forEach((lane, row) => {
    const line = top + WATER + BANK - 3 + lane, lights = range(5, i => [Math.round(start + 5 + i * 12 + row * 6 + way + Math.sin(clock * 0.4 + i * 2 + row) * 1.6), Math.sin(clock * 1.4 + i * 1.7 + row) > 0.5 ? 1 : 0, i + row * 5]);
    for (const [x, bob, i] of lights) {
      const petal = dim(PETALS[i % 3]);
      p.rect(x - 2, line - 1 + bob, 5, 1, petal).dot(x - 3, line - 2 + bob, petal).dot(x + 3, line - 2 + bob, petal).dot(x - 1, line - 2 + bob, petal).dot(x + 1, line - 2 + bob, petal);
      p.rect(x, line - 4 + bob, 1, 2, chance(Math.floor(clock * 6), i) < 0.8 ? FIRE[0] : FIRE[1]);
    }
    mirror(p, start, line + 1, 66, 5, clock);
    for (const [x, , i] of lights) p.glow(x, line - 2, 8, 0.36 + chance(Math.floor(clock * 6), i) * 0.1);
  }));
}

/* ---------- Banks and hills ---------- */

/** Works under the terrace, also in the rain. In the end he shows what he has made. */
function paintSmith(p, scene, { time, takes }) {
  const { clock } = scene, dim = scene.dim(0, 0.3), base = WATER, [hearth, x] = FORGE, seen = shown(time, takes, 1.5), works = time > 2.5 && time < takes - 6, stroke = clock * 1.15 % 1, up = works && stroke < 0.55, struck = works ? (stroke - 0.55) / 0.45 : -1, shows = time > takes - 5.5;
  p.faded(seen, () => {
    p.rect(hearth + 1, base - 9, 5, 9, [84, 34, 34]).rect(hearth + 1, base - 2, 5, 2, dim([92, 88, 98]));
    flame(p, scene, hearth + 3, base - 2, 5, 6 + (up ? 0 : 1), 241);
    p.glow(hearth + 3, base - 4, 17, 0.4, [255, 146, 76]);
    p.rect(x + 7, base - 4, 6, 1, dim(STEEL)).rect(x + 8, base - 3, 3, 1, dim(IRON)).rect(x + 7, base - 1, 5, 1, dim(IRON)).rect(x + 9, base - 2, 1, 1, dim(IRON));
    p.sprite(x + 2, base - 6, ['.hh.', '.ff.', 'jaaj', '.aa.', '.pp.', 'p..p'], tinted({ h: RED, f: SKIN, j: [206, 198, 186], a: [134, 88, 56], p: [58, 52, 70] }, dim));
    if (works) {
      p.rect(x + 9, base - 5, 3, 1, mix(FIRE[2], FIRE[0], clamp(1 - struck)));
      if (up) p.rect(x + 6, base - 7, 1, 3, dim(WOOD)).rect(x + 5, base - 9, 3, 2, dim(STEEL));
      else p.rect(x + 6, base - 5, 3, 1, dim(WOOD)).rect(x + 9, base - 7, 2, 2, dim(STEEL));
      if (struck > 0) p.glow(x + 10, base - 5, 9, 0.6 * (1 - struck)), p.faded(1.3 - struck, () => range(11, i => {
        const side = (i - 5) / 5, speed = 5 + chance(i + Math.floor(clock * 1.15) * 11, 242) * 7;
        p.dot(x + 10 + side * speed * struck, base - 6 - Math.cos(side * 1.2) * speed * struck + struck ** 2 * 7, FIRE[i % 3]);
      }));
    } else if (shows) {
      // A horseshoe that flashes
      p.sprite(x + 7, base - 8, ['ss.ss', 's...s', 's...s', '.sss.'], { s: mix(dim(STEEL), GLOW, 0.25) });
      if (Math.floor(clock * 2) % 2) p.rect(x + 11, base - 9, 1, 3, WHITE).rect(x + 10, base - 8, 3, 1, WHITE);
    }
  });
  range(5, i => {
    const age = (clock * 0.35 + i / 5) % 1;
    p.faded(seen * (1 - age) * 0.5, () => puff(p, Math.round(hearth + 3 + Math.sin(age * 6 + i) * 2), Math.round(base - 11 - age * 14), 1 + Math.round(age * 2), scene.steam(0.35)));
  });
}

const IMP = ['..r..', '.rrr.', '.fff.', '.wwf.', 'gwgg.', '.gg..', 'g..g.'];

/** Dances around his fire and sings. When it goes out, he stamps himself into the ground. */
function paintRumpel(p, scene, { time, takes }) {
  const { clock } = scene, base = near(HILL) + 1, seen = shown(time, takes, 2), sinks = clamp((time - takes + 5) / 1.5), angle = clock * 1.9, stamps = time > takes - 7, dim = scene.distant(0.3, 0.2, 0.6);
  const x = Math.round(stamps ? HILL + 9 : HILL + Math.cos(angle) * 11), behind = !stamps && Math.sin(angle) < 0, hop = stamps ? Math.abs(Math.sin(clock * 9)) * 2 * (1 - sinks) : Math.abs(Math.sin(clock * 5.2)) * 4, y = Math.round(base - 7 - hop + (stamps ? 1 : Math.sin(angle) * 1.6) + sinks * 8), fire = ramp(time, 0.5, 3) * (1 - ramp(time, takes - 5, takes - 2));
  const dance = () => sinks < 1 && p.within([[HILL - 24, 60, 48, base - 58 + (behind ? 0 : 2)]], () => facing(p, x - 2, y, 5, stamps || Math.sin(angle) < 0).sprite(0, 0, Math.floor(clock * 5) % 2 ? IMP : [...IMP.slice(0, 3), 'gwwg.', '.wgg.', '.gg..', '.gg..'], tinted({ r: RED, f: SKIN, w: [240, 236, 226], g: [92, 132, 76] }, dim)));
  p.faded(seen, () => {
    p.glow(HILL, base - 4, 26, 0.32 * fire, [255, 150, 80]);
    if (behind) dance();
    p.rect(HILL - 4, base - 1, 8, 1, dim(WOOD)).rect(HILL - 2, base - 2, 5, 1, dim([112, 72, 48]));
    flame(p, scene, HILL, base - 1, 7 * fire, 10 * fire, 251);
    if (fire > 0.5) embers(p, scene, HILL, base - 6, 9, 22);
    if (!behind) dance();
  });
  if (!stamps && time > 3) tune(p, scene, x, base - 13, 1.5, 2);
  if (sinks > 0.5) range(8, i => p.faded((1.6 - (time - takes + 4.2)) * 0.7, () => puff(p, Math.round(HILL + 9 + (i - 4) * (1 + (sinks - 0.5) * 2)), Math.round(base - 2 - chance(i, 252) * 5), 2, scene.steam(0.4))));
}

/** What the girl sees in the light of her matches: a warm stove, a tree with candles, a star. */
const VISIONS = [
  ['..ii...', '..ii...', '.iiiii.', '.iyoyi.', '.ioyoi.', '.iiiii.', '.i...i.'],
  ['...y...', '...g...', '..ygg..', '..ggy..', '.gygggr', 'yggrggy', '...b...'],
  ['...y...', '...y...', '.yywyy.', '..ywy..', '..yyy..', '.y...y.', '.......'],
];
const GIRL = ['.hh.', 'hffh', '.ff.', 'rrrr', 'rrrr', 'rrrr'];

/** The little match girl. Here somebody comes with a lantern and takes her inside. */
function paintMatches(p, scene, { time, takes }) {
  const { clock } = scene, base = ground(CORNER), x = CORNER, strikes = [3, 11.5, 20], number = strikes.findLastIndex(from => time >= from && time < from + 7.5), age = time - strikes[number], light = number < 0 ? 0 : ramp(age, 0, 0.7) * (1 - ramp(age, 5.8, 7)), dim = scene.distant(0.2, 0.15, 0.45 + light * 0.3);
  const comes = 29, meets = 34, goes = 37.5, inside = clamp((time - goes) / 5), beat = Math.floor(clock * 4) % 2, walks = inside > 0;
  const guard = time > comes && x + 5 + (1 - clamp((time - comes) / (meets - comes))) * 12 + inside * 14, girl = Math.round(x + inside * 14);
  p.faded(clamp(time / 1.5) * clamp(takes - time), () => {
    if (inside < 1) {
      const colours = tinted({ h: [196, 74, 78], f: SKIN, r: [146, 104, 84], j: [146, 104, 84], p: [92, 66, 62] }, dim);
      if (walks) p.sprite(girl, base - 6, WALKING[beat], colours);
      else p.sprite(girl, base - 6, GIRL, colours);
    }
    if (light) {
      p.rect(x + 4, base - 4, 1, 2, dim(WOOD)), flame(p, scene, x + 4, base - 4, 2 * light, 3 * light, 261);
      p.glow(x + 3, base - 4, 17, 0.4 * light);
      const seen = light * ramp(age, 0.8, 2), [vx, vy] = [x - 2, base - 24];
      p.faded(0.3 * seen, () => p.blob(vx + 3, vy + 3, 8, [GLOW, GLOW, GLOW])).glow(vx + 3, vy + 3, 13, 0.3 * seen);
      p.faded(seen, () => p.sprite(vx, vy, VISIONS[number], { i: [86, 78, 98], y: [255, 232, 140], o: FIRE[2 - beat], g: [74, 156, 92], r: [232, 84, 72], b: WOOD, w: WHITE }));
      for (const [dx, dy] of [[4, 10], [5, 13]]) p.faded(0.5 * seen, () => p.dot(x + dx - 1, base - 20 + dy, GLOW));
    }
    if (guard && inside < 1) {
      const gx = Math.round(guard), { sprite } = facing(p, gx, base - 6, 5, walks);
      sprite(0, 0, GUARD.map(row => row.replaceAll('s', '.')), tinted(UNIFORM, dim));
      lamp(p, walks ? gx + 4 : gx - 1, base - 4);
    }
  });
  love(p, x + 3, base - 9, time - meets - 0.6);
}

/* ---------- Sky ---------- */

/** Sky lanterns rise from the terrace, one after the other. */
function paintSkylights(p, scene, { turn, time }) {
  const { clock, state, left, top } = scene, lives = 34;
  range(14, i => {
    const age = time - i * 1.55;
    if (age < 0 || age > lives) return;
    const x = Math.round(114 + (i * 0.618034 + chance(turn, 271)) % 1 * 170 + state.wind * age * 0.45 + Math.sin(age * 0.5 + i * 2) * 3), y = Math.round(FLOOR - 4 - age * 3.4 - Math.sin(age * 0.8 + i) * 1.2), beat = chance(Math.floor(clock * 5), i);
    p.faded(clamp(age) * clamp((lives - age) / 8) * clamp((y + top - scene.clearance(x + left, 4)) / 8), () => {
      p.glow(x + 1, y + 2, 9, 0.38 + beat * 0.12, [255, 170, 90]);
      p.rect(x, y, 3, 1, [226, 128, 74]).rect(x - 1, y + 1, 5, 2, [250, 172, 92]).rect(x, y + 3, 3, 1, beat < 0.3 ? FIRE[1] : FIRE[0]);
    });
  });
}

/** From summit to summit the beacons are lit, and the castle answers. */
function paintBeacons(p, scene, { turn, time, takes }, layer) {
  const { left, top, width, state } = scene, seen = 1 - state.mountains.veil, peaks = PEAKS.filter(([x]) => x + left > 3 && x + left < width - 3 && (x < 118 || x > 282)), order = turn % 2 ? peaks : peaks.toReversed(), answer = 2 + order.length * 2.4 + 1;
  const burns = lit => ramp(time, lit, lit + 1.5) * (1 - ramp(time, takes - 8 + lit * 0.2, takes - 5 + lit * 0.2));
  if (layer === 'castle') return BASKETS.forEach(([x, y], i) => {
    const strength = burns(answer + i * 1.2);
    if (!strength) return;
    p.faded(clamp(strength * 3), () => p.rect(x - 1, y - 2, 4, 1, scene.dim()(IRON)).rect(x, y - 1, 2, 1, scene.dim()(IRON)));
    flame(p, scene, x + 0.5, y - 2, 4, 8 * strength, 281 + i), embers(p, scene, x, y - 6, 5, 16, 4);
  });
  p.faded(seen, () => order.forEach(([x, y], i) => {
    const strength = burns(2 + i * 2.4);
    flame(p, scene, x + left, y + top + 1, 4 * Math.min(1, strength * 2), 6 * strength, 285 + i);
  }));
}
