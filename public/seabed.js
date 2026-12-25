// A sponge, a star and their neighbours, small scenes in the world below the water line. See depths.js for the place and moments.js for how the scenes take turns.
import { burst, dizzy } from './cast.js';
import { CHEEKY, EDGE, SPONGE, bubbles, dive, floats, jelly, level, soap, sponge, star, turtle, wet } from './depths.js';
import { GLOW, INK, WHITE, chance, clamp, facing, mix, ramp, range, tinted } from './pixels.js';
import { NOTE } from './rooms.js';
import { call, love, room } from './stages.js';

const SQUID = ['.tttt.', 'tttttt', 'tykyky', '.tttt.', '..nn..', '.bbbb.', '.bbbb.'];
const PINK = [255, 140, 206];

/** Stage -> scenes, see `STAGES` in moments.js. */
export const SEABED = {
  depths: {
    jellyfishing: { layer: 'depths', takes: 37, paint: paintJellyfishing, place: room(12) },
    leash: { layer: 'depths', takes: 36, paint: paintLeash, place: room(16) },
    clarinet: { layer: 'depths', takes: 40, paint: paintClarinet, place: room(18) },
    lessons: { layer: 'depths', takes: 38, paint: paintLessons, place: room(18) },
  },
};

/* ---------- Scenes ---------- */

/** They would only like to pet it. Whoever catches one gets an electric shock, and does it again the next day. */
function paintJellyfishing(p, scene, { time, takes }) {
  const { clock, state } = scene, caught = 27, free = 29.6, held = time > caught && time < free, done = time > free, swing = held ? 1 : Math.max(0, Math.sin(time * 1.6)) ** 4;
  const across = at => 196 - Math.sin(at / caught * Math.PI * 2) * 80, high = at => level(scene, 0.5 + Math.sin(at * 0.9) * 0.45), chase = late => {
    const at = Math.min(time, caught) - late, right = across(at + 0.1) > across(at);
    return { x: across(at) - 3 - (late - 1) * 5 * (right ? 1 : -1), y: high(at) + dive(scene, time - late * 0.4, takes) + (done ? Math.abs(Math.sin(clock * 5 + late)) * -2 : 0), right, swims: !held && !done };
  };
  const boy = chase(1.1), friend = chase(2.7), now = Math.min(time, caught), jx = held ? boy.x + (boy.right ? 14 : -7) : across(now) + (done ? (time - free) * 9 : 0), jy = held ? boy.y + 2 : high(now) + 2 + dive(scene, time + 0.6, 99) - (done ? (time - free) * 3 : 0);
  if (jy > EDGE + 3) jelly(p, scene, jx, jy, PINK, 0, 0.5 + state.night * 0.5);
  star(p, scene, friend.x, friend.y, friend);
  const { rect } = sponge(p, scene, boy.x, boy.y, { ...boy, shocked: held, cheers: done }), tone = wet(scene, 0.2, 0.2), rows = Math.round(swing * 4), rim = tone([230, 236, 240]);
  // The net swings, but mostly it comes too late
  rect(8, -1 + rows, 1, 6 - rows, tone([150, 104, 66])), rect(9, -3 + rows, 4, 1, rim), rect(9, -2 + rows, 1, 3, rim), rect(12, -2 + rows, 1, 3, rim), rect(10, 1 + rows, 2, 1, tone([190, 204, 220]));
  if (held) range(8, i => { const beat = Math.floor(clock * 9), angle = i * 0.8 + beat * 0.7, far = 8 + chance(i, beat) * 4; p.line(boy.x + 3 + Math.cos(angle) * 6, boy.y + 4 + Math.sin(angle) * 5, boy.x + 3 + Math.cos(angle) * far, boy.y + 4 + Math.sin(angle) * far * 0.7, i % 2 ? [255, 250, 180] : [150, 220, 255]); });
  bubbles(p, scene, boy.x + 3, boy.y, time - free, 7, 0.25, 7);
  love(p, boy.x + 2, boy.y, time - free - 0.5);
}

const SNAIL = ['.....k.k', '.ccc.a.a', 'cdcdc.aa', 'ccdccaaa', 'aaaaaaaa'];

/** The evening walk. A snail cannot swim, so it travels in a soap bubble, and it says what no snail should say. */
function paintLeash(p, scene, { time, takes }) {
  const { clock, open } = scene, says = 17, way = time / takes, x = 112 + way * 160, y = level(scene, 0.45 + Math.sin(time * 0.5) * 0.35) + dive(scene, time, takes), radius = Math.min(6.4, open / 2 - 2), rests = time > says - 1.4 && time < says + 2.6;
  const sx = x - 17 - (rests ? 1.5 : 0), sy = clamp(y + 5 + Math.sin(clock * 0.9) * 1.6, EDGE + radius + 3, 999);
  facing(p, Math.round(sx - 4), Math.round(sy - 1), 8, true).sprite(0, 0, SNAIL, tinted({ c: [240, 130, 150], d: [150, 90, 190], a: [130, 208, 216], k: INK }, wet(scene, 0.1, 0.35)));
  soap(p, scene, Math.round(sx), Math.round(sy), radius);
  p.line(x - 1, y + 5, sx + radius, sy, wet(scene, 0.1, 0.3)([226, 72, 66]));
  sponge(p, scene, x, y, { right: !rests, swims: !rests });
  call(p, scene, 'MIAU!', sx, sy - radius - 4, time - says, 2.2);
}

/** A sensitive artist looks for a quiet place on the back of a turtle. His neighbours think that is an invitation. */
function paintClarinet(p, scene, { time, takes }) {
  const { clock, left } = scene, upset = 26, dives = 28.4, from = Math.max(-left, 40) - 30, beat = Math.floor(clock * 4) % 2, tone = wet(scene, 0.1, 0.35), angry = time > upset;
  const x = from + (186 - from) * ramp(time, 0, 12) * 0.94 + time * 0.4, y = level(scene, 0.35, 13) + 7 + Math.sin(clock * 0.8) + ramp(time, dives, dives + 3.4) * (scene.deep + 12), shake = angry ? Math.sin(clock * 30) * 0.8 : 0;
  turtle(p, scene, x, y, true);
  const { rect } = floats(p, scene, x + 5 + shake, y - 6, SQUID, tinted({ t: angry ? mix([112, 196, 190], [230, 90, 80], ramp(time, upset, upset + 1.4)) : [112, 196, 190], y: [250, 240, 170], k: INK, n: [84, 164, 164], b: [156, 108, 70] }, tone), { sits: true });
  if (!angry) rect(5, 5 - beat, 4, 1, tone(INK)), rect(9, 5 - beat, 1, 2, tone(GLOW));
  else if (time < dives + 1) p.rect(x + 6, y - 8 - beat, 1, 2, tone([240, 90, 80])).rect(x + 9, y - 9 + beat, 1, 2, tone([240, 90, 80]));
  if (time > 2 && !angry) range(4, i => { const age = (time * 0.32 + i / 4) % 1, row = y - 2 - age * 16; if (row > EDGE + 4) p.faded(clamp(age * 5) * (1 - age), () => p.sprite(Math.round(x + 15 + age * 9 + Math.sin(age * 9) * 2), Math.round(row), NOTE, { n: GLOW })); });
  // They bounce in their bubbles, one on each side and later around him
  const radius = 7, party = ramp(time, 12, 16);
  [[star, 11], [sponge, 9.4]].forEach(([who, begins], i) => {
    const swing = Math.sin(clock * 1.4 + i * Math.PI) * 5 * party, bx = 190 + (i ? 30 : -26) + swing, by = Math.max(EDGE + radius + 2, level(scene, 0.35, 14) + 7 + Math.sin(clock * 2.6 + i * 2) * 2 * party + dive(scene, time - begins, takes - begins, 3, 4));
    if (time < begins) return;
    who(p, scene, bx - 3, by - 4, { right: i === 0, cheers: time < upset + 2, sits: false });
    soap(p, scene, Math.round(bx), Math.round(by), radius);
  });
  bubbles(p, scene, x + 8, y, time - dives - 1, 9, 0.22, 8);
}

const BOAT = ['......ww......w.', '......wggg...w..', 'rrrrrrrrrrrrrrr.', 'rwwwwwwwwwwwwwrr', '.rrrrrrrrrrrrrr.'], WHEEL = ['.k.', 'kwk', '.k.'];

/** A driving lesson. When the teacher gets a fright, she blows herself up, and the car goes with her. */
function paintLessons(p, scene, { time, takes }) {
  const { clock, left, width, deep, open } = scene, fright = 12, bursts = 20, sunk = 22.6, returns = 26.4, start = Math.max(-left, 30) - 26, stop = 178, tone = wet(scene, 0.1, 0.35), most = Math.min(8, (open - 7) / 2), leaves = ramp(time, returns + 2, takes);
  const x = Math.round(start + (stop - start) * clamp(time / fright) + (width - left + 20 - stop) * leaves), size = ramp(time, fright - 0.3, fright + 1.6) * (time < bursts ? 1 : 0), below = ramp(time, bursts, sunk) - ramp(time, returns, returns + 1.8), rolls = time < fright || time > returns;
  const y = Math.round(level(scene, 0.6, 14) + 5 + Math.sin(time * 2.4) * 1.4 * (1 - size) - size * 2 + below * (deep + 8)), high = Math.min(8, Math.max(0, open - 20));
  range(6, i => { const age = (clock * 1.4 + i / 6) % 1; if (rolls) p.faded((1 - age) * 0.7, () => p.rect(x - 2 - age * 14, y + 3 - age * 4, 2, 2, mix(scene.water[0], WHITE, 0.55))); });
  if (scene.state.night > 0.2 || time > returns) p.glow(x + 18, y + 3, 10, 0.5);
  const { sprite } = facing(p, x, y - Math.round(high * size), 16, true);
  sprite(8, -4, SPONGE.slice(0, 4), tinted(CHEEKY, tone)), sprite(0, 0, BOAT, tinted({ r: [214, 66, 56], w: [246, 240, 228], g: [150, 214, 236] }, tone));
  for (const at of [2, 11]) sprite(at, 4, WHEEL, tinted({ k: INK, w: Math.floor(clock * 8) % 2 && rolls ? WHITE : [150, 154, 168] }, tone));
  const flies = time - bursts, radius = 2.4 + (most - 2.4) * size * (0.94 + Math.sin(clock * 9) * 0.06), path = at => [x + 5 + at * 62, level(scene, 0.5, 4) + Math.sin(at * 9) * open * 0.28];
  if (flies < 0 || time > returns) puffer(p, scene, x + 4, y - high * size - radius + 1, radius, tone, size > 0.2);
  else if (flies < 3.4) {
    // Out goes the air
    range(12, i => { const old = flies - i * 0.05; if (old > 0) p.faded(0.7 - i * 0.05, () => p.rect(...path(old), 1 + i % 2, 1 + i % 2, WHITE)); });
    puffer(p, scene, ...path(flies), 2.4 + (most - 2.4) * (1 - flies / 3.4) * 0.6, tone, true);
  }
  burst(p, x + 4, y - 4, flies, [WHITE, [190, 230, 255]], 18, 14, 0.9);
  bubbles(p, scene, x + 8, EDGE + deep, time - sunk + 0.6, 12, 0.24, 9);
  if (time > returns + 0.8 && time < returns + 3) dizzy(p, scene, x + 11, y - 6);
}

/** The teacher, with every fright she gets rounder. (x, y) is her middle. */
function puffer(p, scene, x, y, radius, tone, scared) {
  const [light, body, dark] = [[250, 226, 160], [230, 186, 110], [196, 146, 84]].map(tone), at = Math.round(x), row = Math.round(y), r = Math.round(radius);
  range(r * 2 + 1, dy => { const half = Math.round(Math.sqrt(Math.max(0, radius * radius + radius * 0.6 - (dy - r) ** 2))); p.rect(at - half, row - r + dy, half * 2 + 1, 1, dy < r * 0.7 ? body : dy < r * 1.5 ? light : dark); });
  if (r > 3) range(8, i => p.dot(at + Math.cos(i * 0.785 + 0.4) * (radius + 1.4), row + Math.sin(i * 0.785 + 0.4) * (radius + 1.4), dark));
  // Sailor's cap, eyes and a small mouth
  p.rect(at - 2, row - r - 1, 5, 1, tone(WHITE)).rect(at - 1, row - r - 2, 3, 1, tone([70, 110, 190]));
  p.rect(at - 2, row - 1, 1, scared ? 2 : 1, INK).rect(at + 2, row - 1, 1, scared ? 2 : 1, INK).rect(at, row + 1, 1, scared ? 2 : 1, tone([176, 70, 70]));
}
