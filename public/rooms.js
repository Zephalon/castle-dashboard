// Small scenes behind the windows of the castle.
import { occupied } from './lights.js';
import { GLOW, WHITE, chance, clamp, mix, range } from './pixels.js';

// Seconds, `every` is [usually, on the children's page]
const STROLL = { every: [150, 45], speed: 4 }, SPELL = { every: [330, 80], takes: 13 }, HAUNT = 7;
const FLOORS = [[146, 254, 115], [146, 254, 125], [124, 146, 98], [254, 276, 98], [177, 191, 76]];   // from, to, top of the windows
const SHADE = [92, 44, 48], PALE = [128, 96, 96], FLAME = [255, 250, 222], MAGIC = [[170, 110, 255], [96, 232, 168], [98, 176, 255], [240, 120, 220]];
const BALLROOM = [[255, 196, 120], [255, 160, 158], [226, 172, 255], [255, 222, 140]];

const FIGURE = [['.kk.', '.kk.', 'kkkk', 'kkkk', '.kk.'], ['.kk.', '.kk.', 'kkkk', 'kkkk', 'kkkk']];
const COUPLE = ['.kk.dd.', '.kk.dd.', 'kkkkdd.', 'kkk.ddd', 'kk.dddd'], GHOST = ['.w.', 'kwk', 'www', 'www', 'w.w'];
export const NOTE = ['.nn', '.n.', 'nn.'];

/** Who is up at this time? */
export function rooms(now, mood) {
  const { busy, down } = mood;
  const month = now.getMonth(), day = now.getDate(), hour = now.getHours() + now.getMinutes() / 60, today = Math.floor((now - now.getTimezoneOffset() * 6e4) / 864e5);
  return {
    occupied: occupied(hour, mood),
    late: hour >= 23.5 || hour < 5.5,
    ball: hour >= 20 && hour < 23 && (now.getDay() === 6 || month === 11 && day === 31) || busy && hour >= 17 && hour < 20,
    ghost: down && (hour < 0.25 || hour >= 16 && (busy || month === 9 && day === 31)),
    cat: hour >= 8 && hour < 23 && (busy || chance(today * 4 + Math.floor(hour / 6), 7) < 0.5),
  };
}

/** Is painted over the windows, nothing shows on the walls. */
export function paintRooms(p, scene) {
  const { late, ball, ghost, cat } = scene.state.rooms, lit = scene.windows.filter(pane => scene.runs(pane)), of = id => lit.filter(pane => pane.id === id);
  p.within(lit.map(({ x, y, width, height }) => [x, y, width, height]), () => {
    if (ball) paintBall(p, scene, of('dashboard').filter(({ y }) => y === FLOORS[0][2]));
    paintStroll(p, scene, lit, late, ball);
    if (cat) paintCat(p, scene);
    paintSpell(p, scene, of('nodered').filter(({ y }) => y < 80));
  });
  if (ghost) paintGhost(p, scene, of('nodered').filter(({ y }) => y > 80));
  if (cat && of('dashboard').some(({ y }) => y === 105)) range(3, i => p.dot(177 + Math.round(Math.sin(scene.clock * 1.4) * i * 0.6), 109 + i, SHADE));
  if (ball && of('dashboard').length) range(3, i => {
    const age = (scene.clock / 5 + i / 3) % 1;
    p.faded(1 - age, () => p.sprite(156 + i * 9 + Math.round(Math.sin(age * 7 + i) * 2), 108 - Math.round(age * 16), NOTE, { n: [255, 236, 178] }));
  });
}

/** Somebody walks through one of the floors, late at night with a candle. */
function paintStroll(p, scene, lit, late, ball) {
  const { clock } = scene, { speed } = STROLL, every = scene.interval(STROLL), turn = Math.floor(clock / every), [from, to, top] = FLOORS[Math.floor(chance(turn, 11) * FLOORS.length)], back = chance(turn, 12) < 0.5;
  const time = clock % every - 6, reach = to - from + 8, way = time * speed;
  if (way < 0 || way > reach || !scene.comes('stroll', turn, every) || ball && top === FLOORS[0][2]) return;
  const x = Math.round(back ? to + 2 - way : from - 6 + way), candle = back ? x - 1 : x + 4;
  // At night with a candle, by day only as a pale figure behind the dark glass
  const candlelit = late || scene.state.night > 0.3;
  if (candlelit) for (const { x: left, y, width, height } of lit) {
    const share = 1 - Math.hypot(left + width / 2 - candle, (y - top) * 1.4) / 15;
    if (share > 0) p.faded(share * (0.9 + chance(Math.floor(clock * 8)) * 0.1), () => p.rect(left, y, width, height, GLOW));
  }
  const bright = lit.some(pane => pane.on && pane.y === top && Math.abs(pane.x - x) < 4);
  p.sprite(x, top, FIGURE[Math.floor(clock * 3) % 2], { k: bright || candlelit ? SHADE : scene.dim()(PALE) });
  if (candlelit) p.rect(candle, top + 1, 1, 2, FLAME);
}

/** On Saturday evenings there is dancing in the great hall. */
function paintBall(p, { clock }, hall) {
  const beat = Math.floor(clock * 1.6);
  hall.forEach(({ x, y, width, height, index }) => p.faded(0.75, () => p.rect(x, y, width, height, BALLROOM[(index + beat) % 4])));
  range(6, i => p.sprite(Math.round(197 + Math.sin(clock * 0.42 + i * 1.05) * 47), FLOORS[0][2] + (beat + i) % 2, COUPLE, { k: SHADE, d: mix(MAGIC[i % 4], SHADE, 0.45) }));
}

function paintCat(p, { clock }) {
  const blinks = clock % 6 < 0.3;
  p.sprite(175, 106, ['k.k', 'kkk', 'kkk'], { k: SHADE });
  if (!blinks) p.dot(175, 107, [196, 232, 120]).dot(177, 107, [196, 232, 120]);
}

/** The wizard in the Node-RED tower tries a spell. */
function paintSpell(p, scene, panes) {
  const { clock } = scene, every = scene.interval(SPELL), time = (clock + 100) % every, turn = Math.floor((clock + 100) / every);
  if (time > SPELL.takes || !scene.comes('spell', turn, every)) return;
  const power = clamp(time / 3) * clamp((SPELL.takes - time) / 2), flicker = Math.floor(clock * 7);
  panes.forEach(({ x, y, width, height }, i) => p.faded(power * (0.55 + chance(flicker, i) * 0.45), () => p.rect(x, y, width, height, mix(MAGIC[(turn + (chance(flicker, i + 5) > 0.7 ? 1 : 0)) % 4], WHITE, chance(flicker, i + 9) * 0.4))));
}

/** Looks out of another window every few seconds. */
function paintGhost(p, { clock }, panes) {
  if (!panes.length) return;
  const turn = Math.floor(clock / HAUNT), { x, y } = panes[Math.floor(chance(turn, 21) * panes.length)], seen = clamp(Math.sin(clock % HAUNT / HAUNT * Math.PI) * 1.6);
  p.faded(seen, () => p.rect(x, y, 3, 5, [46, 44, 84]).sprite(x, y, GHOST, { w: [226, 236, 255], k: [46, 44, 84] }));
}
