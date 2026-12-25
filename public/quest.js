// The road goes ever on, great events: an eye that never sleeps, a bridge too narrow for two, a siege and the largest animal of all. The small scenes are in fellows.js.
// Everything counts from the corner of the castle, unless it comes from the edge of the picture. See visitors.js for how they get into it.
import { DWARF, ELF, GOLD, GREY, SMALL, STEEL, WOOD, burst, chap, eagle, creeper, guard, halfling, mount, pupil } from './cast.js';
import { CHIMNEY, MIDDLE } from './castle.js';
import { FIRE, flame } from './fire.js';
import { limb, tones } from './legends.js';
import { shout } from './letters.js';
import { bend } from './magic.js';
import { INK, WHITE, chance, clamp, mix, puff, ramp, range } from './pixels.js';
import { gloom } from './school.js';
import { guest, onstage, stairs } from './stages.js';
import { FLOOR } from './watch.js';

const MOON = [186, 222, 255], EMBER = [255, 120, 50], STONE = [[186, 170, 160], [146, 130, 126], [98, 86, 92]], ORC = { hair: [48, 44, 48], skin: [142, 186, 96], coat: [112, 104, 116], trousers: [70, 62, 72] };

/* ---------- The eye ---------- */

const EYE = [184, 17], ROOF = [160, 97], CLIMB = [18.4, 23], RAISES = 24, NOTICES = 27.4, LEAPS = [29.6, 31.4], ERUPTS = 32, BREAKS = 38, FETCH = [42.4, 43.6];

/** Where it looks, from left to right and back, until something golden catches its attention. */
const gaze = time => time > NOTICES ? [ROOF[0] + 4 + (time > ERUPTS ? Math.sin(time * 23) * 14 : 0), ROOF[1]] : [200 - 72 * Math.cos((time - 11) * 0.75), FLOOR];

/** Two of the smallest under a grey cloak, one ring, and a chimney that is hot enough. */
export function paintEye(p, scene, visit, layer) {
  const { time, takes } = visit, { left, top, clock } = scene, there = ramp(time, 1.6, 4.6) * (1 - ramp(time, BREAKS - 1.4, BREAKS)), dread = ramp(time, 0, 5) * (1 - ramp(time, BREAKS, BREAKS + 2));
  if (layer === 'sky') {
    gloom(p, scene, dread * 0.42);
    if (dread) p.glow(left + EYE[0], top + EYE[1], 70, dread * 0.5, [226, 70, 40]);
    eagles(p, scene, time, true);
    return;
  }
  p.origin(left, top);
  const [gx, gy] = gaze(time), scared = time > ERUPTS;
  if (there) {
    // Horns of the tower, light, flames, and in the middle a slit
    [-1, 1].forEach(side => p.triangle([EYE[0] + side * 2, EYE[1] + 30], [EYE[0] + side * 15, EYE[1] + 8], [EYE[0] + side * 19, EYE[1] - 11 * there], scene.dim(0, 0.2)([44, 36, 46])));
    if (time > 5) p.faded(0.17 * there, () => range(gy - EYE[1], row => { const way = row / (gy - EYE[1]), half = 2 + way * 14; p.rect(EYE[0] + (gx - EYE[0]) * way - half, EYE[1] + row, half * 2, 1, [255, 176, 80]); })), p.faded(0.4 * there, () => range(5, row => p.rect(gx - 15 + row * 2, gy - row, 30 - row * 4, 1, [255, 206, 110])));
    const high = 9 * there * (scared ? 1 + Math.sin(clock * 21) * 0.14 : 1), wide = 17 * (scared ? 0.94 + Math.sin(clock * 17) * 0.1 : 1), beat = Math.floor(clock * 8), look = clamp((gx - EYE[0]) / 60, -1, 1) * 4;
    range(13, i => flame(p, scene, EYE[0] - 15 + i * 2.5, EYE[1] - high * 0.5 + Math.abs(i - 6) * 0.9, 4, (8 - Math.abs(i - 6) * 0.7) * there, 711 + i, 0.08));
    p.glow(...EYE, 30, 0.7 * there, EMBER);
    for (let y = -Math.ceil(high); y <= high; y++) for (let x = -Math.ceil(wide); x <= wide; x++) {
      const far = (x / wide) ** 2 + (y / high) ** 2, flicker = (chance(beat * 7 + x * 31 + y * 57, 712) - 0.5) * 0.24;
      if (far + flicker * 0.6 > 1) continue;
      const slit = Math.abs(x - look) < (scared ? 0.7 : 1.9) * (1 - Math.abs(y) / high) + 0.35;
      p.dot(EYE[0] + x, EYE[1] + y, slit ? INK : FIRE[clamp(Math.floor((far + flicker) * 3.6), 0, 3)]);
    }
  }
  burst(p, ...EYE, time - BREAKS, [FIRE[1], FIRE[2], WHITE, [60, 50, 60]], 90, 70, 2.4);
  const since = time - BREAKS;
  if (since > 0 && since < 1.6) p.faded(1 - since / 1.6, () => range(90, i => p.rect(EYE[0] + Math.cos(i * 0.0698) * since * 110, EYE[1] + Math.sin(i * 0.0698) * since * 34, 2, 1, FIRE[1]))), p.glow(...EYE, 60, clamp(1 - since), FIRE[1]);
  // The two of them
  const climb = ramp(time, ...CLIMB), rope = ramp(time, 16.4, 17.6) * (1 - ramp(time, 44, 45));
  if (rope) p.line(ROOF[0] - 1, ROOF[1] - 1, ROOF[0] - 1, ROOF[1] - 1 + (FLOOR - ROOF[1]) * rope, scene.dim(0, 0.4)([226, 214, 180]));
  [0, 1].forEach(i => {
    if (time > FETCH[i]) return;
    const late = time - i * 0.7, first = guest(late, 5.4, 99, 128 - i * 7, false, 9, 5, 8), x = late < 13.4 ? first.x : first.x + (ROOF[0] - 128 + i * 7) * ramp(late, 13.4, 17), up = ramp(late, ...CLIMB) * (FLOOR - ROOF[1]), walks = first.walks || late > 13.4 && late < 17, seen = Math.abs(gx - x) < 21 && time < CLIMB[0];
    if (!first.here) return;
    if (seen && !i) p.blob(Math.round(x), FLOOR - 3, 4, [[136, 142, 130], [104, 112, 102], [72, 78, 76]].map(scene.dim(0, 0.45))).blob(Math.round(x) - 5, FLOOR - 2, 3, [[126, 132, 122], [96, 104, 94], [66, 72, 70]].map(scene.dim(0, 0.45)));
    if (!seen) halfling(p, scene, { x: x + (up >= FLOOR - ROOF[1] ? i * 7 : 0), down: first.down, right: time < RAISES || i === 0 && time < LEAPS[0], walks: walks || climb > 0 && climb < 1 }, { ...SMALL[i], cloak: [104, 120, 104], lift: up, cheers: time > BREAKS + 0.4 });
  });
  // The ring, and whoever has been looking for it for so long
  const leap = clamp((time - LEAPS[0]) / (LEAPS[1] - LEAPS[0])), creeps = ramp(time, NOTICES - 1, LEAPS[0]), ring = leap < 0.25 ? [ROOF[0] + 5, ROOF[1] - 12] : [ROOF[0] + 5 - (leap - 0.25) / 0.75 * (ROOF[0] + 4 - CHIMNEY[0]), ROOF[1] - 12 - Math.sin(clamp((leap - 0.25) / 0.75) * Math.PI) * 20 + leap * 4];
  if (time > RAISES && leap < 1) p.glow(Math.round(ring[0]), Math.round(ring[1]), 10 + Math.round(Math.sin(clock * 5) * 2), 0.9, GOLD).rect(ring[0] - 1, ring[1] - 1, 3, 3, [255, 226, 110]).dot(ring[0], ring[1], [120, 70, 40]);
  if (creeps && leap < 1) { const x = leap < 0.25 ? ROOF[0] + 36 - creeps * 22 - leap * 32 : ring[0] - 3, y = leap < 0.25 ? ROOF[1] - 9 - Math.sin(leap * 4 * Math.PI) * 6 : ring[1]; creeper(p, scene, x, y, false, { reaches: leap > 0 && leap < 0.3, holds: leap >= 0.25 }); }
  // The chimney does not like it
  const erupts = ramp(time, ERUPTS, ERUPTS + 0.8) * (1 - ramp(time, 38.6, 41));
  if (erupts) {
    p.glow(CHIMNEY[0], CHIMNEY[1], 34, erupts, EMBER);
    range(70, i => { const age = (clock * 0.55 + chance(i, 713)) % 1, side = (chance(i, 714) - 0.5) * 60; p.faded((1 - age) * 1.6 * erupts, () => p.rect(CHIMNEY[0] + side * age, CHIMNEY[1] - 1 - (age * 150 - age * age * 158) * erupts, i % 3 ? 2 : 3, 2, FIRE[Math.min(3, Math.floor(age * 4))])); });
    range(4, i => { const long = 36 * ramp(time, ERUPTS + 0.6 + i * 0.4, ERUPTS + 3 + i * 0.4) * erupts, x = CHIMNEY[0] - 3 + i * 2; range(Math.round(long), y => p.rect(x + Math.sin(y * 0.4 + i) * 1.2, CHIMNEY[1] + 3 + y, 1, 1, FIRE[1 + (y + Math.floor(clock * 6) + i) % 3])); });
  }
  p.origin();
  shout(p, scene, 'MEIN SCHATZ!', left + ROOF[0] + 24, top + ROOF[1] - 40, time - LEAPS[0] + 1.4, 2.4, { size: 2, colour: [214, 236, 200] });
  eagles(p, scene, time, false);
}

/** Two of the great birds come from the right, take them on their backs and leave to the left. */
function eagles(p, scene, time, far) {
  const { left, top, width, clock } = scene, home = [left + ROOF[0], top + ROOF[1] - 10];
  FETCH.forEach((at, i) => {
    const before = at - time, x = before > 0 ? home[0] + i * 7 + before * (width - home[0] + 60) / 4 : home[0] + i * 7 + before * 34, y = before > 0 ? home[1] - Math.sin(clamp(before / 4) * Math.PI / 2) * 52 : home[1] - Math.min(-before, 9) ** 1.3 * 7;
    if (before > 4 || x < -30 || far) return;
    eagle(p, scene, x, Math.max(y, scene.clearance(x, 12) + 8), false, i);
    if (before < 0) halfling(p.origin(left, top), scene, { x: Math.round(x) - left - 1, right: false }, { ...SMALL[i], lift: FLOOR - (Math.max(y, scene.clearance(x, 12) + 8) - top) + 2, cheers: Math.floor(clock * 3 + i) % 2 > 0 }), p.origin();
  });
}

/* ---------- The bridge ---------- */

const BRIDGE = 82, ENDS = [147, 253], CRACK = 208, SPEAKS = 19, BLOW = 23, SLAMS = 25.6, FALLS = 26.8, HANGS = [29, 32], RETURNS = [36, 41], MENDS = [41.4, 43.4], STAND = 186;
const alarmed = time => time > 11 && time < HANGS[1];
export const holdsBreath = time => alarmed(time) ? 'wide' : null;
export const rumble = (p, stage, scene, { time }) => bend(p, stage, scene, { lean: h => (scene.tick % 2 ? 1 : -1) * h * (time > 11 && time < 18 ? Math.max(0, 1 - time % 1.4 / 0.4) : Math.max(0, 1 - Math.abs(time - FALLS - 1.6)) * 2) });

/** Somebody very large with fire in it, (x, y) is where it stands. */
function paintDemon(p, scene, x, y, { strikes = 0, roars, falls = 0 }) {
  const { clock } = scene, dim = scene.dim(0, 0.6), dark = [[96, 60, 58], [58, 38, 44], [32, 22, 32]].map(dim), flap = Math.sin(clock * 3) * 5;
  p.glow(Math.round(x), Math.round(y - 22), 44, 0.75, EMBER);
  // Wings of shadow
  p.faded(0.72, () => [-1, 1].forEach(side => p.triangle([x + side * 5, y - 30], [x + side * (34 - falls * 10), y - 52 - flap], [x + side * 26, y - 12], dark[2]).triangle([x + side * 5, y - 26], [x + side * 26, y - 14], [x + side * 13, y - 6], dark[2])));
  limb(p, [x - 6, y - 14], [x - 8, y - 2], 7, dark), limb(p, [x + 6, y - 14], [x + 8, y - 2], 7, dark);
  p.blob(Math.round(x), Math.round(y - 18), 10, dark).blob(Math.round(x), Math.round(y - 27), 12, dark);
  range(12, i => { const cx = x - 8 + chance(i, 715) * 16, cy = y - 34 + chance(i, 716) * 24; p.line(cx, cy, cx + (chance(i, 717) - 0.5) * 6, cy + 4, FIRE[1 + (i + Math.floor(clock * 5)) % 3]); });
  // Arms, one with the whip, the other one with a burning sword
  const up = strikes, hand = [x - 16 - up * 4, y - 38 + up * 22 - (1 - up) * 8];
  limb(p, [x - 9, y - 30], hand, 6, dark), limb(p, [x + 9, y - 30], [x + 17, y - 22], 6, dark);
  const angle = -2.2 - up * 1.2; range(20, i => p.rect(hand[0] + Math.cos(angle) * i, hand[1] + Math.sin(angle) * i, i < 14 ? 3 : 2, 2, FIRE[Math.floor(i / 6 + clock * 6 % 1)]));
  range(24, i => { const sway = Math.sin(clock * 5 - i * 0.45) * i * 0.35; p.rect(x + 18 + i * 0.7, y - 22 + sway + i * 0.5, 2, 1, FIRE[1 + (i >> 3) % 3]); });
  // Head with horns, a mane of fire and a mouth like an oven
  range(5, i => flame(p, scene, x - 6 + i * 3, y - 40, 4, 12 + i % 2 * 4, 721 + i, 0.1));
  p.blob(Math.round(x - 2), Math.round(y - 38), 6, dark);
  p.blob(Math.round(x - 5), Math.round(y - 35), 4, dark), [-1, 1].forEach(side => [[5, 42, 5, 3], [9, 44, 4, 3], [12, 48, 3, 5], [12, 51, 2, 3]].forEach(([dx, up, wide, tall], i) => p.rect(x - 2 + side * dx - (side < 0 ? wide - 1 : 0), y - up, wide, tall, dim([[128, 104, 96], [156, 132, 120], [186, 164, 144], [220, 204, 180]][i]))));
  p.rect(x - 6, y - 40, 3, 1, FIRE[0]).rect(x, y - 40, 3, 1, FIRE[0]).rect(x - 6, y - 36, 8, roars ? 4 : 1, FIRE[1]);
  if (roars) range(16, i => { const age = (clock * 1.6 + chance(i, 718)) % 1; p.faded(1 - age, () => p.rect(x - 7 - age * 22, y - 34 + (chance(i, 719) - 0.4) * age * 14, 2, 2, FIRE[1 + i % 3])); });
  range(14, i => { const age = (clock * 0.7 + chance(i, 720)) % 1; p.faded((1 - age) * 0.6, () => puff(p, Math.round(x - 14 + chance(i, 722) * 28), Math.round(y - 30 - age * 26), 3, dark[1])); });
}

/** It is a very old bridge, and he has a very clear opinion about who may use it. */
export function paintBridge(p, scene, visit, layer) {
  const { time, takes } = visit, { left, top, clock } = scene, dim = scene.dim(0, 0.45), stone = STONE.map(dim), dread = ramp(time, 6, 14) * (1 - ramp(time, HANGS[1], RETURNS[0] + 2));
  if (layer === 'sky') return void gloom(p, scene, dread * 0.5);
  p.origin(left, top);
  const built = ramp(time, 0.6, 3.6) * (1 - ramp(time, takes - 3, takes - 0.6)), gone = Math.max(0, (time - FALLS) / 2), mends = ramp(time, ...MENDS);
  // Stone by stone, the right half breaks off and comes back
  range(ENDS[1] - ENDS[0] >> 2, i => {
    const x = ENDS[0] + i * 4, share = Math.abs(x - MIDDLE) / 54, here = clamp(built * 2.4 - (1 - share) * 1.4), broken = x > CRACK, late = (x - CRACK) / 90, drop = broken ? (1 - mends) * Math.max(0, gone - late) ** 2 * 90 : 0;
    if (!here || drop > 66) return;
    p.faded(here, () => { const y = BRIDGE + drop + (1 - here) * 6, thick = 4 + Math.round(share ** 2 * 7); p.rect(x, y, 4, thick, stone[1]).rect(x, y, 4, 1, stone[0]).rect(x, y + thick - 1, 4, 1, stone[2]).rect(x + 3, y + 1, 1, thick - 1, stone[2]); if (i % 3 === 0 && !drop) p.rect(x + 1, y - 2, 1, 2, stone[2]); });
  });
  p.faded(built, () => ENDS.forEach(x => p.rect(x - 4, BRIDGE - 11, 7, 11, INK).rect(x - 3, BRIDGE - 12, 5, 1, INK).rect(x - 5, BRIDGE - 11, 1, 11, stone[0]).rect(x + 3, BRIDGE - 11, 1, 11, stone[0])));
  if (time > SLAMS && time < FALLS + 1) p.line(CRACK, BRIDGE, CRACK + 2, BRIDGE + 5, FIRE[0]).glow(CRACK, BRIDGE + 2, 14, 0.7);
  const across = (from, until, wait = 0, looks, i, back) => { const way = clamp((time - from) / (until - from)); if (way > 0 && way < 1) halfling(p, scene, { x: back ? ENDS[0] + way * 28 : ENDS[1] - way * (ENDS[1] - ENDS[0]), right: Boolean(back), walks: true }, { ...looks, lift: FLOOR - BRIDGE + Math.abs(Math.sin(clock * 9 + i)) * 1.4 }); };
  range(4, i => across(4 + i * 0.7, 11 + i * 0.7, 0, SMALL[i], i));
  // The demon
  const comes = ramp(time, 11, 18), drops = clamp((time - FALLS) / 1.7) ** 2 * 100, strikes = ramp(time, BLOW - 0.5, BLOW) * (1 - ramp(time, BLOW + 0.5, BLOW + 1.6));
  if (time > 11 && drops < 96) p.faded(ramp(time, 11, 13), () => paintDemon(p, scene, 274 - comes * 44 - (time > 18 && time < FALLS ? Math.sin(clock * 2) * 1.5 : 0), BRIDGE + drops, { strikes, roars: time > 14 && time < 16.4 || drops > 0, falls: drops > 0 ? 1 : 0 }));
  if (drops > 0) p.glow(230, 134, 40, clamp(1 - (time - FALLS - 1) / 5), EMBER);
  // The wizard
  const walks = clamp((time - 8.6) / 5.4), white = time > RETURNS[0], hangs = time > HANGS[0] && time < HANGS[1], slides = ramp(time, HANGS[0] - 0.6, HANGS[0]) * (CRACK - STAND - 2), sinks = clamp((time - HANGS[1]) / 1.5) ** 2 * 80, rises = ramp(time, ...RETURNS), leaves = ramp(time, 44, 47.4);
  const lit = time > SPEAKS - 0.4 && time < SLAMS + 0.6, robes = white ? { hat: [226, 232, 250], robe: [226, 232, 250], beard: WHITE, hair: WHITE } : GREY;
  if (time > 8.6 && sinks < 78 || white && leaves < 1) {
    const x = white ? 194 - leaves * 48 : walks < 1 ? ENDS[1] - walks * (ENDS[1] - STAND) : STAND + slides, y = white ? BRIDGE + (1 - rises) * 60 : BRIDGE + (hangs ? 7 : 0) + sinks;
    if (white) range(9, i => range(8, n => { const row = when => Math.round(14 + when * (y - 14) / 8); p.faded(0.035 * (1 - leaves) * (n + 1) / 8, () => p.rect(x - 7 + i, row(n), 18 - i * 2, row(n + 1) - row(n), WHITE)); })), p.glow(Math.round(x + 2), Math.round(y - 5), 24, 0.12, WHITE);
    const tip = pupil(p, scene, { x, right: white ? leaves === 0 : walks === 1, walks: !white && walks < 1 || leaves > 0 && leaves < 1 }, { ...robes, wand: time > SLAMS - 0.6 && time < SLAMS ? 1 : lit ? 0.7 : 0.8, lift: FLOOR - y });
    if (tip) {
      p.line(tip[0], tip[1], tip[0], tip[1] + 7, dim(WOOD)).glow(...tip, lit ? 12 : 6, 0.5, MOON).rect(tip[0], tip[1] - 1, 1, 2, WHITE);
      if (lit) p.faded(0.55, () => range(40, i => { const angle = -Math.PI * i / 40, wild = time > BLOW - 0.2 && time < BLOW + 0.5 ? 1.25 : 1; p.rect(x + 3 + Math.cos(angle) * 15 * wild, BRIDGE - Math.sin(-angle) * 18 * wild, 1, 1, i % 3 ? MOON : WHITE); }));
    }
    // The last lash of the whip
    if (time > HANGS[0] - 1.2 && sinks < 78) { const reach = ramp(time, HANGS[0] - 1.2, HANGS[0] - 0.6); range(Math.round(26 * reach), i => p.rect(226 + (x + 3 - 226) * i / 26 + Math.sin(i * 0.6 + clock * 8) * 2, 140 + (y - 140) * i / 26, 2, 2, FIRE[1 + (i >> 2) % 3])); }
  }
  burst(p, 206, BRIDGE - 10, time - BLOW, [FIRE[0], FIRE[1], WHITE], 50, 32, 1.4), burst(p, STAND + 8, BRIDGE, time - SLAMS, [WHITE, MOON], 60, 40, 1.4);
  if (time > SLAMS && time < SLAMS + 0.6) p.glow(STAND + 8, BRIDGE - 2, 50, 1 - (time - SLAMS) / 0.6, WHITE);
  range(30, i => { const age = time - FALLS - chance(i, 723) * 0.8; if (age > 0 && age < 1.3) p.rect(CRACK + chance(i, 724) * 46, BRIDGE + age * age * 46, 2 + i % 2, 2, stone[i % 3]); });
  // Everybody comes back to see whether it is true
  if (time > 40.4 && time < 48) range(4, i => { const who = 150 + i * 6 + ramp(time, 40.4 + i * 0.3, 41.4 + i * 0.3) * 6 - ramp(time, 45 + (3 - i) * -0.2, 47.6) * 40; if (who > ENDS[0]) halfling(p, scene, { x: who, right: time < 45, walks: time < 41.6 || time > 45 }, { ...SMALL[i], lift: FLOOR - BRIDGE + (time < 45 ? Math.abs(Math.sin(clock * 7 + i)) * 3 : 0), cheers: time > 41.6 && time < 45 }); });
  p.origin();
  shout(p, scene, 'DU KANNST NICHT VORBEI!', left + MIDDLE - 6, top + BRIDGE - 38, time - SPEAKS, 3.4, { colour: WHITE, rim: [50, 80, 140] });
}

/* ---------- The siege ---------- */

const LADDERS = [[134, 6, 100], [160, -5, 113], [240, 5, 113], [266, -6, 100]], RAMS = [12, 14, 16, 18], TILTS = 19.6, CHARGE = 22.4, TREES = 26, HOST = [116, 122, 128, 141, 148, 154, 224, 231, 246, 252, 259, 273, 280];
export const batter = (p, stage, scene, { time }) => bend(p, stage, scene, { lean: h => (scene.tick % 2 ? 1 : -1) * h * (Math.max(0, ...RAMS.map(at => time > at ? 1 - (time - at) / 0.6 : 0)) * 1.6 + (time > TREES && time < 45 ? Math.max(0, 1 - time % 1.8 / 0.35) * 0.8 : 0)) });
export const besieged = time => RAMS.some(at => time > at - 0.1 && time < at + 0.7) ? 'shut' : time > 6 && time < 40 ? 'wide' : null;

/** A shepherd of trees, `reach` from 0 to 1 is how far he bends to one side. */
function paintTree(p, scene, x, base, size, { side, step, walks, sweeps = 0, gift }) {
  const { clock, state } = scene, dim = scene.dim(0, 0.35), bark = [[150, 116, 82], [112, 82, 60], [74, 52, 46]].map(dim), green = tones(dim(state.season.foliage[0])), legs = [bark[0], bark[1], bark[2]].map(colour => mix(colour, bark[2], 0.35)), at = n => Math.round(n * size), stride = walks ? Math.sin(step * Math.PI) * 9 : 0, y = base - (walks ? Math.abs(Math.cos(step * Math.PI)) * 2 : 0);
  // Roots, trunk, branches
  limb(p, [x - at(6), y - at(34)], [x - at(9) + stride, base - 3], at(9), legs), limb(p, [x + at(6), y - at(34)], [x + at(9) - stride, base - 3], at(9), legs);
  [[-14, 0], [-4, 1], [6, 0], [15, 1]].forEach(([dx, n]) => p.rect(x + at(dx) + (dx < 0 ? stride : -stride), base - 2, at(6), 2, bark[n + 1]));
  range(at(44), row => { const half = at(8 + Math.sin(row / at(44) * 3) * 3); p.rect(x - half, y - at(76) + row, half * 2, 1, bark[1]).rect(x - half, y - at(76) + row, 3, 1, bark[0]).rect(x + half - 4, y - at(76) + row, 4, 1, bark[2]); if (row % 5 < 2) p.rect(x - half + 4 + row % 7, y - at(76) + row, 3, 1, bark[2]); });
  const shoulder = y - at(62), hand = [x + side * at(30 + sweeps * 12), shoulder + at(26) - sweeps * at(8) + (sweeps ? 0 : Math.sin(clock * 2) * 2)], other = [x - side * at(24), shoulder + at(30) + Math.sin(clock * 2.3) * 2];
  limb(p, [x + side * at(8), shoulder], [x + side * at(22), shoulder + at(8) - sweeps * at(6)], at(6), bark), limb(p, [x + side * at(22), shoulder + at(8) - sweeps * at(6)], hand, at(5), bark), limb(p, [x - side * at(8), shoulder], [x - side * at(19), shoulder + at(12)], at(6), bark), limb(p, [x - side * at(19), shoulder + at(12)], other, at(5), bark);
  [hand, other].forEach(([hx, hy]) => range(4, i => p.line(hx, hy, hx + (i - 1.5) * 3, hy + 6, bark[1])));
  // Crown, eyes and a beard of moss
  [[-13, -84, 9], [0, -92, 12], [13, -85, 9], [-6, -80, 8], [7, -80, 8]].forEach(([dx, dy, radius], i) => p.blob(Math.round(x + at(dx) + Math.sin(clock * 1.3 + i) * 1.2), Math.round(y + at(dy)), at(radius), green));
  const eyes = y - at(68), blinks = clock % 4.3 < 0.2;
  [-1, 1].forEach(one => p.rect(x + one * at(4) - 1, eyes, 3, blinks ? 1 : 3, blinks ? bark[2] : [250, 226, 130]).rect(x + one * at(4), eyes + 1, 1, blinks ? 0 : 2, INK).rect(x + one * at(4) - 2, eyes - 2, 5, 1, bark[2])), p.rect(x - 1, eyes + 3, 3, at(6), bark[0]);
  range(9, i => p.rect(x - 6 + i * 1.5, eyes + at(11), 1, at(6 + (i % 3) * 3 - Math.abs(i - 4)), green[i % 2]));
  p.rect(x - 3, eyes + at(10), 7, 1, INK);
  if (gift) p.rect(hand[0], hand[1] - 5, 1, 6, dim([90, 150, 70])).rect(hand[0] - 1, hand[1] - 8, 3, 3, dim([255, 130, 170])).rect(hand[0], hand[1] - 7, 1, 1, dim(GOLD));
}

/** They have ladders and a ram. But dawn comes, and with it a white rider and the oldest trees of the wood. */
export function paintSiege(p, scene, visit, layer) {
  const { time, takes } = visit, { left, top, width, clock } = scene, dim = scene.dim(0, 0.45), threat = ramp(time, 0, 6) * (1 - ramp(time, CHARGE - 1, CHARGE + 3)), hope = ramp(time, CHARGE - 1.6, CHARGE + 1) * (1 - ramp(time, 40, 44));
  if (layer === 'sky') { gloom(p, scene, threat * 0.42); if (hope) p.glow(Math.max(0, left + 60), top + 70, 110, hope * 0.5, [255, 236, 180]); return; }
  const hit = HOST.map((goal, i) => i % 2 ? CHARGE + 1 + (goal - 100) / 44 : TREES + (goal > MIDDLE ? 5.6 + (280 - goal) / 14 : 7.8 + (goal - 110) / 20));
  onstage(p.origin(left, top), () => {
    // Ladders with somebody on each of them, up on the ledges somebody pushes
    LADDERS.forEach(([x, lean, high], i) => {
      const up = ramp(time, 7 + i * 0.5, 8.6 + i * 0.5), falls = clamp((time - TILTS - i * 0.35) / 1.3) ** 2, angle = (falls * 1.5 + (1 - up) * 1.4) * -Math.sign(lean), tall = FLOOR - high - 1, tip = [x + lean + Math.sin(angle) * tall, FLOOR - Math.cos(angle) * tall];
      if (up && falls < 1) p.line(x - 2, FLOOR, tip[0] - 2, tip[1], dim(WOOD)).line(x + 2, FLOOR, tip[0] + 2, tip[1], dim(WOOD)), range(Math.floor(tall / 5), n => { const share = n * 5 / tall; p.rect(x - 1 + (tip[0] - x) * share, FLOOR + (tip[1] - FLOOR) * share, 4, 1, dim(WOOD)); });
      const climbs = ramp(time, 9.6 + i * 0.4, TILTS - 0.6 + i * 0.35) * 0.82;
      if (climbs && falls < 1) chap(p, scene, { x: x + (tip[0] - x) * climbs - 2, right: i % 2 === 0, walks: falls === 0 }, { ...ORC, lift: (FLOOR - tip[1]) * climbs, cheers: falls > 0 });
      if (time > 9 && time < 30) guard(p, scene, { x: x + lean * 1.8 - 2 - (time > TILTS - 0.6 + i * 0.35 && falls < 1 ? Math.sign(lean) * 2 : 0), right: lean < 0 }, { hop: FLOOR - high + (time > TILTS + 2 ? Math.floor(clock * 6 + i) % 2 * 2 : 0) });
    });
    // The ram
    const pushes = RAMS.reduce((most, at) => Math.max(most, 1 - Math.abs(time - at) / 0.35), 0), rams = guest(time, 5, 99, 168, false, 12, 20, 7), flees = ramp(time, CHARGE + 0.4, CHARGE + 3) * 60, rx = rams.x + pushes * 6 - flees;
    if (rams.here && rx > 108) p.rect(rx, FLOOR - 6 + rams.down, 22, 3, dim(WOOD)).rect(rx, FLOOR - 6 + rams.down, 22, 1, dim([190, 138, 92])).rect(rx + 20, FLOOR - 7 + rams.down, 3, 5, dim(STEEL)), [2, 9, 16].forEach(dx => chap(p, scene, { x: rx + dx, down: stairs(rx + dx), right: flees === 0, walks: rams.walks || flees > 0 }, ORC));
    // Everybody else, until something comes that is stronger
    HOST.forEach((goal, i) => {
      const who = guest(time, 0.4 + chance(i, 731) * 3, 99, goal, i > 5, 13), age = time - hit[i], back = i % 2 ? 1 : goal > MIDDLE ? -1 : 1;
      if (!who.here || age > 0) return;
      chap(p, scene, { ...who, right: who.walks ? who.right : i < 6 }, { ...ORC, lift: who.walks ? 0 : Math.floor(clock * 4 + i * 0.7) % 2 * 2, aims: 0.75, cheers: age > -1 && !who.walks });
      if (i % 3 === 0) flame(p, scene, who.x + (i < 6 ? 8 : -3), FLOOR - 9 + who.down, 3, 5, 732 + i, 0.3);
    });
    // The white rider with his friends
    range(5, i => { const x = 92 + (time - CHARGE - i * 0.5) * 44; if (x > 94 && x < 296) { const down = stairs(x, 15, 14), lead = i === 0; if (lead) p.glow(Math.round(x + 8), FLOOR - 10, 22, 0.25, WHITE); mount(p, scene, { x, down, right: true, walks: true }, lead ? { horse: [240, 242, 255], robe: [206, 216, 244], hat: WHITE, gallops: true, staff: true } : { horse: [[176, 122, 80], [128, 88, 66], [206, 178, 140], [92, 72, 66]][i - 1], robe: [74, 122, 82], gallops: true, staff: true }); } });
    // Whoever hides behind a flower pot is not brave, but clever
    const last = ramp(time, 39, 40), runs = ramp(time, 43.4, 46);
    if (time > 38.4 && runs < 1) chap(p, scene, { x: 226 - runs * 116, down: stairs(226 - runs * 116), right: runs === 0, walks: runs > 0 }, { ...ORC, lift: runs ? 0 : -7 * (1 - last) + (time < 41.6 ? scene.tick % 2 : Math.floor(clock * 4) % 2), cheers: time > 42 });
    if (time > 42 && runs < 1) { const x = 226 - runs * 116; p.rect(x + 2, FLOOR - 13 + stairs(x), 3, 3, dim([255, 130, 170])).rect(x + 3, FLOOR - 10 + stairs(x), 1, 2, dim([90, 150, 70])); }
  });
  // Arrows
  if (time > 9 && time < CHARGE) range(10, i => { const age = (clock * 0.9 + i / 10) % 1, side = i % 2, x = (side ? 262 - i * 4 : 138 + i * 4), way = side ? -1 : 1; if (age < 0.6) p.line(x + way * age * 60, 74 + age * 100, x + way * (age * 60 + 4), 74 + age * 100 + 6, dim([226, 210, 170])); });
  // They fly a long way
  HOST.forEach((goal, i) => { const age = time - hit[i]; if (age > 0 && age < 2.6) { const way = i % 2 ? 1 : goal > MIDDLE ? -1 : 1, x = goal + way * age * (26 + chance(i, 733) * 30), y = 86 * age - 34 * age * age; if (y > -2) chap(p, scene, { x, right: Math.floor(clock * 9 + i) % 2 > 0 }, { ...ORC, lift: y, cheers: Math.floor(clock * 6 + i) % 2 > 0 }), burst(p, goal + 2, FLOOR - 4, age, [[214, 200, 170], WHITE], 8, 10, 0.6); } });
  p.origin();
  // The trees
  const edge = width + 44, come = clamp((time - TREES) / 9), go = clamp((time - 43) / 6.4), step = time / 1.8 * 2, walks = come < 1 || go > 0, tx = edge + (left + 254 - edge) * come + (edge - left - 254) * go;
  if (time > TREES) paintTree(p, scene, tx, top + 141, 1, { side: -1, step, walks, sweeps: come < 1 || go ? Math.max(0, Math.sin(step * Math.PI / 2)) * (go ? 0.2 : 1) : ramp(time, 40, 41) * 0.5, gift: time > 40 && time < 42.2 });
  const west = -38, second = clamp((time - TREES - 2) / 8), home = clamp((time - 42.4) / 6.4);
  if (time > TREES + 2) paintTree(p, scene, west + (left + 134 - west) * (second - home), top + 141, 0.72, { side: 1, step: step + 0.5, walks: second < 1 || home > 0, sweeps: second < 1 ? Math.max(0, Math.sin(step * Math.PI / 2 + 1)) : 0 });
  shout(p, scene, 'RUMMS!', left + MIDDLE, top + 92, time - RAMS[3], 1.4, { size: 3, colour: GOLD });
}

/* ---------- The largest animal of all ---------- */

const HALTS = [13, 41.6], OVER = [13.2, 14.2], BOARDS = [16, 19], RUNS = [19, 23], TIPS = 25, SLIDES = [30, 32.6], POSES = 33, LIFTED = [38, 41];
const plods = time => time < HALTS[0] || time > HALTS[1];
export const stomps = (p, stage, scene, { time }) => bend(p, stage, scene, { lean: h => (scene.tick % 2 ? 1 : -1) * h * (plods(time) && time > 3 && time < 47 ? Math.max(0, 1 - time % 1.3 / 0.35) * 1.4 : 0) });

/** An elephant as high as the towers. One of them climbs it, the other one has a very strict way of counting. */
export function paintElephant(p, scene, visit, layer) {
  const { time, takes } = visit, { left, top, width, clock } = scene, start = width + 80, stand = left + 250, x = Math.round(time < HALTS[0] ? start + (stand - start) * clamp(time / HALTS[0]) : stand - clamp((time - HALTS[1]) / (takes - HALTS[1])) * (stand + 96)), walks = plods(time), step = time / 1.3, bob = walks ? Math.abs(Math.sin(step * Math.PI)) * 3 : Math.sin(clock * 1.4), y = top + 70 - bob;
  const lifts = ramp(time, ...OVER) * (1 - ramp(time, OVER[1] + 0.2, OVER[1] + 1.6)) + ramp(time, ...LIFTED) * (1 - ramp(time, 46, 48)), hx = x - 38, hy = y - 6, nose = trunk(hx, hy, lifts, clock), elf = path(time, x, y, left, top, nose), outside = time > OVER[1] && time < HALTS[1];
  const dim = scene.distant(0.14, 0.2, 0.3), hide = [[176, 164, 168], [138, 126, 136], [96, 86, 102]].map(dim), ivory = [[255, 250, 232], [236, 224, 196], [190, 172, 148]].map(dim), tusk = (dx, dy, long) => range(26, i => { const share = i / 26; p.blob(Math.round(hx + dx - share * long), Math.round(hy + dy + Math.sin(share * 2.6) * 14 - share * 8), Math.max(1, Math.round(3 - share * 2)), ivory); });
  const snout = () => { tusk(0, 19, 17), tusk(-8, 16, 26), nose.forEach(([tx, ty], i) => p.blob(Math.round(tx), Math.round(ty), Math.max(3, Math.round(7 - i / nose.length * 4)), i % 5 === 4 ? [hide[1], hide[2], hide[2]] : hide)); };
  if (layer === 'sky') {
    const red = tones(dim([190, 56, 52])), wood = tones(dim([146, 100, 66]));
    const leg = (dx, late) => { const swing = walks ? Math.sin((step + late) * Math.PI) * 8 : 0; limb(p, [x + dx, y + 16], [x + dx + swing * 0.4, y + 44], 17, hide), limb(p, [x + dx + swing * 0.4, y + 44], [x + dx + swing, top + 138], 15, hide), p.rect(x + dx + swing - 8, top + 138, 16, 3, hide[0]); };
    leg(-22, 0), leg(26, 1), p.line(x + 44, y - 8, x + 50, y + 22 + Math.sin(clock * 2) * 4, hide[2]).line(x + 45, y - 8, x + 51, y + 22 + Math.sin(clock * 2) * 4, hide[1]);
    range(3, i => p.blob(x + 24 - i * 22, y + 2 - (i === 1 ? 4 : 0), 26, hide));
    leg(-14, 1), leg(16, 0);
    // Cloth and tower on his back, until it slips
    const slips = clamp((time - TIPS) / 2.2) ** 2, rock = (walks ? Math.sin(step * Math.PI) * 2 : 0) + (time > RUNS[1] && time < TIPS ? Math.sin(clock * 12) * 2 : 0), ty = y - 26 + slips * 104, tx = x + 6 + slips * 46;
    if (slips < 1) {
      p.rect(tx - 21, ty - 1, 42, 14, red[1]).rect(tx - 21, ty + 11, 42, 2, dim(GOLD));
      [[24, 0], [17, 13]].forEach(([half, rise]) => { p.rect(tx - half + rock, ty - rise - 13, half * 2, 13, wood[1]).rect(tx - half + rock, ty - rise - 13, half * 2, 2, wood[0]), range(half >> 2, i => p.rect(tx - half + rock + i * 8 + 2, ty - rise - 10, 1, 9, wood[2])); });
      [-22, 22].forEach(dx => p.rect(tx + dx + rock, ty - 40, 1, 28, wood[2]).triangle([tx + dx + rock, ty - 40], [tx + dx + rock + 9 + Math.sin(clock * 5) * 2, ty - 36], [tx + dx + rock, ty - 32], red[0]));
      p.origin(left, top), [-10, 0, 10].forEach((dx, i) => chap(p, scene, { x: Math.round(tx + dx + rock) - left - 2, right: Math.floor(clock + i) % 2 > 0 }, { hair: [190, 60, 56], coat: [120, 96, 72], lift: FLOOR - (ty - 26 - top), cheers: time > RUNS[0] })), p.origin();
    } else if (time < 36) [0, 1, 2].forEach(i => { const falls = (time - TIPS - 1.4 - i * 0.4) * 11, sx = x + 40 + i * 13 + Math.sin(clock * 2 + i) * 3, sy = y - 34 + falls; if (falls > 0 && sy < top + 134) { p.blob(Math.round(sx), Math.round(sy) - 13, 6, tones(dim([[230, 90, 80], [240, 200, 90], [110, 170, 220]][i]))).rect(sx - 6, sy - 12, 13, 7, dim(mix(hide[1], WHITE, 0.1))); p.origin(left, top), chap(p, scene, { x: Math.round(sx) - left - 2 }, { hair: [190, 60, 56], coat: [120, 96, 72], lift: FLOOR - (sy - top), cheers: true }), p.origin(); } });
    // Head with ear, tusks and trunk
    p.blob(hx, hy, 19, hide).blob(hx - 5, hy + 9, 13, hide);
    const flap = Math.round(Math.sin(clock * 2.4) * 3); p.blob(hx + 14, hy + 2, 13 + (flap > 1 ? 1 : 0), [hide[1], mix(hide[1], hide[2], 0.6), hide[2]]).blob(hx + 15 + flap, hy + 5, 9, [mix(hide[1], [214, 150, 150], 0.4), mix(hide[1], [190, 120, 126], 0.4), hide[2]]);
    p.rect(hx - 9, hy - 3, 4, clock % 3.7 < 0.16 ? 1 : 3, WHITE).rect(hx - 9, hy - 2, 2, 2, INK).rect(hx - 10, hy - 6, 6, 1, hide[2]);
    if (!outside) snout();
  } else if (outside) snout();
  const paints = elf.layer === layer;
  if (paints && time > 14.6 && time < takes) {
    p.origin(left, top);
    const draw = () => { const tip = chap(p, scene, { x: elf.x, down: elf.down ?? 0, right: elf.right, walks: elf.walks }, { ...ELF, lift: elf.lift, cheers: elf.slides, aims: elf.shoots ? 0.2 : undefined }); if (tip && Math.floor(clock * 3) % 2) p.line(...tip, tip[0] + 9, tip[1] - 1, WHITE); };
    elf.lift ? draw() : onstage(p, draw);
    p.origin();
  }
  if (layer === 'sky') return;
  onstage(p.origin(left, top), () => {
    const dwarf = guest(time, 26, 99, 187, false, 18, 6, 6), taken = ramp(time, ...LIFTED);
    if (dwarf.here && !taken) chap(p, scene, { ...dwarf, right: dwarf.walks ? dwarf.right : false }, { ...DWARF, lift: time > POSES + 1 && time < LIFTED[0] ? Math.floor(clock * 4) % 2 : 0 });
    if (time > POSES + 1.2 && !taken) p.rect(194, FLOOR - 15, 9, 9, scene.dim(0, 0.6)(WOOD)).rect(195, FLOOR - 14, 7, 7, INK).digit(197, FLOOR - 13, 1, GOLD);
  });
  p.origin();
  // He has made a friend, whether he wants to or not
  if (time > LIFTED[0]) { const hops = ramp(time, LIFTED[1], LIFTED[1] + 0.6), [nx, ny] = nose.at(-1), dx = nx - 3 + (hx - nx) * hops, dy = Math.min(top + FLOOR, ny + 8 + (hy - 18 - ny - 8) * hops - Math.sin(hops * Math.PI) * 14); if (dy > scene.clearance(dx, 5)) chap(p.origin(left, top), scene, { x: Math.round(dx) - left, right: false }, { ...DWARF, lift: FLOOR - (dy - top), cheers: Math.floor(clock * 5) % 2 > 0 }), p.origin(); }
  shout(p, scene, 'TRÖÖÖT!', hx, y - 44, time - 9, 2.4, { size: 2, colour: [226, 214, 220] });
  shout(p, scene, 'ZÄHLT NUR ALS EINER!', left + 184, top + FLOOR - 32, time - POSES - 1.4, 3, { colour: GOLD });
}

/** The trunk hangs down, or bends upwards with `lifts`. */
const trunk = (hx, hy, lifts, clock) => range(22, i => { const share = i / 21, sway = Math.sin(clock * 1.5 - share * 2) * 5 * share; return [hx - 17 - share * (6 + lifts * 10) + sway * (1 - lifts), hy + 6 + share * 58 * (1 - lifts) + Math.sin(share * 3) * lifts * 16 - share * lifts * 22]; });

/** Where the elf is: up the roofs, over the back, down the trunk, as if it were nothing. */
function path(time, x, y, left, top, nose) {
  const [cx, cy] = [x - left, y - top], hop = (a, b, way, high) => ({ x: a[0] + (b[0] - a[0]) * way, lift: FLOOR - (a[1] + (b[1] - a[1]) * way - Math.sin(way * Math.PI) * high) });
  const gable = [212, 82], back = [cx - 14, cy - 27], far = [cx + 14, cy - 28], brow = [cx - 40, cy - 25], floor = [174, FLOOR];
  if (time < BOARDS[0]) return { layer: 'castle', right: true, walks: true, x: 184 + ramp(time, 14.6, 16) * 26, lift: FLOOR - 98 + ramp(time, 14.6, 16) * 14 };
  if (time < BOARDS[1]) { const way = ramp(time, BOARDS[0] + 0.8, BOARDS[1]); return { layer: way > 0.55 ? 'sky' : 'castle', right: way < 0.1, ...hop(gable, brow, way, 26) }; }
  if (time < RUNS[1]) { const way = ramp(time, ...RUNS); return { layer: 'sky', right: true, walks: way < 1, x: brow[0] + (back[0] - brow[0]) * way, lift: FLOOR - (brow[1] + (back[1] - brow[1]) * way) + Math.sin(way * Math.PI) * 4 }; }
  if (time < SLIDES[0] - 1.4) return { layer: 'sky', right: true, shoots: time < TIPS, x: back[0], lift: FLOOR - back[1] };
  if (time < SLIDES[0]) { const way = ramp(time, SLIDES[0] - 1.4, SLIDES[0]); return { layer: 'sky', right: false, walks: true, x: back[0] + (brow[0] - back[0]) * way, lift: FLOOR - (back[1] + (brow[1] - back[1]) * way) }; }
  if (time < SLIDES[1]) { const way = ramp(time, ...SLIDES); const [nx, ny] = nose[Math.min(21, Math.floor(way / 0.7 * 21))], off = clamp((way - 0.7) / 0.3), from = [nx - left - 6, ny - top]; return { layer: 'castle', right: false, slides: true, ...way < 0.7 ? { x: from[0], lift: FLOOR - from[1] } : hop(from, floor, off, 8) }; }
  const leaves = guest(time, -99, 46, floor[0], false, 11);
  return { layer: 'castle', x: leaves.x, down: leaves.down, lift: 0, right: leaves.walks ? leaves.right : true, walks: leaves.walks, slides: time < POSES + 1 && time > SLIDES[1] };
}
