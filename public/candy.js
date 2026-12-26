// From a land where everything is made of candy: a boy with a white cap and his dog who can be as long as he likes, a princess who chews gum, an old man with a crown of ice and his penguins, and a night with a bass. See moments.js for how they take turns.
import { TERRACE } from './castle.js';
import { GOLD, RED, burst } from './cast.js';
import { GLOW, INK, WHITE, chance, clamp, facing, mix, ramp, range, tinted } from './pixels.js';
import { calm, free, guest, love, onstage, stairs, tune, whole } from './stages.js';
import { FLOOR } from './watch.js';

/** Stage -> scenes, see `STAGES` in moments.js. */
export const CANDY = {
  terrace: {
    stretchy: { plane: null, takes: 42, paint: paintStretchy, place: whole, crowds: 250 },
    gumdrops: { takes: 42, paint: paintGumdrops, place: free, crowds: 192 },
    icebeard: { takes: 44, paint: paintIcebeard, place: free, crowds: 192 },
  },
  towers: {
    bassist: { plane: 'hall', takes: 38, paint: paintBassist, place: calm },
  },
};

const PEACH = [246, 208, 176];

/* ---------- The boy and his dog ---------- */

const BOY = [['w...w.', 'wwwww.', 'wfkfk.', 'wffff.', 'gbbbb.', 'gbbbbf', '.nnnn.', '.f..f.'], ['w...w.', 'wwwww.', 'wfkfk.', 'wffff.', 'gbbbb.', 'gbbbbf', '.nnnn.', '..ff..']];
const DOG = ['.yyyyy.', 'yyyyyyy', 'ywkywky', 'yyydkdy', 'yydyydy'], FUR = { y: [252, 196, 62], d: [214, 146, 36], w: WHITE, k: INK };
const boy = (p, scene, { x, down = 0, right = true, walks = false }, lift = 0, cheers) => {
  const dim = scene.dim(0, 0.35), { sprite, rect } = facing(p, Math.round(x), Math.round(FLOOR - 8 + down - lift), 6, right);
  sprite(0, 0, BOY[walks ? Math.floor(scene.clock * 6) % 2 : 0], tinted({ w: WHITE, f: PEACH, k: INK, g: [110, 176, 84], b: [76, 160, 226], n: [52, 74, 156] }, dim));
  if (cheers) rect(5, 1, 1, 4, dim(PEACH)), rect(0, 2, 1, 3, dim(PEACH));
};

/** For those two no roof is too high. The dog simply grows until it fits. */
function paintStretchy(p, scene, { time, takes }) {
  const { clock } = scene, dim = scene.dim(0, 0.35), fur = tinted(FUR, dim), goal = 226, comes = clamp(time / 9), back = clamp((time - takes + 9) / 8), x = Math.round(TERRACE.left - 6 + (goal - TERRACE.left + 6) * (comes - back)), here = comes === 1 && !back, peak = 58;
  const grows = ramp(time, 11, 16) - ramp(time, 27, 30.6), tall = Math.round(grows * peak), wave = grows > 0.05 ? 1 : 0, sway = row => Math.round(Math.sin(row / 9 + clock * 2.2) * Math.min(3, row / 9) * wave), down = here ? 0 : stairs(x, 8, 8), walks = comes < 1 || back > 0, beat = Math.floor(clock * 6) % 2, dx = x - 10, head = FLOOR - 12 - tall + down, lean = sway(tall);
  p.within([[TERRACE.left - 1, 30, TERRACE.right - TERRACE.left, FLOOR - 30]], () => {
    if (!here && back === 0 || back) boy(p, scene, { x, down, right: !back, walks }, walks ? beat : 0);
    // Legs like stilts, then the body, and on top of it whoever holds on tight
    const legs = 4 + Math.round(tall * 0.55), [y1, y2] = [FLOOR - 1 + down, FLOOR - 1 - legs + down];
    for (const [side, i] of [[1, 0], [5, 1]]) range(legs, row => p.rect(dx + side + sway(row), y1 - row - (walks && (beat ^ i) && row < 1 ? 1 : 0), 2, 1, i ? fur.d : fur.y));
    range(Math.max(1, y2 - head - 3), row => p.rect(dx + 1 + sway(legs + row), y2 - row, 6, 1, fur.y));
    p.sprite(dx + lean + 1, head, DOG, fur);
    if (here) {
      // He jumps on, and up there he reaches out for the clouds
      const hop = clamp((time - 9.4) / 1.2), off = clamp((time - 31) / 1), up = clamp(hop - off), bx = x + (dx + lean + 1 - x) * up, by = FLOOR - head - 1, arc = Math.sin(hop * Math.PI) * 7 * (1 - off) + Math.sin(off * Math.PI) * 7;
      boy(p, scene, { x: Math.round(bx), right: true }, up === 1 ? by + 1 : up * (by + 1) + arc, up === 1 && grows > 0.8);
    }
  });
  // Up there it rains stars, what else
  if (grows > 0.95) range(9, i => { const age = (clock * 0.7 + i / 9) % 1, angle = i * 2.4; p.faded(1 - age, () => p.dot(dx + lean + 4 + Math.cos(angle) * (5 + age * 12), head - 6 + Math.sin(angle) * (4 + age * 9), [GLOW, [255, 150, 200], [150, 226, 255]][i % 3])); });
  // Down again, and a bump with the fist
  const fist = time - 32.4;
  if (fist > 0 && fist < 0.8 && here) p.faded(1 - fist, () => p.rect(x - 2, FLOOR - 8, 1, 3, GLOW).rect(x - 4, FLOOR - 7, 5, 1, GLOW));
  love(p, x, FLOOR - 14, fist - 0.3);
}

/* ---------- The princess ---------- */

const PINK = [250, 148, 196], ROSY = [255, 206, 226], PRINCESS = ['..y.y..', '..yyy..', '.hhhhh.', 'hhffff.', 'hhfkfk.', 'hhffff.', 'h.ddd..', 'h.dddf.', '..dddd.', '.ddddd.', '.ddddd.'];
const SWEETS = [{ x: 120, tall: 15, colour: [236, 80, 104] }, { x: 134, tall: 21, colour: [110, 200, 226], cane: true }, { x: 160, tall: 19, colour: [252, 206, 84] }, { x: 174, tall: 14, colour: [150, 210, 110], cane: true }];

/** She plants a few sweets, and before she has blown up her chewing gum, a whole garden dances around her. */
function paintGumdrops(p, scene, { time, takes }) {
  const { clock } = scene, dim = scene.dim(0, 0.35), who = guest(time, 0, takes, 146, false, 8.4, 7, 11), sows = time > 5 && time < 9, chews = ramp(time, 18, 26), pops = 26.4, full = Math.round(chews * 9), melts = 1 - ramp(time, 34, 37), lift = time < pops ? ramp(time, 23.4, 25.6) * 13 : Math.max(0, 13 - ((time - pops) * 7) ** 2 * 0.55);
  // Lollipops and candy canes, taller than anybody
  SWEETS.forEach(({ x, tall, colour, cane }, i) => {
    const up = ramp(time, 9 + i * 1.3, 11.4 + i * 1.3) * melts, bounce = 1 + Math.sin(clamp((time - 11 - i * 1.3) / 1.2) * Math.PI) * 0.18, high = Math.round(tall * up * bounce), sway = Math.sin(clock * 3 + i) * 1.6 * up, tone = dim(colour), light = dim(WHITE), spin = Math.floor(clock * 4);
    if (!high) return;
    const at = row => Math.round(x + sway * (row / tall) ** 2);
    range(high, row => p.rect(at(row), FLOOR - 1 - row, 2, 1, cane && row >> 1 & 1 ? tone : light));
    const [cx, cy] = [at(high), FLOOR - 1 - high];
    if (cane) [[1, -1], [2, -2], [3, -2], [4, -1], [5, 0], [5, 1]].forEach(([dx, dy], n) => p.rect(cx + dx, cy + dy, 2, 1, n >> 1 & 1 ? light : tone));
    else range(9, row => { const dy = row - 4, half = Math.round(Math.sqrt(20 - dy * dy)); range(half * 2 + 1, n => { const dx = n - half, turn = Math.floor((Math.atan2(dy, dx) / Math.PI * 3 + Math.hypot(dx, dy) * 0.7 + 12) - spin * 0.25 + 100); p.dot(cx + dx + 1, cy - 4 + dy, turn & 1 ? tone : light); }); });
  });
  onstage(p, () => {
    // Little ones made of wine gum, they come out of the ground and dance
    range(3, i => {
      const up = ramp(time, 14 + i * 0.7, 15.4 + i * 0.7) * melts, x = [127, 167, 182][i], hop = Math.round(Math.abs(Math.sin(clock * 4 + i * 1.1)) * 3), colour = dim([[240, 100, 110], [130, 210, 120], [250, 180, 90]][i]);
      if (up) p.faded(0.95, () => p.sprite(x, FLOOR - Math.round(5 * up) - hop, ['.cc.', 'cccc', 'kcck', 'cccc', 'c..c'], { c: colour, k: INK }));
    });
    if (!who.here) return;
    const { sprite, rect, at } = facing(p, who.x, Math.round(FLOOR - 11 + who.down - lift + (sows && Math.floor(clock * 2) % 2 ? 1 : 0)), 7, who.walks ? who.right : time < 7 || time > 18);
    sprite(0, 0, PRINCESS, tinted({ y: GOLD, h: PINK, f: ROSY, k: INK, d: [246, 120, 176] }, dim));
    if (sows) range(6, i => { const age = (clock * 1.2 + i / 6) % 1; rect(6 + Math.round(age * 9), Math.round(7 - Math.sin(age * 2.6) * 4 + age * 3), 1, 1, dim(SWEETS[i % 4].colour)); });
    if (full && time < pops) p.faded(0.88, () => p.blob(at(6 + full, 1), FLOOR - 6 - Math.round(lift), full, [dim([255, 214, 232]), dim([255, 166, 208]), dim([240, 130, 184])])).rect(at(6 + Math.round(full * 0.6), 1), FLOOR - 8 - Math.round(lift) - (full >> 1), 2, 2, WHITE);
  });
  burst(p, who.x + 15, FLOOR - 19, time - pops, [[255, 166, 208], [255, 214, 232], WHITE], 26, 18, 1.4);
  if (time > 15 && time < 33) tune(p, scene, 154, FLOOR - 24, 2, 2);
  love(p, who.x + 3, FLOOR - 15, time - 29);
}

/* ---------- The old man with the crown of ice ---------- */

const ICEMAN = ['..y.y.y..', '..yyyyy..', '.wbbbbb..', '.wbwkbbbb', '.wwwwww..', 'wwwwwwww.', '.nwwwwwn.', '.nnwwwnnb', '.nnnwnnn.', '..nnnnn..', '..b...b..'], WADDLES = [['.kkk.', '.kwko', 'kkwwk', 'kkwwk', '.kww.', '.o.o.'], ['.kkk.', '.kwko', 'kkwwk', 'kkwwk', '.kww.', '..oo.']], SLIDES = ['...kkk.', 'kkkkwko', 'okwwww.'], STEALS = 23;

/** Flies with his beard and freezes whatever he likes. His penguins like it, too, especially the crown. */
function paintIcebeard(p, scene, { time, takes }) {
  const { clock } = scene, dim = scene.dim(0, 0.35), sky = [150, 214, 255], iced = clamp((time - 7) / 3.6) * (1 - ramp(time, takes - 5, takes - 1)), from = 112, wide = 62, comes = ramp(time, 0, 5), goes = ramp(time, takes - 8, takes - 2), chases = clamp((time - STEALS - 1.4) / 9), robbed = time > STEALS;
  // The terrace becomes a slide
  range(Math.round(wide * iced), i => { const at = from + i; p.rect(at, FLOOR - 1, 1, 1, dim(mix(sky, WHITE, i % 5 ? 0.35 : 0.85))); if (chance(i, 891) < 0.3) p.rect(at, FLOOR - 1 - Math.ceil(chance(i, 892) * 4 * iced), 1, 4, dim(mix(sky, WHITE, 0.6))); });
  range(5, i => { if (Math.floor(clock * 3 + i * 1.9) % 5 === 0 && iced > 0.8) p.dot(from + 6 + i * 12, FLOOR - 2, WHITE); });
  // Off after the thief, back and forth
  const run = Math.sin(chases * Math.PI * 3) * 24 * (chases < 1 ? 1 : 0), x = Math.round(150 + (1 - comes) * -70 + run + goes * -80), y = Math.round(FLOOR - 11 - (1 - comes) * 58 - goes * 62 - (robbed && chases < 1 && chases > 0 ? Math.abs(Math.sin(clock * 8)) * 3 : comes < 1 || goes ? Math.sin(clock * 4) * 2 : 0)), facesRight = goes ? false : chases > 0 && chases < 1 ? Math.cos(chases * Math.PI * 3) > 0 : time < 7 || robbed;
  onstage(p, () => range(4, i => {
    const late = 9.4 + i * 1.1, way = clamp((time - late) / 3), gone = clamp((time - takes + 7 - i * 0.4) / 3.4), thief = i === 3, flees = thief && robbed && chases < 1 ? Math.sin(Math.min(1, chases + 0.045) * Math.PI * 3) * 30 : 0, spot = [122, 132, 162, 172][i];
    if (time < late || gone === 1) return;
    const px = Math.round(TERRACE.left - 6 + (spot + 6 - TERRACE.left) * (way * (2 - way)) - gone * (spot - TERRACE.left + 6)) + (thief ? Math.round(robbed && chases > 0 && chases < 1 ? 150 - spot + flees + (Math.cos(chases * Math.PI * 3) > 0 ? 12 : -12) : 0) : 0), slides = way < 1 || gone > 0 || flees !== 0, rows = slides ? SLIDES : WADDLES[Math.floor(clock * 3 + i) % 2], right = gone ? false : flees ? Math.cos(chases * Math.PI * 3) > 0 : way < 1 || i < 2;
    facing(p, px, FLOOR - rows.length + stairs(px, 7, 4), rows[0].length, right).sprite(0, 0, rows, tinted({ k: [44, 48, 72], w: WHITE, o: [246, 170, 62] }, dim));
    // Much too large, but it glitters
    if (thief && robbed && chases < 1) p.sprite(px + 1, FLOOR - rows.length - 2, ['y.y.y', 'yyyyy'], { y: dim(GOLD) });
  }));
  p.within([[TERRACE.left - 60, 40, 200, FLOOR - 40]], () => p.faded(clamp(comes * 4) * (1 - ramp(time, takes - 3.4, takes - 2)), () => {
    const bare = robbed && chases < 1, { sprite, rect, at } = facing(p, x, y, 9, facesRight);
    sprite(0, 0, bare ? ['.........', '.........', ...ICEMAN.slice(2)] : ICEMAN, tinted({ y: GOLD, w: [240, 246, 255], b: [126, 184, 232], k: INK, n: [64, 96, 190] }, dim));
    if (!bare) rect(4, 1, 1, 1, RED);
    // The beard flaps, that is how he stays in the air
    if (comes < 1 || goes) { const flap = Math.floor(clock * 7) % 2; rect(-4, 4 + flap, 5, 2, dim([240, 246, 255])), rect(7, 5 - flap, 5, 2, dim([240, 246, 255])); }
    if (time > 6.4 && time < 11) {
      const end = from + wide * iced;
      p.glow(at(9, 1), y + 7, 9, 0.7, sky);
      range(12, i => { const age = (clock * 2.4 + i / 12) % 1; p.faded(1 - age * 0.6, () => p.rect(at(9, 1) + (end - at(9, 1)) * age, y + 7 + (FLOOR - 1 - y - 7) * age + Math.sin(i * 2 + clock * 9) * 1.5, 2, 1, i % 2 ? WHITE : sky)); });
    }
  }));
  love(p, 170, FLOOR - 11, time - takes + 10);
}

/* ---------- Night music ---------- */

const VAMPIRE = [['..kkkk..', '.kkkkkk.', '.kkpppk.', '.kkrpr..', '.kkppp..', '.kksss..', 'kkksssp.', 'kkkjjj..', 'kk.jjj..', 'k...jj..', '....rr..'], ['..kkkk..', '.kkkkkk.', '.kkpppk.', '.kkrpr..', '.kkppp..', '.kksss..', '.kksssp.', 'kkkjjj..', 'kkkjjj..', '.k.jj...', '...rr...']], BAT = [['b...b', 'bbkbb', '..b..'], ['..k..', 'bbbbb', 'b.b.b']];

/** She floats above the roof, a thousand years old and still in time. A strawberry is all she needs, and only the red of it. */
function paintBassist(p, scene, { time, takes }) {
  const { clock } = scene, dim = scene.dim(0, 0.5), comes = ramp(time, 0, 4), goes = ramp(time, takes - 5, takes - 0.6), x = Math.round(224 + (1 - comes) * 46 + goes * 34 + Math.sin(clock * 0.7) * 4), y = Math.round(80 - (1 - comes) * 22 - goes * 40 + Math.sin(clock * 1.5) * 2), plays = time > 5 && time < 22 || time > 29 && time < takes - 5, strum = plays ? Math.floor(clock * 8) % 2 : 0, eats = time > 22.6 && time < 28.6;
  p.faded(clamp(comes * 3) * (1 - ramp(time, takes - 2.4, takes - 0.6)), () => {
    p.glow(x + 4, y + 5, 17, 0.32 + strum * 0.08, [255, 96, 120]);
    const { sprite, rect, at } = facing(p, x, y, 8, false);
    // An axe that has learned something better
    p.line(at(-1, 1), y + 10, at(10, 1), y + 3, dim([110, 60, 50])), rect(-3, 8, 4, 5, dim([214, 40, 56])), rect(-4, 7, 2, 7, dim([240, 80, 90])), rect(10, 1, 2, 2, dim([80, 60, 70]));
    sprite(0, 0, VAMPIRE[Math.floor(clock * 2) % 2], tinted({ k: [40, 34, 58], p: [206, 220, 226], r: RED, s: [122, 124, 140], j: [66, 86, 140] }, dim));
    if (plays) rect(1 + strum, 8, 2, 1, dim([206, 220, 226]));
    if (eats) { const red = 1 - ramp(time, 24.4, 27), sx = at(8, 3), sy = y + 3; p.rect(sx, sy, 3, 2, mix([226, 226, 226], [236, 44, 62], red)).dot(sx + 1, sy + 2, mix([226, 226, 226], [236, 44, 62], red)).rect(sx, sy - 1, 3, 1, dim([96, 180, 90])); }
  });
  // Bats keep the beat
  range(4, i => {
    const angle = clock * 0.9 + i * Math.PI / 2, far = 17 + Math.sin(clock * 1.7 + i) * 3, here = ramp(time, 5 + i, 8 + i) * (1 - ramp(time, takes - 6, takes - 3)), bx = x + 4 + Math.cos(angle) * (far + (1 - here) * 60), by = y + 4 + Math.sin(angle) * 8 - (1 - here) * 20;
    if (here) p.faded(here, () => p.sprite(Math.round(bx) - 2, Math.round(by), BAT[Math.floor(clock * 7 + i) % 2], { b: dim([74, 60, 104]), k: dim([255, 120, 120]) }));
  });
  if (plays) tune(p, scene, x - 4, y - 1, -2.4, 3), tune(p, scene, x + 9, y, 2, 2);
  love(p, x + 2, y - 5, time - 27.4);
}
