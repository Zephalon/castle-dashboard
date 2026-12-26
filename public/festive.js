// Lights of Advent and Christmas. By day they are pale, in the dark they shine and glow until everybody sleeps.
import { HOOKS, TREE } from './castle.js';
import { shine } from './lights.js';
import { GLOW, INK, WHITE, chance, mix, range } from './pixels.js';

const MERRY = [[255, 92, 80], [255, 214, 92], [96, 176, 255], [255, 150, 220]], CANDLE = [255, 236, 178];
const PAPER = [[255, 84, 66], [255, 232, 140], [255, 140, 60]];      // stars in the windows
const BUSHES = [[92, 20], [290, 20]];                                // from, width
const DEER = { x: 76, base: 154, big: ['d.d.d.....', '.ddd......', '..dd......', 'dddd......', '...d....d.', '...dddddd.', '...d....d.', '...dddddd.', '...d.d.d.d', '...d.d.d.d'], small: ['.d....', 'dd...d', '.dddd.', '.d..d.', '.dddd.', '.d..d.'] };

/** Colour of the light number `i` in a chain of many colours, every second one is dark for a moment. */
export function bulb({ tick }, i) {
  const colour = MERRY[(i % 4 + 4) % 4];
  return (tick >> 3) + i & 1 ? colour : mix(colour, INK, 0.55);
}

/** Warm white, only here and there one of them flickers. */
const candle = ({ tick }, i) => {
  const spark = chance((tick >> 3) + i, i);
  return spark < 0.06 ? mix(GLOW, INK, 0.5) : spark > 0.7 ? CANDLE : GLOW;
};

function hang(p, scene, points, colourOf, glow = 0.14) {
  const strength = shine(scene.state);
  if (strength > 0.2) p.faded(glow * strength, () => points.forEach(([x, y]) => p.rect(x - 1, y - 1, 3, 3, GLOW)));
  p.faded((0.55 + strength * 0.45) * (1 - scene.state.asleep), () => points.forEach(([x, y], i) => p.dot(x, y, colourOf(scene, i))));
}

/** A shining star, 3 by 3 pixels. */
export function star(p, { state, tick }, x, y, colour = GLOW) {
  const strength = shine(state);
  if (strength > 0.2) p.glow(x, y, 8, 0.4 * strength, colour);
  p.faded((0.7 + strength * 0.3) * (1 - state.asleep), () => p.rect(x - 1, y, 3, 1, colour).rect(x, y - 1, 1, 3, colour).dot(x, y, tick % 40 < 3 ? WHITE : CANDLE));
}

/** Chains along the roofs of these `parts` of the castle and paper stars in some windows. */
export function paintFacade(p, scene, parts) {
  for (const part of parts) hang(p, scene, HOOKS[part], candle);
  for (const pane of scene.windows) {
    const { x, y, width, height, index } = pane, pick = chance(index, x);
    if (width < 3 || height < 5 || pick > 0.24 || !scene.runs(pane)) continue;
    const colour = PAPER[Math.floor(pick / 0.08)];
    p.faded(1 - scene.state.asleep, () => p.rect(x, y + 2, 3, 1, colour).rect(x + 1, y + 1, 1, 3, colour).dot(x + 1, y + 2, WHITE));
  }
}

/** Gate, terrace and bushes. */
export function paintYard(p, scene) {
  hang(p, scene, HOOKS.gate, candle);
  hang(p, scene, HOOKS.terrace, bulb);
  for (const [from, width] of BUSHES) hang(p, scene, range(12, i => [Math.round(from + (i + chance(i, from)) * width / 12), Math.round(149 + chance(i, from + 1) * 7)]), candle);
}

/** The tree on the terrace. */
export function paintTreeLights(p, scene) {
  const { x, base, height } = TREE;
  hang(p, scene, range(9, i => {
    const row = 3 + i * 1.4, reach = Math.max(1, Math.floor((Math.floor(row) % 5) * 0.8 + row * 0.24));
    return [x + Math.round(Math.sin(i * 2.4) * reach), Math.round(base - height + row)];
  }), bulb);
  star(p, scene, x, base - height - 1);
}

/** Two deer made of lights on the bank. */
export function paintDeer(p, scene) {
  const { x, base, big, small } = DEER;
  for (const [left, rows] of [[x, big], [x - 8, small]]) hang(p, scene, rows.flatMap((row, dy) => [...row].flatMap((cell, dx) => cell === '.' ? [] : [[left + dx, base - rows.length + dy]])), candle, 0.04);
}
