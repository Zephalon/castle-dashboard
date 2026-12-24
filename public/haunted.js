// The ghost of the castle: usually it only floats through walls and plays with its head, but now and then it shows how large it can become.
import { CHIMNEY } from './castle.js';
import { shout } from './letters.js';
import { bend, unroof } from './magic.js';
import { INK, WHITE, chance, clamp, facing, mix, puff, ramp, range, tinted } from './pixels.js';
import { shown } from './stages.js';

const PALE = [214, 236, 252], MIST = [142, 172, 214], EERIE = [120, 255, 206], CHEEK = [255, 158, 178];
// The hem waves, `h` is where the head sits
const BODY = [
  ['..wwwwwww..', '.wwwwwwwww.', 'wwwwwwwwwww', 'wwwwwwwwwww', '.wwwwwwwww.', '.wwwwwwwws.', '.wwwwwwwss.', '.wwwwwwwss.', '.w.www.wss.', '....w...s..'],
  ['..wwwwwww..', '.wwwwwwwww.', 'wwwwwwwwwww', '.wwwwwwwww.', '.wwwwwwwww.', '.wwwwwwwws.', '.wwwwwwwss.', '.wwwwwwwss.', '..ww.wwws..', '..w...ww...'],
];
const HEAD = { calm: ['..www..', '.wwwww.', 'wwwwwww', 'wkkwkkw', 'wkkwkkw', 'wwwwwww', '.wwkww.'], calls: ['..www..', '.wwwww.', 'wkkwkkw', 'wkkwkkw', 'wwkkkww', 'wwkkkww', '.wkkkw.'], glad: ['..www..', '.wwwww.', 'wwwwwww', 'wkwwwkw', 'kwkwkwk', 'wrwwwrw', '.wkkkw.'] };

/** A ghost with its head, (x, y) is the middle of its shoulders. `head` moves the head away from them. */
function paintSpook(p, scene, x, y, { right = true, mood = 'calm', head = [0, 0], arms = 0 }) {
  const colours = { w: mix(scene.dim(0, 0.85)(WHITE), PALE, 0.4), s: MIST, k: INK, r: CHEEK }, { sprite, rect } = facing(p, Math.round(x) - 5, Math.round(y), 11, right);
  sprite(0, 0, BODY[Math.floor(scene.clock * 3) % 2], colours);
  // Sleeves, down, to the front or high above
  for (const side of [-3, 11]) rect(side, 3 - Math.round(arms * 5), 3, 3, colours.w), rect(side + (side < 0 ? 0 : 2), 5 - Math.round(arms * 7), 1, 1, colours.s);
  sprite(2 + Math.round(head[0]), -6 + Math.round(head[1]), HEAD[mood], colours);
}

/* ---------- The usual visit ---------- */

// Seconds, columns and rows: out of the left tower, along the great hall, into the right one, high over the roofs, and down the chimney
const TOUR = [[0, 135, 104], [3, 146, 96], [11, 256, 92], [13, 266, 84], [16, 266, 60], [20, 216, 54], [30, 214, 56], [34, 172, 66], [36, CHIMNEY[0], 74], [38, CHIMNEY[0], 100]];
const INSIDE = [[0, 1.6], [11.4, 14.6]];                    // it cannot be seen while it is in a wall

/** Shares its way with all other ghosts: where it is at a time. */
function tour(time) {
  const next = Math.max(1, TOUR.findIndex(([at]) => at > time)), [from, x0, y0] = TOUR[next - 1], [to, x1, y1] = TOUR[next], way = ramp(time, from, to);
  return [x0 + (x1 - x0) * way, y0 + (y1 - y0) * way];
}

/** Whatever it passes turns cold and green for a moment. In between it takes off its head and plays with it. */
export function paintGhost(p, scene, { time, takes }) {
  const { clock, windows, state } = scene, [x, y] = tour(time), sway = Math.sin(clock * 2.2) * 2, seen = Math.min(...INSIDE.map(([from, to]) => clamp(Math.max(from - time, time - to) * 1.6)), (takes - time) * 1.5);
  for (const pane of windows) {
    const near = clamp(1.5 - Math.hypot(pane.x + 1 - x, (pane.y - y) * 0.8) / 13) * shown(time, takes, 1);
    if (near) p.faded(near * 0.85, () => p.rect(pane.x, pane.y, pane.width, pane.height, mix(EERIE, INK, 0.25 + chance(Math.floor(clock * 7), pane.x) * 0.5)));
  }
  const play = time - 22, tossed = play > 0 && play < 5.4 ? play % 1.8 / 1.8 : 0, calls = time > 17.6 && time < 21, tall = Math.sin(tossed * Math.PI);
  p.within([[-scene.left, -scene.top, scene.width, scene.top + (time > 36 ? CHIMNEY[1] + 1 : 200)]], () => {
    p.glow(Math.round(x), Math.round(y + sway), 24, seen * (0.12 + state.night * 0.14), EERIE);
    p.faded(seen * 0.94, () => paintSpook(p, scene, x, y + sway, {
      right: time < 16 || time > 21 && time < 30, mood: calls ? 'calls' : time > 27.4 && time < 31 ? 'glad' : 'calm',
      head: [Math.sin(tossed * Math.PI * 2) * 4, -tall * 15], arms: calls ? 1 : tossed ? 0.6 + tall * 0.4 : time > 27.4 && time < 31 ? 0.5 + Math.sin(clock * 9) * 0.5 : 0.15,
    }));
  });
  p.origin();
  shout(p, scene, 'BUH!', scene.left + x + 22, scene.top + y - 14, time - 17.6, 3.2, { size: 2 });
  p.origin(scene.left, scene.top);
}

/* ---------- The giant one ---------- */

const RISES = [5, 14], LOOKS = 15, SCREAMS = 20.5, GIGGLES = 27, SHRINKS = 40, ENTERS = 45;   // seconds
const FACE = [210, 50], WIDE = 50;                                                              // between the keep and the next tower there is room for eyes and mouth

const scream = time => ramp(time, SCREAMS, SCREAMS + 0.25) * (1 - ramp(time, SCREAMS + 3.6, SCREAMS + 4.4));
const cold = time => ramp(time, 1, 5) * (1 - ramp(time, ENTERS - 1, ENTERS + 3));

/** Grows behind the castle until it looks over the highest tower: 'sky' is behind the walls, 'castle' before them. */
export function paintPhantom(p, scene, visit, layer) {
  const { time } = visit, { clock, left, top } = scene, up = ramp(time, ...RISES) * (1 - ramp(time, SHRINKS, SHRINKS + 3)), laughs = time > GIGGLES && time < SHRINKS - 4, shakes = laughs ? Math.abs(Math.sin(clock * 6)) * 2 : 0;
  const x = left + FACE[0] + Math.sin(clock * 0.8) * 2 * up, y = top + FACE[1] + (1 - up) * 92 - shakes;
  (layer === 'sky' ? paintShroud : paintGrip)(p, scene, { ...visit, x, y, up, laughs });
}

function paintShroud(p, scene, { time, x, y, up, laughs }) {
  const { clock, top, left, state } = scene, body = mix(PALE, scene.colours.sky1, 0.12), foot = top + 135, size = 0.35 + up * 0.65;
  // Wisps of mist gather from all sides
  range(46, i => {
    const age = (time * 0.17 + i / 46) % 1, away = (1 - age) * (90 + chance(i, 301) * 60), angle = i * 2.4 + age * 3, wx = left + FACE[0] + Math.cos(angle) * away * 1.3, wy = top + 80 + Math.sin(angle) * away * 0.5;
    p.faded(Math.min(age, 1 - age) * 1.6 * (ramp(time, 0, 3) - ramp(time, RISES[1] - 3, RISES[1])), () => puff(p, Math.round(wx), Math.round(wy), 2 + i % 3, i % 2 ? PALE : EERIE));
  });
  if (up < 0.02) return;
  const crown = y - 42 * size, half = WIDE * size;
  p.glow(Math.round(x), Math.round(y), 58, up * (0.1 + state.night * 0.16), EERIE);
  for (let row = 0; crown + row < foot; row++) {
    const h = row / half, wave = Math.sin(row / 8 + clock * 1.7) * 2.2 * clamp(h), wide = Math.round(half * (h < 1 ? Math.sqrt(1 - (1 - h) ** 2) : 1 + (h - 1) * 0.22)), from = Math.round(x + wave) - wide, line = Math.round(crown + row);
    p.faded(clamp((line - scene.clearance(x, half) + 10) / 14) * 0.84, () => p.rect(from, line, wide * 2, 1, body).rect(from, line, Math.min(wide, 3 + row % 2), 1, WHITE).rect(from + wide * 2 - Math.min(wide, 9 + row % 2 * 2), line, Math.min(wide, 9 + row % 2 * 2), 1, MIST));
  }
  paintFeatures(p, scene, time, x, y, up, laughs);
}

function paintFeatures(p, { clock }, time, x, y, up, laughs) {
  const loud = scream(time), look = time > LOOKS && time < SCREAMS ? Math.sin((time - LOOKS) * 1.7) * 3 : 0, cx = Math.round(x), cy = Math.round(y), blinks = clock % 4.3 < 0.25 && !loud;
  p.faded(clamp(up * 3 - 1.6), () => {
    for (const side of [-1, 1]) {
      const ex = cx + side * 8 - 3, tall = Math.round(9 + loud * 4);
      if (laughs || blinks) p.rect(ex, cy - 3, 2, 2, INK).rect(ex + 2, cy - 5, 3, 2, INK).rect(ex + 5, cy - 3, 2, 2, INK);
      else p.rect(ex + 1, cy - tall + 3, 5, tall, INK).rect(ex, cy - tall + 5, 7, tall - 4, INK).rect(Math.round(ex + 2 + look * 0.6), cy - tall + 6, 2, 3, WHITE).dot(ex + 5, cy + 1, MIST);
      if (time > GIGGLES) p.faded(0.8, () => p.rect(cx + side * 14 - 2, cy + 3, 5, 3, CHEEK));
    }
    const gape = Math.round(3 + loud * 15 + (laughs ? 3 + Math.abs(Math.sin(clock * 6)) * 2 : 0)), wide = laughs ? 11 : 7 + Math.round(loud * 6);
    p.rect(cx - (wide >> 1), cy + 7, wide, gape, INK).rect(cx - (wide >> 1) + 1, cy + 6, wide - 2, gape + 2, INK);
    if (loud > 0.5 || laughs) p.rect(cx - 2, cy + 4 + gape, 5, 2, [208, 74, 96]);
  });
}

/** Its hands hold on to the outer towers, with one of them it waves later. In the end it is small again and slips into the chimney. */
function paintGrip(p, scene, { time, up, laughs }) {
  const { clock, left, top } = scene, tone = tinted({ w: WHITE, b: PALE, s: MIST }, colour => mix(colour, scene.colours.sky1, 0.1)), holds = ramp(time, RISES[1] - 3, RISES[1]) * (1 - ramp(time, SHRINKS - 1, SHRINKS + 1));
  for (const side of [-1, 1]) {
    const waves = side > 0 ? ramp(time, 33, 34.5) * (1 - ramp(time, SHRINKS - 2, SHRINKS - 1)) : 0, lift = waves * 44, x = Math.round(left + 200 + side * (72 + waves * (16 + Math.sin(clock * 8) * 6))), y = Math.round(top + 84 + (1 - holds) * 14 - lift - (laughs && !waves ? Math.abs(Math.sin(clock * 6)) : 0));
    p.faded(holds * 0.95, () => {
      // Arm, back of the hand, four fingers that hook over the wall
      if (waves > 0.3) range(26, i => p.rect(Math.round(x - side * (i * 0.5) - 4), y + 8 + i, 9, 1, i % 2 ? tone.b : tone.w));
      p.rect(x - 8, y + 1, 16, 7, tone.b).rect(x - 7, y, 14, 1, tone.w).rect(x - 8, y + 1, 2, 6, tone.w);
      range(4, i => {
        const long = i % 3 ? 9 : 7, fx = x - 8 + i * 4 + (i >> 1), tip = waves > 0.3 ? y - long : y + 8, end = waves > 0.3 ? tip - 1 : tip + long;
        p.rect(fx, tip, 3, long, tone.b).rect(fx + 2, tip, 1, long, tone.s).rect(fx + 1, end, 1, 1, tone.b).rect(fx, tip, 1, long, tone.w);
      });
    });
  }
  const age = time - SCREAMS;
  shout(p, scene, 'BUH!', left + 200, top + 94, age, 4, { size: 5, rim: [38, 76, 96], colour: [226, 255, 244] });
  if (laughs) range(3, i => shout(p, scene, 'HI', left + 176 + i * 34, top + 86 - i % 2 * 9, (time - GIGGLES - i * 0.35) % 1.5, 0.9, { size: 1 }));
  // Bats leave the towers
  if (age > 0 && age < 9) range(18, i => {
    const flown = age * (16 + chance(i, 302) * 14), angle = -Math.PI * (0.08 + chance(i, 303) * 0.84), bx = left + 200 + (chance(i, 304) - 0.5) * 120 + Math.cos(angle) * flown, by = top + 60 + Math.sin(angle) * flown * 0.7 + Math.sin(age * 6 + i) * 3;
    if (by > scene.clearance(bx, 3)) p.sprite(Math.round(bx) - 2, Math.round(by), Math.floor(clock * 8 + i) % 2 ? ['k...k', 'kkkkk', '..k..'] : ['..k..', 'kkkkk', 'k...k'], { k: INK });
  });
  const small = clamp((time - SHRINKS - 2) / (ENTERS - SHRINKS - 2));
  if (small > 0 && small < 1) p.within([[0, 0, scene.width, top + CHIMNEY[1] + 1]], () => {
    const x = left + FACE[0] + (CHIMNEY[0] - FACE[0]) * ramp(small, 0, 0.7), y = top + 58 + Math.sin(ramp(small, 0, 0.7) * Math.PI) * -16 + ramp(small, 0.72, 1) * 46;
    p.glow(Math.round(x), Math.round(y), 22, 0.25, EERIE).faded(0.95, () => paintSpook(p, scene, x, y, { right: false, mood: 'glad', arms: 0.8 }));
  });
  const plop = time - ENTERS;
  if (plop > 0 && plop < 2.5) range(12, i => p.faded(1 - plop / 2.5, () => puff(p, Math.round(left + CHIMNEY[0] + Math.cos(i * 0.52) * plop * 7), Math.round(top + CHIMNEY[1] - 6 - plop * 9 + Math.sin(i * 0.52) * plop * 3), 2, i % 2 ? PALE : EERIE)));
}

/** All windows go out from the bottom to the top, flicker green, and light up again. */
export function haunt(p, scene, { time }) {
  const strength = cold(time), { clock, windows } = scene;
  if (strength) windows.forEach(({ x, y, width, height, index }) => {
    const share = clamp(strength * 2.4 - (142 - y) / 80), flicker = chance(Math.floor(clock * 6), index + y);
    p.faded(share, () => p.rect(x, y, width, height, mix(EERIE, INK, scream(time) > 0.1 ? flicker * 0.3 : 0.45 + flicker * 0.4)));
    if (flicker > 0.6) p.glow(x + 1, y + 2, 7, share * 0.2, EERIE);
  });
}

/** The castle gets a fright: it jumps, loses its hats for a moment and trembles. */
export function scare(p, stage, scene, { time }) {
  const age = time - SCREAMS, jumps = age > 0 && age < 1.1 ? Math.sin(age / 1.1 * Math.PI) : 0, trembles = age > 1.1 ? 1 - ramp(age, 4.5, 6.5) : 0, squash = age > 1.1 ? Math.exp(-(age - 1.1) * 3) * Math.cos((age - 1.1) * 9) : 0;
  const hats = age > 0 && age < 1.8 ? unroof(stage, scene, i => [Math.sin(age * 5 + i) * 1.5, -Math.sin(clamp(age / 1.7) * Math.PI) * (13 + i % 3 * 4)]) : stage;
  bend(p, hats, scene, { rise: jumps * 7, tall: 1 - squash * 0.12 + jumps * 0.05, wide: 1 + squash * 0.06, lean: () => trembles ? (scene.tick % 2 ? 0.6 : -0.6) * trembles : 0 });
}
