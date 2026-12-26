// Characters and tricks that several shows share: pupils, guards, ghosts, the flying car, the cock and everything that sparkles.
// Nothing here needs another file before the first picture, so every show can fetch from here.
import { GLOW, INK, Painter, WHITE, chance, facing, mix, puff, range, tinted } from './pixels.js';
import { SKIN, WALKING } from './village.js';
import { FLOOR, GUARD, UNIFORM } from './watch.js';

export const GOLD = [246, 196, 74], RED = [208, 62, 46], STEEL = [186, 192, 208], WOOD = [150, 100, 62], ROBE = [62, 56, 92], SOOT = [58, 52, 60], PALE = [226, 226, 236];
/** The brave, the cunning, the clever and the loyal ones. Nobody needs their names, everybody knows their colours. */
export const HOUSES = [
  { colour: [204, 52, 46], sign: ['...g...', '...g...', '...g...', '...g...', '.ggggg.', '...g...', '...g...'] },
  { colour: [58, 148, 84], sign: ['..ggg..', '.g...g.', '.gg....', '...gg..', '.....g.', '.g...g.', '..ggg..'] },
  { colour: [66, 104, 200], sign: ['...g...', '..ggg..', 'ggggggg', '.ggggg.', '..ggg..', '.gg.gg.', '.g...g.'] },
  { colour: [236, 186, 56], sign: ['.gg.gg.', 'ggggggg', 'ggggggg', '.ggggg.', '..ggg..', '...g...', '.......'] },
];
export const HAIR = [[46, 38, 44], [206, 98, 48], [128, 84, 54], [238, 208, 120]];

const FIGURE = [['.hhh.', '.hff.', '.sss.', 'rrrrr', 'rrrrr', '.rrr.', '.p.p.'], ['.hhh.', '.hff.', '.sss.', 'rrrrr', 'rrrrr', '.rrr.', '..pp.']], HAT = ['..k..', '.kkk.', 'kkkkk'];

/** The colour of somebody who has looked into the wrong eyes. */
const petrified = ([r, g, b]) => { const grey = 70 + (r + g + b) / 3 * 0.45; return [grey, grey, grey + 8]; };

/**
 * Somebody in a robe, `who` comes from `guest()`. `wand` is raised from -1 (down) over 0 (level) to 1 (straight up), `lift` are the rows above the floor, `sooty` after an explosion, `stone` when petrified.
 * Returns the tip of the wand.
 */
export function pupil(p, scene, { x, down = 0, right = true, walks = false }, { hair = HAIR[0], scarf, robe = ROBE, hat, beard, wand, lift = 0, sooty, stone } = {}) {
  const dim = stone ? petrified : scene.dim(0, 0.6), y = Math.round(FLOOR - 7 + down - lift), { at, sprite, rect } = facing(p, Math.round(x), y, 5, right);
  sprite(0, 0, FIGURE[walks ? Math.floor(scene.clock * 5 + x) % 2 : 0], tinted({ h: sooty ? SOOT : hair, f: sooty ? SOOT : SKIN, s: scarf ?? robe, r: robe, p: INK }, dim));
  if (sooty) rect(0, -1, 1, 1, dim(SOOT)), rect(2, -2, 1, 2, dim(SOOT)), rect(4, -1, 1, 1, dim(SOOT)), rect(3, 1, 1, 1, WHITE);
  if (scarf) rect(0, 3, 1, 2, dim(scarf));
  if (beard) rect(2, 2, 2, 3, dim(beard));
  if (hat) sprite(0, -3, HAT, { k: dim(hat) });
  if (wand === undefined) return null;
  return aim(p, at, y, wand, dim([176, 122, 74]));
}

/** What somebody holds in the hand, returns its tip. */
function aim(p, at, y, raised, colour) {
  const angle = raised * Math.PI / 2, tip = [at(5 + Math.round(Math.cos(angle) * 3), 1), y + 3 - Math.round(Math.sin(angle) * 4)];
  p.line(at(4, 1), y + 3, ...tip, colour);
  return tip;
}

const CHAP = [['.hhh.', '.hff.', '.fff.', 'sccc.', 'sccc.', '.ttt.', '.t.t.'], ['.hhh.', '.hff.', '.fff.', 'sccc.', 'sccc.', '.ttt.', '..tt.']], OVERALL = [226, 208, 156], SUGAR = [246, 246, 252];

/**
 * Somebody in trousers, otherwise like `pupil`. `wild` hair stands up all the time, with `blown` it flies back, `pack` is what ghost hunters carry on their backs,
 * `skin` and `beard` are for those who are no ordinary people, `aims` is raised like a wand, `goo` from 0 to 1 is how much `slime` sticks to them. Returns the tip of what they hold.
 */
export function chap(p, scene, { x, down = 0, right = true, walks = false }, { hair = HAIR[2], coat = OVERALL, sleeves = coat, trousers = coat, skin = SKIN, beard, wild, blown, pack, aims, cheers, lift = 0, goo = 0, slime = SUGAR } = {}) {
  const light = scene.dim(0, 0.6), dim = goo ? colour => light(mix(colour, slime, goo * 0.7)) : light, y = Math.round(FLOOR - 7 + down - lift), { at, sprite, rect } = facing(p, Math.round(x), y, 5, right);
  sprite(0, 0, CHAP[walks ? Math.floor(scene.clock * 6 + x) % 2 : 0], tinted({ h: hair, f: skin, s: sleeves, c: coat, t: trousers }, dim));
  if (beard) rect(1, 2, 3, 3, dim(beard)), rect(2, 5, 1, 1, dim(beard));
  if (wild || blown) [[0, 0], [-1, 1], [0, -1], [2, -1], ...wild ? [[4, 0], [-1, -1]] : [[-2, 0]]].forEach(([dx, dy]) => rect(dx, dy, 1, 1, dim(hair)));
  if (cheers) rect(0, 0, 1, 3, dim(sleeves)), rect(4, 0, 1, 4, dim(sleeves));
  if (pack) rect(-2, 2, 2, 4, dim(INK)), rect(-2, 3, 1, 1, [255, 74, 60]);
  if (goo > 0.4) rect(0, -1, 4, 1, light(slime)), rect(-1, 4, 1, 2, light(slime));
  return aims === undefined ? null : aim(p, at, y, aims, dim(pack ? [70, 66, 78] : WOOD));
}

/** What comes out of those packs: fire with a blue flicker around it. */
export const proton = (p, scene, from, to, i, wild = 2) => (ray(p, scene, from, to, i % 2 ? [255, 120, 50] : [255, 156, 60], wild), p.faded(0.7, () => ray(p, scene, from, to, [96, 140, 255], wild * 2.4)));

const easel = new Painter();
/** Draws something `wide` and `tall` on a sheet of its own and brings it into the picture larger or smaller, (x, y) is its middle. */
export function grown(p, x, y, wide, tall, size, draw) {
  const [across, up] = Array.isArray(size) ? size : [size, size], width = Math.max(1, Math.round(wide * across)), height = Math.max(1, Math.round(tall * up));
  draw(easel.reset(wide, tall));
  p.context.imageSmoothingEnabled = false;
  p.context.drawImage(easel.canvas, Math.round(x - width / 2), Math.round(y - height / 2), width, height);
}

const SPOOK = ['...ggggg...', '..glggggg..', '.glgwkgwkg.', '.gggwkgwkg.', 'ggggggggggg', 'ggggggggggg', '.gggggggdd.', '..ggggddd..', '...gdddd...', '....dd.d...'];
/** A green ghost with a big mouth, (x, y) is its middle. */
export function ghost(p, scene, x, y, size, { right = true, eats, scared } = {}) {
  p.glow(Math.round(x), Math.round(y), Math.max(2, Math.round(13 * size)), 0.4, [120, 230, 110]);
  p.faded(0.9, () => grown(p, x, y, 11, 10, size, pen => {
    const { sprite, rect } = facing(pen, 0, 0, 11, right), opens = scared || eats && Math.floor(scene.clock * 7) % 2;
    sprite(0, 0, SPOOK, tinted({ g: [124, 212, 96], l: [204, 250, 170], d: [70, 150, 74], w: WHITE, k: INK }, scene.dim(0, 0.75)));
    rect(3, 5, 6, opens ? 3 : 1, [92, 30, 50]);
    if (opens) rect(4, 5, 1, 1, WHITE), rect(7, 5, 1, 1, WHITE);
    rect(-1 + Math.floor(scene.clock * 4) % 2, 4, 2, 2, [124, 212, 96]);
  }));
}

/** Sparks that fly apart, `age` in seconds. */
export const burst = (p, x, y, age, colours, count = 18, far = 12, lasts = 1.3) => age > 0 && age < lasts && range(count, i => {
  const angle = i * 2.4, way = Math.sqrt(age / lasts) * far * (0.5 + chance(i, 601) * 0.5);
  p.faded((1 - age / lasts) * 1.5, () => p.rect(x + Math.cos(angle) * way, y + Math.sin(angle) * way * 0.8 + age * age * 3, 1 + i % 2, 1 + i % 2, colours[i % colours.length]));
});

/** A ray of magic that never keeps still. */
export function ray(p, { clock }, [x1, y1], [x2, y2], colour, wild = 2) {
  const steps = Math.max(1, Math.ceil(Math.hypot(x2 - x1, y2 - y1) / 4)), beat = Math.floor(clock * 14) % 997;
  let last = [x1, y1];
  range(steps, i => {
    const way = (i + 1) / steps, off = i + 1 < steps ? (chance(beat * 31 + i, 602) - 0.5) * 2 * wild : 0, next = [x1 + (x2 - x1) * way, y1 + (y2 - y1) * way + off];
    p.line(last[0], last[1] + 1, next[0], next[1] + 1, colour).line(...last, ...next, mix(colour, WHITE, 0.6));
    last = next;
  });
}

/** Stars around the head of somebody who has bumped into something. */
export const dizzy = (p, { clock }, x, y) => range(4, i => p.rect(x + Math.cos(clock * 5 + i * 1.57) * 6, y + Math.sin(clock * 5 + i * 1.57) * 1.6, 1, 1, GOLD));

/** A guard, `bare` without his helmet, `flat` on his back. */
export function guard(p, scene, { x, down = 0, right = true, walks = false }, { bare, flat, hop = 0, stone } = {}) {
  const dim = stone ? petrified : scene.dim(0, 0.3), colours = tinted({ ...UNIFORM, k: HAIR[2] }, dim), left = Math.round(x), y = FLOOR - 6 + down - hop;
  if (flat) return void p.rect(left - 2, FLOOR - 3, 6, 3, colours.b).rect(left + 4, FLOOR - 3, 3, 2, colours.f).rect(left + 7, FLOOR - 3, 1, 3, bare ? colours.k : colours.h).rect(left - 4, FLOOR - 1, 2, 1, dim(INK));
  const rows = GUARD.map(row => bare ? row.replace(/h/g, 'k') : row);
  facing(p, left, y, 5, right).sprite(0, walks ? Math.floor(scene.clock * 5) % 2 : 0, rows, colours);
}

const PURPLE = [150, 62, 116], SEATED = ['.y.y..', '.yyy..', '.hhh..', '.hff..', '.dddd.', 'dddddf', '.ddddd', '..dddd', '....dd'];
/** The queen, `who` comes from `guest()`. `sits` on a bench with her feet on the floor. */
export function queen(p, scene, who, { sits, ...how } = {}) {
  const dim = scene.dim(0, 0.35), { x, down = 0, right = true } = who;
  if (sits) return void facing(p, Math.round(x), FLOOR - 9, 6, right).sprite(0, 0, SEATED, tinted({ y: GOLD, h: HAIR[1], f: SKIN, d: PURPLE }, dim));
  chap(p, scene, who, { hair: HAIR[1], coat: PURPLE, trousers: PURPLE, ...how });
  facing(p, Math.round(x), FLOOR - 9 + down - (how.lift ?? 0), 5, right).sprite(0, 0, ['.y.y', '.yyy'], { y: dim(GOLD) });
}

/** One of the two royal children, their crowns are still a little too large. */
export function royal(p, scene, { x, down = 0, right = true, walks = false }, i, { lift = 0, aims, struck } = {}) {
  const dim = scene.dim(0, 0.35), coat = dim([[70, 116, 196], [226, 110, 150]][i]), { sprite, rect } = facing(p, Math.round(x), Math.round(FLOOR - 6 + down - lift), 4, right);
  sprite(0, 0, WALKING[walks ? Math.floor(scene.clock * 5 + i) % 2 : 1], { h: dim(HAIR[i ? 3 : 2]), f: dim(SKIN), j: coat, p: i ? coat : dim([58, 60, 88]) });
  if (struck) rect(1, 0, 3, 3, scene.colours.snow), rect(-2, -2, 4, 1, dim(GOLD));                                            // there it flies
  else sprite(0, -2, ['y..y', 'yyyy'], { y: dim(GOLD) });
  if (aims) rect(-1, 0, 1, 2, coat), rect(-1, -1, 2, 1, aims);
}

/** The cock from dawn.js. */
export const COCK = ['........', '.....rr.', '.....wwo', 't....wwr', 'tt..www.', 'ttwwwww.', '.twwwww.', '..wwww..', '...o.o..'];
export const CROWING = ['....rr.o', '....wwo.', 't...wwwo', 'tt..wwr.', 'ttwwwww.', '.twwwww.', '..wwwww.', '..wwww..', '...o.o..'];
export const FLYING = ['..v..rr.', '..vv.wwo', 't.vvvwwr', 'ttvvwww.', 'ttwwwww.', '.twwwww.', '..wwww..', '........', '........'];
export const PLUMES = { r: [222, 62, 54], w: [246, 240, 228], v: [214, 206, 196], o: GOLD, t: [44, 128, 112] };

const CAR = [
  '.....wwwwwww......',
  '....wggwgggw......',
  '...wgfgwgfggw.....',
  '.bbbbbbbbbbbbbbb..',
  'bbbbbbbwbbbbbbbbbl',
  'sbbbbbbbbbbbbbbbbs',
  '..kkk.......kkk...',
  '..kok.......kok...',
  '...k.........k....',
];

/** The old blue car, (x, y) is the middle of its roof. */
export function motorcar(p, scene, x, y, right) {
  const { clock, state } = scene, dim = scene.dim(0, 0.35), { sprite, at } = facing(p, Math.round(x) - 9, Math.round(y), 18, right);
  sprite(0, 0, CAR, tinted({ b: [106, 176, 214], w: [214, 236, 244], g: [70, 98, 124], f: [240, 170, 120], s: STEEL, k: INK, o: STEEL, l: GLOW }, dim));
  if (state.night > 0.2) p.glow(at(18, 1), Math.round(y) + 5, 16, 0.6).faded(0.25, () => range(18, i => p.rect(at(18 + i, 1), Math.round(y) + 4 - Math.round(i * 0.12), 1, 2 + Math.round(i * 0.3), GLOW)));
  if (Math.floor(clock * 5) % 4) range(4, i => { const age = (clock * 1.4 + i / 4) % 1; p.faded((1 - age) * 0.6, () => puff(p, at(-3 - age * 14, 2), Math.round(y) + 4 - age * 4, 1 + Math.round(age * 2), scene.steam(0.6))); });
}

/** The boy from another time and his board without wheels. */
export const BOARD = [255, 104, 178];
export const BOY = { hair: HAIR[2], coat: [226, 78, 50], sleeves: [120, 160, 206], trousers: [66, 92, 150] };
/** It hovers two rows above the ground, `y` is its own row. */
export function board(p, scene, x, y) {
  const dim = scene.dim(0, 0.6);
  p.rect(x - 1, y, 9, 1, dim(BOARD)).dot(x - 2, y - 1, dim(BOARD)).dot(x + 8, y - 1, dim(BOARD)).rect(x + 1, y, 2, 1, dim([120, 236, 160])).rect(x, y + 1, 2, 1, [150, 226, 255]).rect(x + 5, y + 1, 2, 1, [150, 226, 255]);
  p.glow(Math.round(x) + 3, Math.round(y) + 2, 7, 0.45, [120, 200, 255]);
}

/* ---------- From fellows.js and quest.js ---------- */

export const GREY = { hair: [206, 206, 214], beard: [222, 222, 230], hat: [128, 132, 150], robe: [128, 132, 150] };
export const ELF = { hair: [246, 226, 150], coat: [112, 158, 92], trousers: [124, 104, 78] }, DWARF = { hair: [150, 156, 172], coat: [122, 82, 60], trousers: [82, 66, 62], beard: [214, 104, 44] };
/** Four small ones with bare feet and a healthy appetite. */
export const SMALL = [{ hair: HAIR[0], coat: [92, 126, 84] }, { hair: [222, 180, 100], coat: [150, 112, 74] }, { hair: HAIR[2], coat: [196, 164, 70] }, { hair: HAIR[1], coat: [92, 120, 176] }];
const LITTLE = ['.hhh.', 'hhhff', 'hhfff', '.hfff', '.ccc.', 'fccc.', '.ttt.'], FEET = ['ff.ff', '.fff.'];

/** One of them, not even as tall as everybody else. */
export function halfling(p, scene, { x, down = 0, right = true, walks = false }, { hair, coat, trousers = [96, 74, 62], cloak, lift = 0, cheers, sooty }) {
  const dim = scene.dim(0, 0.6), { sprite, rect } = facing(p, Math.round(x), Math.round(FLOOR - 8 + down - lift), 5, right);
  sprite(0, 0, [...LITTLE, FEET[walks ? Math.floor(scene.clock * 7 + x) % 2 : 0]], tinted({ h: sooty ? SOOT : cloak ?? hair, f: sooty ? SOOT : SKIN, c: cloak ?? coat, t: trousers }, dim));
  if (cheers) rect(-1, 2, 1, 3, dim(cloak ?? coat)), rect(5, 2, 1, 3, dim(cloak ?? coat));
}

const STALLION = ['...........kk..', '..........bbbb.', '.........mbbbeb', '........mbbbbbb', 't..bbbbbmbbb...', 'tbbbbbbbbbbb...', 'tbbbbbbbbbb....', '.bbbbbbbbbb....'], GRAZING = ['...............', '...............', '...............', 't..bbbbbmbb....', 'tbbbbbbbmbbb...', 'tbbbbbbbbmbbb..', '.bbbbbbbbb.bbe.', '...........bbb.'];
const LEGS = [['.bb.....bb.....', '.b.b....b.b....', '.h.h....h.h....'], ['..bb...bb......', '..bb...b.b.....', '..hh...h.h.....'], ['bb.......bb....', 'b.b.......bb...', 'h..h.......hh..']];
/** Horse and rider. With `bows` he leans down on one side, it `grazes`, `gallops` or carries a `pack` instead of him. */
export function mount(p, scene, { x, down = 0, right = true, walks = false }, { horse, robe, hood, hat, gallops, bows = 0, grazes, pack, staff, lift = 0 }) {
  const dim = scene.dim(0, 0.6), beat = walks ? Math.floor(scene.clock * (gallops ? 9 : 5)) % 2 : 0, y = Math.round(FLOOR - 11 + down - lift - (gallops && beat ? 1 : 0)), { sprite, rect, at } = facing(p, Math.round(x), y, 15, right);
  sprite(0, 0, [...(grazes ? GRAZING : STALLION), ...LEGS[walks ? gallops ? beat + 1 : beat : 0]], tinted({ b: horse, m: mix(horse, INK, 0.4), t: mix(horse, INK, 0.4), k: horse, e: INK, h: mix(horse, INK, 0.6) }, dim));
  if (pack) return void (rect(2, 1, 6, 4, dim([196, 164, 116])), rect(3, 0, 4, 1, dim([120, 150, 96])), rect(1, 2, 1, 2, dim(STEEL)));
  const lean = Math.round(bows * 3), top = -4 + lean;
  if (gallops) rect(-3 - beat, 1, 5, 2, dim(robe)), rect(0, -1, 4, 2, dim(robe));
  rect(3, top + 3, 5, 6 - lean, dim(robe)), rect(6 + lean, top + 4, 3, 2, dim(robe)), rect(4 + lean, top, 4, 3, dim(hood ? robe : hat ?? HAIR[2])), rect(5 + lean, top + 1, 3, 2, hood ? [4, 4, 10] : dim(SKIN));
  if (hood) rect(3 + lean, top - 1, 3, 1, dim(robe)); else if (hat) rect(5 + lean, top + 2, 3, 3, dim(hat));
  if (staff) p.line(at(9, 1), y + 3, at(13, 1), y - 8, dim(WOOD)).rect(at(13, 1), y - 9, 1, 2, hat ? WHITE : dim(STEEL));
}

const EAGLE = [['......bbb..........', '.....dbbbb.........', '......dbbbb........', '.......dbbbb...ww..', 'bb.....bbbbbbbwwkoo', 'bbbbbbbbbbbbbbbww..', '..bbbbbbbbbbb......', '......oo...........'], ['...............ww..', 'bb.....bbbbbbbwwkoo', 'bbbbbbbbbbbbbbbww..', '..bbbbbbbbbbb......', '.....oodbbbb.......', '......dbbbb........', '.....dbbb..........', '....dbb............']];
/** One of the great birds, large enough for a passenger on (x, y). */
export function eagle(p, scene, x, y, right, i = 0) {
  const flap = Math.floor(scene.clock * 3 + i * 0.6) % 2;
  grown(p, x, y + (flap ? 7 : 1), 19, 8, 1.6, pen => facing(pen, 0, 0, 19, right).sprite(0, 0, EAGLE[flap], tinted({ b: [150, 106, 70], d: [104, 72, 54], w: [246, 238, 222], o: [246, 186, 70], k: INK }, scene.dim(0, 0.5))));
}

const CREEP = ['...shshs..', '..sssssss.', '..swwswws.', '..swkswks.', '...sssss..', '....kks...', '.ssssss...', 'ss.sss.s..', 's..tt..s..', 'ss.s.ss...'];
/** A thin pale creature with very large eyes, (x, y) is its upper corner. */
export function creeper(p, scene, x, y, right, { reaches, holds } = {}) {
  const dim = scene.dim(0, 0.7), { sprite, rect } = facing(p, Math.round(x), Math.round(y), 10, right), skin = [186, 194, 158];
  sprite(0, 0, CREEP, tinted({ s: skin, h: [120, 112, 104], w: [190, 236, 255], k: INK, t: [128, 100, 76] }, dim));
  if (reaches || holds) rect(6, holds ? 5 : 6 + Math.floor(scene.clock * 5) % 2, 5, 1, dim(skin));
}

/* ---------- The world of cubes ---------- */

const HISSER = ['lggdgg', 'gkggkg', 'gkggkg', 'ggkkgg', 'gkkkkg', 'gkggkg', '.gdgg.', '.gggl.', '.dggg.'], PADS = [['gg..gg', 'dk..kd'], ['.gggg.', '.dkkd.']];
/** Green, silent, and when it is offended it swells and flashes (`fuse` from 0 to 1). */
export function hisser(p, scene, { x, down = 0, right = true, walks = false }, { fuse = 0, hop = 0 } = {}) {
  const flash = fuse && Math.floor(scene.clock * (4 + fuse * 8)) % 2, dim = scene.dim(0, 0.35), size = 1 + fuse * 0.35;
  grown(p, x + 3, FLOOR - 5.5 * size + down - hop, 6, 11, size, pen => facing(pen, 0, 0, 6, right).sprite(0, 0, [...HISSER, ...PADS[walks ? Math.floor(scene.clock * 6) % 2 : 0]], flash ? { l: WHITE, g: [236, 244, 236], d: [214, 226, 214], k: INK } : tinted({ l: [150, 214, 120], g: [92, 176, 84], d: [60, 130, 66], k: INK }, dim)));
}

const BUILDER = ['.hhhh.', '.hhhh.', '.fbfb.', '.frrf.', 'tttttt', 'tttttt', 'fttttf', '.jjjj.'], BOOTS = [['.jj.jj', '.kk.kk'], ['..jjj.', '..kkk.']];
/** Builds whatever comes to mind, `holds` is the colour of the cube in the hand and `works` lets the arm swing. */
export function builder(p, scene, { x, down = 0, right = true, walks = false }, { holds, works, hop = 0 } = {}) {
  const dim = scene.dim(0, 0.35), { sprite, rect } = facing(p, Math.round(x), Math.round(FLOOR - 10 + down - hop), 6, right), up = works && Math.floor(scene.clock * 6) % 2;
  sprite(0, 0, [...BUILDER, ...BOOTS[walks ? Math.floor(scene.clock * 6) % 2 : 0]], tinted({ h: [92, 62, 48], f: [214, 160, 124], b: [82, 84, 178], r: [122, 78, 60], t: [58, 172, 172], j: [74, 78, 168], k: [80, 80, 92] }, dim));
  rect(5, up ? 3 : 5, 3, 1, dim([214, 160, 124]));
  if (holds) rect(7, up ? 1 : 4, 3, 3, dim(holds)), rect(7, up ? 1 : 4, 3, 1, dim(mix(holds, WHITE, 0.35)));
}

const KITTY = [['.....o.o', 'o....ooo', 'o....gog', 'oooooopo', '.ooooo..', '.o.o.o..'], ['.....o.o', '.o...ooo', '.o...gog', 'oooooopo', '.ooooo..', '.oo.oo..']];
/** The only one those green fellows are afraid of. */
export const kitty = (p, scene, { x, down = 0, right = true, walks = false }) => facing(p, Math.round(x), FLOOR - 6 + down, 8, right).sprite(0, 0, KITTY[Math.floor(scene.clock * (walks ? 7 : 1.5)) % 2], tinted({ o: [240, 156, 70], g: [96, 200, 96], p: [255, 170, 170] }, scene.dim(0, 0.35)));

/** A cube of `size` with light on two of its edges, (x, y) is its upper left corner. */
export const cube = (p, x, y, size, colour) => p.rect(x, y, size, size, colour).rect(x, y, size, 1, mix(colour, WHITE, 0.32)).rect(x, y + size - 1, size, 1, mix(colour, INK, 0.35)).rect(Math.round(x) + size - 1, y + 1, 1, size - 2, mix(colour, INK, 0.2));
