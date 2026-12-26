// The gate at the river, its portcullis is lowered by the share of blocked queries. On one day of the week it comes to life:
// it opens its eyes and its mouth and lets somebody out. That is so rare on purpose, and it never happens on the children's page: not every child likes a wall with a face.
import { GATE, MIDDLE, WATER } from './castle.js';
import { GLOW, INK, WHITE, chance, clamp, facing, mix, ramp, range, tinted } from './pixels.js';
import { NEAR, afloat, mirror } from './water.js';
import { shine } from './lights.js';

const SHOW = { every: [2e4, 2e4], opens: 3, leaves: 6, speed: 9 };        // seconds, `every` is [usually, on the children's page]. About five hours, on the days that events.js gives it
const EYES = [[195, 136], [202, 136]], BRIGHT = [255, 236, 178], TEETH = [44, 34, 46], TONGUE = [[226, 88, 96], [180, 56, 74]];
const SWAN = [
  '...........www..',
  '..........wwkoo.',
  '..........ww....',
  '..........ww....',
  'w..hh.gg...ww...',
  'ww.ff.ff...ww...',
  'wwwjj.rr..www...',
  '.wwwwwwwwwwwww..',
  '.wwwwwwwwwwwww..',
  '..sssssssssss...',
];
const SWAN_FRONT = ['..www..', '..kwk..', '..ooo..', '...w...', '..www..', '.wwwww.', 'wwwwwww', '.sssss.'];
const PAPER = ['...w...', '..ww...', 'wwwwwww', '.sssss.'];
const PENGUIN = [['.kk.', 'kwwo', 'kwwk', '.ww.', '.oo.'], ['.kk.', 'kwwo', 'kwwk', '.ww.', 'o..o']], SLIDING = ['..kkkk.', 'okwwwwo'];
const GHOSTSHIP = [
  '......k.......',
  '.....wk..w....',
  '....wwk.www...',
  '...wwwk.www...',
  '...wwwk.www..k',
  '.....k...k..k.',
  'ss..gk.g.k.ss.',
  'sssssssssssss.',
  '.sksksksksks..',
  '..sssssssss...',
];
const PASTEL = [[250, 246, 238], [250, 198, 190], [190, 220, 246], [250, 232, 170], [200, 234, 190]];
const SHOWS = {
  swan: { side: 16 }, paper: { side: 7 }, ghosts: { side: 14 }, penguins: { side: 7 }, tongue: { side: 0 },
};

/** Who comes out? It depends on the weather and the time of day. */
function pick({ state }, turn) {
  const { frost, night, rain, fog } = state, choice = chance(turn, 111);
  if (choice < 0.2) return 'tongue';
  if (frost > 1) return 'penguins';
  if (fog || night > 0.5) return 'ghosts';
  return rain || choice > 0.6 ? 'paper' : 'swan';
}

/** What is going on at the gate, or nothing. */
export function gateShow(scene) {
  const every = scene.interval(SHOW), turn = Math.floor((scene.clock + 70) / every), time = (scene.clock + 70) % every, { opens, leaves, speed } = SHOW;
  const takes = opens + leaves + (scene.width / 2 + 60) / speed;
  if (time > takes || scene.since.pihole === undefined || !scene.comes('gate', turn)) return null;
  // The choice stays, also when the weather changes meanwhile
  if (scene.gate?.turn !== turn) scene.gateKind = pick(scene, turn);
  const kind = scene.gateKind, right = chance(turn, 112) < 0.5, way = Math.max(0, time - opens - leaves);
  return { kind, turn, time, right, way, x: MIDDLE + (right ? 1 : -1) * way * speed * clamp(way / 3, 0.2, 1), open: kind === 'tongue' ? time < 12 : time < opens + leaves + 5 };
}

export function paintGate(p, scene) {
  const { state, tick, since } = scene, { x, y, width, height } = GATE, works = since.pihole !== undefined, low = state.asleep * 0.72, inside = works ? mix(GLOW, scene.colours.shade, Math.max(low, 0.35 * (1 - shine(state)))) : INK, bright = colour => mix(colour, scene.colours.shade, low);
  p.rect(x + 3, y - 1, width - 6, 1, inside).rect(x + 1, y, width - 2, 1, inside).rect(x, y + 1, width, height - 1, inside);
  if (works) p.rect(x + 2, y + height - 6, width - 4, 6, bright(BRIGHT)).rect(x + 4, y + height - 9, width - 8, 3, bright(mix(GLOW, BRIGHT, 0.5)));
  const rattles = scene.touch.since('gate') < 1.6, target = scene.gate?.open ? 1 : rattles ? height : scene.visitors.bars() ?? Math.round(height * state.blocked / 100);
  if (rattles || tick % 2 === 0) scene.portcullis += Math.sign(target - scene.portcullis);
  range(scene.portcullis, row => range(width, column => {
    const within = row > 0 || column > 0 && column < width - 1;
    if (within && (column % 2 === 0 || row % 3 === 1)) p.dot(x + column, y + row, row === scene.portcullis - 1 ? scene.colours.trim : TEETH);
  }));
  if (works) paintFace(p, scene);
}

/** Nearly always this is a wall like any other. The face only wakes up while the gate has its turn, or before the whole castle sneezes (`mood`). */
function paintFace(p, scene) {
  const { clock, state, gate, colours, visitors } = scene, mood = visitors.mood();
  if (!gate && !mood) return;
  const time = gate?.time ?? visitors.visit.time, dusk = shine(state), wide = mood === 'wide' || gate?.time < 4, shut = time < 0.8 || clock % 7.3 < 0.25 || clock % 31 < 0.2 || mood === 'shut';
  // It looks after whoever has come out
  const goal = !gate ? MIDDLE : gate.kind === 'tongue' ? MIDDLE + Math.sin(time * 2) * 60 : gate.x, pupil = Math.round(clamp((goal - MIDDLE) / 40, -1, 1)), white = mix(scene.dim()([250, 236, 206]), GLOW, dusk * 0.8), dark = colours.outline;
  p.faded(time * 2, () => {
    EYES.forEach(([x, y], i) => {
      p.rect(x - 1, y - 2, 6, 1, dark).rect(x - 1 + (i ? 4 : 0), y - 1, 2, 1, dark);                     // brow
      p.rect(x, y - 1, 4, 4, dark);
      if (shut) return void p.rect(x, y - 1, 4, 3, colours.wall).rect(x, y + 1, 4, 1, dark);
      p.rect(x, y - (wide ? 1 : 0), 4, wide ? 4 : 3, white).rect(x + 1 + pupil, y, 2, 2, INK).dot(x + 1 + pupil, y, dusk > 0.5 ? BRIGHT : WHITE);
      if (dusk > 0.3) p.glow(x + 2, y + 1, 7, 0.3 * dusk);
    });
    p.rect(199, 139, 3, 1, dark);
  });
}

/** Whoever comes out of the gate, painted on the water. All positions count from the corner of the castle. */
export function paintGateShow(p, scene) {
  const { gate, clock, left, top } = scene;
  if (!gate) return;
  const { kind, time, right, x, way } = gate, { opens, leaves } = SHOW, out = ramp(time, opens - 1, opens + leaves), dusk = shine(scene.state);
  // Light falls out of the open gate
  if (gate.open) p.glow(MIDDLE, WATER + 4, 24, (0.12 + dusk * 0.4) * clamp(time / opens));
  if (kind === 'tongue') return paintTongue(p, scene, time);
  if (time < opens - 1) return;
  p.origin();
  if (kind === 'paper') range(5, i => paintPaper(p, scene, gate, i));
  else if (kind === 'penguins') range(6, i => paintPenguin(p, scene, gate, i));
  else {
    const ghosts = kind === 'ghosts', dim = scene.dim(0.4), pale = colour => mix(dim(colour), [150, 235, 215], 0.6);
    const colours = ghosts
      ? tinted({ w: WHITE, k: [120, 150, 160], s: [130, 170, 170], g: [230, 255, 240] }, pale)
      : tinted({ w: WHITE, s: [196, 208, 226], k: INK, o: [244, 150, 60], h: [92, 62, 48], g: [236, 202, 104], f: [240, 190, 150], j: [70, 116, 176], r: [206, 74, 96] }, dim);
    const line = Math.round(top + WATER + 1 + out * (NEAR - 1)), front = !way, rows = ghosts ? GHOSTSHIP : front ? SWAN_FRONT : SWAN, width = rows[0].length;
    const draw = () => afloat(p, scene, { x: left + x - width / 2 + 0.5, line: line + (Math.sin(clock * 1.3) > 0.6 ? 1 : 0), width, height: rows.length, right, wake: way > 0 && !ghosts }, ({ sprite }) => sprite(0, 0, rows, colours));
    p.faded(ghosts ? 0.5 + Math.sin(clock * 1.7) * 0.18 : 1, () => time < opens + 1 ? p.within([[left + GATE.x, top + GATE.y, GATE.width, 60]], draw) : draw());
    if (ghosts) p.glow(left + x, line - 5, 16, 0.3 * dusk, [110, 230, 190]);
  }
  p.origin(left, top);
}

function paintPaper(p, scene, { time, right, way }, i) {
  const { clock, left, top } = scene, late = i * 1.1, out = ramp(time - late, SHOW.opens - 1, SHOW.opens + SHOW.leaves), sails = Math.max(0, way - late), dim = scene.dim(0.4);
  if (time < SHOW.opens - 1 + late) return;
  const x = MIDDLE + (right ? 1 : -1) * sails * SHOW.speed * clamp(sails / 3, 0.2, 1), line = Math.round(top + WATER + 1 + out * (NEAR - 2 + i % 2 * 2)) + (Math.sin(clock * 2 + i) > 0.5 ? 1 : 0);
  afloat(p, scene, { x: left + x - 3, line, width: 7, height: 4, right, wake: false }, ({ sprite }) => sprite(0, 0, PAPER, tinted({ w: PASTEL[i], s: mix(PASTEL[i], [90, 90, 130], 0.3) }, dim)));
}

/** They waddle out and then slide away on their bellies. */
function paintPenguin(p, scene, { time, right, way }, i) {
  const { clock, left, top } = scene, late = i * 0.9, out = ramp(time - late, SHOW.opens - 1, SHOW.opens + 3), slides = Math.max(0, way - late), dim = scene.dim(0.4, 0.35), colours = tinted({ k: [44, 48, 66], w: WHITE, o: [244, 160, 60] }, dim);
  if (time < SHOW.opens - 1 + late) return;
  const spread = (i - 2.5) * 5 * clamp((time - late - 5) / 3) * (1 - clamp(slides)), x = MIDDLE + spread + (right ? 1 : -1) * slides ** 1.3 * SHOW.speed * 0.7, line = Math.round(top + WATER + 1 + out * (5 + i % 3 * 4));
  const rows = slides > 0.6 ? SLIDING : PENGUIN[Math.floor(clock * 4 + i) % 2], { sprite, rect } = facing(p, Math.round(left + x) - 2, line - rows.length, rows[0].length, right);
  sprite(0, 0, rows, colours);
  mirror(p, Math.round(left + x) - 3, line, 9, 3, 0);
  if (slides > 0.6) p.faded(0.6, () => rect(-12, 1, 10, 1, scene.colours.snow));
}

/** Sometimes it is just being cheeky. */
function paintTongue(p, { clock }, time) {
  const long = Math.round(10 * (ramp(time, 3, 4) - ramp(time, 9.5, 10.5)));
  range(long, row => {
    const sway = row > 3 ? Math.round(Math.sin(clock * 5) * (row - 3) * 0.35) : 0, half = row === long - 1 ? 1 : 2;
    p.rect(MIDDLE - half + sway, WATER - 5 + row, half * 2 + 1, 1, TONGUE[0]).dot(MIDDLE + sway, WATER - 5 + row, TONGUE[1]);
  });
}
