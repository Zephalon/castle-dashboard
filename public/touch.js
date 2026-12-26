// Whoever touches the picture gets an answer: windows light up, the portcullis rattles, fish jump. Only on this device, everything else keeps its common beat.
import { CLOCK, GATE, MIDDLE, PLACES, TERRACE, TREE, WATER, crest, near } from './castle.js';
import { EDGE, paintTickle } from './depths.js';
import { HOME, flight } from './dragon.js';
import { breathe } from './fire.js';
import { SPARKS, WOOD, ducksAt } from './guests.js';
import { aboard, berthed } from './angler.js';
import { GLOW, INK, WHITE, chance, clamp, facing, mix, puff, ramp, range, tinted } from './pixels.js';
import { call } from './stages.js';
import { windfall } from './seasons.js';
import { MILL } from './town.js';
import { BELL, COATS, SKIN } from './village.js';
import { FLOOR } from './watch.js';
import { splash } from './water.js';

const ROW = 5, LIT = 120, MOST = 14;       // seconds: touches that follow so soon count together, and how long a window stays switched; answers at the same time
const FISH = { up: ['..k', '.ss', 'ss.', 't..'], over: ['t.sss.', '.ssssk', 't.www.'], down: ['t..', 'ss.', '.ss', '..k'] };
const SNOWMAN = ['..kk.', '.kkkk', '..ww.', '..kwo', '.rrr.', '.wwww', '.wkww', '.wwww'], CAP = ['......ww', '...rrrww', '.rrrrr..', 'rrrrrrr.', 'wwwwwwww'], BUBBLE = ['.ccc.', 'cwccc', 'ccccc', 'ccccc', '.ccc.', '..c..'];
const RED = [214, 70, 62], PINK = [255, 150, 140];

const within = (x, y, [left, top, width, height], more = 0) => x >= left - more && x < left + width + more && y >= top - more && y < top + height + more;
/** Is there a part of the castle? */
const built = (x, y) => Object.values(PLACES).some(({ areas }) => areas.some(area => within(x, y, area)));

/**
 * From front to back, the first one who is `hit` answers. Columns and rows count from the corner of the castle. `plane` and `layer`: on which canvas and when it is painted (see scene.js),
 * `takes` are seconds, `still`: only while the castle is not under a spell, `once`: does not begin again before it is over. `words` are said one after the other and always stand in front, at the finger or at `from`.
 */
const TARGETS = {
  depths: { layer: 'depths', plane: 'fore', takes: 4, hit: (scene, x, y) => scene.deep > 0 && y > EDGE, paint: paintTickle },
  ducks: { layer: 'front', plane: 'fore', takes: 2, hit: (scene, x, y) => scene.state.guests.ducks && y > WATER + 10 && within(x + scene.left, 0, [ducksAt(scene, scene.clock).stretch[0], 0, 43, 1], 3), words: ['QUAK!', 'QUAK QUAK!', 'NAK NAK!'] },
  boat: { layer: 'front', plane: 'fore', takes: 2, hit(scene, x, y) {
    const { guests: { boat } } = scene.state, [from, to] = boat ? berthed(scene, scene.clock, boat) : [];
    return boat && aboard(scene) && y > WATER - 6 && x + scene.left > from && x + scene.left < to;
  }, words: ['PSST!', 'LEISE!', 'DIE FISCHE!'] },
  water: { layer: 'front', plane: 'wall', takes: 3, hit: (scene, x, y) => y > WATER, paint: paintWater },
  gate: { layer: 'front', plane: 'wall', takes: 2, still: true, hit: (scene, x, y) => within(x, y, [GATE.x, 133, GATE.width, WATER - 133], 2), },   // the portcullis rattles down, see gate.js
  guard: { layer: 'front', plane: 'wall', takes: 2, still: true, hit: ({ watch: { guard } }, x, y) => within(x, y, [guard.x, FLOOR - 7, 5, 8], 3), words: ['HALT!', 'WER DA?', 'PAROLE?', 'AHA!'] },
  tree: { layer: 'front', plane: 'hall', takes: 4, still: true, hit: ({ state }, x, y) => within(x, y, state.festive ? [TREE.x - 6, TREE.base - TREE.height, 13, TREE.height] : [TREE.x - TREE.size, TREE.base - 24, TREE.size * 2, 24], 1), paint: (p, scene, touch) => (scene.state.festive ? paintPresents : paintShaken)(p, scene, touch) },
  wall: { layer: 'front', plane: 'wall', takes: 2, hit: (scene, x, y) => within(x, y, [TERRACE.left, TERRACE.top, TERRACE.right - TERRACE.left, WATER - TERRACE.top]), words: ['HEREIN!', 'WER KLOPFT DA?', 'NIEMAND DA!'] },
  magic: { layer: 'front', plane: 'wall', takes: 2, hit: (scene, x, y) => scene.visitors.here()?.enchant && built(x, y), words: ['UIUIUI!', 'ZAUBEREI!', 'HOKUSPOKUS!'] },
  clock: { layer: 'castle', plane: 'hall', takes: 6, still: true, once: true, hit: (scene, x, y) => within(x, y, [CLOCK.x - 5, CLOCK.y - 5, 11, 18]) },
  window: { layer: 'castle', takes: 3.4, still: true, hit(scene, x, y) {
    const pane = scene.windows.find(({ x: left, y: top, width, height }) => within(x, y, [left, top, width, height], 1));
    return pane && scene.runs(pane) && { pane, plane: PLACES[pane.id].plane };
  }, begin: (touch, { pane }, clock) => touch.flip(pane, clock), paint: paintNeighbour },
  castle: { layer: 'castle', plane: 'corners', takes: 4, still: true, hit: (scene, x, y) => built(x, y), paint: paintDoves },
  bell: { layer: 'town', plane: 'bank', takes: 7, once: true, hit: (scene, x, y) => within(x, y, [BELL[0] - 6, BELL[1] - 20, 12, 34]), paint: (p, scene, { time }) => call(p, scene, 'BIM BAM!', BELL[0], BELL[1] - 16, time, 2.4) },
  town: { layer: 'town', plane: 'bank', takes: 2, hit: (scene, x, y) => y > near(x) + 4, words: ['HUHU!', 'WUFF!', 'HALLO!', 'MIAU!', 'KIKERIKI!', 'GUTEN TAG!'], begin: (touch, poke) => { poke.times = poke.turn; } },
  mill: { layer: 'hills', plane: 'middle', takes: 6, once: true, hit: (scene, x, y) => within(x, y, [MILL.x - 9, crest(MILL.x) - 20, 19, 22]), words: ['HUIII!'], from: [MILL.x, crest(MILL.x) - 14] },
  dragon: { layer: 'sky', plane: 'far', takes: 3, once: true, hit: (scene, x, y) => !flight(scene) && within(x, y, [HOME - 12, crest(HOME) - 13, 26, 14]), words: ['HATSCHI!', 'HE!', 'ICH SCHLAFE!'], from: [HOME, crest(HOME) - 6],
    paint: (p, scene, { time }) => time > 0.3 && time < 1.7 && breathe(p, scene, [HOME + 11, crest(HOME) - 5], 1) },
  hills: { layer: 'hills', plane: 'middle', takes: 9, hit: (scene, x, y) => y > crest(x), paint: paintMeadow },
  heaven: { layer: 'sky', plane: 'far', takes: 6, hit: ({ heaven, left, top, state }, x, y) => state.cover < 0.75 && Math.hypot(x + left - heaven.x, y + top - heaven.y) < 12, paint: paintFace },
  peaks: { layer: 'sky', plane: 'far', takes: 6, hit: (scene, x, y) => y > 86, paint: paintEcho },
  sky: { layer: 'sky', plane: 'far', takes: 9, hit: () => true, paint: (p, scene, poke) => (scene.state.stars > 0.4 ? paintStar : paintBalloon)(p, scene, poke) },
};

export class Touch {
  pokes = [];
  last = {};               // name -> when it was touched and how often in a row
  switched = new Map();    // windows that are the other way round -> until when
  turn = 0;

  /** Somebody touches the page there, in CSS pixels. */
  tap(scene, pageX, pageY) {
    const { clock, planes, scale, left, top } = scene, spell = scene.visitors.here()?.enchant;
    for (const [name, target] of Object.entries(TARGETS)) {
      if (target.still && spell) continue;
      // Every plane is somewhere else, see depth.js
      const { canvas, corner } = planes[target.plane ?? 'hall'], box = canvas.getBoundingClientRect(), x = Math.floor((pageX - box.left) / scale) + corner[0] - left, y = Math.floor((pageY - box.top) / scale) + corner[1] - top, found = target.hit(scene, x, y);
      if (!found) continue;
      if (target.once && this.since(name, clock) < target.takes) return;
      const before = this.last[name], times = before && clock - before.at < ROW ? before.times + 1 : 1, poke = { ...target, ...found, x, y, at: clock, times, turn: ++this.turn };
      this.last[name] = { at: clock, times, x, y };
      target.begin?.(this, poke, clock);
      // Whoever says something new stops saying the old
      this.pokes = [...this.pokes.filter(({ words }) => !words || words !== target.words).slice(1 - MOST), poke];
      return;
    }
  }

  /** Seconds since the last touch. */
  since(name, clock = Date.now() / 1000) {
    return clock - (this.last[name]?.at ?? -Infinity);
  }

  flip({ x, y }, clock) {
    const key = `${x} ${y}`;
    this.flips({ x, y }) ? this.switched.delete(key) : this.switched.set(key, clock + LIT);
  }

  /** Has somebody switched the light of this window? */
  flips({ x, y }) {
    return this.switched.size > 0 && this.switched.get(`${x} ${y}`) > Date.now() / 1000;
  }

  paint(scene, layer) {
    const { clock, planes, left, top } = scene;
    this.pokes = this.pokes.filter(({ at, takes }) => clock - at < takes);
    for (const poke of this.pokes) {
      const { words, from: [x, y] = [poke.x, poke.y], times, at } = poke;
      if (poke.layer === layer) poke.paint?.(planes[poke.plane].origin(left, top), scene, { ...poke, time: clock - at });
      if (words && layer === 'front') call(planes.fore, scene, words[(times - 1) % words.length], x, y - 14, clock - at, 1.8);
    }
  }
}

/** Rings on the water, and sometimes a goldfish wants to know who that was. On the ice it only cracks. */
function paintWater(p, scene, { x, y, time, turn }) {
  const { state, colours } = scene, side = turn % 2 ? 1 : -1;
  if (state.frost > 1) {
    p.faded(3 - time, () => range(6, i => { const angle = i * 1.05 + chance(i, turn), long = Math.min(1, time * 6) * (4 + chance(i, turn + 1) * 6); p.line(x, y, x + Math.cos(angle) * long, y + Math.sin(angle) * long * 0.4, WHITE); }));
    return;
  }
  range(3, ring => { const age = time - ring * 0.3, wide = 2 + age * 9; if (age > 0) p.faded(0.9 - age * 0.6, () => range(22, i => p.dot(x + Math.cos(i / 11 * Math.PI) * wide, y + Math.sin(i / 11 * Math.PI) * wide * 0.28, colours.trim))); });
  splash(p, scene, x, y, time);
  const jump = (time - 0.6) / 1.1, line = Math.max(y, WATER + 6);
  if (turn % 3) return;
  if (jump > 0 && jump < 1) {
    const rows = jump < 0.35 ? FISH.up : jump < 0.65 ? FISH.over : FISH.down, dim = scene.dim(0.4, 0.2);
    p.within([[-scene.left, -scene.top, scene.width, scene.top + line]], () => facing(p, Math.round(x + side * (3 + jump * 16)) - 3, Math.round(line - Math.sin(jump * Math.PI) * 14), rows[0].length, side > 0).sprite(0, 0, rows, tinted({ s: [255, 164, 58], w: [255, 226, 150], t: [226, 92, 48], k: INK }, dim)));
  }
  splash(p, scene, x + side * 3, line, time - 0.6), splash(p, scene, x + side * 19, line, time - 1.7);
}

/** Whatever hangs in the cherry tree comes down. */
function paintShaken(p, scene, { time, takes, turn }) {
  const tones = windfall(scene.state).map(scene.dim(0, 0.2));
  range(26, i => {
    const age = time - chance(i, turn) * 1.2, floor = TREE.base - (i % 3 ? 0 : 1), row = TREE.base - 22 + chance(i, 883) * 14 + age * age * 9;
    if (age > 0) p.faded(takes - time, () => p.dot(TREE.x + (chance(i, 884) - 0.5) * 20 + Math.sin(age * 5 + i) * Math.min(1, age * 2), Math.min(floor, row), tones[i % tones.length]));
  });
}

/** Under the Christmas tree it glitters, and a present drops down. */
function paintPresents(p, scene, { time, takes, turn }) {
  const dim = scene.dim(0, 0.4), middle = TREE.base - 9, x = TREE.x + (turn % 2 ? 9 : -12), tone = dim(SPARKS[turn % 5]), y = Math.round(TREE.base - 7 - Math.abs(Math.cos(clamp(time) * 1.5 * Math.PI)) * (1 - clamp(time)) * 14);
  range(26, i => { const age = time * 0.9 - chance(i, turn) * 0.4, angle = i * 2.4; if (age > 0 && age < 1.2) p.faded(1.3 - age, () => p.dot(TREE.x + Math.cos(angle) * age * 15, middle + Math.sin(angle) * age * 12 + age * age * 5, SPARKS[i % 6])); });
  p.glow(TREE.x, middle, 16, 0.5 * (1 - time / takes));
  p.faded(takes - time, () => p.rect(x, y, 5, 4, tone).rect(x + 2, y, 1, 4, dim(WHITE)).rect(x, y + 1, 5, 1, dim(WHITE)).dot(x + 1, y - 1, dim(WHITE)).dot(x + 3, y - 1, dim(WHITE)));
}

/** Somebody comes to the window and waves, late at night it is not quite clear who. */
function paintNeighbour(p, scene, { pane: { x, y, width, height }, time, takes, turn }) {
  const dim = scene.dim(0, 0.75), spooks = scene.state.rooms.late, up = Math.round((1 - ramp(time, 0.1, 0.5) + ramp(time, takes - 0.5, takes)) * height), coat = dim(COATS[turn % 5]), hair = dim([[92, 62, 48], [236, 202, 104], [60, 52, 60], [226, 226, 232]][turn % 4]);
  p.within([[x, y, width, height]], () => p.rect(x, y, width, height, mix(GLOW, INK, 0.25)).rect(x, y + up + 1, width, 1, spooks ? WHITE : hair).rect(x, y + up + 2, width, 1, spooks ? WHITE : dim(SKIN)).rect(x, y + up + 3, width, 4, spooks ? [210, 226, 246] : coat));
  if (!up) p.dot(x + width, y + 1 + Math.floor(time * 5) % 2, spooks ? WHITE : dim(SKIN));
}

/** Doves have been sitting there. In winter some snow comes down as well. */
function paintDoves(p, scene, { x, y, time, takes, turn }) {
  const dove = scene.dim(0, 0.3)(WHITE), { snow, depth } = scene.colours;
  range(8, i => {
    const side = (i - 3.5) / 3.5, late = Math.max(0, time - chance(i, turn) * 0.3), dx = x + side * (3 + late * 15) + Math.sin(late * 3 + i) * 2, dy = y - late * (13 + chance(i, turn + 1) * 9) + late * late * 1.2, flap = Math.floor(time * 9 + i) % 2;
    p.faded((takes - time) * 1.2, () => p.rect(dx, dy, 2, 1, dove).dot(dx + (side > 0 ? 0 : 1), dy - 1 + flap * 2, dove));
  });
  if (depth) range(10, i => { const age = time - chance(i, turn + 2) * 0.4; if (age > 0) p.faded(1.4 - age, () => puff(p, Math.round(x + (chance(i, turn + 3) - 0.5) * 12), Math.round(y + age * age * 16), 1 + i % 2, snow)); });
}

/** Flowers come up around the finger. In the cold somebody has built a snowman in no time. */
function paintMeadow(p, scene, { x, y, time, takes, turn }) {
  const dim = scene.distant(0.6, 0.3, 0.25), out = ramp(time, takes - 1.2, takes);
  if (scene.state.frost > 1) {
    const rows = SNOWMAN.slice(SNOWMAN.length - Math.round(SNOWMAN.length * ramp(time, 0, 1.6)));
    return void p.faded(1 - out, () => p.sprite(x - 2, y - rows.length + 1, rows, tinted({ w: WHITE, k: INK, o: [240, 140, 60], r: RED }, dim)));
  }
  range(9, i => {
    const grows = ramp(time, i * 0.12, 0.6 + i * 0.12), dx = x + Math.round((i - 4) * 2.3 + chance(i, turn) * 2), base = y + Math.round(chance(i, turn + 1) * 4 - 2), tall = Math.round(grows * (2 + chance(i, turn + 2) * 3)), tone = dim(SPARKS[(i + turn) % 6]);
    if (tall) p.faded(1 - out, () => p.rect(dx, base - tall + 1, 1, tall, dim([84, 150, 76])).rect(dx - 1, base - tall, 3, 1, tone).rect(dx, base - tall - 1, 1, 3, tone).dot(dx, base - tall, dim([255, 226, 110])));
  });
}

/** The mountains answer once, a little further away. */
function paintEcho(p, scene, { x, y, time, turn }) {
  const word = ['JUHU!', 'HALLO!', 'ECHO!', 'HOLLADRIO!'][turn % 4], side = x < MIDDLE ? -1 : 1;
  range(2, i => p.faded(1 - i * 0.4, () => call(p, scene, word, x + side * i * 34, y - 8 - i * 5, time - i * 1.3, 1.6)));
}

/** The sun laughs, and whoever insists sees it with its glasses. The moon wants to sleep. */
function paintFace(p, scene, { time, takes, times }) {
  const { heaven: { sun, x: column, y: row }, left, top, state } = scene, x = column - left, y = row - top, seen = ramp(time, 0, 0.4) - ramp(time, takes - 0.5, takes);
  p.faded(seen * (1 - state.cover ** 2), () => {
    if (sun) {
      const brown = [150, 84, 40];
      if (times % 2 === 0) p.rect(x - 6, y - 3, 5, 3, INK).rect(x + 2, y - 3, 5, 3, INK).rect(x - 1, y - 3, 3, 1, INK).dot(x - 5, y - 3, WHITE).dot(x + 3, y - 3, WHITE);
      else for (const side of [-1, 1]) p.rect(x + side * 3, y - 3, 1, time % 2.6 < 0.2 ? 1 : 3, brown).rect(x + side * 5 - (side < 0 ? 1 : 0), y + 1, 2, 1, PINK);
      return void p.rect(x - 3, y + 2, 1, 1, brown).rect(x + 3, y + 2, 1, 1, brown).rect(x - 2, y + 3, 5, 1, brown);
    }
    for (const side of [-1, 1]) p.rect(x + side * 3 - 1, y - 1, 3, 1, [96, 88, 110]);
    p.rect(x - 1, y + 3, 3, 1, [96, 88, 110]).sprite(x - 4, y - 11, CAP, { r: RED, w: WHITE });
  });
}

/** A star falls right from there. */
function paintStar(p, scene, { x, y, time, turn }) {
  const side = turn % 2 ? 1 : -1, way = time / 1.3;
  range(14, i => { const age = way - i * 0.035; if (age > 0 && age < 1) p.faded((1 - i / 14) * (1 - age), () => p.rect(x + side * age * 64, y + age * age * 26 + age * 8, i ? 1 : 2, i ? 1 : 2, i ? GLOW : WHITE)); });
  range(8, i => { const angle = i / 4 * Math.PI, long = time * 14; if (time < 0.5) p.faded(1 - time * 2, () => p.dot(x + Math.cos(angle) * long, y + Math.sin(angle) * long, WHITE)); });
}

/** Off it goes, a balloon on a string. */
function paintBalloon(p, scene, { x, y, time, takes, turn }) {
  const dim = scene.dim(0.3, 0.3), dx = Math.round(x - 2 + Math.sin(time * 1.6 + turn) * 3 + scene.state.wind * time * 0.5), dy = Math.round(y - 3 - time * 7), size = ramp(time, 0, 0.4), tone = SPARKS[turn % 5];
  p.faded(Math.min(size * 2, takes - time), () => {
    range(6, i => p.dot(dx + 2 + Math.round(Math.sin(time * 4 + i) * 0.7), dy + 6 + i, dim(WOOD)));
    if (size > 0.4) p.sprite(dx, dy, BUBBLE, tinted({ c: tone, w: mix(tone, WHITE, 0.7) }, dim));
  });
}
