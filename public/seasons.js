// Spring, summer, autumn and winter: leaves, blossom, crops and what belongs to each of them on the terrace, in the air and on the water.
import { BENCH, TREE } from './castle.js';
import { GLOW, INK, WHITE, chance, clamp, mix, monthly, range, step, tinted } from './pixels.js';

// Middle of each month: share of the leaves on the trees, colours of three kinds of trees, blossom, flowers, colour of the fields
const MONTHS = [
  [0, [[120, 118, 84], [128, 112, 80], [84, 112, 84]], 0, 0, [134, 120, 94]],
  [0, [[128, 130, 86], [134, 122, 82], [88, 118, 84]], 0, 0.05, [136, 126, 94]],
  [0.25, [[156, 184, 96], [174, 186, 104], [112, 150, 88]], 0.4, 0.5, [142, 158, 92]],
  [0.75, [[142, 200, 92], [170, 208, 96], [116, 182, 92]], 1, 1, [164, 200, 88]],
  [1, [[104, 184, 84], [132, 194, 84], [88, 164, 86]], 0.3, 1, [240, 218, 72]],
  [1, [[80, 160, 80], [102, 168, 78], [66, 144, 82]], 0, 1, [178, 196, 96]],
  [1, [[72, 146, 74], [94, 154, 72], [60, 130, 78]], 0, 0.95, [234, 200, 104]],
  [1, [[84, 142, 70], [112, 150, 68], [66, 126, 74]], 0, 0.8, [238, 202, 112]],
  [0.95, [[164, 154, 66], [206, 156, 62], [98, 130, 70]], 0, 0.4, [204, 166, 100]],
  [0.85, [[230, 142, 48], [206, 76, 46], [236, 188, 68]], 0, 0.15, [206, 144, 70]],
  [0.3, [[176, 106, 56], [154, 78, 50], [184, 138, 66]], 0, 0, [138, 108, 82]],
  [0, [[124, 112, 82], [130, 106, 78], [84, 110, 82]], 0, 0, [132, 114, 90]],
];
/** Petals in the air, and the two colours in which deciduous trees stand while the cherries are in bloom. */
export const PETALS = [[255, 206, 224], [255, 236, 242], [250, 178, 206]], CHERRY = [[248, 160, 194], [255, 208, 224]], CHERRIES = [[226, 44, 62], [186, 28, 52]];
const TULIPS = [[232, 72, 74], [252, 206, 76], [240, 132, 178]], GERANIUMS = [[226, 58, 58], [240, 98, 112], [250, 236, 230]], HEATHER = [[168, 92, 158], [206, 120, 170], [238, 214, 232]];
const FALLEN = [[214, 120, 48], [186, 74, 44], [226, 170, 66], [140, 84, 48]], PUMPKIN = { o: [236, 134, 44], d: [196, 92, 36], g: [92, 122, 62] };
const BUTTERFLIES = [[250, 214, 98], [255, 250, 240], [240, 140, 70], [130, 176, 240]];
const PENNANTS = [[226, 74, 62], [250, 214, 98], [70, 140, 200], [110, 176, 104]];
const BOXES = [134, 158, 242, 266], LANTERNS = [116, 128, 152, 176, 224, 248, 272, 284];       // columns of the flower boxes and of the pumpkins
const PARASOL = 228, GROUND = 142;       // its column, and the row of the terrace
const AURORA = [[96, 236, 160], [80, 214, 190], [140, 130, 236]];
const FLOCK = { every: [420, 150], takes: 46 };

/** What the calendar brings. All values change once a day at most, because the picture is drawn anew for them. */
export function season(now, { busy }) {
  const [a, b, share] = monthly(now, MONTHS), between = i => step(a[i] + (b[i] - a[i]) * share, 0.05), blend = (x, y) => mix(x, y, share).map(Math.round);
  const blossom = between(2), month = now.getMonth(), date = month * 100 + now.getDate(), today = Math.floor((now - now.getTimezoneOffset() * 6e4) / 864e5);
  return {
    month,
    leaves: between(0), foliage: range(3, i => blend(a[1][i], b[1][i])), blossom, flowers: between(3), crop: blend(a[4], b[4]),
    cherry: step(clamp((blossom - 0.55) / 0.3), 0.1),                        // from the end of March to the beginning of May, in between everything is pink
    cherries: date > 507 && date < 725,                                      // ripe from June to August
    boxes: month > 1 && month < 5 ? TULIPS : month > 4 && month < 8 ? GERANIUMS : month > 7 && month < 10 ? HEATHER : null,
    pumpkins: date > 919 && date < 1009,                                    // 20 October to 8 November, see `LANTERNS`
    summer: month > 4 && month < 8,
    fireflies: date > 520 && date < 712,
    flock: month > 8 && month < 11 || month === 2,
    aurora: (month > 9 || month < 3) && chance(today, 47) < (busy ? 0.6 : 0.25),
  };
}

/* ---------- Still ---------- */

/** A tree with a crown of the given radius. In winter only its branches are left, `kind` 3 is a fir and always green, 0 and 1 are cherry trees. */
export function paintTree(p, c, x, base, size, kind, { tones, bark, bloom } = c) {
  const { blossom, cherry, leaves: green } = c.season, leaves = kind < 2 ? Math.max(green, cherry) : green, seed = Math.round(x) * 13 + size;
  if (kind === 3) {
    const tall = size * 3;
    p.rect(x, base - 2, 1, 2, bark);
    range(tall, row => p.shaded(Math.round(x), Math.round(base - 2 - tall + row), Math.floor((row % 5) * 0.45 + row * 0.2), tones[3]));
    return;
  }
  const trunk = Math.max(2, Math.round(size * 0.9)), y = base - trunk - Math.round(size * 0.75), fork = base - Math.round(trunk * 0.7);
  p.rect(x, fork, size > 6 ? 2 : 1, base - fork, bark);
  range(5, i => {
    const lean = (i - 2) * 0.42, endX = x + lean * size, endY = y - size * (0.85 - Math.abs(lean) * 0.5);
    p.line(x, fork, endX, endY, bark);
    if (size > 4) for (const side of [-1, 1]) p.line(x + (endX - x) * 0.55, fork + (endY - fork) * 0.55, endX + side * size * 0.24, endY + size * 0.2, bark);
  });
  if (leaves < 0.1) return;
  const keep = (px, py) => chance(Math.round(px) * 31 + Math.round(py) * 57, seed) < leaves * 1.15;
  for (const [dx, dy, share] of [[-0.55, 0.3, 0.55], [0.55, 0.25, 0.6], [0, -0.1, 0.75], [0.1, -0.5, 0.5]]) {
    p.blob(Math.round(x + dx * size), Math.round(y + dy * size), Math.max(2, Math.round(size * share)), tones[kind], undefined, keep);
  }
  if (kind < 2 && blossom > 0.1) range(size * size * 0.9 * blossom, i => {
    const angle = chance(i, seed) * Math.PI * 2, away = Math.sqrt(chance(i, seed + 1)) * size;
    p.dot(x + Math.cos(angle) * away, y + Math.sin(angle) * away * 0.85, bloom[i % 3]);
  });
}

/** Wine climbs up the walls from its roots [x, y, height, width]: green in summer, red in autumn, bare in winter. Windows stay free. */
export function paintVine(p, c, roots, panes = []) {
  const { leaves } = c.season;
  for (const [root, base, height, width] of roots) range(5, i => {
    let x = root + (i / 4 - 0.5) * width * 0.5;
    const tall = height * (0.55 + chance(i, root) * 0.45);
    range(tall, row => {
      x += (chance(row, root + i) - 0.5) * 1.6;
      const y = base - row, spread = 1 + Math.round(chance(row, root + i + 9) * 2 * (1 - row / tall));
      const free = at => !panes.some(pane => at >= pane.x - 1 && at <= pane.x + pane.width && y >= pane.y && y < pane.y + pane.height);
      if (free(x)) p.dot(x, y, c.stem);
      for (let dx = -spread; dx <= spread; dx++) if (free(x + dx) && chance(row * 9 + dx, root + i) < leaves * 0.8) p.dot(x + dx, y, c.vine[Math.floor(chance(row + dx * 5, root) * 3)]);
    });
  });
}

/** Flower boxes on the wall of the terrace. */
export function paintBoxes(p, c, top, dim) {
  const { boxes, flowers } = c.season;
  if (boxes && flowers > 0.1) for (const x of BOXES) {
    p.rect(x - 5, top + 3, 11, 2, dim([132, 86, 56])).rect(x - 5, top + 3, 11, 1, dim([168, 116, 74]));
    range(11, i => {
      const tall = 1 + Math.round(chance(i, x));
      p.rect(x - 5 + i, top + 3 - tall, 1, tall, c.tones[2][i % 2]);
      if (chance(i, x + 1) < flowers * 0.8) p.dot(x - 5 + i, top + 2 - tall, dim(boxes[(i + x) % 3]));
      if (chance(i, x + 2) < flowers * 0.4) p.dot(x - 5 + i, top + 5, c.tones[2][1]);
    });
  }
}

/** What falls from the cherry tree on the terrace: petals, cherries, leaves or snow. */
export const windfall = ({ season: { cherry, cherries, leaves, month, foliage } }) => cherry > 0.3 ? PETALS : cherries ? CHERRIES : leaves < 0.1 ? [WHITE, [214, 226, 246]] : month > 7 ? FALLEN : foliage;

/** The cherry tree on the terrace, in a ring of stones. In summer it is full of cherries. */
export function paintCherryTree(p, c) {
  const { x, base, size } = TREE;
  paintTree(p, c, x, base - 1, size, 0);
  if (c.season.cherries) range(15, i => { const angle = chance(i, 881) * Math.PI * 2, away = Math.sqrt(chance(i, 882)) * size; p.dot(x + Math.cos(angle) * away, base - 14 + Math.sin(angle) * away * 0.8, c.cherries[i % 2]); });
  p.rect(x - 2, base - 1, 6, 1, c.trimDark).rect(x - 3, base, 8, 1, c.ledge);
}

/** Below the tree a bench, which stays there all year round. Pumpkins on the terrace, in summer a parasol. */
export function paintTerrace(p, c, dim) {
  const { pumpkins, summer } = c.season, { x: seat, wide } = BENCH, [wood, light] = [[132, 86, 58], [178, 124, 80]].map(dim);
  p.rect(seat, GROUND - 6, wide, 1, light).rect(seat, GROUND - 5, 1, 2, wood).rect(seat + wide - 1, GROUND - 5, 1, 2, wood).rect(seat, GROUND - 3, wide, 1, light).rect(seat + 1, GROUND - 2, 1, 2, wood).rect(seat + wide - 2, GROUND - 2, 1, 2, wood);
  if (pumpkins) for (const x of LANTERNS) p.sprite(x - 2, GROUND - 4, ['..g..', '.odo.', 'odood', '.odo.'], tinted(PUMPKIN, dim));
  if (summer) {
    const x = PARASOL, floor = GROUND;
    p.rect(x, floor - 10, 1, 10, dim([222, 200, 160]));
    range(4, row => range(3 + row * 4, i => p.dot(x - 1 - row * 2 + i, floor - 13 + row, dim((i + row * 2 + 1 >> 2) % 2 ? WHITE : [214, 72, 62]))));
    p.rect(x - 5, floor - 4, 4, 1, dim(WHITE)).rect(x - 3, floor - 3, 1, 3, dim([150, 100, 62])).dot(x - 4, floor - 5, dim([240, 170, 60]));
  }
}

/** Pennants from tower to tower, `chains` are lists of points. */
export function paintPennants(p, chains, dim) {
  chains.forEach(points => points.forEach(([x, y], i) => i % 2 ? p.dot(x, y, dim(PENNANTS[(i >> 1) % 4])).dot(x, y + 1, dim(PENNANTS[(i >> 1) % 4])).dot(x - 1, y, dim(PENNANTS[(i >> 1) % 4])) : p.dot(x, y, dim([236, 226, 208]))));
}

/* ---------- Alive ---------- */

/** Faces of the pumpkins shine at night. */
export function paintPumpkins(p, { clock, state: { season: { pumpkins }, altitude, asleep } }) {
  if (pumpkins && altitude < 2 && asleep < 1) LANTERNS.forEach((x, i) => {
    const flame = (0.7 + chance(Math.floor(clock * 7), i) * 0.3) * (1 - asleep);
    p.glow(x, GROUND - 2, 8, 0.4 * flame).faded(flame, () => p.dot(x - 1, GROUND - 3, GLOW).dot(x + 1, GROUND - 3, GLOW).rect(x - 1, GROUND - 1, 3, 1, GLOW));
  });
}

/** Insects around the flowers. */
export function paintGarden(p, scene) {
  const { clock, state } = scene, { season: { fireflies, flowers, boxes }, altitude, rain, wind, night } = state;
  if (fireflies && night > 0.4 && !rain && wind < 6) range(16, i => {
    const home = i % 2 ? 292 + chance(i, 61) * 34 : 76 + chance(i, 61) * 34, light = clamp(Math.sin(clock * (0.7 + chance(i, 62) * 0.5) + i * 2) * 1.6);
    const x = home + Math.sin(clock * 0.31 + i) * 7, y = 146 + Math.sin(clock * 0.43 + i * 1.7) * 7 - chance(i, 63) * 8;
    if (light > 0) p.glow(x, y, 4, light * 0.5, [190, 255, 110]).faded(light, () => p.dot(x, y, [224, 255, 150]));
  });
  if (boxes && flowers > 0.3 && altitude > 5 && !rain && wind < 7) range(4, i => {
    const dim = scene.dim(), x = BOXES[i] + Math.sin(clock * 0.37 + i * 2) * 13 + Math.sin(clock * 1.3 + i) * 3, y = 134 + Math.sin(clock * 0.9 + i * 3) * 6, open = Math.floor(clock * 6 + i) % 2;
    p.dot(x, y, dim(INK)).dot(x - 1, y - open, dim(BUTTERFLIES[i])).dot(x + 1, y - open, dim(BUTTERFLIES[i]));
  });
}

/** Petals in spring, leaves in autumn. */
export function paintDrift(p, scene) {
  const { width, height, tick, blown, state } = scene, { season: { blossom, cherry, leaves, foliage, month }, wind, rain } = state, dim = scene.dim(), wrap = x => (x % width + width) % width;
  const drift = (count, colours, sink) => range(count, i => {
    const y = (chance(i, 95) * height + tick * sink * (0.7 + chance(i, 96) * 0.6)) % (height * 0.62) + height * 0.38, x = chance(i, 97) * width + (tick * 0.12 + blown * 0.11) * (1 + i % 3 * 0.2) + Math.sin(tick * 0.1 + i * 2) * 4;
    p.rect(wrap(x), y, tick + i * 3 >> 2 & 1 ? 2 : 1, 1, dim(colours[i % colours.length]));
  });
  if (blossom > 0.3 && !rain) drift(blossom * (10 + wind * 2.5) + cherry * width / 8, PETALS, 0.22);
  if (month > 7 && month < 11) drift((leaves < 0.9 ? 8 : 2) + wind * 2.5, month === 8 ? [...foliage, FALLEN[2]] : FALLEN, 0.3);
}

/** Leaves and petals on the river. */
export function paintAdrift(p, scene) {
  const { width, top, tick, state } = scene, { season: { blossom, month }, frost } = state, dim = scene.dim(0.5), autumn = month > 8 && month < 11;
  if (frost > 1 || !autumn && blossom < 0.3) return;
  range(width / 16, i => p.rect((chance(i, 98) * width + tick * (0.05 + chance(i, 99) * 0.05)) % width, top + 164 + chance(i, 100) * 13 + Math.sin(tick * 0.06 + i) * 0.7, 1 + i % 2, 1, dim((autumn ? FALLEN : PETALS)[i % 3])));
}

/** Cranes on their way south in autumn and back in March. */
export function paintFlock(p, scene) {
  const { width, clock, state, top } = scene, every = scene.interval(FLOCK), time = (clock + 60) % every, way = time / FLOCK.takes;
  if (!state.season.flock || way > 1 || state.altitude < 0 || state.rain || state.fog) return;
  const back = state.season.month === 2, dim = scene.distant(0.3, 0.2), tone = dim([62, 60, 78]), head = (back ? 1 - way : way) * (width + 70) - 35, side = back ? 1 : -1;
  range(13, i => {
    const rank = Math.ceil(i / 2), x = Math.round(head + side * rank * 5), y = Math.round(Math.max(scene.aloft(x, 4) + 6, top + 22) + (i % 2 ? rank * 2.4 : -rank * 1.6) + Math.sin(clock * 0.8 + i) * 0.8);
    if (y < scene.clearance(x, 4)) return;
    const flap = Math.sin(clock * 7 + i * 0.8);
    p.rect(x - 1, y, 3, 1, tone).dot(x - side * 2, y, tone).dot(x, y + (flap > 0.2 ? -1 : flap < -0.4 ? 1 : 0), tone);
  });
}

/** Northern lights, on some clear winter nights. */
export function paintAurora(p, scene) {
  const { width, top, clock, state } = scene;
  if (!state.season.aurora || state.stars < 0.1) return;
  const { context } = p, base = top + 74;
  context.globalCompositeOperation = 'lighter';
  for (let x = 0; x < width; x += 2) {
    const fold = Math.sin(x / 41 + clock * 0.11) * 11 + Math.sin(x / 17 - clock * 0.17) * 5, bright = clamp(0.45 + Math.sin(x / 23 + clock * 0.23) * 0.35 + Math.sin(x / 7 + clock * 0.6) * 0.2);
    const colour = mix(AURORA[0], AURORA[1], clamp(Math.sin(x / 60 + clock * 0.05) * 0.5 + 0.5)), foot = base + fold;
    range(5, i => p.faded(bright * [0.3, 0.24, 0.17, 0.1, 0.05][i] * state.stars, () => p.rect(x, foot - 8 - i * 8, 2, 8, i > 2 ? AURORA[2] : colour)));
  }
  context.globalCompositeOperation = 'source-over';
}
