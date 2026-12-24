// The small scenes away from the castle: on the river, on the banks and hills, and in the sky. See moments.js for how they take turns.
import { WATER, near } from './castle.js';
import { flight } from './dragon.js';
import { gateShow } from './gate.js';
import { balloonAt } from './guests.js';
import { GLOW, INK, WHITE, bayer, chance, clamp, facing, lamp, mix, puff, ramp, range, tinted } from './pixels.js';
import { SKIN } from './village.js';
import { berth } from './visitors.js';
import { BANK, afloat, mirror, splash } from './water.js';
import { during, glide, love, shown } from './wonders.js';

const RED = [208, 62, 46], GOLD = [246, 196, 74], WOOD = [150, 100, 62];
const START = [92, 304];                                  // where hare and hedgehog meet, on both banks
const FENCE = 104;                                        // on the hill to the left

/** Room on the river for something that is `span` wide, if nobody else is expected there. */
const river = (takes, span) => ({ layer: 'river', takes, place: (scene, start, _, turn) => during(scene, start, takes, gateShow) || scene.visitors.expects(scene, 'river', start, start + takes) ? null : berth(scene, turn, start, takes, span) });
/** The sky, as long as neither the dragon nor anybody else is up there. */
export const sky = (scene, start, takes) => during(scene, start, takes, moment => flight(moment)) || scene.visitors.expects(scene, 'sky', start, start + takes) ? null : 0;

/** The stages away from the castle, see `STAGES` in moments.js. */
export const TALES = {
  river: {
    every: [250, 100],
    cast: {
      frog: { ...river(34, 16), paint: paintFrog },
      swans: { ...river(40, 44), paint: paintSwans },
      nutshells: { ...river(44, 62), paint: paintNutshells },
      seal: { ...river(36, 24), paint: paintSeal },
    },
  },
  banks: {
    every: [310, 140],
    cast: {
      hare: { layer: 'path', takes: 32, paint: paintHare, place: ({ left, state }) => left + START[0] < 14 || state.village.lanterns ? null : 0 },
      sheep: { layer: 'hills', takes: 34, paint: paintSheep, place: (scene, start, takes) => scene.left + FENCE < 18 || scene.visitors.expects(scene, 'sky', start, start + takes) ? null : 0 },
    },
  },
  sky: {
    every: [410, 170],
    cast: {
      baron: { layer: 'sky', takes: 10, paint: paintBaron, place: (scene, start, takes) => balloonAt(scene, start) === null ? sky(scene, start, takes) : null },
      shapes: { layer: 'clouds', takes: 56, paint: paintShape, place: clouds },
    },
  },
};

/* ---------- River ---------- */

const FROG = ['.y.y.y.', '.yyyyy.', '.eg.ge.', 'ggggggg', 'gmmmmmg', 'glllllg', 'gg.l.gg'], CROAK = ['.y.y.y.', '.yyyyy.', '.eg.ge.', 'ggggggg', 'grrrrrg', 'grrrrrg', 'gg.l.gg'];

/** The frog king waits on his lily pad. No princess comes, but a fly does. */
function paintFrog(p, scene, { x: start, time, takes }) {
  const { top, clock } = scene, line = top + WATER + BANK + 1, dim = scene.dim(0.5), x = start + 3, here = shown(time, takes, 1.2), jumps = [2, takes - 4], bob = Math.sin(clock * 1.3) > 0.4 ? 1 : 0;
  const colours = { ...tinted({ y: GOLD, g: [96, 168, 82], m: [58, 116, 64], l: [206, 224, 140], r: [230, 120, 116] }, dim), e: clock % 4 < 0.2 ? dim([96, 168, 82]) : [255, 244, 190] }, pad = [[92, 156, 88], [66, 122, 74]].map(dim);
  p.faded(here, () => p.rect(x - 2, line + bob, 13, 1, pad[0]).rect(x - 3, line + 1 + bob, 15, 1, pad[0]).rect(x - 1, line + 2 + bob, 11, 1, pad[1]).rect(x + 9, line + bob, 2, 2, scene.colours.water0).dot(x + 11, line + bob, dim([250, 190, 214])).dot(x + 11, line - 1 + bob, dim([250, 214, 228])));
  // The fly circles closer, until his tongue is faster
  const snap = 17, fly = [x + 3 + Math.cos(clock * 3.1) * 7, line - 12 + Math.sin(clock * 4.7) * 3], sits = time > jumps[0] + 0.9 && time < jumps[1];
  const arc = (from, reach) => {
    const way = clamp((time - from) / 0.9);
    return [Math.round(x + reach * (from === jumps[0] ? 1 - way : -way)), Math.round(line - 6 - Math.sin(way * Math.PI) * 9 + (from === jumps[0] ? 1 - way : way) * 7)];
  };
  if (sits) {
    const croaks = time > 8 && time < 14 && clock % 1.2 < 0.5, eats = time > snap && time < snap + 0.35;
    p.sprite(x, line - 6 + bob, croaks || eats ? CROAK : FROG, colours);
    if (eats) p.line(x + 3, line - 2, ...fly, dim([236, 110, 120]));
    if (time > snap + 1 && time < snap + 4) love(p, x + 2, line - 9, time - snap - 1);
  } else for (const [from, reach] of [[jumps[0], -11], [jumps[1], 11]]) if (time > from && time < from + 0.9) p.within([[0, 0, scene.width, line + 1]], () => p.sprite(...arc(from, reach), FROG, colours));
  if (time > 5 && time < snap) p.dot(...fly, INK).dot(fly[0] + (Math.floor(clock * 9) % 2 ? 1 : -1), fly[1] - 1, dim(WHITE));
  splash(p, scene, x - 8, line, time - jumps[0] + 0.2), splash(p, scene, x - 8, line, time - jumps[1] - 0.85);
}

const SWAN = ['......www.', '.....wwkw.', '.....w..oo', '.....w....', '.....ww...', 'w.wwwwww..', 'wwwwwwwww.', '.wwwwwww..', '..sssss...'];

/** Two swans swim towards each other, their necks form a heart. */
function paintSwans(p, scene, { x: start, time, takes }) {
  const { top, clock } = scene, line = top + WATER + BANK, dim = scene.dim(0.5), meet = ramp(time, 1, 14) - ramp(time, takes - 9, takes) * 0.9, centre = start + 22, colours = tinted({ w: [250, 248, 242], s: [206, 214, 228], k: [40, 38, 52], o: [240, 130, 62] }, dim);
  p.faded(shown(time, takes, 2), () => range(2, i => {
    const right = i === 0, apart = (1 - meet) * 12, bows = meet > 0.98 && Math.sin(clock * 1.1) > 0.7 ? 1 : 0;
    afloat(p, scene, { x: right ? centre - 10 - apart : centre + apart, line, width: 10, height: 9, right: right !== time > takes - 7, wake: meet < 0.98 }, ({ sprite }) => sprite(0, bows, SWAN.slice(0, 9 - bows), colours));
  }));
  [14.5, 17.5, 20.5].forEach((at, i) => love(p, centre - 2 + (i - 1) * 2, line - 11, time - at));
}

const MOUSE = [['..m.m', '..mmm', '.mmke', '.mmm.'], ['..m.m', '..mmm', '.mmke', 'mmmm.']], LEAF = ['l...', 'll..', 'lvl.', 'lvll', 'ldd.', 'd...'];

/** A regatta in nutshells, the crew are mice and the sails are leaves. At night they carry lights. */
function paintNutshells(p, scene, { turn, x: start, time, takes }) {
  const { top, clock, state } = scene, right = turn % 2 === 0, dim = scene.dim(0.5, 0.1), dark = state.night > 0.2;
  p.faded(shown(time, takes, 2), () => range(3, i => {
    const lane = [0, 4, 2][i], run = i * 16 + time * 0.36 + Math.sin(time * 0.3 + i * 2.1) * 3 + 3, x = right ? start + run : start + 53 - run, line = top + WATER + BANK - 3 + lane, bob = Math.sin(clock * 1.7 + i * 2) > 0.3 ? 1 : 0;
    afloat(p, scene, { x, line, width: 9, height: 9, right }, ({ sprite, rect }) => {
      sprite(0, bob, LEAF, tinted({ l: [[104, 172, 84], [226, 150, 60], [206, 78, 58]][i], v: [236, 226, 160], d: [[74, 130, 66], [180, 108, 44], [156, 52, 46]][i] }, dim));
      rect(3, bob, 1, 7, dim(WOOD));
      sprite(4, 2 + bob, MOUSE[Math.floor(clock * 3 + i) % 2], tinted({ m: [[176, 172, 184], [150, 120, 100], [214, 208, 204]][i], k: INK, e: [240, 160, 160] }, dim));
      rect(0, 6 + bob, 9, 1, dim([206, 156, 102])), rect(1, 7 + bob, 7, 1, dim([160, 108, 66]));
      if (!bob) rect(2, 8, 5, 1, dim([120, 78, 50]));
    });
    if (dark) lamp(p, right ? x + 9 : x - 2, line - 5);
  }));
}

const SEAL = [['.....gg..', '....gkggk', '....ggwww', '...gggg..', '.gggggg..', 'ggggwwgg.', 'g.gwww..g'], ['.....gg..', '....gkggk', '....ggwww', '...gggg..', '.ggggggg.', 'ggggwwg.g', 'g.gwww...']];

/** On a floe, or out of a hole in the ice: a seal with a ball. */
function paintSeal(p, scene, { turn, x: start, time, takes }) {
  const { top, clock, state, colours: shades } = scene, right = turn % 2 === 0, dim = scene.dim(0.5), frozen = state.frost > 1, line = top + WATER + BANK - 1, drift = frozen ? 0 : time * 0.22 - 4, x = Math.round(start + 6 + (right ? drift : -drift)), bob = !frozen && Math.sin(clock * 1.2) > 0.5 ? 1 : 0;
  const colours = tinted({ g: [122, 130, 150], w: [206, 212, 222], k: INK }, dim), up = shown(time, takes, 2.5), claps = time > 24 && time < takes - 4, tosses = time > 5 && time < 22;
  if (frozen) p.faded(clamp(up * 3), () => p.rect(x - 3, line, 17, 1, shades.snow).rect(x - 2, line + 1, 15, 2, mix(shades.water0, INK, 0.4)).rect(x - 3, line + 3, 17, 1, shades.snow));
  const draw = () => {
    const tools = facing(p, x, line - 6 + bob + Math.round((1 - up) * 9) + (frozen ? 1 : 0), 9, right);
    tools.sprite(0, 0, SEAL[claps ? Math.floor(clock * 5) % 2 : 0], colours);
    if (tosses) {
      const hop = Math.abs(Math.sin(clock * 2.4)) * (Math.floor(clock * 2.4 / Math.PI) % 3 ? 3 : 9);
      tools.sprite(6, Math.round(-3 - hop), ['rw.', 'wbw', '.wr'].map(row => row.replaceAll('.', 'w')), tinted({ r: RED, w: WHITE, b: [70, 116, 196] }, dim));
    }
  };
  if (frozen) p.within([[0, 0, scene.width, line + 2]], draw);
  else p.faded(clamp(up * 2), () => {
    p.rect(x - 4, line + 1 + bob, 18, 1, shades.snow).rect(x - 5, line + 2 + bob, 20, 1, shades.snow).rect(x - 3, line + 3 + bob, 16, 1, shades.ice);
    draw();
    mirror(p, x - 5, line + 4 + bob, 20, 5, clock);
  });
}

/* ---------- Banks and hills ---------- */

const HARE = { run: [['......bb.', '....bb...', '...bbbk..', 'wbbbbbb..', 'bbbbb....', 'b....b...'], ['......bb.', '....bb...', '...bbbk..', 'wbbbbbb..', '.bbbbb...', '..b.b....']], sit: ['...b.b.', '...b.b.', '...bbb.', '...bkbb', '.bbbb..', 'wbbbb..', '.bb.bb.'], out: ['.........', '.........', 'w........', 'bbbbbb.bb', 'bbbbbkbb.', '.b..b....'] };
const HEDGEHOG = ['.hhhh..', 'hhhhhf.', 'hhhhfkf', 'hhhffff', '.f..f..'];

/** They race through the garden, but wherever the hare arrives, the hedgehog is already there. */
function paintHare(p, scene, { time, takes }) {
  const { clock } = scene, dim = scene.distant(0.4, 0.3), base = 160, legs = [[3, 7.5], [10, 14.5], [17, 21.5]], colours = tinted({ b: [176, 132, 92], w: WHITE, k: INK, h: [104, 78, 62], f: [222, 184, 140] }, dim);
  const done = legs.filter(([, to]) => time >= to).length, leg = legs.find(([from, to]) => time > from && time < to), way = leg ? ramp(time, ...leg) : 0, from = START[done % 2], to = START[1 - done % 2];
  const seen = shown(time, takes, 1), x = Math.round(leg ? from + (to - from) * way : from), right = leg ? to > from : done % 2 === 0;
  // The one on the left bank and his wife on the right one look just the same
  const [left, far] = [time < 3 || time > 12.5 && time < 18.5, time > 5.5 && time < 11.5 || time > 19.5];
  p.within([[-scene.left, 100, 111 + scene.left, 80], [291, 100, scene.width - scene.left - 291, 80]], () => p.faded(seen, () => {
    [[left, START[0] - 14, true], [far, START[1] + 12, false]].forEach(([here, at, looks]) => {
      const hop = here && !leg && time > 7 && Math.floor(clock * 4) % 2;
      if (here) facing(p, at, base - 5 - (hop ? 1 : 0), 7, looks).sprite(0, 0, HEDGEHOG, colours);
      if (hop) p.rect(at + 3, base - 11, 1, 3, dim(GOLD)).dot(at + 3, base - 7, dim(GOLD));
    });
    if (done === 3) {
      facing(p, x, base - 6, 9, false).sprite(0, 0, HARE.out, colours);
      range(3, i => p.dot(x + 1 + Math.cos(clock * 4 + i * 2.1) * 4, base - 8 + Math.sin(clock * 4 + i * 2.1) * 1.5, GLOW));
    } else if (leg) {
      facing(p, x, base - 6 - (Math.floor(clock * 8) % 2), 9, right).sprite(0, 0, HARE.run[Math.floor(clock * 8) % 2], colours);
      range(5, i => p.faded(0.5 - i * 0.09, () => puff(p, x + (right ? -3 - i * 4 : 11 + i * 4), base - 2 - i % 2, 2, scene.steam(0.5))));
    } else facing(p, x, base - 7 - (Math.floor(clock * 3) % 2), 7, right).sprite(0, 0, HARE.sit, colours);
  }));
}

const SHEEP = [['.www..', 'wwwwkk', 'wwwwkk', '.wwww.', '.k..k.'], ['.www..', 'wwwwkk', 'wwwwkk', '.wwww.', 'k....k']];

/** Somebody cannot sleep and counts sheep. */
function paintSheep(p, scene, { time, takes }) {
  const { clock } = scene, dim = scene.distant(0.4, 0.25, 0.5), count = 7, gap = 3.6, reach = 17, pace = 5.4, wood = dim(WOOD);
  p.faded(shown(time, takes, 2), () => {
    for (const x of [FENCE - 3, FENCE, FENCE + 3]) p.rect(x, near(x) - 4, 1, 5, wood);
    p.rect(FENCE - 4, near(FENCE) - 3, 9, 1, wood).rect(FENCE - 4, near(FENCE) - 1, 9, 1, wood);
    range(count, i => {
      const x = FENCE - reach + (time - 2 - i * gap) * pace;
      if (x < FENCE - reach || x > FENCE + reach) return;
      const over = clamp((x - FENCE + 8) / 16), jump = Math.sin(over * Math.PI) * 9;
      p.faded(clamp((x - FENCE + reach) / 4) * clamp((FENCE + reach - x) / 4), () => p.sprite(Math.round(x) - 3, Math.round(near(x) - 4 - jump), SHEEP[jump > 1 ? 1 : Math.floor(clock * 4) % 2], tinted({ w: [244, 240, 232], k: [128, 106, 112] }, dim)));
      // The number shows for a moment
      if (over > 0.4) p.faded(clamp((x - FENCE) / 2) * clamp((FENCE + reach + 3 - x) / 6), () => p.digit(FENCE - 1, near(FENCE) - 22 - over * 3, i + 1, GLOW));
    });
  });
}

/* ---------- Sky ---------- */

const BARON = ['...kkk...', '..kkkkk..', '.h.ff....', '.hrrrr.f.', '..rrrrrf.', '..rwwr...', '.kwwwwk..', '.k.iii.k.', '..iiiii..', '.iibiiii.', '.ibiiiii.', '.iiiiiii.', '..iiiii..', '...iii...'];

/** Baron Munchausen rides by on his cannonball. */
function paintBaron(p, scene, { turn, time, takes }) {
  const { clock, colours } = scene, path = glide(scene, { turn }, 6), way = time / takes, dim = scene.dim(0, 0.35), place = share => [path.at(share), path.height(share) + (1 - Math.sin(clamp(share) * Math.PI) ** 0.6) * 46];
  range(18, i => {
    const back = way - 0.02 - i * 0.016, [x, y] = place(back);
    if (back > 0) p.faded(0.75 - i * 0.04, () => puff(p, x + Math.sin(i * 2) * 1.5, y + 6 + Math.cos(i * 3), 1 + Math.min(3, i >> 2), mix(colours.sky1, WHITE, 0.55)));
  });
  const [x, y] = place(way), right = path.right;
  facing(p, Math.round(x) - 4, Math.round(y), 9, right).sprite(0, 0, BARON, tinted({ k: [54, 46, 62], h: [226, 222, 214], f: SKIN, r: [206, 58, 58], w: [240, 234, 220], i: [62, 66, 82], b: [150, 158, 178] }, dim));
  if (Math.floor(clock * 6) % 2) p.dot(x + (right ? -5 : 5), y + 11, [255, 170, 70]);
}

const SHAPES = [
  // A sheep, a heart, a whale, a crown and a little dragon
  ['....###.###........', '..##########.##....', '.##############.##.', '.#################.', '################...', '.##############....', '..############.....', '...##.....##.......', '...##.....##.......'],
  ['...####...####...', '.#######.#######.', '#################', '#################', '.###############.', '..#############..', '....#########....', '......#####......', '........#........'],
  ['..............#...#', '..............##.##', '...#######.....###.', '.###########...##..', '##############.##..', '#################..', '################...', '.#############.....', '...########........'],
  ['#.......#.......#', '##.....###.....##', '###...#####...###', '####.#######.####', '#################', '#################', '.###############.', '.###############.'],
  ['.............##.....', '......##....#####...', '.....####...######..', '....######.###......', '#..###########......', '##############......', '.############.......', '...########.........', '....##..##..........'],
];

/** Twice as large with rounded corners: a corner takes the colour of its two neighbours if they agree. */
const doubled = rows => rows.flatMap((row, y) => [0, 1].map(lower => [...row].flatMap((cell, x) => [0, 1].map(right => {
  const side = dx => row[x + dx] ?? '.', above = dy => rows[y + dy]?.[x] ?? '.', next = side(right * 2 - 1), over = above(lower * 2 - 1);
  return next === over && next !== side(1 - right * 2) && over !== above(1 - lower * 2) ? next : cell;
})).join('')));
const CLOUDS = SHAPES.map(doubled);
const formOf = turn => CLOUDS[Math.floor(chance(turn, 42) * CLOUDS.length)];

/** Beside the castle, on narrow screens above it. */
function clouds({ left, width }, start, takes, turn) {
  const wide = formOf(turn)[0].length, spans = [[2, left + 114 - wide], [left + 286, width - wide - 14]].filter(([from, to]) => to >= from);
  const [from, to] = spans[Math.floor(chance(turn, 43) * spans.length)] ?? [4, width - wide - 14];
  return Math.round(from + (to - from) * chance(turn, 45));
}

/** For a while a cloud looks like something. */
function paintShape(p, scene, { turn, x: start, time, takes }) {
  const { top, clock, colours, state } = scene, rows = formOf(turn), wide = rows[0].length, x = Math.round(start + time * 0.2), y = Math.round(Math.max(scene.clearance(x + wide / 2, wide / 2) + 2, Math.min(top + 14, scene.aloft() - 12) + chance(turn, 44) * 12));
  const white = mix(WHITE, scene.dim(0.6)(WHITE), 0.5), tones = [0.86, 0.68, 0.48].map(share => mix(colours.sky1, white, share)), seen = shown(time, takes, 9);
  p.faded(clamp(seen * 1.4) * (1 - state.cover * 0.3), () => rows.forEach((row, dy) => [...row].forEach((cell, dx) => {
    // Grows out of single dots and dissolves again, darker towards the bottom like the other clouds
    if (cell === '#' && seen > bayer(x + dx, y + dy) * 0.9) p.dot(x + dx, y + dy, tones[Math.floor(clamp(dy / rows.length * 2.6 - 0.5 + bayer(x + dx, y + dy) * 0.9 + Math.sin(clock * 0.3 + dx / 7) * 0.15, 0, 2.9))]);
  })));
}
