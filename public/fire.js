// Everything that burns. Flames shine by themselves, so they are painted without the light of the moment.
import { GLOW, chance, range } from './pixels.js';

export const FIRE = [[255, 246, 190], [255, 206, 92], [255, 138, 52], [214, 66, 46], [96, 84, 92]];
const HEAT = [255, 156, 84];

/** A fire that stands on (x, base), up to `wide` and `tall`. `seed` keeps two fires from flickering alike, `shine` is the strength of its light. */
export function flame(p, { clock }, x, base, wide, tall, seed = 0, shine = 0.42) {
  if (wide < 1 || tall < 1) return;
  const beat = Math.floor(clock * 7), half = (Math.round(wide) - 1) / 2;
  p.glow(Math.round(x), Math.round(base - tall / 2), Math.round((wide + tall) * 0.7) + 5, shine * (1 + chance(beat, seed) * 0.25), HEAT);
  range(Math.round(wide), i => {
    const high = tall * (1 - Math.abs(i - half) / (half + 1)) ** 0.7 * (0.55 + chance(beat * 13 + i, seed) * 0.45);
    [1, 0.72, 0.45, 0.2].forEach((share, k) => {
      const rows = Math.round(high * share);
      if (rows) p.rect(Math.round(x - half) + i, base - rows, 1, rows, FIRE[3 - k]);
    });
  });
}

/** Glowing dots that rise from (x, base) and go out. */
export const embers = (p, { clock, state }, x, base, count, high, spread = 5) => range(count, i => {
  const age = (clock * 0.45 + chance(i, 201)) % 1;
  p.faded(1.2 - age, () => p.dot(x + Math.sin(age * 7 + i * 2) * spread * age + Math.min(state.wind, 6) * age * 1.4 + (chance(i, 202) - 0.5) * spread, base - age * high * (0.6 + chance(i, 203) * 0.4), FIRE[1 + i % 2]));
});

/** Fiery breath to one side. */
export function breathe(p, { clock, state }, [x, y], side) {
  if (state.night > 0.1) p.faded(0.2, () => p.blob(x + side * 9, y + 2, 9, [GLOW, GLOW, GLOW]));
  range(46, i => {
    const age = (clock * 1.5 + chance(i)) % 1, away = age * 24;
    p.faded(1.1 - age * 0.75, () => p.rect(x + side * away, y + away * 0.22 + (chance(i, 1) - 0.5) * age * 11, age > 0.35 ? 2 : 1, age > 0.5 ? 2 : 1, FIRE[Math.min(4, Math.floor(age * 5.4))]));
  });
}
