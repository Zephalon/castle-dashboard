// Clouds: great ones close by, small ones far away above the mountains, and thin veils high up in a clear sky.
import { Layer, Painter, WHITE, bayer, chance, clamp, mix, range, step } from './pixels.js';

const SIZES = [[44, 14], [72, 21], [108, 28]];
const LANES = [[54, 13], [35, 14], [21, 15]];                // rows below the top of the castle picture for each size: the first one, and how many there are
const ORDER = [1, 0, 2, 0, 1, 2, 0, 1, 2, 0, 1, 2, 0, 1];  // sizes, in the order in which they turn up
const RISE = [0, 0.45, 0.85];                              // how far up they spread if there is much sky above the castle
const VEIL = [150, 11];

/** A heap of foam on a flat base: a low row of balls, and some towers of different height on top of it. */
const heap = ([width, height], salt) => {
  const row = (count, inset, shape) => range(count, i => {
    const at = (i + 0.5) / count, [radius, lift] = shape(Math.sin(at * Math.PI), chance(i, salt + count), chance(i, salt + count + 50));
    return { x: width * (inset + at * (1 - 2 * inset)), y: height * (1 - lift) - radius * height, radius: radius * height };
  });
  return [...row(Math.round(width / 8), 0.05, (arch, a) => [0.14 + 0.12 * arch + 0.06 * a, 0]), ...row(Math.round(width / 15), 0.17, (arch, a, b) => [0.2 + 0.1 * a, (0.12 + 0.4 * b) * arch ** 0.5])];
};

export class Clouds {
  constructor() {
    this.layers = SIZES.map(() => new Layer());
    this.veil = new Painter().reset(...VEIL).plot((x, y) => {
      const [width, height] = VEIL, bend = y - height / 2 + Math.sin(x / 23) * 2.4, thin = Math.sin(x / width * Math.PI) * (1 - Math.abs(bend) / (height * 0.4)) * (0.6 + 0.4 * Math.sin(x / 7 + y * 1.9));
      return thin * 1.5 > bayer(x, y) && WHITE;
    });
  }

  /** The small one is also what a thunderstorm is made of. */
  get small() {
    return this.layers[0].shown;
  }

  draw({ state, colours: { sky1, side } }) {
    // The low sun colours them from below
    const { glow, late } = state.mountains, dark = step(state.thunder, 0.25), dim = 1 - state.night * 0.55, warm = colour => mix(colour, late ? [246, 128, 118] : [255, 190, 130], glow * 0.45);
    const tones = [[0.74, 0.22], [0.46, 0.4], [0.2, 0.55]].map(([bright, gloomy], i) => mix(i ? warm(mix(sky1, WHITE, bright * dim)) : mix(sky1, WHITE, bright * dim), mix(sky1, [22, 26, 44], gloomy), dark));
    this.layers.forEach((layer, size) => {
      const [width, height] = SIZES[size], balls = heap(SIZES[size], size * 20 + 3);
      layer.reset(width, height);
      for (let y = 0; y < height; y++) for (let x = 0; x < width; x++) {
        const grain = bayer(x, y) - 0.5;
        // The ball that catches most light covers the others, towards the base all of them get darker
        const light = balls.reduce((most, ball) => {
          const dx = x - ball.x, dy = y - ball.y;
          return dx * dx + dy * dy > ball.radius ** 2 ? most : Math.max(most, -(dx * side + dy * 1.4) / ball.radius);
        }, -Infinity) * 0.7 + 0.55 - y / height * 1.1 + grain * 0.4;
        if (light > -Infinity) layer.dot(x, y, tones[light > 0.45 ? 0 : light > -0.2 ? 1 : 2]);
      }
    });
  }

  paint(p, { width, top, tick, blown, state, quiet }) {
    const drift = tick * 0.02 + blown * 0.012, reach = width + 130, seen = 1 - state.mist, spare = Math.max(0, top - 24);
    // They get thin before they pass behind a text
    const pass = (sprite, wide, x, y, opacity) => {
      const near = Math.max(0, ...quiet.map(({ left, right, bottom }) => clamp((12 - Math.max(left - x - wide, x - right)) / 30) * clamp((bottom - y) / 10)));
      p.faded(clamp(opacity) * (1 - near * 0.8), () => p.stamp(sprite, x, y));
    };
    const fair = clamp(1 - state.cover * 2.2) * clamp((state.altitude + 4) / 10);
    range(3, i => pass(this.veil, VEIL[0], (i * 0.41 * reach + drift * 0.6) % (reach + 20) - VEIL[0], top + 2 + i * 17 - spare * (0.9 - i * 0.35), 0.3 * fair * seen));
    // The distant ones first. A wide view has room for more of them, a narrow one only for the great ones if it is tall
    const some = state.cover * 12 * clamp(width / 400, 0.6, 1.3);
    SIZES.forEach(([wide], size) => ORDER.forEach((own, i) => {
      if ((width < 260 && spare < 30 ? Math.min(1, own) : own) !== size) return;
      const [first, rows] = LANES[size];
      pass(this.layers[size].shown, wide, (i * 0.37 * reach + drift * (0.7 + size * 0.7)) % reach - 115, top + first + (i * 7) % rows - spare * RISE[size] * (i * 0.618 % 1), (some - i) * seen);
    }));
  }
}
