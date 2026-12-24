// Small helpers for drawing on a coarse pixel grid. Colours are [r, g, b] arrays until they are drawn.

import { CANVAS } from './device.js';

const MATRIX = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

export const GLOW = [255, 207, 122], WHITE = [255, 255, 255], INK = [18, 16, 34];

export const DIGITS = { 0: '####.##.##.####', 1: '.#.##..#..#.###', 2: '##...#.#.#..###', 3: '##...#.#...###.', 4: '#.##.####..#..#', 5: '####..##...###.', 6: '.###..####.####', 7: '###..#.#..#..#.', 8: '####.#####.####', 9: '####.####..###.' };

/** Ordered dithering threshold (0..1) for a pixel. */
export const bayer = (x, y) => (MATRIX[(y & 3) * 4 + (x & 3)] + 0.5) / 16;
/** From `a` to `b`, usually colours. This and `css` run thousands of times a second, so without a loop for them. */
export const mix = (a, b, t) => a.length === 3 ? [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t] : a.map((value, i) => value + (b[i] - value) * t);
export const css = ([r, g, b]) => `rgb(${Math.round(r)} ${Math.round(g)} ${Math.round(b)})`;
export const clamp = (value, min = 0, max = 1) => Math.min(max, Math.max(min, value));
/** From 0 to 1 while the time goes from `from` to `to`, starting and ending gently. */
export const ramp = (time, from, to) => clamp((time - from) / (to - from)) ** 2 * (3 - 2 * clamp((time - from) / (to - from)));
export const step = (value, size) => Math.round(value / size) * size;
export const mirrored = rows => rows.map(row => [...row].reverse().join(''));
/** Runs every colour of a sprite through `tint`. */
export const tinted = (colours, tint) => Object.fromEntries(Object.entries(colours).map(([key, colour]) => [key, tint(colour)]));
export const range = (count, make) => Array.from({ length: count }, (_, i) => make(i));

/** Repeatable pseudo random numbers, so everything looks the same on every visit. */
export function random(seed) {
  return () => (seed = (seed * 16807) % 2147483647) / 2147483647;
}

/** A number from 0 to 1 that is always the same for the same input, also for neighbouring numbers without any pattern. */
export function chance(number, salt = 0) {
  let hash = Math.imul(number ^ Math.imul(salt + 1, 0x9e3779b1), 0x85ebca6b);
  hash = Math.imul(hash ^ hash >>> 13, 0xc2b2ae35);
  return ((hash ^ hash >>> 16) >>> 0) / 2 ** 32;
}

/** The two rows of a table with one row per month that surround the given day, and how far it is from one to the other. A row counts for the middle of its month. */
export function monthly(now, table) {
  const days = new Date(now.getFullYear(), now.getMonth() + 1, 0).getDate(), at = now.getMonth() + (now.getDate() - 0.5) / days + 11.5;
  return [table[Math.floor(at) % 12], table[Math.floor(at + 1) % 12], at % 1];
}

/** Snow on the topmost pixel of a column: `filled(y)` tells whether there is something, `cover(y)` whitens it. */
function settled(x, height, depth, filled, cover) {
  let y = 0;
  while (y < height && !filled(y)) y++;
  const bottom = Math.min(height, y + depth + (bayer(x * 3, y) > 0.6 ? 1 : 0));
  for (; y < bottom; y++) cover(y);
}

const halos = new Map();
/** Disc of light that fades out towards its edge in fine steps. */
function halo(radius, colour) {
  const key = `${radius} ${colour}`;
  if (!halos.has(key)) {
    if (halos.size > 80) halos.clear();        // shades of coloured lamps change with the weather
    const size = radius * 2 + 1, sheet = new Painter().reset(size, size);
    for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) {
      const share = clamp(1 - Math.hypot(x - radius, y - radius) / (radius + 0.5)), level = Math.floor(share ** 1.7 * 16 + bayer(x, y)) / 16;
      if (level > 0) sheet.faded(level, () => sheet.dot(x, y, colour));
    }
    halos.set(key, sheet);
  }
  return halos.get(key);
}

/** Everything is drawn on a coarse grid with one of these. */
/** Colour of a ball at (x, y) from its centre, with light from above, or nothing outside of it. `grain` is from `bayer`. */
export function round(x, y, radius, [lit, base, dark], grain, side = 1) {
  if (x * x + y * y > radius * radius + radius * 0.6) return null;
  const light = (x * side + y * 1.4) / radius + (grain - 0.5) * 0.7;
  return light < -0.75 ? lit : light < 0.7 ? base : dark;
}

export class Painter {
  side = 1;   // where the light comes from: 1 left, -1 right

  constructor(canvas = document.createElement('canvas'), options = {}) {
    this.sheet = canvas;
    this.pen = canvas.getContext('2d', { ...CANVAS, ...options });
  }

  get canvas() {
    return this.sheet;
  }

  get context() {
    return this.pen;
  }

  origin(x = 0, y = 0) {
    this.context.setTransform(1, 0, 0, 1, x, y);
    return this;
  }

  /** Clears the grid and moves the origin. */
  reset(width, height, originX = 0, originY = 0) {
    if (this.canvas.width !== width || this.canvas.height !== height) Object.assign(this.canvas, { width, height }), this.dipped = null;
    this.context.setTransform(1, 0, 0, 1, 0, 0);
    this.context.clearRect(0, 0, width, height);
    return this.origin(originX, originY);
  }

  rect(x, y, width, height, colour) {
    // Neighbours often share their colour, setting it is the most expensive part
    if (colour !== this.dipped) this.pen.fillStyle = css(this.dipped = colour);
    this.pen.fillRect(Math.round(x), Math.round(y), width, height);
    return this;
  }

  dot(x, y, colour) {
    return this.rect(x, y, 1, 1, colour);
  }

  /** Fills the grid pixel by pixel: `colourAt(x, y)` gives the colour, if need be with its opacity, or nothing. Ignores the origin. */
  plot(colourAt) {
    const { width, height } = this.canvas, image = this.context.createImageData(width, height), { data } = image;
    for (let y = 0, at = 0; y < height; y++) {
      for (let x = 0; x < width; x++, at += 4) {
        const colour = colourAt(x, y);
        if (!colour) continue;
        data[at] = colour[0], data[at + 1] = colour[1], data[at + 2] = colour[2], data[at + 3] = colour[3] ?? 255;
      }
    }
    this.context.putImageData(image, 0, 0);
    return this;
  }

  line(x1, y1, x2, y2, colour) {
    const steps = Math.max(1, Math.round(Math.max(Math.abs(x2 - x1), Math.abs(y2 - y1))));
    for (let i = 0; i <= steps; i++) this.dot(x1 + (x2 - x1) * i / steps, y1 + (y2 - y1) * i / steps, colour);
    return this;
  }

  /** Horizontal run lit from one side, with dithered steps between the three tones. */
  shaded(centre, y, half, [lit, base, dark]) {
    for (let x = -half; x <= half; x++) {
      const position = (x * this.side + half + 0.5) / (2 * half + 1) + (bayer(centre + x, y) - 0.5) * 0.14;
      this.dot(centre + x, y, position < 0.27 ? lit : position < 0.68 ? base : dark);
    }
    return this;
  }

  /** Disc with light from above and one side. `flat` cuts off its lower part, `keep(x, y)` tells which pixels are painted. */
  blob(centreX, centreY, radius, colours, flat = Infinity, keep) {
    for (let y = -radius; y <= Math.min(radius, flat); y++) {
      for (let x = -radius; x <= radius; x++) {
        const colour = round(x, y, radius, colours, bayer(centreX + x, centreY + y), this.side);
        if (colour && !(keep && !keep(centreX + x, centreY + y))) this.dot(centreX + x, centreY + y, colour);
      }
    }
    return this;
  }

  /** Filled triangle between three points [x, y]. */
  triangle(a, b, c, colour) {
    const side = ([x1, y1], [x2, y2], x, y) => (x2 - x1) * (y - y1) - (y2 - y1) * (x - x1), [xs, ys] = [0, 1].map(i => [a[i], b[i], c[i]]);
    for (let y = Math.floor(Math.min(...ys)); y <= Math.max(...ys); y++) {
      for (let x = Math.floor(Math.min(...xs)); x <= Math.max(...xs); x++) {
        const sides = [side(a, b, x, y), side(b, c, x, y), side(c, a, x, y)];
        if (sides.every(value => value >= -0.5) || sides.every(value => value <= 0.5)) this.dot(x, y, colour);
      }
    }
    return this;
  }

  /** Bitmap given as rows of characters; `colours` maps characters to colours, others stay empty. */
  sprite(x, y, rows, colours) {
    rows.forEach((row, dy) => [...row].forEach((cell, dx) => colours[cell] && this.dot(x + dx, y + dy, colours[cell])));
    return this;
  }

  /** A number from 0 to 9, 3 by 5 pixels of the given size. */
  digit(x, y, number, colour, size = 1) {
    [...DIGITS[number]].forEach((cell, i) => cell === '#' && this.rect(x + i % 3 * size, y + Math.floor(i / 3) * size, size, size, colour));
    return this;
  }

  /** Runs `draw` with the given opacity. */
  faded(opacity, draw) {
    const { globalAlpha } = this.context;
    this.context.globalAlpha = globalAlpha * clamp(opacity);
    draw(this);
    this.context.globalAlpha = globalAlpha;
    return this;
  }

  /** Adds the light of a lamp to everything around it. */
  glow(x, y, radius, strength, colour = GLOW) {
    if (strength <= 0) return this;
    const { context } = this, { globalCompositeOperation } = context;
    context.globalCompositeOperation = 'lighter';
    this.faded(strength, () => this.stamp(halo(radius, colour), x - radius, y - radius));
    context.globalCompositeOperation = globalCompositeOperation;
    return this;
  }

  /** Everything that `draw` paints only shows inside the given areas [x, y, width, height]. */
  within(areas, draw) {
    this.context.save();
    this.context.beginPath();
    for (const area of areas) this.context.rect(...area);
    this.context.clip();
    this.clipped = (this.clipped ?? 0) + 1;
    draw(this);
    this.clipped--;
    this.context.restore();
    this.dipped = null;
    return this;
  }

  /** Repeats the row above `y` further down, so no gap opens behind whatever stands before it and moves. */
  skirt(y, rows) {
    const { context, canvas: { width } } = this.origin();
    if (rows) context.drawImage(this.canvas, 0, y - 1, width, 1, 0, y, width, rows);
    return this;
  }

  /** Lets snow settle on the top edge of everything drawn so far. */
  settle(colour, depth) {
    const { width, height } = this.canvas, image = this.context.getImageData(0, 0, width, height), { data } = image;
    for (let x = 0; x < width; x++) settled(x, height, depth, y => data[(y * width + x) * 4 + 3], y => data.set([...colour.map(Math.round), 255], (y * width + x) * 4));
    this.context.putImageData(image, 0, 0);
    return this;
  }

  stamp(source, x = 0, y = 0) {
    this.context.drawImage(source.canvas ?? source, Math.round(x), Math.round(y));
    return this;
  }
}

/** Canvas for one plane of the picture. If it only covers a part of it, everybody still counts from the corner of the whole. */
export class Plane extends Painter {
  corner = [0, 0];
  size = null;

  /** The part from column `left` and row `top` to `right` and `bottom`. */
  crop(left, top, right, bottom) {
    this.corner = [left, top], this.size = [Math.max(1, right - left), Math.max(1, bottom - top)];
  }

  origin(x = 0, y = 0) {
    return super.origin(x - this.corner[0], y - this.corner[1]);
  }

  reset(width, height) {
    super.reset(...this.size ?? [width, height]);
    return this.origin();
  }
}

const transfer = document.createElement('canvas');
const packed = ([r, g, b]) => (255 << 24 | Math.round(b) << 16 | Math.round(g) << 8 | Math.round(r)) >>> 0;

/**
 * Still part of the picture. It consists of tens of thousands of single pixels: they are collected in memory and drawn at once,
 * as soon as anybody needs the canvas itself.
 * It can turn slowly into its next version: call `remember()` before it is drawn again, and `blend()` from then on.
 */
export class Layer extends Painter {
  shown = this;

  get canvas() {
    this.flush();
    return this.sheet;
  }

  /** Whoever gets the context may change opacity, blending and origin. */
  get context() {
    this.flush();
    this.touched = true;
    return this.pen;
  }

  origin(x = 0, y = 0) {
    this.pen.setTransform(1, 0, 0, 1, x, y);
    this.touched = true;
    return this;
  }

  /** Can the next step happen in memory? Not with opacity, blending or clipping. */
  collects() {
    const { pen, sheet } = this;
    if (this.touched) {
      const { e, f } = pen.getTransform();
      Object.assign(this, { touched: false, x: e, y: f, plain: !this.clipped && pen.globalAlpha === 1 && pen.globalCompositeOperation === 'source-over' });
    }
    if (this.plain && (this.image?.width !== sheet.width || this.image.height !== sheet.height)) {
      this.image = pen.createImageData(sheet.width, sheet.height);
      this.pixels = new Uint32Array(this.image.data.buffer);
    }
    return this.plain;
  }

  reset(...size) {
    if (this.waiting) this.pixels.fill(0);
    this.waiting = false;
    super.reset(...size);
    this.pure = true;            // nothing on the canvas yet, everything in memory
    return this;
  }

  rect(x, y, width, height, colour) {
    if (!this.collects()) return super.rect(x, y, width, height, colour);
    const { sheet } = this;
    const left = Math.round(x) + this.x, top = Math.round(y) + this.y, value = packed(colour);
    const from = Math.max(0, left), to = Math.min(sheet.width, left + width), end = Math.min(sheet.height, top + height);
    if (to > from) for (let row = Math.max(0, top); row < end; row++) this.pixels.fill(value, row * sheet.width + from, row * sheet.width + to);
    this.waiting = true;
    return this;
  }

  settle(colour, depth) {
    if (!this.pure || !this.waiting) return super.settle(colour, depth);
    const { pixels, sheet: { width, height } } = this, snow = packed(colour);
    for (let x = 0; x < width; x++) settled(x, height, depth, y => pixels[y * width + x], y => pixels[y * width + x] = snow);
    return this;
  }

  stamp(source, x = 0, y = 0) {
    if (!(source instanceof Layer && source.pure && source.waiting && !x && !y && this.collects() && !this.x && !this.y)) return super.stamp(source, x, y);
    source.pixels.forEach((value, i) => value && (this.pixels[i] = value));
    this.waiting = true;
    return this;
  }

  flush() {
    if (!this.waiting) return;
    const { pen, sheet } = this;
    this.waiting = this.pure = false;
    transfer.width = sheet.width, transfer.height = sheet.height;
    transfer.getContext('2d', CANVAS).putImageData(this.image, 0, 0);
    pen.save();
    pen.setTransform(1, 0, 0, 1, 0, 0);
    pen.drawImage(transfer, 0, 0);
    pen.restore();
    this.pixels.fill(0);
  }

  remember() {
    const { width, height } = this.canvas;
    this.last = (this.spare ??= new Painter()).reset(width, height).stamp(this.shown);
    this.shown = this.last, this.mixed ??= new Painter();
  }

  /** `share` from 0 (as it was) to 1 (as it is). */
  blend(share) {
    if (!this.last || share >= 1) return void (this.shown = this, this.last = null);
    const { width, height } = this.canvas, { context } = this.mixed.reset(width, height).faded(1 - share, mixed => mixed.stamp(this.last));
    context.globalCompositeOperation = 'lighter';
    this.mixed.faded(share, mixed => mixed.stamp(this));
    context.globalCompositeOperation = 'source-over';
    this.shown = this.mixed;
  }
}

/** Drawing tools for something that is `width` wide and looks to the right or to the left, `at` gives the column in the picture. */
export function facing(p, x, y, width, right) {
  const at = (dx, size) => right ? x + dx : x + width - dx - size;
  return {
    at,
    rect: (dx, dy, w, h, colour) => p.rect(at(dx, w), y + dy, w, h, colour),
    sprite: (dx, dy, rows, colours) => p.sprite(at(dx, rows[0].length), y + dy, right ? rows : mirrored(rows), colours),
  };
}

/** A little cloud of smoke or steam, `size` from 1 to 4. */
export function puff(p, x, y, size, colour) {
  if (size < 3) p.rect(x, y, size, size, colour);
  else p.rect(x - 1, y, size + 1, size - 1, colour).rect(x, y - 1, size - 1, 1, colour).rect(x, y + size - 1, size - 1, 1, colour);
}

/** A small light with its glow. */
export function lamp(p, x, y, colour = GLOW) {
  p.glow(x, y, 9, 0.5, colour).rect(x, y, 2, 2, colour);
}
