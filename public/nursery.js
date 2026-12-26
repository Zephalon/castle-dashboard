// Tales for bedtime: a golden goose nobody can let go of, a pea below eight mattresses, brownies who work while everybody sleeps, the sandman, and who looks after the stars. See moments.js for how they take turns.
import { DOORS, TERRACE } from './castle.js';
import { GOLD, HAIR, RED, STEEL, WOOD, chap, queen } from './cast.js';
import { GLOW, INK, WHITE, chance, clamp, facing, mix, ramp, range, tinted } from './pixels.js';
import { calm, free, guest, love, onstage, shown, sky, stairs, tune, whole } from './stages.js';
import { SKIN } from './village.js';
import { FLOOR } from './watch.js';
import { glide, sparkle } from './wonders.js';

/** Stage -> scenes, see `STAGES` in moments.js. */
export const NURSERY = {
  terrace: {
    goose: { takes: 40, paint: paintGoose, place: whole, crowds: true },
    pea: { takes: 46, paint: paintPea, place: free, crowds: true },
    brownies: { takes: 42, paint: paintBrownies, place: free, crowds: true },
  },
  towers: {
    starkeeper: { plane: 'hall', takes: 42, paint: paintStarkeeper, place: calm },
  },
  sky: {
    sandman: { layer: 'sky', takes: 36, paint: paintSandman, place: sky },
  },
};

/* ---------- Terrace ---------- */

const GOOSE = [['..yy...', '..yko..', '..yy...', 'y.yyyy.', 'yyyyyy.', '.yyyy..'], ['..yy...', '..yko..', '..yy...', 'yyyyyy.', '.yyyyyy', '.yyyy..']];
// Who sticks: the lad who found her, then whoever could not keep their hands off, and at which column they stood before
const STUCK = [
  { look: { hair: HAIR[3], coat: [92, 142, 88] } },
  { look: { hair: HAIR[1], coat: [226, 120, 160], trousers: [226, 120, 160] } },
  { look: { hair: HAIR[0], coat: [70, 116, 176], trousers: [70, 116, 176] } },
  { look: { hair: [214, 210, 206], coat: [46, 42, 58], trousers: [46, 42, 58] }, waits: 152 },
  { look: { hair: [246, 246, 250], coat: [240, 238, 232], trousers: [120, 124, 150] }, waits: 176 },
  { look: { hair: STEEL, coat: [66, 92, 176], trousers: [60, 70, 120] }, waits: 206 },
  { look: { hair: GOLD, coat: RED, trousers: [240, 236, 226] }, waits: 230 },
];

/** Whoever touches the golden goose cannot let go again, and neither can whoever tries to help. In the end even the king hops along. */
function paintGoose(p, scene, { time, takes }) {
  const { clock } = scene, dim = scene.dim(0, 0.35), apart = 7, lead = TERRACE.left - 4 + time * 6.6;
  onstage(p, () => STUCK.forEach(({ look, waits }, i) => {
    const tail = lead - i * apart, begins = waits && (waits + i * apart - TERRACE.left + 4) / 6.6, waiting = waits !== undefined && tail < waits, age = waiting ? 0 : waits ? time - begins : time;
    if (waiting) {
      // They come out of the castle to have a look
      const out = clamp((time - 2 - i * 0.7) / 4), door = DOORS[waits > 200 ? 1 : 0] - 2;
      if (out) p.faded(out * 6, () => chap(p, scene, { x: door + (waits - door) * out, right: out < 1 ? waits > door : false, walks: out < 1 }, { ...look, aims: tail > waits - 22 ? 0 : undefined }));
      return;
    }
    const x = Math.round(tail), hop = Math.abs(Math.sin(clock * 5 + i * 0.9)) * 2, tugs = age < 2 && waits ? Math.floor(clock * 14) % 2 : 0;
    if (x > TERRACE.right) return;
    const down = stairs(x, 6, 9);
    chap(p, scene, { x: x - tugs, down, right: true, walks: true }, { ...look, lift: Math.round(hop) });
    if (i) p.rect(x + 5 - tugs, FLOOR - 4 + down - Math.round(hop), 3, 1, dim(look.coat));
    else {
      const gy = Math.round(FLOOR - 9 + down - hop);
      p.glow(x + 8, gy + 3, 13, 0.42 + Math.sin(clock * 3) * 0.08, [255, 214, 90]);
      p.sprite(x + 4, gy, GOOSE[Math.floor(clock * 6) % 2], tinted({ y: [255, 212, 74], k: INK, o: [240, 140, 50] }, scene.dim(0, 0.7)));
      range(4, n => p.faded(clamp(Math.sin(clock * 5 + n * 2)), () => p.dot(x + 4 + n * 3, gy - 2 + n % 2 * 4, WHITE)));
    }
  }));
  // The princess has never laughed before
  const seen = shown(time - 15, takes - 17, 1);
  if (time > 15 && seen > 0) p.faded(seen, () => p.rect(218, 115, 3, 5, GLOW).sprite(218, 115 - (Math.floor(clock * 5) % 2), ['yhy', 'hfh', 'hfh', 'hvh', 'vvv'], tinted({ y: GOLD, h: [236, 200, 110], f: SKIN, v: [150, 98, 168] }, dim)));
  love(p, 217, 110, time - 21), love(p, 221, 110, time - 23.5), love(p, 218, 110, time - 26);
}

const MATTRESSES = [[214, 96, 110], [98, 150, 214], [240, 196, 96], [126, 184, 124], [178, 126, 206], [236, 146, 96], [112, 196, 200], [240, 170, 200]], BED = { x: 128, wide: 26, tall: 3 };
const LIES = [['...............', 'hff.nnnnnnn....', 'hffnnnnnnnnnnnf'], ['....nn.........', 'hffnnnnnnn.....', 'hff.nnnnnnnnnnf']], MOUSE = [['.g..', 'gggk', 't.g.'], ['.g..', 'gggk', 'tg.g']], PEA = [150, 226, 84];

/** Eight mattresses, and she still feels it. Sleep only comes when somebody small is hungry. */
function paintPea(p, scene, { time, takes }) {
  const { clock } = scene, dim = scene.dim(0, 0.3), { x: left, wide, tall } = BED, falls = i => 7.2 + i * 0.95, fades = 1 - ramp(time, takes - 2.4, takes - 0.4), climbs = ramp(time, 17.6, 21), stolen = 32, sinks = time > stolen ? 1 : 0, bed = FLOOR - 1 + sinks, sleeps = time > stolen + 1;
  const glint = (x, y) => p.glow(x + 1, y + 1, 8, 0.5, PEA).rect(x, y, 2, 2, PEA);
  p.faded(fades, () => {
    if (time > 3.4 && time < stolen) glint(left + 12, bed - 1);
    range(8, i => {
      const age = time - falls(i), drop = Math.max(0, 1 - age / 0.5), squash = age > 0.5 && age < 0.75 ? 1 : 0;
      if (age < 0) return;
      const y = Math.round(bed - (i + 1) * tall - drop ** 1.5 * 70), tone = MATTRESSES[i], bulge = time > 9 && !sinks && Math.floor(clock * 0.8 + i * 0.3) % 5 === 0 ? 1 : 0;
      p.faded(1 - drop * 0.6, () => p.rect(left - (i % 2) - squash, y, wide + i % 3 + squash * 2, tall, dim(tone)).rect(left - (i % 2) - squash, y, wide + i % 3 + squash * 2, 1, dim(mix(tone, WHITE, 0.45))).rect(left + 3 + bulge, y + 2, wide - 8, 1, dim(mix(tone, INK, 0.18))));
    });
    // A ladder, it is quite high up there
    const top = bed - 8 * tall, stands = ramp(time, 15.6, 16.6) * (1 - ramp(time, 22, 23));
    if (stands) range(Math.round((FLOOR - top) * stands), i => p.dot(left + wide + 3, FLOOR - 1 - i, dim(WOOD)).dot(left + wide + 6, FLOOR - 1 - i, dim(WOOD)).rect(left + wide + 3, FLOOR - 1 - i, i % 3 ? 1 : 4, 1, dim(WOOD)));
    if (climbs === 1) {
      // Tosses and turns until there is peace at last
      const turns = sleeps ? 0 : Math.floor(clock * 1.7) % 2, x = left + 5 + (turns ? 1 : 0);
      p.sprite(x, top - 3 - (turns ? 1 : 0), LIES[turns], tinted({ h: [206, 98, 48], f: SKIN, n: [250, 236, 244] }, dim));
      p.rect(x - 2, top - 1, 5, 1, dim(WHITE));
      if (!sleeps) range(3, i => p.faded(clamp(Math.sin(clock * 6 + i * 2)), () => p.rect(x + 1 + (i - 1) * 4, top - 7 + Math.abs(i - 1), 1, 2, dim(GOLD))));
      else range(3, i => { const age = (clock * 0.35 + i / 3) % 1; p.faded((1 - age) * clamp(age * 6), () => p.sprite(Math.round(x + 2 + age * 9), Math.round(top - 5 - age * 13), ['zzz', '.z.', 'zzz'], { z: dim([210, 220, 255]) })); });
    }
  });
  onstage(p, () => {
    // The queen brings the pea, the princess comes for the night
    const mother = guest(time, 0, 8.4, 134, false, 9), girl = guest(time, 12.4, 99, left + wide + 3, false, 8.5);
    if (mother.here) {
      queen(p, scene, mother);
      if (time < 3.4) glint(mother.x + 5, FLOOR - 4 + mother.down);
    }
    if (girl.here && climbs < 1 && time < 22) chap(p, scene, { ...girl, walks: girl.walks || climbs > 0 }, { hair: HAIR[1], coat: [250, 236, 244], trousers: [250, 236, 244], lift: Math.round(climbs * 8 * tall) });
    // And then there is a mouse
    const comes = clamp((time - 26.5) / 4.6), runs = Math.max(0, time - stolen - 0.4) * 11, mx = Math.round(170 - comes * (170 - left - wide + 1) + runs), seen = clamp((time - 26.5) * 2) * clamp((172 - mx) / 5);
    if (seen > 0) p.faded(seen, () => {
      facing(p, mx, FLOOR - 3, 4, runs > 0).sprite(0, 0, MOUSE[runs || comes < 1 ? Math.floor(clock * 9) % 2 : 0], tinted({ g: [168, 160, 176], k: INK, t: [226, 160, 170] }, dim));
      if (time >= stolen) glint(mx + (runs > 0 ? 4 : -2), FLOOR - 3);
    });
  });
  love(p, 170, FLOOR - 7, time - stolen - 2.6);
}

const WAKES = [[14, 19.4], [27, 31.6]], BROWNIE = [['..rr.', '.rrr.', '.fff.', 'cccc.', 'cccc.', '.k.k.'], ['..rr.', '.rrr.', '.fff.', 'cccc.', 'cccc.', '..kk.']], CAPS = [RED, [92, 142, 200], [150, 190, 80], [240, 170, 70]];

/** Nobody has ever seen who tidies up at night. When a light goes on, there are only garden gnomes. */
function paintBrownies(p, scene, { time, takes }) {
  const { clock, windows } = scene, dim = scene.dim(0, 0.32), awake = WAKES.some(([from, to]) => time > from && time < to), pane = windows.reduce((best, w) => Math.hypot(w.x - 150, w.y - 118) < Math.hypot(best.x - 150, best.y - 118) ? w : best);
  const lit = Math.max(...WAKES.map(([from, to]) => ramp(time, from - 0.3, from) - ramp(time, to, to + 0.4))), beat = Math.floor(clock * 8) % 2, busy = time - WAKES.reduce((sum, [from, to]) => sum + clamp((time - from) / (to - from)) * (to - from), 0);
  onstage(p, () => {
    // The floor shines wherever they have been
    const clean = clamp((busy - 5) / 22) * 52;
    range(9, i => { const at = 116 + i * 6; if (at - 116 < clean) p.faded(clamp(Math.sin(clock * 2.4 + i * 1.9)) * shown(time, takes, 2), () => p.rect(at, FLOOR - 1, 3, 1, WHITE).dot(at + 1, FLOOR - 3, GLOW)); });
    CAPS.forEach((cap, i) => {
      const goal = [120, 133, 147, 160][i], who = guest(time, i * 0.6, takes - i * 0.6, goal, false, 13, 5, 6), works = !who.walks && !awake, sweeps = i === 0 && works ? Math.sin(busy * 1.1) * 9 + 6 : 0, x = Math.round(who.x + sweeps), y = FLOOR - 6 + who.down;
      if (!who.here) return;
      const { sprite, rect } = facing(p, x, y - (works && beat ? 1 : 0), 5, who.walks ? who.right : i !== 3);
      // As stiff as if they were made of clay
      sprite(0, 0, BROWNIE[!awake && (who.walks || works) ? beat : 0], tinted({ r: awake ? mix(cap, [214, 190, 170], 0.25) : cap, f: awake ? [226, 176, 146] : SKIN, c: [[112, 92, 140], [140, 104, 72], [76, 116, 112], [150, 88, 84]][i], k: INK }, dim)), rect(1, 3, 2, 1, dim(WHITE));
      if (awake) return void (i === 1 ? (p.line(x + 5, y + 3, x + 9, y - 3, dim(WOOD)), p.rect(x + 9, y - 3, 1, 6, dim(WHITE))) : i === 2 ? rect(4, 2, 2, 3, dim([232, 224, 210])) : rect(4, 1, 1, 5, dim(WOOD)));
      if (!works) return;
      if (i === 0) rect(5, -1 + beat, 1, 7 - beat, dim(WOOD)), rect(4, 5, 3, 2, dim([226, 190, 110])), range(3, n => p.faded(0.6, () => rect(7 + n * 2, 4 - (n + beat) % 3, 1, 1, dim([210, 200, 190]))));
      if (i === 1) rect(4, 3 + beat, 3, 1, dim([214, 170, 110])), rect(6, 5, 4, 2, dim([140, 74, 60])), rect(7, 3 - beat, 1, 2, dim(STEEL)), beat && rect(8, 3, 1, 1, GLOW);      // a cobbler
      if (i === 2) rect(4, 3, 2, 1, dim(SKIN)), rect(6, 1 + beat, 1, 6, dim(WOOD)), rect(5, 6, 5, 1, dim(WOOD)), rect(7, 2, 3, 3, dim([96, 150, 200]));                           // and a tailor
      if (i === 3) rect(4, 1 + beat, 3, 2, dim([250, 214, 150])), rect(5, 5, 3, 2, dim([214, 226, 240])), range(4, n => { const age = (clock * 0.8 + n / 4) % 1; p.faded(1 - age, () => rect(5 + n, 4 - Math.round(age * 9), 1, 1, WHITE)); });   // and the laundry
    });
    // Shoes for everybody, that is how one can tell in the morning
    range(4, i => { const done = busy > 8 + i * 4.4; if (done) p.faded(shown(time, takes, 1.4), () => p.rect(143 - i * 2.6, FLOOR - 2 - (i > 1 ? 2 : 0), 2, 2, dim([[140, 74, 60], [92, 60, 110]][i % 2])).glow(143, FLOOR - 3, 6, 0.06)); });
  });
  if (lit > 0) p.faded(lit, () => {
    const looks = Math.sin(clock * 1.4) > 0 ? 1 : 0;
    p.glow(pane.x + 1, pane.y + 3, 15, 0.7).rect(pane.x - 1, pane.y - 1, 5, 6, GLOW).sprite(pane.x - 1 + looks, pane.y - 1, ['.w..', 'www.', 'wfff', '.fff', 'wwww'], tinted({ w: WHITE, f: SKIN }, dim));
  });
}

/* ---------- Towers and sky ---------- */

const HANGS = [[208, 62], [214, 52], [221, 58], [226, 69], [216, 71]], LADDER = 217, SHAFT = 97, KEEPER = [['.hhh.', '.hff.', '.www.', 'bbbbb', '.bbb.', '.p.p.'], ['.hhh.', '.hff.', '.www.', 'bbbbb', '.bbb.', '..pp.']], TURN = 5.4;

/** Somebody has to look after the stars. One of them was only screwed in badly, another one is beyond repair. */
function paintStarkeeper(p, scene, { time, takes }) {
  const { clock, left, top, width } = scene, dim = scene.dim(0, 0.45), stands = ramp(time, 0.4, 2) - ramp(time, takes - 3.2, takes - 1.2), number = Math.floor((time - 3) / TURN), step = (time - 3) % TURN, works = time > 3 && number < HANGS.length, bad = 2, out = 3 + bad * TURN;
  const glint = (x, y, bright, tone = [255, 238, 170]) => p.faded(bright, () => p.glow(x, y, 9, 0.6, tone).rect(x - 1, y, 3, 1, tone).rect(x, y - 1, 1, 3, tone).dot(x, y, WHITE));
  const from = SHAFT - 8, goal = HANGS[clamp(number, 0, HANGS.length - 1)], lift = works ? ramp(step, 0, 1.5) - ramp(step, TURN - 1, TURN) : 0, rises = Math.round((from - goal[1] - 2) * lift), y = from - rises;
  // All that already hang there
  HANGS.forEach(([x, row], i) => {
    const age = time - 3 - i * TURN - 2.3, wakes = i === bad ? clamp((time - out - 4.1) * 3) : clamp(age * 3), wobbles = i === 0 && age > 0 && age < 2.4 ? Math.floor(clock * 9) % 3 ? 0.25 : 1 : 1;
    if (age > 0 && wakes) glint(x, row, wakes * wobbles * (1 - ramp(time, takes - 2.4, takes - 0.3)) * (0.75 + Math.sin(clock * 2.4 + i * 2) * 0.25), time > 31 && Math.floor(clock * 3 + i) % 5 === 0 ? [180, 214, 255] : undefined);
  });
  if (stands) range(Math.round((SHAFT - 50) * stands), i => { const row = SHAFT - i; p.dot(LADDER - 2, row, dim(WOOD)).dot(LADDER + 2, row, dim(WOOD)); if (i % 3 === 0) p.rect(LADDER - 1, row, 3, 1, dim(mix(WOOD, WHITE, 0.2))); });
  if (stands > 0.9) {
    const right = goal[0] >= LADDER, reaches = works && step > 1.5 && step < TURN - 1, { sprite, rect } = facing(p, LADDER - 2, y, 5, right);
    sprite(0, 0, KEEPER[lift > 0 && lift < 1 ? Math.floor(clock * 6) % 2 : 0], tinted({ h: [92, 108, 190], f: SKIN, w: WHITE, b: [70, 84, 150], p: INK }, dim)), rect(0, -1, 2, 1, dim([92, 108, 190])), rect(-1, 0, 1, 1, dim(GOLD));
    if (reaches) p.line(right ? LADDER + 2 : LADDER - 2, y + 3, goal[0], goal[1] + 2, dim([70, 84, 150]));
    if (works && step < 2.3) glint(LADDER + (right ? 4 : -4), y + 3, number === bad ? 0.35 : 0.6);
    // This one only smokes. Away with it, and it becomes a shooting star
    if (number === bad && step > 2.3 && step < 3) rect(5, 2 - Math.floor(clock * 10) % 2, 2, 2, dim([120, 112, 130]));
  }
  const falls = (time - out - 3) / 1.5;
  if (falls > 0 && falls < 1) range(14, i => { const way = falls - i * 0.02, x = HANGS[bad][0] + way * Math.min(150, width - left - HANGS[bad][0]), row = HANGS[bad][1] - Math.sin(way * 2.4) * 20 + way * 34; if (way > 0 && row > scene.clearance(x + left, 3) - top) p.faded((1 - i / 14) * (1 - falls), () => p.rect(x, row, 2, 1, i ? GLOW : WHITE)); });
}

const CLOUD = ['....wwww.......', '..wwwwwwww.ww..', '.wwwwwwwwwwwww.', 'wwwwwwwwwwwwwww', '.sswwsswwwsssw.', '...ss..sss.....'], SANDMAN = ['.n....', 'nnn...', 'nfff..', '.fww..', 'bbbb..', 'bbbbf.', 'bbbb..'];

/** On his cloud from house to house. The sand is gold, and whoever gets some of it into the eyes will not see the end of this. */
function paintSandman(p, scene, { turn, time, takes }) {
  const { clock, left, top } = scene, dim = scene.dim(0, 0.45), way = time / takes, path = glide(scene, { turn }, 12, -6, 7), { right } = path, x = Math.round(path.at(way)), y = Math.round(path.height(way) + Math.sin(clock * 1.3) * 2), { sprite, rect, at } = facing(p, x - 7, y, 15, right);
  sparkle(p, scene, path, way, 8, 3, [GOLD, [255, 240, 190]]);
  // It trickles down on the whole country and glitters once more before it is gone
  range(110, i => {
    const age = (clock * 0.16 + chance(i, 841)) % 1, back = way - age * 6.2 / takes, fx = path.at(back) + (chance(i, 842) - 0.5) * 16 + Math.sin(age * 9 + i) * 3, fy = path.height(back) + 6 + age * 92;
    if (back > 0 && back < 1 && fy < top + 158) p.faded((1 - age) * clamp((takes - time) / 2) * (Math.floor(clock * 7 + i) % 3 ? 0.45 : 1), () => p.dot(fx, fy, i % 4 ? [255, 214, 110] : WHITE));
  });
  p.glow(at(8, 1), y + 1, 20, 0.28, [255, 226, 150]);
  sprite(0, 2, CLOUD, tinted({ w: [236, 238, 252], s: [186, 192, 226] }, dim));
  sprite(3, -4, SANDMAN, tinted({ n: [214, 78, 92], f: SKIN, w: WHITE, b: [92, 76, 150] }, dim)), rect(2, -4, 1, 2, dim([214, 78, 92])), rect(1, -2, 1, 1, dim(WHITE));
  // His umbrella with all the dreams, and the sack
  const spins = Math.floor(clock * 3);
  rect(9, -8, 1, 8, dim(WOOD)), [2, 4, 5].forEach((half, row) => range(half * 2 + 1, n => rect(9 - half + n, -11 + row, 1, 1, dim([[240, 110, 120], [250, 206, 96], [110, 186, 220], [150, 200, 120]][Math.floor((n + spins) / 3) % 4]))));
  rect(10, 0, 4, 4, dim([196, 160, 104])), rect(11, -1, 2, 1, dim(RED)), rect(10, 0, 3, 1, [255, 220, 120]);
  tune(p, scene, x, y - 14, right ? -2 : 2, 2);
}
