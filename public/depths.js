// The front of the picture cuts the river open like an aquarium: light falls in from above, and further down everything gets lost in the dark. How much of it shows depends on the room below the castle, see `resize()` in scene.js.
import { SIZE } from './castle.js';
import { INK, WHITE, bayer, chance, clamp, facing, mix, ramp, range, tinted } from './pixels.js';

export const EDGE = SIZE.height, DEPTH = { least: 12, menu: 8, enough: 20, most: 72, share: 0.6 };    // row of the water line at the front, rows below it (fewer will do where it goes on behind the menu, `enough` for every scene) and how much of the free sky they may take
const BODY = [38, 136, 164], DARK = [12, 52, 96], ABYSS = [4, 12, 32];           // from the surface to where no light gets
const MELTS = 40;                                                                // rows in which that happens, see `tideway()`
const SHY = 26;                                                                  // columns that fish keep between them and a finger
const PASSING = { every: 52, pace: 9 };                                          // seconds and columns per second, for the large ones

export const FISH = [
  { rows: ['..oowo..', 't.owoowo', 'ttowoowk', '..owoo..'], colours: { o: [255, 138, 52], w: [250, 246, 238], t: [226, 96, 40], k: INK } },
  { rows: ['..bbb...', 'y.bddbb.', 'yybbbbbk', '..bbb...'], colours: { b: [70, 128, 232], d: [34, 52, 120], y: [250, 214, 80], k: INK } },
  { rows: ['...gg...', 't.yyyyy.', 'ttyyyywk', '...yy...'], colours: { y: [250, 214, 80], g: [214, 160, 52], t: [214, 160, 52], w: WHITE, k: INK } },
];
export const SHOALS = [[255, 170, 90], [206, 222, 236], [140, 214, 220]], JELLIES = [[255, 140, 206], [120, 226, 240], [186, 150, 255]];
const TURTLE = [['.....sssss.......', '...ssdssdsss..gg.', '..sdssdssdsssgkgg', '.bbbbbbbbbbbbbggg', '...gg......gg....', '..gg......gg.....'], ['.....sssss.......', '..gsssdssdsss.gg.', '..gdssdssdsgsgkgg', '.bbbbbbbbbbgbbggg', '................', '.................'].map(row => row.padEnd(17, '.'))];
const RAY = [['....rrrr..........', '..rrrrrrrr........', 'rrrrrrrrrrrr......', '..rrrrrrrrrrk.....', 'tttrrrrrrrr.......', '....wwww..........'], ['..................', '....rrrrr.........', '..rrrrrrrrrr......', 'rrrrrrrrrrrrk.....', 'tttrrrrrrrrr......', 'rrwwww............']];
export const WHALE = ['..........bbbbbbbbbbbbb.........', '......bbbbbbbbbbbbbbbbbbbbb.....', 'b..bbbbbbbbbbbbbbbbbbbbbbbbbb...', 'bbbbbbbbbbbbbbbbbbbbbbbbbbbbbbb.', '.bb.bbbbbbbbbbbbbbbbbbbbbbbbbbbb', 'b.....bbbbbbbbbbbbbbbbbbbbbbbbb.', '..........bbbbbbbbbbbbbbbbbb....', '..............bbb...............'];

/** The light down there: everything takes on the colour of the water, the more the deeper (`down` from 0 to 1). A `lamp` close by keeps some of the own colour. */
export function wet(scene, down = 0.4, lamp = 0) {
  const { water } = scene, dim = scene.dim(0, lamp);
  return colour => mix(dim(colour), water[1], (0.14 + down * 0.3) * (1 - lamp));
}

/** Row for somebody `tall` rows high, `share` from 0 (just below the surface) to 1 (at the bottom, or where the menu begins). */
export const level = ({ open }, share, tall = 8) => EDGE + 3 + share * Math.max(0, open - tall - 5);
/** The same for whoever swims behind the menu, too. */
export const anywhere = (scene, ...where) => level({ open: scene.deep }, ...where);

/** From the dark and back into it: rows that somebody still has to climb. */
export const dive = ({ deep }, time, takes, up = 3, down = 3) => (1 - ramp(time, 0, up) + ramp(time, takes - down, takes)) * (deep + 6);

/** The water itself, drawn once for this light. */
export function drawDepths(scene) {
  const { width, deep, sink, colours: { water0, water1 }, below } = scene, dim = scene.dim();
  scene.water = [mix(water1, dim(BODY), 0.6), mix(water1, dim(DARK), 0.75), mix(water1, dim(ABYSS), 0.85)];
  if (!deep) return;
  const [light, middle, dark] = scene.water, tones = range(17, i => i < 7 ? mix(mix(light, water0, 0.2), middle, i / 7) : mix(middle, dark, (i - 7) / 9));
  below.reset(width, deep + sink).plot((x, y) => tones[Math.floor(clamp(y / deep) * 15.99 + bayer(x, y))]);
}

/** Bubbles that rise from a place to the `surface`, `age` in seconds since the first one. */
export const bubbles = (p, scene, x, y, age, count = 6, apart = 0.4, pace = 6, surface = EDGE) => range(count, i => {
  const time = age - i * apart, row = y - time * pace;
  if (time > 0 && row > surface + 2) p.faded(0.7, () => p.rect(x + Math.sin(time * 3 + i * 2) * 1.6, row, i % 3 ? 1 : 2, i % 3 ? 1 : 2, mix(scene.water[0], WHITE, 0.6)));
});

/** A jellyfish, it pushes itself up and sinks again. (x, y) is the middle of its bell. */
export function jelly(p, scene, x, y, colour, beat = 0, glows = 0) {
  const push = Math.sin(scene.clock * 2.6 + beat), wide = push > 0.3 ? 5 : 7, tone = wet(scene, 0.3, 0.2 + glows * 0.6), left = Math.round(x - wide / 2), row = Math.round(y);
  if (glows) p.glow(Math.round(x), row, 11, 0.55 * glows, colour);
  p.faded(0.85, () => {
    p.rect(left + 1, row - 2, wide - 2, 1, tone(mix(colour, WHITE, 0.5))).rect(left, row - 1, wide, push > 0.3 ? 3 : 2, tone(colour));
    range(3, i => range(4, k => p.dot(x - 2 + i * 2 + Math.sin(scene.clock * 3 + k * 0.9 + beat) * 0.8, row + (push > 0.3 ? 2 : 1) + k, tone(mix(colour, WHITE, 0.25)))));
  });
}

/** Paddles along, (x, y) is its upper left corner. */
export const turtle = (p, scene, x, y, right) => facing(p, Math.round(x), Math.round(y), 17, right).sprite(0, 0, TURTLE[Math.floor(scene.clock * 1.6) % 2], tinted({ s: [122, 142, 70], d: [86, 104, 56], g: [150, 184, 104], b: [206, 190, 130], k: INK }, wet(scene, 0.3, 0.1)));

/** While the river climbs up to the row `tide`, both sides of the usual water line melt into one: `way` is -1 above it and 1 below. */
export function tideway(p, { water, left, width, deep }, tide, way) {
  const risen = clamp((EDGE - tide) / 14), colour = mix(water[0], water[1], 0.55);
  if (risen && deep) range(MELTS, i => { const y = way < 0 ? EDGE - 1 - i : EDGE + i; if (y >= tide) p.faded(risen * (1 - i / MELTS) ** (way < 0 ? 0.8 : 1.6), () => p.rect(-left, y, width, 1, colour)); });
}

/** The whole world below the water line, `play` paints who is on stage there. `p` counts from the corner of the castle. */
export function paintDepths(p, scene, play) {
  const { left, top, width, deep, sink, clock, state, colours, water } = scene, frozen = state.frost > 1, dark = clamp(state.night * 1.4), rows = deep + sink, tide = scene.visitors.tide(), calm = tide >= EDGE;
  if (!deep) return;
  p.origin(0, top + EDGE).stamp(scene.below.shown), p.origin(left, top);
  // Light falls through the waves and does not get far
  const shine = Math.max(colours.daylight * (1 - state.cover * 0.8) * 0.17, state.mountains.moonlight * 0.06) * (frozen ? 0.5 : 1), shafts = range(Math.ceil(width / 58), i => [(i + chance(i, 711)) * 58 - left + Math.sin(clock * 0.3 + i) * 5, 5 + chance(i, 712) * 8]);
  tideway(p, scene, tide, 1);
  if (shine > 0.01 && calm) range(Math.ceil(deep / 3), i => p.faded(shine * (1 - i * 3 / deep), () => shafts.forEach(([from, wide]) => p.rect(from - i * 1.6, EDGE + i * 3 + 1, Math.round(wide + i * 0.7), 3, WHITE))));
  // Dust that never comes to rest, at night some of it glows
  p.faded(0.32, () => range(Math.ceil(width * deep / 420), i => p.dot((chance(i, 751) * width + Math.sin(clock * 0.2 + i) * 6 + clock * (0.4 + i % 3 * 0.3)) % width - left, EDGE + 3 + (chance(i, 752) * deep + clock * 0.5) % (deep - 3), i % 4 || !dark ? mix(water[0], WHITE, 0.5) : [130, 240, 220])));
  paintPassing(p, scene);
  if (dark) p.faded(dark, () => range(Math.ceil(width * (0.6 + deep / 60) / 74), i => {
    const x = (chance(i, 721) * width + i * 74) % width - left + Math.sin(clock * 0.12 + i * 2) * 12;
    jelly(p, scene, x, anywhere(scene, 0.5 + Math.sin(clock * 0.21 + i * 1.7) * 0.45), JELLIES[i % 3], i, dark);
  }));
  paintFish(p, scene, dark);
  range(Math.ceil(width / 100), i => { const every = 9 + i % 3 * 3; bubbles(p, scene, (i + chance(i + Math.floor(clock / every) * 7, 713)) * 100 - left, EDGE + deep + 4, clock % every, 4, 0.5, 7, tide); });
  play(p);
  // Whatever goes down disappears step by step
  const from = Math.round(deep * 0.4);
  range(rows - from, i => p.faded(clamp((i + 1) / (deep - from)) ** 1.4 * 0.86, () => p.rect(-left, EDGE + from + i, width, 1, water[2])));
  if (calm) (frozen ? floes : waves)(p, scene);
}

/** Large ones that are only passing: a turtle, a ray, and far down the shadow of a whale. */
function paintPassing(p, scene) {
  const { clock, left, width, deep, water } = scene, { every, pace } = PASSING, turn = Math.floor(clock / every), way = clock % every * pace, kind = turn % 3, right = chance(turn, 761) > 0.5, wide = [17, 18, 32][kind], x = (right ? way - wide : width - way) - left, y = anywhere(scene, 0.2 + chance(turn, 762) * 0.6 + Math.sin(clock * 0.4) * 0.04);
  if (way > width + wide || deep < 18) return;
  if (kind === 0) turtle(p, scene, x, y, right);
  else if (kind === 1) facing(p, Math.round(x), Math.round(y), 18, right).sprite(0, 0, RAY[Math.floor(clock * 1.2) % 2], tinted({ r: [92, 112, 150], w: [206, 214, 226], t: [70, 86, 122], k: INK }, wet(scene, 0.7)));
  else p.faded(0.5, () => facing(p, Math.round(x), Math.round(EDGE + deep * 0.62), 32, right).sprite(0, 0, WHALE, { b: mix(water[2], INK, 0.35) }));
}

/** Shoals and those who prefer to be alone. All of them keep away from a finger. */
function paintFish(p, scene, dark) {
  const { left, width, clock, deep, touch } = scene, { x: fingerX = 0, y: fingerY = 0 } = touch.last.depths ?? {}, fright = clamp(1 - touch.since('depths', clock) / 3), lazy = 1 - dark * 0.55, crowd = 0.7 + deep / 60;
  const swim = (i, speed, wide) => { const way = width + wide, at = (chance(i, 731) * way + clock * speed) % way; return i % 2 ? width - at - left : at - wide - left; };
  const shy = (x, y) => { const dx = x - fingerX, dy = y - fingerY, away = Math.hypot(dx, dy) || 1, push = fright && away < SHY ? (SHY - away) * fright / away : 0; return [Math.round(x + dx * push * 1.4), Math.round(Math.max(EDGE + 3, y + dy * push))]; };
  range(Math.max(2, Math.round(width * crowd / 110)), i => {
    const from = swim(i, 5 + i % 3 * 1.6, 60), share = chance(i, 732), y = anywhere(scene, share, 9) + 4, tone = wet(scene, share), colour = tone(SHOALS[i % 3]), tail = tone(mix(SHOALS[i % 3], INK, 0.3)), right = i % 2 === 0;
    range(11, k => {
      const [x, row] = shy(from + chance(k, 733 + i) * 28 + Math.sin(clock * 1.3 + k) * 1.5, y + (chance(k, 734 + i) - 0.5) * 9 + Math.sin(clock * 0.9 + k * 0.8 + from / 14) * 1.4);
      p.rect(x, row, 2, 1, colour).dot(right ? x - 1 : x + 2, row, tail);
    });
  });
  range(Math.max(2, Math.round(width * crowd / 120)), i => {
    const { rows, colours } = FISH[i % 3], share = chance(i, 735), [x, y] = shy(swim(i + 5, (3 + i % 2 * 1.2) * lazy, 30), anywhere(scene, share, 5) + 2 + Math.sin(clock * 0.7 + i * 2) * 1.6);
    facing(p, x, y, 8, (i + 5) % 2 === 0).sprite(0, 0, rows, tinted(colours, wet(scene, share * 0.7)));
  });
}

/** Little waves on the water line, `row(x)` tells how high it stands. */
export function waves(p, { clock, colours, water, left, width }, row = () => EDGE) {
  const wave = x => Math.round(row(x) + Math.sin(x * 0.13 + clock * 1.5) * 0.7 + Math.sin(x * 0.05 - clock * 0.8) * 0.6), columns = range(Math.ceil(width / 4), i => i * 4 - left), foam = mix(water[0], mix(colours.trim, colours.sky2, 0.5), 0.7);
  columns.forEach(x => p.rect(x, wave(x), 4, Math.max(1, Math.round(row(x)) + 2 - wave(x)), water[0]));
  columns.forEach(x => p.rect(x, wave(x), 4, 1, foam));
}

/** Ice at the glass, as thick as it is. */
function floes(p, { colours, water, left, width }) {
  const ice = mix(colours.ice, water[0], 0.25);
  p.rect(-left, EDGE - 1, width, 1, colours.snow).rect(-left, EDGE, width, 3, ice);
  range(Math.ceil(width / 4), i => p.rect(i * 4 - left, EDGE + 3, 4, chance(i, 741) > 0.6 ? 2 : chance(i, 741) > 0.3 ? 1 : 0, ice));
}

/** Where a finger touches the glass bubbles rise. */
export const paintTickle = (p, scene, { x, y, time }) => range(3, i => bubbles(p, scene, x + (i - 1) * 3, y, time - i * 0.12, 4, 0.22, 8));

/* ---------- Who lives there ---------- */

export const SPONGE = ['yyyyyyy', 'ywbybwy', 'ywwywwy', 'yyrrryy', 'wwwrwww', 'ooooooo'], STAR = ['...p...', '...p...', '.ppppp.', 'ppkpkpp', '.pprpp.', '.ggvgg.', '.ggggg.'];
const LEGS = [['.l...l.', '.k...k.'], ['..l.l..', '..k.k..'], ['.l...l.', 'k.....k']];
export const CHEEKY = { y: [252, 222, 82], l: [252, 222, 82], w: WHITE, b: [70, 150, 220], r: [206, 62, 58], o: [156, 100, 54], k: INK }, SHOCK = { ...CHEEKY, l: WHITE, y: INK, o: INK, w: [255, 250, 180] }, LAZY = { p: [255, 146, 150], l: [255, 146, 150], g: [120, 196, 92], v: [150, 100, 190], r: [176, 60, 70], k: INK };

/** Somebody in the water, (x, y) is the upper left corner. The legs hang, or kick while swimming. */
export function floats(p, scene, x, y, rows, colours, { right = true, swims = false, sits = false } = {}) {
  const tools = facing(p, Math.round(x), Math.round(y), 7, right);
  tools.sprite(0, 0, rows, colours), sits || tools.sprite(0, rows.length, LEGS[swims ? 1 + Math.floor(scene.clock * 6) % 2 : 0], colours);
  return tools;
}

export function sponge(p, scene, x, y, { shocked, cheers, tone = wet(scene, 0.1, 0.35 + scene.state.night * 0.25), ...how } = {}) {
  const colours = shocked && Math.floor(scene.clock * 12) % 2 ? SHOCK : tinted(CHEEKY, tone), tools = floats(p, scene, x, y, SPONGE, colours, how), arm = cheers ? 1 : 4;
  tools.rect(-1, arm, 1, 2, colours.y), tools.rect(7, arm, 1, 2, colours.y);
  return tools;
}

export const star = (p, scene, x, y, { tone = wet(scene, 0.1, 0.35 + scene.state.night * 0.25), ...how } = {}) => floats(p, scene, x, y, STAR, tinted(LAZY, tone), how);

/** Whoever has no fins takes a soap bubble, (x, y) is its middle. */
export function soap(p, { clock }, x, y, radius) {
  const tones = [WHITE, [190, 230, 255], [255, 210, 240], [210, 255, 226]], steps = Math.round(radius * 5);
  p.faded(0.75, () => range(steps, i => { const angle = i / steps * Math.PI * 2; p.dot(x + Math.cos(angle) * (radius + Math.sin(clock * 3 + angle * 2) * 0.5), y + Math.sin(angle) * (radius - Math.sin(clock * 3 + angle * 2) * 0.5), tones[Math.floor(i / steps * 8 + clock) % 4]); }));
  p.rect(x - radius * 0.55, y - radius * 0.6, 2, 1, WHITE).dot(x - radius * 0.7, y - radius * 0.35, WHITE);
}
