// Tools for spells on the castle. While somebody enchants it, the castle with its lights lies on a canvas of its own (`stage`, see scene.js) and can move as a whole.
import { MIDDLE } from './castle.js';
import { Painter, clamp } from './pixels.js';

export const BASE = 142, TALL = 105;                      // row the castle stands on and rows up to the highest spire
/** The roofs of the towers: first and last column, and the row where the wall begins. */
export const CAPS = [[122, 148, 64], [155, 171, 63], [176, 208, 57], [229, 245, 63], [252, 278, 64]];
const EVERYWHERE = [[-1000, 1000]], sheets = [new Painter(), new Painter()];

/** Draws `source` once more, `change` gets the pen. */
function copy(sheet, source, { width, height }, change) {
  const { context } = sheet.reset(width, height);
  context.save();
  change(context);
  context.drawImage(source.canvas, 0, 0);
  context.restore();
  return sheet;
}

/** Swings around zero and comes to rest, `age` in seconds. */
export const spring = (age, calm = 2, quick = 9) => age < 0 ? 0 : Math.exp(-age * calm) * Math.cos(age * quick);

/** Puts the castle into the picture as a toy, `aside` columns from its place. `tilt` lets it lean, `tall` stretches it. */
export function shrunk(p, stage, { left, top, width }, { size, aside = 0, tilt = 0, tall = 1 }) {
  const base = top + BASE, middle = left + MIDDLE, { context } = p;
  context.save();
  Object.assign(context, { imageSmoothingEnabled: true, imageSmoothingQuality: 'high' });
  context.setTransform(size, 0, -tilt * size, size * tall, middle + aside, base);
  context.drawImage(stage.canvas, 0, 0, width, base, -middle, -base, width, base);
  context.restore();
  return p;
}

/** The roofs jump off: `move(i)` gives the columns and rows by which each of them is away from its tower. */
export function unroof(stage, scene, move) {
  const { left, top } = scene, sheet = copy(sheets[0], stage, scene, () => {}), { context } = sheet;
  for (const [from, to] of CAPS) context.clearRect(left + from, 0, to - from + 1, top + 64);
  CAPS.forEach(([from, to, row], i) => {
    const [dx, dy] = move(i), wide = to - from + 1, x = left + from, end = top + row;
    context.drawImage(stage.canvas, x, end, wide, 64 - row, x, end, wide, 64 - row);
    context.drawImage(stage.canvas, x, 0, wide, end, Math.round(x + dx), Math.round(dy), wide, end);
  });
  return sheet;
}

/**
 * Puts the castle into the picture, row by row from its base: `tall` and `wide` stretch it, a negative `wide` shows it from behind,
 * `rise` lifts it, `lean` shifts a row by its height from 0 (base) to 1 (spires), `strips` ([from, to, tall]) stretches its parts each for itself.
 */
export function bend(p, stage, scene, { tall = 1, wide = 1, rise = 0, lean = () => 0, strips = EVERYWHERE } = {}) {
  const { left, top, width } = scene, base = top + BASE, middle = left + MIDDLE, { context } = p, size = Math.abs(wide);
  const source = (wide < 0 ? copy(sheets[1], stage, scene, pen => pen.setTransform(-1, 0, 0, 1, middle * 2, 0)) : stage).canvas;
  context.imageSmoothingEnabled = false;
  for (const [from, to, own = 1] of strips) {
    const x = clamp(left + from, 0, width), span = clamp(left + to, 0, width) - x, high = tall * own;
    if (span > 0) for (let row = 1; row <= base; row++) {
      const drawn = base - Math.floor((row - 0.5) / high) - 1, y = Math.round(base - row - rise);
      if (drawn < 0 || y < 0) break;
      context.drawImage(source, x, drawn, span, 1, Math.round(middle + (x - middle) * size + lean(row / TALL)), y, Math.round(span * size), 1);
    }
  }
  return p;
}
