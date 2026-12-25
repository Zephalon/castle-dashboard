// Small scenes from a world of cubes: somebody hisses, somebody builds, and a gate leads to square animals. See moments.js for how the scenes take turns, cubes.js has the great event.
import { STEEL, WOOD, builder, burst, cube, hisser, kitty } from './cast.js';
import { GLOW, INK, WHITE, chance, clamp, facing, lamp, mix, puff, ramp, range, tinted } from './pixels.js';
import { DEN, guest, love, onstage, stairs, whole } from './stages.js';
import { TERRACE } from './castle.js';
import { FLOOR } from './watch.js';

const WIDE = { place: whole, crowds: 214 };               // the guard goes to the other side, see watch.js

/** Stage -> scenes, see `STAGES` in moments.js. */
export const BLOCKS = {
  terrace: {
    hisser: { takes: 38, paint: paintHisser, ...WIDE },
    hut: { takes: 46, paint: paintHut, ...WIDE },
    portal: { takes: 42, paint: paintPortal, ...WIDE },
  },
};

const PLANKS = [186, 142, 88], LOG = [122, 88, 58], ROCKS = [146, 148, 156], GLASS = [170, 220, 236], LEAVES = [92, 160, 80];

/* ---------- It hisses ---------- */

const LOOKS = [[7, 8.6], [11.4, 13], [15.4, 17]];         // seconds in which he turns around

/** It comes closer whenever nobody looks. How good that somebody has a cat. */
function paintHisser(p, scene, { time, takes }) {
  const { clock } = scene, watched = LOOKS.some(([from, to]) => time > from && time < to), moved = LOOKS.reduce((sum, [from, to]) => sum - clamp(time - from, 0, to - from), time), fuse = ramp(time, 18.6, 21.4) * (time < 21.8 ? 1 : 0), runs = time > 22.6;
  const goal = 157, x = runs ? goal - (time - 22.6) * 30 : Math.min(goal, DEN + Math.max(0, moved - 1.5) * 5.2), man = guest(time, 0, takes, 172, false, 16), jumps = Math.max(0, Math.sin(clamp((time - 21.8) / 0.8) * Math.PI)) * 7, cat = guest(time, 21, takes - 1, 164, true, 60);
  onstage(p, () => {
    // His pile of cubes grows a little every time
    const built = Math.min(5, Math.floor(clamp(time - 3, 0, 14) / 2.6)), gone = ramp(time, takes - 3, takes - 1.5);
    if (!gone) range(built, i => cube(p, 181 + i % 3 * 4 - (i > 2 ? -2 : 0), FLOOR - 4 - Math.floor(i / 3) * 4, 4, scene.dim(0, 0.2)([PLANKS, ROCKS, LOG][i % 3])));
    if (man.here) builder(p, scene, { ...man, right: man.walks ? man.right : !watched && time < 18.4 }, { works: !man.walks && !watched && time < 18, holds: !man.walks && time < 18 && !watched ? [PLANKS, ROCKS, LOG][built % 3] : null, hop: time > 18.4 && time < 21 ? Math.abs(Math.sin(clock * 9)) * 2 : 0 });
    if (x > DEN - 6) hisser(p, scene, { x, down: stairs(x, 6, 11), right: !runs, walks: runs || !watched && time > 1.5 && x < goal }, { fuse, hop: jumps });
    if (time > 21) kitty(p, scene, { ...cat, x: cat.x, down: 0, right: cat.walks && time > 25 ? cat.right : false });
    if (runs) range(5, i => { const age = (clock * 2 + i / 5) % 1; if (x + 8 > DEN) p.faded((1 - age) * 0.7, () => puff(p, Math.round(x + 8 + age * 10), Math.round(FLOOR - 1 - age * 4), 1 + Math.round(age * 2), scene.steam(0.7))); });
  });
  if (fuse) range(6, i => { const angle = i * 1.05, far = 8 + fuse * 5 + Math.floor(clock * 10) % 2; p.dot(x + 3 + Math.cos(angle) * far, FLOOR - 6 + Math.sin(angle) * far, WHITE); });
  love(p, 168, FLOOR - 9, time - 26), love(p, 174, FLOOR - 11, time - 27.4);
}

/* ---------- A hut ---------- */

const HUT = ['.lll.', 'llgll', 'ppppp', 'pdpwp', 'sdsss'], KINDS = { l: LEAVES, g: LOG, p: PLANKS, w: GLASS, s: ROCKS, d: null }, SIZE = 4;
const PLAN = HUT.flatMap((row, y) => [...row].map((kind, x) => ({ kind, x, y }))).filter(({ kind }) => kind in KINDS && KINDS[kind]).sort((a, b) => b.y - a.y || a.x - b.x);

/** One cube after the other, and nobody has to ask where the crane is. */
function paintHut(p, scene, { time, takes }) {
  const { clock, state } = scene, left = 128, begins = 4, each = 0.78, done = begins + PLAN.length * each, back = 36, count = Math.floor(clamp((time - begins) / each, 0, PLAN.length)) - Math.floor(clamp((time - back) / 0.22, 0, PLAN.length)), inside = time > done + 2.4 && time < back - 1, dim = scene.dim(0, 0.2);
  const now = PLAN[Math.min(PLAN.length - 1, Math.max(0, count))], man = guest(time, 0, takes, 151, false, 12), door = left + SIZE + 1, enters = ramp(time, done + 0.6, done + 2.4) - ramp(time, back - 1, back), x = man.x + (door - 1 - man.x) * enters, at = cell => [left + cell.x * SIZE, FLOOR - (HUT.length - cell.y) * SIZE], lit = state.night > 0.2 || inside;
  onstage(p, () => {
    if (count === PLAN.length) p.rect(left + SIZE, FLOOR - SIZE * 2, SIZE, SIZE * 2, inside ? mix(dim(GLOW), dim(INK), 0.2) : dim(INK));
    PLAN.slice(0, count).forEach(cell => {
      const [cx, cy] = at(cell), shines = cell.kind === 'w' && lit && count === PLAN.length;
      if (shines) p.glow(cx + 2, cy + 2, 8, 0.5).rect(cx, cy, SIZE, SIZE, GLOW);
      else cube(p, cx, cy, SIZE, dim(KINDS[cell.kind]));
    });
    // The newest one still has a white rim
    const fresh = (time - begins) % each;
    if (time > begins && time < done && fresh < 0.2 && count) { const [cx, cy] = at(PLAN[count - 1]); p.faded(0.8, () => p.rect(cx - 1, cy - 1, SIZE + 2, 1, WHITE).rect(cx - 1, cy + SIZE, SIZE + 2, 1, WHITE).rect(cx - 1, cy, 1, SIZE, WHITE).rect(cx + SIZE, cy, 1, SIZE, WHITE)); }
    const climbs = time > begins && time < done ? Math.max(0, HUT.length - 2 - now.y) * SIZE : 0, busy = time > begins && time < done || time > back && count > 0;
    // To reach the roof he stands on cubes of his own
    if (climbs) range(climbs / SIZE, i => cube(p, 152, FLOOR - 4 - i * 4, 4, dim(ROCKS)));
    if (man.here && !inside) builder(p, scene, { ...man, x, right: man.walks ? man.right : false, walks: man.walks || enters > 0 && enters < 1 }, { works: busy, holds: busy && time < done ? KINDS[now.kind] : null, hop: climbs });
    if (busy && time > back) p.rect(149, FLOOR - 8 - Math.floor(clock * 6) % 2 * 2, 4, 1, dim(STEEL)).line(151, FLOOR - 7, 153, FLOOR - 5, dim(WOOD));
  });
  if (time > done && count === PLAN.length) lamp(p, left + SIZE - 1, FLOOR - 10), inside && range(4, i => { const age = (clock * 0.4 + i / 4) % 1; p.faded((1 - age) * 0.6, () => puff(p, Math.round(left + 15 + Math.sin(age * 5) * 2), Math.round(FLOOR - 21 - age * 12), 1 + Math.round(age * 2), scene.steam(0.7))); });
  if (time > back && count >= 0 && count < PLAN.length) { const [cx, cy] = at(PLAN[count]); burst(p, cx + 2, cy + 2, (time - back) % 0.22 + 0.05, [KINDS[PLAN[count].kind], WHITE], 6, 7, 0.6); }
}

/* ---------- The gate to the square animals ---------- */

const HERD = [
  { rows: ['.....ppp', 'pppppkpk', 'ppppppss', 'pppppppp', 'pppppp..', 'p.p.p.p.'], colours: { p: [244, 160, 172], s: [220, 116, 134], k: INK } },
  { rows: ['..www', '..wko', 'wwwwr', 'wwww.', '.o.o.'], colours: { w: [246, 244, 236], o: [240, 176, 60], r: [214, 62, 56], k: INK } },
  { rows: ['.....fff', 'wwwwwkfk', 'wwwwwfff', 'wwwwwww.', 'wwwwww..', 'f.f.f.f.'], colours: { w: [240, 238, 232], f: [206, 170, 146], k: INK } },
  { rows: ['......h.h', '......bbb', 'bbwwbbkbk', 'bwwbbbwww', 'bbbwbbb..', 'b.b..b.b.'], colours: { b: [96, 70, 58], w: [236, 232, 226], h: [206, 200, 186], k: INK } },
], OPENS = [5.4, 36], DOOR = { x: 144, wide: 14, tall: 18 };

/** Nobody knows where it leads to, but somebody there has left the stable open. */
function paintPortal(p, scene, { time, takes }) {
  const { clock } = scene, { x, wide, tall } = DOOR, dim = scene.dim(0, 0.5), open = ramp(time, OPENS[0], OPENS[0] + 0.7) - ramp(time, OPENS[1], OPENS[1] + 0.7), frame = [...range(8, i => [i % 2 ? 0 : wide - 2, FLOOR - 2 - (i >> 1) * 4]), ...range(7, i => [i * 2, FLOOR - tall])], stands = Math.floor(clamp((time - 1) / 0.24, 0, 15)) - Math.floor(clamp((time - OPENS[1] - 1.4) / 0.2, 0, 15));
  onstage(p, () => {
    if (open) {
      p.glow(x + wide / 2, FLOOR - 9, 22, 0.6 * open, [180, 90, 255]);
      p.faded(open, () => range(5, column => range(8, row => {
        const swirl = Math.sin(column * 1.3 + row * 0.9 + clock * 2.4) + Math.sin(row * 1.7 - column + clock * 1.7) + (chance(column * 9 + row, Math.floor(clock * 5)) - 0.5);
        p.rect(x + 2 + column * 2, FLOOR - tall + 2 + row * 2, 2, 2, swirl > 0.9 ? [226, 160, 255] : swirl > -0.4 ? [160, 76, 232] : [98, 40, 170]);
      })));
    }
    frame.slice(0, stands).forEach(([dx, y], i) => p.rect(x + dx, i < 8 ? y - 2 : y, 2, i < 8 ? 4 : 2, dim(i % 3 ? [44, 32, 66] : [66, 48, 96])));
    HERD.forEach(({ rows, colours }, i) => {
      const age = time - 8 - i * 4.4, size = rows[0].length, right = i % 2 === 1, comes = ramp(age, 0, 0.8);
      if (age < 0) return;
      const pace = [7, 8, 7, 9][i], start = x + 4, at = right ? start + Math.max(0, age - 1) * pace : start - Math.max(0, age - 1) * pace, down = stairs(at, size, rows.length), walks = age > 1, legs = rows.length - 1;
      if (down > rows.length || at > TERRACE.right) return;
      const step = walks && Math.floor(clock * 5) % 2, drawn = step ? rows.map((row, k) => k === legs ? `.${row.slice(0, -1)}` : row) : rows, wave = walks ? Math.floor(clock * 5) % 2 : 0;
      p.faded(comes, () => facing(p, Math.round(at), FLOOR - rows.length + down - wave * (rows.length < 6 ? 1 : 0), size, right).sprite(0, 0, drawn, tinted(colours, dim)));
      if (age < 1) p.faded(1 - age, () => p.rect(at, FLOOR - rows.length, size, rows.length, [200, 130, 255]));
    });
  });
  burst(p, x + wide / 2, FLOOR - 9, time - OPENS[0], [[226, 160, 255], [160, 76, 232], WHITE], 26, 18, 1.2);
  if (open > 0.6) range(10, i => { const age = (clock * 0.5 + i / 10) % 1; p.faded((1 - age) * 0.8, () => p.dot(x + chance(i, 771) * wide + Math.sin(age * 5 + i) * 4, FLOOR - 3 - age * 22, i % 2 ? [226, 160, 255] : [160, 76, 232])); });
}
