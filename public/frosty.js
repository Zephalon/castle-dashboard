// What only happens in the cold: a snowman who does not like to stand around, children who sing with a star, holidays on a floe, and who paints the flowers on the windows. See moments.js for how they take turns.
import { DOORS, WATER } from './castle.js';
import { GOLD, HAIR, RED, STEEL, WOOD, burst, chap, dizzy, guard } from './cast.js';
import { GLOW, INK, WHITE, clamp, facing, mix, ramp, range, tinted } from './pixels.js';
import { calm, errand, free, guest, love, onstage, river, shown, stairs, tune, whole } from './stages.js';
import { COATS } from './village.js';
import { FLOOR } from './watch.js';
import { BANK, mirror, splash } from './water.js';

/** Stage -> scenes, see `STAGES` in moments.js. */
export const FROSTY = {
  terrace: {
    snowman: { takes: 46, paint: paintSnowman, place: free, crowds: true },
    prank: { plane: 'hall', takes: 44, paint: paintPrank, place: whole, crowds: 268 },
    carolers: { takes: 40, paint: paintCarolers, place: free, crowds: true },
  },
  river: {
    floe: { ...river(42, 34), paint: paintFloe },
  },
  towers: {
    frostwork: { plane: 'hall', takes: 40, paint: paintFrostwork, place: calm },
  },
};

const ICE = [190, 226, 255];

/* ---------- Terrace ---------- */

const KIDS = [{ hair: HAIR[1], coat: COATS[0], trousers: [70, 74, 110] }, { hair: HAIR[3], coat: COATS[2], trousers: [84, 70, 104] }], STANDS = 148;
const HAT = ['.kkk.', '.kkk.', 'kkkkk'], ALIVE = [19, 33.4];

/** As soon as the children are gone, he dances. When they come back, he stands there as if nothing had happened, only not quite as before. */
function paintSnowman(p, scene, { time, takes }) {
  const { clock, colours } = scene, dim = scene.dim(0, 0.18), snow = mix(dim(WHITE), colours.snow, 0.4), shade = mix(snow, dim([110, 130, 190]), 0.35), dances = time > ALIVE[0] && time < ALIVE[1], leaves = clamp((time - 39.5) / 5.6);
  const ball = (x, y, radius) => p.blob(Math.round(x), Math.round(y), radius, [snow, snow, shade]);
  const rolled = [0, 1].map(i => clamp((time - i * 1.6) / 5.2)), swing = dances ? Math.sin((time - ALIVE[0]) * 1.5) * 9 : 0, hops = dances ? Math.abs(Math.sin(clock * 5)) * 3 : leaves ? Math.abs(Math.sin(clock * 6)) * 2 : 0;
  const x = Math.round(STANDS + swing - leaves * (STANDS - 106)), base = FLOOR - 1 - Math.round(hops) + (leaves ? stairs(x - 4, 9, 13) : 0), built = [5.4, 7.4, 9.4], spins = dances && time % 5 > 3.6, tilt = dances && !spins ? Math.round(Math.sin(clock * 5)) : 0;
  onstage(p, () => {
    KIDS.forEach((look, i) => {
      // They roll the balls along, put one onto the other, go home, and one of them has forgotten something
      const first = guest(time, i * 1.6 - 0.4, 18 - i, STANDS - 13 + i * 24, false, 9), again = guest(time, 33 + i * 0.7, takes + (leaves ? 0 : 9), STANDS - 16 - i * 7, false, 13), who = time < 20 ? first : again, works = time < 20 && !first.walks && time < 14.5, amazed = time > 35.4 && !leaves;
      if (!who.here) return;
      const wx = leaves ? Math.round(x + (i ? 8 : -9)) : who.x;
      if (leaves && wx < 109) return;
      chap(p, scene, leaves ? { x: wx, down: stairs(wx, 6, 8), right: false, walks: true } : { ...who, right: who.walks ? who.right : time < 20 ? i === 0 : true }, { ...look, cheers: works && Math.floor(clock * 4 + i) % 2 === 0 || amazed && Math.floor(clock * 3) % 2 === 0, lift: amazed ? Math.round(Math.abs(Math.sin(clock * 6 + i)) * 2) : 0 });
      if (!i && rolled[0] < 1 && who.walks) ball(who.x + 9, FLOOR - 4 + who.down, 2 + Math.round(rolled[0] * 2));
    });
    if (time > built[0] - 0.6) {
      const parts = [[4, -4, 0], [3, -10, 1], [2, -15, 2]];
      parts.forEach(([radius, up, i]) => {
        const falls = clamp((time - built[i] + 0.6) / 0.6);
        if (time < built[i] - 0.6) return;
        p.faded(falls * 3, () => ball(x + (i === 2 ? tilt * 2 : i * tilt), base + up - (1 - falls) * 9, radius));
      });
    }
    if (time < 10.4) return;
    const look = spins ? [-1, 0, 1, 9][Math.floor(clock * 8) % 4] : dances ? Math.sign(Math.round(swing / 4)) : leaves ? -1 : 0, hx = x + tilt * 2, awake = time > ALIVE[0] - 1.6, wink = time > 36.6 && time < 37.4, off = time > ALIVE[1] && time < 39.5;
    // Eyes, a carrot, buttons, scarf and hat
    if (look !== 9) {
      p.dot(hx - 1 + look, base - 16, INK).dot(hx + 1 + look, base - 16, wink ? shade : INK).rect(look < 0 ? hx - 4 : hx + (look || 0), base - 15, look ? 3 : 2, 1, dim([240, 140, 60]));
      if (time > 12) p.dot(x + tilt + look, base - 11, INK).dot(x + tilt + look, base - 9, INK);
    }
    if (time > 11.6) p.rect(hx - 2, base - 13, 5, 1, dim(RED)).rect(hx - 3 - tilt, base - 12, 1, 3, dim(RED));
    if (time > 11) p.sprite(off ? hx + 6 : hx - 2, off ? base - 13 : base - 20 - (dances ? Math.round(hops / 2) : 0), HAT, { k: dim([48, 44, 60]) });
    // Arms: at first two twigs, later whatever the music asks for
    const wood = dim(WOOD), wave = dances ? Math.round(Math.sin(clock * 5) * 3) : off ? -2 : leaves ? 2 : 0;
    if (time > 12.6) p.line(x - 3 + tilt, base - 10, x - 7 + tilt, base - 12 + wave, wood).line(x + 3 + tilt, base - 10, x + 7 + tilt, base - 12 - wave, wood);
    if (awake && !dances && time < ALIVE[0]) p.glow(hx, base - 15, 6, 0.3, ICE);
  });
  if (dances) {
    tune(p, scene, x + 9, base - 16, 2, 3);
    range(12, i => { const age = (clock * 0.9 + i / 12) % 1; p.faded(1 - age, () => p.dot(x + Math.cos(i * 2.4 + clock) * (5 + age * 9), base - 3 - age * 14, i % 2 ? WHITE : ICE)); });
  }
  love(p, x + 2, base - 22, time - 40.4);
}

const POST = 246, BALLS = [[9, 9.8], [17, 17.8], [36.4, 37.4]], TWIGS = [225, 137];

/** The snowman beside the gate has been standing there all winter. Twice it goes well, the third time the guard is faster, and the last ball is still to come. */
function paintPrank(p, scene, { time, takes }) {
  const { clock, colours } = scene, dim = scene.dim(), snow = colours.snow, wood = dim(WOOD), door = DOORS[1] - 2, [bx, by] = TWIGS;
  // He goes to his post, turns around too late, has a close look, comes back once more and then goes in
  const { x: gx, walks: moves, right: ahead } = errand(time, [[1, door], [5, POST], [20.4, POST], [22.4, 233], [25.4, 233], [27.4, POST], [30.4, POST], [31.6, 234], [34.4, 234], [38.6, door]]);
  const turned = time > 10.4 && time < 13 || time > 18.2 && time < 25.4 || time > 29.6 && time < 34.4 || time > 37.7, right = moves ? ahead : !turned, hit = BALLS.findLast(([, lands]) => time >= lands), age = hit ? time - hit[1] : 9, bare = age < (hit === BALLS[2] ? 9 : 1.2), open = clamp(1.3 - Math.abs(time - 1)) + clamp(1.4 - Math.abs(time - 38.8));
  if (open > 0) p.rect(door, 131, Math.max(1, Math.round(clamp(open) * 5)), 11, mix(GLOW, colours.shade, 0.35));
  if (time > 0.8 && time < 39) p.faded(clamp(Math.min(time - 0.8, 39 - time) * 4), () => guard(p, scene, { x: gx, right, walks: moves }, { bare, hop: age < 0.4 ? 2 : 0 }));
  if (bare && age < 4) { const fall = Math.min(1, age * 1.6); p.rect(gx + 5 + fall * 3, Math.round(FLOOR - 8 + fall * fall * 6 - Math.sin(fall * Math.PI) * 4), 4, 2, dim(STEEL)); }
  if (age < 2.2) dizzy(p, scene, gx + 2, FLOOR - 10);
  // Whenever nobody looks, the snowman is somebody else
  const watched = turned && !(time > 34.4), caught = time > 29.4 && time < 34.4, raises = BALLS.some(([from]) => time > from - 2 && time < from) || caught && time < 31.8, eyes = !watched && time > 6.6 && time < takes - 2, giggles = !watched && time > 13 && time < 15 || time > 25.6 && time < 27.6 || time > 38 && time < takes - 2, bob = giggles && Math.floor(clock * 7) % 2 ? 1 : 0;
  if (eyes) p.rect(bx + 2, by - 2, 4, 1, snow).dot(bx + 3, by - 2, INK).dot(bx + 5, by - 2, INK);
  p.line(bx, by + 1, bx - 3, by - (giggles ? 3 - bob : 0), wood).line(bx + 5, by + 1, bx + 8, raises ? by - 5 : by - (giggles ? 2 + bob : 0), wood);
  if (raises) p.rect(bx + 8, by - 8, 3, 3, snow).dot(bx + 8, by - 8, WHITE);
  if (giggles) p.dot(bx + 5, by - 1, dim([240, 110, 130])).dot(bx + 1, by - 1, dim([240, 110, 130]));
  for (const [from, lands] of BALLS) {
    const flight = (time - from) / (lands - from), goal = from === 36.4 ? gx + 2 : POST + 2, burst = (time - lands) * 2;
    if (flight > 0 && flight < 1) p.rect(bx + 9 + (goal - bx - 9) * flight, by - 8 + flight * 3 - Math.sin(flight * Math.PI) * 6, 3, 3, snow);
    if (burst > 0 && burst < 1) p.faded(1 - burst, () => range(10, i => p.dot(goal + (i - 4.5) * (0.4 + burst), FLOOR - 7 - Math.sin(burst * 2.4) * (3 + i % 3), snow)));
  }
  // The guard takes the ball out of his hand and puts it where it belongs
  if (caught && time > 31.8) {
    const goes = clamp((time - 32.2) / 0.5);
    p.rect(bx + 9 - goes * 6, by - 6 + goes * 2, 3, 3, snow).rect(gx - 1, FLOOR - 5, 2, 1, dim([66, 92, 176]));
    if (goes === 1) p.rect(bx + 1, by - 4, 5, 3, snow), range(6, i => p.faded(clamp(33.6 - time), () => p.dot(bx + 3 + (i - 2.5) * 2, by - 5 - Math.sin((time - 32.7) * 3) * 3, snow)));
  }
}

const CROWNS = [['y.y.y', 'yyyyy'], ['yyyyy', '.rrr.'], ['.y.y.', 'yyyyy']], KINGS = [{ hair: HAIR[3], coat: RED, trousers: RED }, { hair: HAIR[2], coat: [58, 104, 184], trousers: [58, 104, 184] }, { hair: HAIR[0], coat: [96, 150, 84], trousers: [96, 150, 84] }];
const DOG = [['.hh.....', 'hhhh..dd', '.dddddkd', '.dddddd.', '.d..d...'], ['.hh.....', 'hhhh..dd', '.dddddkd', '.dddddd.', '..dd....']];

/** At the turn of the year three small kings go from door to door. They had no camel, so the dog had to help out. */
function paintCarolers(p, scene, { time, takes }) {
  const { clock } = scene, dim = scene.dim(0, 0.35), sings = time > 9 && time < 22, gifts = time > 23.4;
  onstage(p, () => {
    KINGS.forEach((look, i) => {
      const who = guest(time, i * 1.1, takes - 1 - (2 - i) * 1.1, 164 - i * 11, false, 8, 6, 12), mouth = sings && Math.floor(clock * 3 + i) % 2;
      if (!who.here) return;
      const facesRight = who.walks ? who.right : true, y = FLOOR - 7 + who.down;
      chap(p, scene, { ...who, right: facesRight }, { ...look, cheers: gifts && !who.walks && time < 29 && Math.floor(clock * 3 + i) % 2 === 0 });
      const { sprite, rect } = facing(p, who.x, y, 5, facesRight);
      sprite(0, -2, CROWNS[i], tinted({ y: GOLD, r: [226, 226, 236] }, dim)), rect(-1, 3, 1, 4, dim(mix(look.coat, INK, 0.25)));
      if (mouth) rect(4, 2, 1, 1, dim([120, 40, 50]));
      if (gifts && !(who.walks && who.right)) rect(4, 4, 3, 3, dim([196, 160, 104])), rect(4, 3, 1, 1, [255, 160, 180]), rect(6, 3, 1, 1, GLOW);
      if (i) return;
      // The star turns on its pole
      const sx = facesRight ? who.x + 6 : who.x - 2, sy = y - 13, turn = Math.floor(clock * 2.5) % 2;
      p.rect(sx, sy + 3, 1, 14, dim(WOOD)).glow(sx, sy, 18, 0.55 + Math.sin(clock * 4) * 0.08);
      p.sprite(sx - 3, sy - 3, turn ? ['...y...', '..yyy..', '.yywyy.', 'yywwwyy', '.yywyy.', '..yyy..', '...y...'] : ['y..y..y', '.yyyyy.', '.ywwwy.', 'yywwwyy', '.ywwwy.', '.yyyyy.', 'y..y..y'], { y: [255, 214, 92], w: [255, 250, 220] });
    });
    const dog = guest(time, 3.6, takes, 129, false, 8, 8, 5);
    if (dog.here) facing(p, dog.x, FLOOR - 5 + dog.down, 8, dog.walks ? dog.right : true).sprite(0, 0, DOG[dog.walks ? Math.floor(clock * 6) % 2 : 0], tinted({ d: [226, 184, 122], h: [196, 150, 96], k: INK }, dim));
    // The cook has kept something for them
    const cook = guest(time, 20.4, 28.6, 175, true, 26);
    const comes = clamp((time - 20.4) / 1.6) - clamp((time - 27.4) / 1.6), cx = Math.round(190 - comes * 16);
    if (comes > 0) p.faded(comes * 4, () => { chap(p, scene, { x: cx, right: cook.walks && time > 27, walks: comes < 1 }, { hair: [246, 246, 250], coat: [240, 238, 232], trousers: [120, 124, 150] }); p.rect(cx, FLOOR - 10, 4, 3, dim(WHITE)); if (time < 24) p.rect(cx - 4, FLOOR - 4, 4, 2, dim([210, 150, 90])).rect(cx - 4, FLOOR - 5, 4, 1, GLOW); });
  });
  if (sings) tune(p, scene, 160, FLOOR - 15, -2, 3), tune(p, scene, 142, FLOOR - 13, 2, 2);
  love(p, 168, FLOOR - 13, time - 25.4);
}

/* ---------- River ---------- */

const BEAR = ['.w.w......', 'wwwww.....', 'gwgww.....', 'kwwwwwww..', '.wwwwwwwww', '..wwsssww.', '..wwwwwwww'], CUB = [['w.w....', 'wwww...', 'kwwwww.', '.wwwww.', '.w..w..'], ['w.w....', 'wwww...', 'kwwwww.', '.wwwww.', '..ww...']];

/** For a polar bear this is high summer. There is ice cream, and somebody who cannot jump into the water often enough. */
function paintFloe(p, scene, { turn, x: start, time, takes }) {
  const { top, clock, state, colours } = scene, right = turn % 2 === 0, dim = scene.dim(0.4, 0.12), frozen = state.frost > 1, line = top + WATER + BANK, up = shown(time, takes, 2.4), drift = frozen ? 0 : time * 0.16 - 3, x = Math.round(start + 5 + (right ? drift : -drift)), bob = !frozen && Math.sin(clock * 1.1) > 0.4 ? 1 : 0, y = line - 1 + bob;
  const white = tinted({ w: [250, 246, 232], s: [214, 214, 220], g: INK, k: INK }, dim), dives = [[8, 10], [17, 19], [26, 28]], dive = dives.find(([from, to]) => time > from && time < to + 1.6);
  p.faded(clamp(up * 1.6), () => {
    p.rect(x - 1, y, 28, 1, colours.snow).rect(x - 2, y + 1, 30, 1, colours.snow).rect(x, y + 2, 25, 1, colours.ice);
    const { sprite, rect, at } = facing(p, x, y - 7, 26, right);
    // A deck chair, sunglasses, a parasol
    rect(2, 6, 10, 1, dim([226, 96, 86])), rect(11, 3, 1, 4, dim([226, 96, 86])), rect(3, 7, 1, 1, dim(WOOD)), rect(10, 7, 1, 1, dim(WOOD));
    sprite(1, 0, BEAR, white), rect(1, 2, 4, 1, dim([40, 44, 70]));
    rect(12, -8, 1, 15, dim(WOOD)), [2, 5, 7].forEach((half, row) => range(half * 2 + 1, n => rect(12 - half + n, -11 + row, 1, 1, dim((n + row) >> 1 & 1 ? [250, 214, 98] : WHITE))));
    const licks = Math.floor(clock * 0.7) % 3 === 0 ? 1 : 0;
    rect(-1, 4 - licks, 1, 2, dim([214, 160, 98])), rect(-2, 2 - licks, 3, 2, dim([255, 160, 196])), rect(-1, 1 - licks, 1, 1, dim([255, 160, 196]));
    // The cub runs up, jumps, and climbs out again
    if (!dive || time < dive[0] + 0.9 || time > dive[1]) {
      const run = dive ? clamp((time - dive[0]) / 0.9) : 0, back = dive && time > dive[1] ? clamp((time - dive[1]) / 1.6) : 0, cx = back ? 24 - back * 7 : 17 + run * 14, hop = run ? Math.sin(run * Math.PI * 0.8) * 7 - run * 3 : back ? 0 : Math.abs(Math.sin(clock * 3)) * 1.4, shakes = back > 0.4 && Math.floor(clock * 14) % 2 ? 1 : 0, rows = CUB[Math.floor(clock * (run || back ? 8 : 2)) % 2];
      sprite(Math.round(cx) + shakes, Math.round(2 - hop + (back ? (1 - Math.min(1, back * 3)) * 5 : 0)), run || !back ? rows.map(row => [...row].reverse().join('')) : rows, white);
      if (back > 0.4) range(8, i => p.faded(0.9, () => rect(cx + 3 + (i - 3.5) * 1.8 + shakes, 1 - (i * 3 + Math.floor(clock * 9)) % 7, 1, 1, scene.steam(1))));
    } else if (!frozen) p.sprite(at(28, 3), line - 1, ['w.w', 'www'], white);
    if (!frozen) mirror(p, x - 2, y + 3, 31, 5, clock);
  });
  for (const [from] of dives) splash(p, scene, right ? x + 31 : x - 5, line, time - from - 0.8, 1.5);
  if (!frozen) tune(p, scene, right ? x + 14 : x + 12, y - 20, 1.4, 2);
}

/* ---------- Windows ---------- */

const FROST = ['..b..', '.bbb.', '..b..', '.k.k.'], STAR = range(6, i => i * Math.PI / 3), CENTRE = [173, 112], PANES = 13;

/** One arm of the great crystal, from its middle outwards. */
const ARM = [...range(15, i => [i, 0]), ...[[4, 3], [8, 5], [11, 3]].flatMap(([from, long]) => range(long, i => [[from + (i + 1) * 0.6, i + 1], [from + (i + 1) * 0.6, -i - 1]]).flat())];

/** Somebody very small with a very fine brush. At last all the flowers grow together. */
function paintFrostwork(p, scene, { time, takes }) {
  const { clock, windows } = scene, dim = scene.dim(0, 0.65), panes = windows.filter(({ id, y, width }) => id === 'dashboard' && y > 113 && y < 134 && width === 3).sort((a, b) => a.y - b.y || (a.y < 120 ? a.x - b.x : b.x - a.x)).slice(0, PANES * 2), begins = 2.4, pace = 0.72, goal = begins + panes.length * pace, melts = 1 - ramp(time, takes - 5.5, takes - 1), glitters = (x, y, i) => Math.floor(clock * 4 + i * 1.7) % 6 === 0 && p.dot(x, y, WHITE);
  if (!panes.length) return;
  panes.forEach(({ x, y }, i) => {
    const grown = clamp((time - begins - i * pace) / 1.5) * melts;
    if (grown) p.faded(grown, () => p.faded(0.55, () => p.rect(x, y, 3, 5, dim([110, 164, 226]))).sprite(x, y, i % 2 ? ['w.w', '.w.', 'www', '.w.', 'w.w'] : ['.w.', 'www', '.w.', 'w.w', '.w.'], { w: dim(ICE) }).glow(x + 1, y + 2, 7, 0.22 * grown, [120, 180, 255]));
    if (grown > 0.6) glitters(x + 1, y + i % 5, i);
  });
  // One large crystal over all of them
  const [cx, cy] = CENTRE, great = ramp(time, goal + 0.6, goal + 5) * melts, spin = 0.12 + (1 - melts) * 0.5;
  if (great) {
    p.glow(cx, cy, 24, great * 0.35, [130, 190, 255]);
    STAR.forEach((angle, k) => ARM.forEach(([along, aside], i) => {
      if (along > great * 15) return;
      const a = angle + spin, x = cx + Math.cos(a) * along - Math.sin(a) * aside, y = cy + Math.sin(a) * along + Math.cos(a) * aside;
      p.faded(melts, () => p.dot(x, y, along > great * 15 - 1.5 || Math.floor(clock * 5 + i + k * 3) % 11 === 0 ? WHITE : dim(ICE)));
    }));
  }
  burst(p, cx, cy, time - takes + 4.6, [WHITE, ICE, [150, 200, 255]], 30, 26, 3);
  // From pane to pane, and then he admires his work
  const at = clamp((time - begins) / pace, 0, panes.length - 1), now = panes[Math.floor(at)], next = panes[Math.min(panes.length - 1, Math.floor(at) + 1)], slide = ramp(at % 1, 0.5, 1), done = ramp(time, goal, goal + 1.6), gone = ramp(time, takes - 5, takes - 2.6), enters = 1 - ramp(time, 0, begins);
  const fx = (now.x + (next.x - now.x) * slide - 5) * (1 - done) + (cx + 21) * done + gone * 50 - enters * 40, fy = (now.y + (next.y - now.y) * slide) * (1 - done) + (cy - 12) * done + Math.sin(clock * 3) * 1.5 - gone * 44 - enters * 26;
  p.faded(1 - gone, () => {
    const { sprite, rect } = facing(p, Math.round(fx), Math.round(fy), 5, !done || gone > 0), flap = Math.floor(clock * 9) % 2;
    p.glow(Math.round(fx) + 2, Math.round(fy) + 1, 11, 0.45, [150, 205, 255]);
    sprite(0, 0, FROST, { b: dim([120, 178, 240]), k: dim([70, 110, 190]) }), rect(1, -2, 3, 2, dim([236, 224, 226])), rect(1, -3, 3, 1, WHITE), rect(2, -5, 1, 2, WHITE), rect(-2, flap, 2, 2, [220, 240, 255]);
    if (!done) rect(4, 1 + flap, 3, 1, dim(WOOD)), rect(7, 1 + flap, 1, 1, WHITE);
    range(5, i => { const age = (clock * 1.1 + i / 5) % 1; p.faded(1 - age, () => p.dot(fx + 2 + Math.sin(i * 3 + clock) * 4, fy + 4 + age * 10, i % 2 ? WHITE : ICE)); });
  });
}
