// What everything on the river has in common: reflection, foam and splashes.
import { Painter, clamp, facing, range } from './pixels.js';

export const BANK = 11, NEAR = 16;      // rows below the water line, for whoever stays in the middle or passes in front of all others

const glass = new Painter();

/**
 * Reflection of everything that floats above `line`. It is copied first: a canvas that paints on itself has to be copied as a whole for every row.
 * `glass` only ever grows, another size costs more than the whole reflection.
 */
export function mirror(p, x, line, width, depth, clock) {
  const left = Math.round(x), base = Math.round(line), { canvas } = glass;
  glass.reset(Math.max(width, canvas.width), Math.max(depth, canvas.height)).context.drawImage(p.canvas, left, base - depth, width, depth, 0, 0, width, depth);
  range(depth, row => p.faded(0.42 - row * 0.05, () => p.context.drawImage(glass.canvas, 0, depth - 1 - row, width, 1, left + Math.round(Math.sin(row + clock * 1.8) * 0.7), base + row, width, 1)));
}

/** Everything that rises from the water: only what is above the `line` shows, with reflection and foam. */
export function surface(p, scene, line, x, width, height, draw) {
  const { clock, colours } = scene, shown = clamp(height / 3);
  p.within([[0, 0, scene.width, line]], draw);
  mirror(p, x - 2, line, width + 4, Math.min(6, Math.ceil(height)), clock);
  p.faded(0.6 * shown, () => p.rect(x - 1 - Math.floor(clock * 2) % 2, line, width + 2, 1, colours.trim).rect(x - 7, line + 1, 5, 1, colours.trim).rect(x + width + 2, line + 1, 4, 1, colours.trim));
}

/** Drops that fly up from (x, line), `age` in seconds. */
export const splash = (p, scene, x, line, age, size = 1) => age > 0 && age < 1.2 && p.faded(1.3 - age, () => range(9 * size, i => {
  const side = i - (9 * size - 1) / 2;
  p.dot(x + side * (0.6 + age * 3), line - Math.sin(age / 1.2 * Math.PI) * 6 * size * (1 - Math.abs(side) / (6 * size)), scene.steam(1));
}));

/** A boat or anything else that glides along, its lowest row stands on `line`. `draw` gets the drawing tools, `speed` leaves a wake. */
export function afloat(p, scene, { x, line, width, height, right, wake = true }, draw) {
  const { clock, colours } = scene, tools = facing(p, Math.round(x), line - height, width, right), foam = Math.floor(clock * 3) % 3;
  draw(tools);
  mirror(p, Math.round(x) - 1, line, width + 2, Math.min(7, height), clock);
  if (wake) p.faded(0.55, () => (tools.rect(width - 3, height, 4 + foam, 1, colours.trim), tools.rect(-6 - foam, height, 6, 1, colours.trim), tools.rect(-13 - foam * 2, height + 1, 6, 1, colours.trim)));
}
