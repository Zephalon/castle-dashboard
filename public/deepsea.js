// More small scenes below the water line: divers, mermaids and whoever else comes up out of the dark. See depths.js for the place and moments.js for how the scenes take turns.
import { STEEL, burst } from './cast.js';
import { EDGE, bubbles, dive, level, wet } from './depths.js';
import { GLOW, INK, WHITE, chance, clamp, facing, mix, ramp, range, tinted } from './pixels.js';
import { love, room, tune } from './stages.js';
import { SKIN } from './village.js';

/** Stage -> scenes, see `STAGES` in moments.js. */
export const DEEPSEA = {
  depths: {
    diver: { layer: 'depths', takes: 40, paint: paintDiver, place: room(12) },
    bathysphere: { layer: 'depths', takes: 38, paint: paintBathysphere, place: room(16) },
    mermaid: { layer: 'depths', takes: 40, paint: paintMermaid, place: room(14) },
    swarm: { layer: 'depths', takes: 38, paint: paintSwarm, place: room(16) },
    arms: { layer: 'depths', takes: 36, paint: paintArms, place: room(16) },
    whales: { layer: 'depths', takes: 46, paint: paintWhales, place: room(20) },
    seahorses: { layer: 'depths', takes: 34, paint: paintSeahorses, place: room(16) },
    bedtime: { layer: 'depths', takes: 46, paint: paintBedtime, place: room(16) },
    hiccup: { layer: 'depths', takes: 40, paint: paintHiccup, place: room(16) },
    wreck: { layer: 'depths', takes: 48, paint: paintWreck, place: ({ open, deep }) => open >= 14 && deep >= KEEL + 13 ? 0 : null },
  },
};

const BRASS = [226, 176, 86], EVERYWHERE = ({ left, width }) => [-left, width - left];

/* ---------- A letter for whoever finds it ---------- */

const DIVER = [['.........kkk..', 'f..bbbbbkkcck.', 'ffbbbbbbkkcckr', '.f.yyyb.bkkk..', 'ff.yyy..bb....'], ['ff.......kkk..', '.fbbbbbbkkcck.', '..bbbbbbkkcckr', 'ff.yyyb.bkkk..', 'f..yyy..bb....']];

/** The letter sinks and turns around itself, and somebody with a lamp has already seen it. */
function paintDiver(p, scene, { time, takes }) {
  const { clock } = scene, [west, east] = EVERYWHERE(scene), meets = 17, reads = 19, goal = 188, tone = wet(scene, 0.15, 0.4), from = Math.max(west, 20) - 20, to = Math.min(east, 380) + 6;
  const by = EDGE + 2 + (level(scene, 0.75, 5) - EDGE) * clamp(time / meets), bx = goal + 16 + Math.sin(time * 0.9) * 5 * (1 - time / meets), comes = ramp(time, 4, meets), leaves = ramp(time, 27, takes), x = from + (goal - from) * comes + (to - goal) * leaves, y = level(scene, 0.3 + comes * 0.38 - leaves * 0.5, 5) + Math.sin(clock * 1.2), swims = time < meets || leaves > 0;
  // The cone of light looks for it
  const aim = time < meets ? Math.atan2(by - y - 2, Math.max(12, bx - x - 13)) * comes : 0, shine = 0.3 + scene.state.night * 0.2;
  range(18, i => p.faded(shine * (1 - i / 18), () => { const wide = 2 + i * 0.55; p.rect(x + 14 + i * 2, y + 2 + Math.sin(aim) * i * 2 - wide / 2, 2, Math.round(wide), [255, 246, 200]); }));
  const { rect } = (tools => (tools.sprite(0, 0, DIVER[swims ? Math.floor(clock * 3) % 2 : 0], tinted({ f: [70, 200, 120], b: [44, 48, 66], y: [240, 196, 70], k: INK, c: [150, 220, 240], r: [214, 62, 56] }, tone)), tools))(facing(p, Math.round(x), Math.round(y), 14, true));
  const glass = tone([120, 190, 130]), paper = tone([250, 240, 210]);
  if (time < meets) { const flat = Math.floor(time * 1.3) % 2; p.rect(bx, by, flat ? 5 : 2, flat ? 2 : 5, glass).rect(bx + (flat ? 1 : 0), by + (flat ? 0 : 2), 2, flat ? 1 : 2, paper).dot(flat ? bx + 5 : bx, flat ? by : by - 1, tone([190, 140, 90])); }
  else if (time < reads) rect(14, 1, 2, 4, glass);
  else {
    rect(14, 0, 5, 5, paper), range(2, i => rect(15, 1 + i * 2, 3, 1, tone([150, 130, 120])));
    love(p, x + 17, y - 3, time - reads - 1.4), love(p, x + 14, y - 3, time - reads - 3);
  }
  bubbles(p, scene, x + 11, y - 1, time % 3.4, 4, 0.2, 9);
}

/* ---------- Somebody looks in ---------- */

const GOLDEN = ['..ooo..', 't.oookw', 'ttooooo', 't.ooo..'];

/** Let down on a long chain. Who is watching whom here? */
function paintBathysphere(p, scene, { time, takes }) {
  const { clock, open } = scene, tone = wet(scene, 0.15, 0.4), radius = Math.min(9, Math.floor(open / 2) - 3), x = 204, down = ramp(time, 0, 8) - ramp(time, 31, takes - 0.5), floor = EDGE + 3 + radius + Math.max(0, open - radius * 2 - 6) * 0.6, y = Math.round(EDGE - radius - 4 + (floor - EDGE + radius + 4) * down), [metal, light, dark] = [BRASS, mix(BRASS, WHITE, 0.4), mix(BRASS, INK, 0.4)].map(tone), lit = time > 6 && time < 33;
  p.within([[-scene.left, EDGE, scene.width, open + 80]], () => {
    range(Math.ceil((y - radius - EDGE) / 3), i => p.rect(x + (i % 2 ? 0 : -1), EDGE + i * 3, i % 2 ? 1 : 3, 2, dark));
    range(radius * 2 + 1, row => { const dy = row - radius, half = Math.round(Math.sqrt(radius * radius + radius * 0.6 - dy * dy)); p.rect(x - half, y + dy, half * 2 + 1, 1, metal).rect(x - half, y + dy, Math.max(1, Math.round(half * 0.35)), 1, dy < 0 ? light : metal).rect(x + half - Math.round(half * 0.3), y + dy, Math.max(1, Math.round(half * 0.3) + 1), 1, dark); });
    const pane = Math.max(3, radius - 4), glow = mix(tone(INK), GLOW, lit ? 0.85 : 0.1);
    if (lit) p.glow(x, y, radius * 3, 0.5);
    range(pane * 2 + 1, row => { const dy = row - pane, half = Math.round(Math.sqrt(pane * pane + pane * 0.6 - dy * dy)); p.rect(x - half, y + dy, half * 2 + 1, 1, glow); });
    // The captain waves, and gets an answer
    const wave = time > 14 && time < 27 && Math.floor(clock * 4) % 2;
    p.within([[x - pane, y - pane, pane * 2 + 1, pane * 2 + 1]], () => p.rect(x - 2, y - 2, 5, 2, [58, 70, 120]).rect(x - 1, y - 3, 3, 1, WHITE).rect(x - 1, y, 3, 2, SKIN).dot(x - 1, y, INK).dot(x + 1, y, INK).rect(x - 1, y + 2, 3, 1, [240, 240, 244]).rect(x - 2, y + 3, 5, 3, [58, 70, 120]).rect(x + 3, y + (wave ? -1 : 2), 1, 3, SKIN));
    p.rect(x - radius - 1, y - 1, 2, 3, dark).rect(x + radius, y - 1, 2, 3, dark);
  });
  // A goldfish as curious as he is, and his whole school after it
  range(6, i => {
    const late = 10 + i * 1.5, come = ramp(time, late, late + 4), go = ramp(time, 27 + i * 0.2, 30 + i * 0.2), side = i % 2 ? 1 : -1, [west, east] = EVERYWHERE(scene), spot = x + side * (radius + 5 + (i >> 1) * 6), start = side > 0 ? east + 10 : west - 14;
    if (!come || go === 1) return;
    const fx = start + (spot - start) * (come - go) - (side > 0 ? 0 : 7), fy = level(scene, 0.4 + (chance(i, 851) - 0.5) * 0.6, 5) + Math.sin(clock * 1.4 + i) * 1.5;
    facing(p, Math.round(fx), Math.round(fy), 7, go ? side > 0 : side < 0).sprite(0, 0, GOLDEN, tinted({ o: [255, 164, 58], t: [226, 92, 48], k: INK, w: [255, 226, 150] }, tone));
  });
  bubbles(p, scene, x + 3, y - radius, time % 5, 6, 0.3, 9);
}

/* ---------- Music ---------- */

const MERMAID = [['...hhh........', '..hhhhh.......', '..hhfkh.......', '.hhhfff.......', '.hh.pp........', 'hhfffff.......', 'h..ff.........', '..ggg.........', '..gggg........', '...gggg....t..', '....ggggg.ttt.', '......gggggt..', '.........g.ttt'], ['...hhh........', '..hhhhh.......', '..hhfkh.......', '.hhhfff.......', 'hhh.pp........', 'h.fffff.......', '...ff.........', '..ggg.........', '..gggg........', '...gggg.......', '....ggggg..tt.', '......ggggggt.', '.........g.tt.']];

/** She plays the harp, and everybody who has fins comes to listen. */
function paintMermaid(p, scene, { time, takes }) {
  const { clock, open, state } = scene, tone = wet(scene, 0.1, 0.45), plays = time > 7 && time < 32, x = 188 + Math.sin(clock * 0.4) * 5, y = level(scene, 0.35, 13) + Math.sin(clock * 0.9) * 1.6 + dive(scene, time, takes, 6, 6);
  p.glow(Math.round(x + 6), Math.round(y + 5), 15, 0.3 + state.night * 0.25, [150, 236, 220]);
  p.sprite(Math.round(x), Math.round(y), MERMAID[Math.floor(clock * 1.6) % 2], tinted({ h: [214, 84, 60], f: SKIN, k: INK, p: [190, 120, 214], g: [70, 190, 160], t: [120, 226, 200] }, tone));
  const [gold, string] = [tone([250, 204, 84]), tone([250, 240, 210])], hx = Math.round(x + 9), hy = Math.round(y + 1);
  p.rect(hx, hy, 1, 8, gold).rect(hx, hy, 5, 1, gold).line(hx + 5, hy, hx + 1, hy + 7, gold), range(2, i => p.rect(hx + 1 + i * 2, hy + 1, 1, 5 - i * 2, plays && Math.floor(clock * 9 + i) % 2 ? WHITE : string));
  if (plays) tune(p, scene, hx + 5, hy - 1, 1.6, 3);
  // The listeners swim in a circle around her
  range(16, i => {
    const here = ramp(time, 6 + i * 0.5, 10 + i * 0.5) * (1 - ramp(time, 32, 36)), angle = clock * 0.55 + i / 16 * Math.PI * 2, far = 26 + (1 - here) * 60, fx = x + 6 + Math.cos(angle) * far, fy = y + 6 + Math.sin(angle) * Math.min(12, open * 0.36), colour = tone([[255, 170, 90], [250, 214, 80], [150, 226, 240], [255, 150, 190]][i % 4]);
    if (here && fy > EDGE + 3) p.faded(here, () => p.rect(fx, fy, 3, 2, colour).rect(Math.sin(angle) > 0 ? fx + 3 : fx - 1, fy + Math.floor(clock * 5 + i) % 2, 1, 1, mix(colour, INK, 0.3)));
  });
}

/* ---------- Together they are great ---------- */

const SHARK = ['...........s........', '..........ss........', 's.......sssss.......', 'ss..ssssssssssssss..', '.sssssssssssssssksss', 'ss.wwwwwwwwwwwwwrrr.', 's......s..wwwww.....', '......s.............'], GIANT = ['.......####..........', '.....#########.......', '#...############.....', '##.##############....', '.####################', '##.##############....', '#...############.....', '.....#########.......', '.......####..........'];
const CELLS = GIANT.flatMap((row, y) => [...row].flatMap((cell, x) => cell === '#' ? [[x, y]] : []));

/** A shark is after the little ones, until they find out what they are together. */
function paintSwarm(p, scene, { time, takes }) {
  const { clock } = scene, [west, east] = EVERYWHERE(scene), tone = wet(scene, 0.15, 0.35), from = Math.max(west, 30) - 30, forms = ramp(time, 14, 17.5) - ramp(time, 31, 34), turns = 17.8, flees = clamp(time - 19.4, 0, 99);
  const cx = time < 14 ? from + 10 + (206 - from) * ramp(time, 0, 14) : 216 - ramp(time, 18.5, 24) * 26 - ramp(time, 31, takes) * 10, cy = level(scene, 0.45, 9) + 4 + Math.sin(clock * 1.1) * 1.5, right = time < turns;
  const sx = flees ? 172 - flees * 40 : from - 26 + (198 - from) * ramp(time, 3, 16), sy = level(scene, 0.45, 8) + Math.sin(clock * 1.6);
  if (sx > west - 24) {
    const bites = !flees && time > 9 && Math.floor(clock * 3) % 2;
    facing(p, Math.round(sx), Math.round(sy), 20, !flees).sprite(0, 0, SHARK, tinted({ s: [112, 130, 156], w: [214, 222, 230], k: INK, r: bites ? [150, 50, 60] : [214, 222, 230] }, tone));
    if (flees) range(4, i => p.faded(0.7 - i * 0.15, () => p.rect(sx + 22 + i * 5, sy + 2 + i % 3 * 2, 4, 1, WHITE)));
  }
  CELLS.forEach(([column, row], i) => {
    const loose = [cx + (chance(i, 861) - 0.5) * 46 + Math.sin(clock * 2 + i) * 2, cy + (chance(i, 862) - 0.5) * 14 + Math.sin(clock * 1.7 + i * 2) * 2], place = [cx + (right ? column - 10 : 10 - column) * 2, cy + (row - 4) * Math.min(2, scene.open / 13) + Math.sin(clock * 3 + column * 0.4) * 0.6], x = loose[0] + (place[0] - loose[0]) * forms, y = loose[1] + (place[1] - loose[1]) * forms;
    if (y < EDGE + 2 || x < west - 20 || x > east + 20) return;
    const eye = forms > 0.9 && column === 16 && row === 3;
    p.rect(x, y, 2, 1, eye ? WHITE : tone([[255, 178, 84], [255, 150, 66], [255, 204, 110]][i % 3]));
  });
  bubbles(p, scene, 180, cy, time - 19.2, 8, 0.12, 9);
}

/* ---------- Eight arms ---------- */

/** They come up out of the dark, juggle a little and are gone. Nobody has ever seen who they belong to. */
function paintArms(p, scene, { time, takes }) {
  const { clock, open, deep } = scene, tone = wet(scene, 0.25, 0.35), up = ramp(time, 1, 6) - ramp(time, takes - 5, takes - 1), bows = ramp(time, 26, 27.4) - ramp(time, 28.4, 29.6), juggles = time > 7 && time < 26, [skin, light] = [[198, 92, 128], [250, 190, 204]].map(tone), base = EDGE + Math.min(deep, open + 14) + 4, reach = Math.min(34, base - EDGE - 6);
  const tips = range(6, i => {
    const x = 158 + i * 17, sway = Math.sin(clock * 1.3 + i * 1.1) * 4, tall = reach * (0.66 + (i % 2) * 0.1) * up * (1 - bows * 0.45);
    let tip = [x, base];
    range(Math.round(tall), row => { const share = row / Math.max(1, tall), ax = x + Math.sin(share * 3 + clock * 1.5 + i) * 3 * share + sway * share ** 2 + bows * share ** 2 * 7, wide = Math.max(1, Math.round(4 * (1 - share) + 1)); p.rect(ax - wide / 2, base - row, wide, 1, skin); if (row % 3 === 0 && wide > 1) p.dot(ax - wide / 2, base - row, light); tip = [ax, base - row]; });
    return tip;
  });
  if (up < 0.9) return;
  // Three glowing pearls go from arm to arm
  range(3, i => {
    const beat = time * 0.9 + i * 0.66, step = Math.floor(beat), way = beat % 1, pick = n => { const at = n % 10; return tips[at < 6 ? at : 10 - at]; }, [x1, y1] = pick(step * 2 + i), [x2, y2] = pick(step * 2 + 2 + i), colour = [[255, 214, 120], [150, 236, 255], [255, 170, 220]][i], x = juggles ? x1 + (x2 - x1) * way : tips[1 + i * 2][0], y = Math.max(EDGE + 5, (juggles ? y1 + (y2 - y1) * way - Math.sin(way * Math.PI) * 9 : tips[1 + i * 2][1]) - 3);
    p.glow(Math.round(x), Math.round(y), 9, 0.7, colour).rect(x - 1, y - 1, 3, 3, colour).dot(x - 1, y - 1, WHITE);
  });
}

/* ---------- The song of the whales ---------- */

const COW = ['..............bbbbbbbbbbbbbbb...........', '.........bbbbbbbbbbbbbbbbbbbbbbbbb......', '.......bbbbbbbbbbbbbbbbbbbbbbbbbbbbbb...', 'b....bbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbb..', 'bb.bbbbbbbbbbbbbbbbbbbbbbbbbbbbbbkbbbbb.', '.bbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbb', 'bb.bbbbbbbbbbbbbbbbbbbbbwwwwwwwwwwwwwww.', 'b......bbbbbbbbbbbbbwwwwwwwwwwwwwwwww...', '............bbbbbbbbbwwwwwwwwwwwww......', '..................dd....................', '.................ddd....................', '................dd......................'];
const CALF = ['....bbbbbbbb...', 'b..bbbbbbbbbbb.', 'bbbbbbbbbbbbkbb', 'b.bbbbwwwwwwww.', '......dwwwww...', '.....dd........'];

/** Mother and calf, and one of them still has to practise. */
function paintWhales(p, scene, { time, takes }) {
  const { clock } = scene, [west, east] = EVERYWHERE(scene), way = time / takes, x = west - 44 + (east - west + 66) * way, y = level(scene, 0.4, 12) + Math.sin(clock * 0.6) * 2, tone = wet(scene, 0.45, 0.2), loop = clamp((way - 0.42) / 0.12), cx = x + 8 + Math.sin(loop * Math.PI * 2) * 16, cy = Math.max(EDGE + 3, y + 8 + Math.min(4, scene.open - 22) + Math.sin(clock * 1.3) * 1.4 - Math.sin(loop * Math.PI) * 9), colours = tinted({ b: [84, 116, 168], w: [196, 210, 226], d: [64, 92, 140], k: INK }, tone);
  p.sprite(Math.round(x), Math.round(y), COW, colours);
  p.sprite(Math.round(cx), Math.round(cy), CALF, { ...colours, b: tone([112, 146, 196]) });
  // The song runs through the water in rings
  range(3, i => { const age = (time * 0.5 + i / 3) % 1; if (age > 0.25) p.faded((1 - age) * 0.6, () => range(9, k => { const angle = (k - 4) * 0.16; const ry = y + 5 + Math.sin(angle) * (6 + age * 34); if (ry > EDGE + 2) p.dot(x + 40 + Math.cos(angle) * (4 + age * 34), ry, WHITE); })); });
  if (Math.sin(time * 1.4) > -0.2) tune(p, scene, x + 38, y - 1, 1.2, 2);
  bubbles(p, scene, cx + 12, cy, time % 4, 4, 0.2, 8);
}

/* ---------- The race ---------- */

const SEAHORSE = ['..o.oo.', '.ooooko', '..oo.oo', '..oy...', '.ooyy..', 'oooyy..', '..oyy..', '..ooy..', '...oo..', '..o.o..', '..ooo..'], JOCKEY = ['.gg.g', 'gkggg', '.rrr.', '.rr..'];

/** Three seahorses, three frogs, and the last one sits the wrong way round. */
function paintSeahorses(p, scene, { time, takes }) {
  const { clock } = scene, [west, east] = EVERYWHERE(scene), from = Math.max(west, 60) - 14, finish = 262, ends = takes - 9, tone = wet(scene, 0.12, 0.4), gate = ramp(time, 0, 2) * (1 - ramp(time, takes - 4, takes - 1));
  p.faded(gate, () => { const y = EDGE + 3; range(Math.min(26, scene.open - 4), row => p.rect(finish + 8, y + row, 2, 1, tone(row % 4 < 2 ? WHITE : [214, 62, 56]))), range(12, i => p.rect(finish + 10 + i % 4 * 2, y + Math.floor(i / 4) * 2 + Math.round(Math.sin(clock * 3 + i % 4) * 0.8), 2, 2, tone((i + Math.floor(i / 4)) % 2 ? INK : WHITE))); });
  const place = (i, at) => { const run = clamp(at / ends), spurt = [Math.sin(run * 6) * 9, Math.sin(run * 7 + 2) * 11 * (1 - run), run ** 3 * 16 - Math.sin(run * 3) * 14][i]; return from + (finish - from) * run + spurt * Math.min(1, run * 4) + Math.max(0, at - ends) * 22; };
  [[246, 170, 70], [236, 120, 150], [120, 190, 236]].forEach((colour, i) => {
    const x = place(i, time), y = level(scene, [0.1, 0.55, 1][i], 13) + 2 + Math.sin(clock * 5 + i * 2) * 1.4;
    if (x > east + 14) return;
    range(4, k => p.faded(0.5 - k * 0.11, () => p.rect(x - 3 - k * 4 - Math.floor(clock * 9) % 2, y + 4 + k % 2 * 2, 3, 1, WHITE)));
    p.sprite(Math.round(x), Math.round(y), SEAHORSE, tinted({ o: colour, y: mix(colour, WHITE, 0.45), k: INK }, tone));
    facing(p, Math.round(x - 3), Math.round(y + 1 - Math.floor(clock * 6 + i) % 2), 5, i !== 2).sprite(0, 0, JOCKEY, tinted({ g: [110, 190, 92], k: INK, r: [[206, 62, 58], [70, 120, 200], [150, 92, 180]][i] }, tone));
  });
  burst(p, finish + 9, EDGE + 8, time - ends, [[255, 214, 92], [255, 104, 88], [120, 190, 255], WHITE], 30, 24, 2);
}

/* ---------- The ship that never lands ---------- */

const KEEL = 32, HULL = ['ww..................................ww', 'wwwd............................wwwwww', 'wdwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwww', '.wwgwwwwgwwwwgwwwwgwwwwgwwwwgwwwwgwww.', '.wwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwd..', '..dwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwdd...', '...ddwwwwwwwwwwwwwwwwwwwwwwwwwwdd.....', '......ddddddddddddddddddddddd.........'];

/** An old sailing ship glides through the deep, and its lanterns are still burning. Where the menu begins too early, only the sails pass above it. */
function paintWreck(p, scene, { time, takes }) {
  const { clock, open } = scene, [west, east] = EVERYWHERE(scene), way = time / takes, x = Math.round(east + 6 - (east - west + 60) * way), y = Math.round(EDGE + Math.max(KEEL, open - 13) + Math.sin(clock * 0.5) * 1.6 + (1 - Math.sin(way * Math.PI)) * 8), tone = wet(scene, 0.5, 0.15), eerie = [120, 236, 200], [wood, dark, sail] = [[124, 96, 82], [84, 64, 64], [156, 170, 176]].map(tone);
  p.faded(0.92, () => {
    [[8, 22], [19, 26], [29, 19]].forEach(([dx, tall], i) => {
      p.rect(x + dx, y - tall, 1, tall + 3, dark);
      range(2, k => { const wide = 9 - k * 2, top = y - tall + 3 + (1 - k) * Math.round(tall * 0.45), rows = Math.round(tall * 0.34); range(rows, row => p.rect(x + dx - (wide >> 1) + Math.round(Math.sin(row * 0.8 + clock + i) * 0.7) - 1, top + row, wide, 1, sail)); if (rows > 3) p.rect(x + dx - 1, top + 2, 2, 2, scene.water[1]); });
    });
    facing(p, x, y, 38, false).sprite(0, 0, HULL, { w: wood, d: dark, g: mix(eerie, GLOW, 0.4) });
  });
  for (const [dx, dy] of [[1, -4], [36, -3], [19, 1], [19, -28]]) p.glow(x + dx, y + dy, 12, 0.55 + Math.sin(clock * 5 + dx) * 0.08, eerie).rect(x + dx, y + dy, 2, 2, mix(eerie, WHITE, 0.5));
  // Ghostly fish go with it
  range(10, i => p.faded(0.55, () => p.rect(x + 6 + chance(i, 871) * 44 + Math.sin(clock + i) * 3, y - 14 + chance(i, 872) * 26 + Math.sin(clock * 1.4 + i) * 2, 2, 1, eerie)));
  p.rect(x + 30, y - 2, 1, 2, tone(STEEL)), bubbles(p, scene, x + 20, y, time % 6, 5, 0.4, 7);
}

/* ---------- Good night ---------- */

const ANGLER = ['......dddd.......', '...ddbbbbbdd.....', 't.dbbbbbbbbbbd...', 'ttbbbbbbbbgwwgbd.', 'ttbbbbbbbbgwkgbbb', 'ttbbbbbbbbbggbbbb', 't.bbbbbbbbbbbbbb.', '..dbbbbbbbwrwrwr.', '...dbbbbbbrrrrr..', '....ddbbbbbwbw...', '......dddd.......'];
const LISTENERS = [[255, 170, 90], [250, 214, 80], [150, 226, 240], [255, 150, 190], [170, 226, 130]];

/** An anglerfish has everything that is needed for it: glasses, a book and its own reading lamp. One of the little ones always wants to hear one more. */
function paintBedtime(p, scene, { time, takes }) {
  const { clock } = scene, comes = ramp(time, 0, 6), leaves = ramp(time, 38, takes), [west, east] = EVERYWHERE(scene), from = Math.max(west, 60) - 24, x = Math.round(from + (164 - from) * comes + (Math.min(east, 330) + 10 - 164) * leaves), y = Math.round(Math.max(level(scene, 0.45, 12), EDGE + 10) + Math.sin(clock * 0.8) * 1.4);
  const lamp = clamp(1 - ramp(time, 25, 26.4) + ramp(time, 28.6, 29.4) - ramp(time, 35, 37)), tone = wet(scene, 0.2, 0.25 + lamp * 0.35), reads = time > 6.5 && time < 25 || time > 29.4 && time < 35, page = reads && time % 4 < 0.5, tip = [x + 20, y - 3 + Math.round(Math.sin(clock * 1.7))];
  p.glow(tip[0], tip[1], 30, lamp * 0.5, [255, 232, 160]);
  p.sprite(x, y, ANGLER, tinted({ b: [96, 88, 148], d: [66, 60, 112], t: [130, 116, 190], g: GLOW, w: WHITE, k: INK, r: [120, 40, 60] }, tone));
  p.line(x + 10, y + 1, x + 14, y - 5, tone([66, 60, 112])).line(x + 14, y - 5, tip[0], tip[1] - 1, tone([66, 60, 112])).rect(tip[0] - 1, tip[1] - 1, 3, 3, mix(tone([90, 90, 120]), GLOW, lamp));
  if (lamp < 0.4) p.rect(x + 11, y + 3, 2, 2, tone([96, 88, 148]));
  if (comes === 1 && !leaves) p.rect(x + 17, y + 8, 4, 4, tone([190, 70, 70])).rect(x + 21, y + 8, 4, 4, tone([190, 70, 70])).rect(x + 18, y + 7, 3, 4, tone(WHITE)).rect(x + 21, y + 7, page ? 1 : 3, 4, tone([244, 236, 214])), page && p.line(x + 21, y + 10, x + 23, y + 5, tone(WHITE));
  // One after the other falls asleep and sinks a little
  LISTENERS.forEach((colour, i) => {
    const here = ramp(time, 3 + i * 0.7, 7 + i * 0.7), nods = 12 + i * 3, wakes = i === 4 && time > 26.6 && time < 34.4, sleeps = time > nods && !wakes, gone = ramp(time, 41, takes), drowsy = sleeps ? Math.min(2, (time - nods) * 0.7) : 0;
    const fx = Math.round(196 + i * 9 + (1 - here) * (Math.min(east, 330) - 190)), fy = Math.round(y + 3 + (i % 2) * 5 + drowsy + Math.sin(clock * (sleeps ? 0.9 : 2.2) + i) * (sleeps ? 0.6 : 1) - (wakes ? Math.abs(Math.sin(clock * 6)) * 3 : 0)), body = tone(colour);
    if (!here) return;
    p.faded(1 - gone, () => {
      p.rect(fx, fy, 5, 3, body).rect(fx + 1, fy - 1, 3, 1, body).rect(fx + 5, fy - 1 + Math.floor(clock * (sleeps ? 1 : 4) + i) % 2, 1, 4, tone(mix(colour, INK, 0.25))).dot(fx + 1, fy + 1, sleeps ? tone(mix(colour, INK, 0.45)) : INK);
      if (!sleeps) p.dot(fx + 1, fy, WHITE);
      else { const age = (clock * 0.4 + i * 0.3) % 1; p.faded((1 - age) * clamp(age * 6), () => p.sprite(Math.round(fx + 1 + age * 5), Math.round(fy - 5 - age * 8), ['zzz', '.z.', 'zzz'], { z: [214, 226, 255] })); }
    });
  });
  love(p, x + 14, y - 8, time - 36);
}

const HICS = [6, 9.4, 12.4, 15], SCARE = 20, CAUGHT = [27, 29.4, 31.6];

/** With every hiccup it blows itself up. A good fright helps, only where does the hiccup go then? */
function paintHiccup(p, scene, { time, takes }) {
  const { clock, open } = scene, [west, east] = EVERYWHERE(scene), tone = wet(scene, 0.12, 0.4), swims = ramp(time, 0, 4.6), leaves = ramp(time, 35, takes), from = Math.max(west, 60) - 12, x = Math.round(from + (196 - from) * swims + (Math.min(east, 330) + 14 - 196) * leaves), y = Math.round(level(scene, 0.5, 14) + 6 + Math.sin(clock * 1.2) * 1.2);
  const swells = hics => hics.reduce((most, at) => { const age = time - at; return Math.max(most, age > 0 && age < 1.6 ? Math.min(1, age * 9) * (1 - ramp(age, 0.5, 1.6)) : 0); }, 0), fright = ramp(time, SCARE, SCARE + 0.3) * (1 - ramp(time, SCARE + 1.6, SCARE + 3.4)), full = Math.max(swells(HICS), fright), radius = Math.round(4 + full * Math.min(6, open / 2 - 5)), [body, light, dark] = [[250, 206, 92], [255, 236, 170], [206, 140, 60]].map(tone);
  // Whoever swims beside it has to give way
  range(6, i => {
    const side = i % 2 ? 1 : -1, here = ramp(time, 2 + i * 0.4, 6) * (1 - ramp(time, SCARE - 2.6, SCARE - 0.6) + ramp(time, 25, 27)) * (1 - ramp(time, 34, 37)), fx = x + side * (11 + (i >> 1) * 6 + full * 12 + (1 - here) * 90), fy = y - 5 + (i * 5) % 11 + Math.sin(clock * 2 + i) * 1.2 + full * (i % 3 - 1) * 4;
    if (here > 0 && fy > EDGE + 2) p.faded(clamp(here * 3), () => facing(p, Math.round(fx) - 2, Math.round(fy), 4, here < 0.95 ? side > 0 : side < 0).sprite(0, 0, ['t.o.', 'tooo', 't.o.'], tinted({ o: SHY[i % 3], t: mix(SHY[i % 3], INK, 0.3) }, tone)));
  });
  p.blob(x, y, radius, [light, body, dark]).rect(x - radius + 2, y + (radius >> 1), radius * 2 - 3, Math.max(1, radius >> 2), tone([255, 250, 232]));
  if (full > 0.3) range(12, i => { const angle = i * Math.PI / 6 + 0.2; p.rect(x + Math.cos(angle) * (radius + 1), y + Math.sin(angle) * (radius + 1), 1, 1, dark).dot(x + Math.cos(angle) * (radius + 2), y + Math.sin(angle) * (radius + 2), dark); });
  p.rect(x - radius - 3, y - 1 + Math.floor(clock * 5) % 2, 3, 2, dark).rect(x + 1, y - 2, 2, 2, WHITE).rect(x + 4, y - 2, 2, 2, WHITE).dot(x + 2, y - (full > 0.4 ? 2 : 1), INK).dot(x + 5, y - (full > 0.4 ? 2 : 1), INK).rect(x + 3, y + 1, 2, full > 0.4 ? 2 : 1, tone([150, 60, 60]));
  for (const at of HICS) bubbles(p, scene, x + 5, y - 2, time - at, 4, 0.12, 9);
  // Boo! And then it is his turn
  const near = ramp(time, SCARE - 3, SCARE), off = ramp(time, 33, 38), hic = swells(CAUGHT), sx = Math.round(x + 60 + (1 - near) * (east - x) - near * 46 + fright * 0 + ramp(time, SCARE + 2, SCARE + 4) * 14 + off * (east - x - 20)), sy = Math.round(y - 4 - hic * 5 + Math.sin(clock * 1.4));
  if (near && off < 1) {
    const { sprite, rect } = facing(p, sx, Math.max(EDGE + 2, sy), 20, off > 0);
    sprite(0, 0, SHARK, tinted({ s: [112, 130, 156], w: [214, 222, 230], k: INK, r: time > SCARE - 0.6 && time < SCARE + 1.8 || hic > 0.3 ? [150, 50, 60] : [214, 222, 230] }, tone));
    if (time > SCARE + 3) rect(15, 3, 3, 1, tone([112, 130, 156])), rect(16, 4, 1, 1, WHITE);
    for (const at of CAUGHT) bubbles(p, scene, sx, sy, time - at, 5, 0.1, 10);
  }
  // Now somebody else has something to laugh about
  if (time > CAUGHT[0] + 0.6 && time < 34) range(3, i => p.faded(clamp(Math.sin(clock * 8 + i * 2)), () => p.rect(x - 4 + i * 4, y - radius - 4, 1, 2, GLOW)));
}
const SHY = [[255, 150, 90], [140, 214, 236], [240, 130, 180]];
