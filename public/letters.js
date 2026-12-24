// Text inside the picture, every letter is 3 by 5 pixels.
import { INK, WHITE, clamp } from './pixels.js';

const LETTERS = {
  A: '.#.#.#####.##.#', B: '##.#.###.#.###.', C: '.###..#..#...##', D: '##.#.##.##.###.', E: '####..##.#..###', F: '####..##.#..#..', G: '.###..#.##.#.##', H: '#.##.#####.##.#', I: '###.#..#..#.###', K: '#.##.###.#.##.#', L: '#..#..#..#..###',
  M: '#.#####.##.##.#', N: '##.#.##.##.##.#', O: '.#.#.##.##.#.#.', P: '##.#.###.#..#..', R: '##.#.###.#.##.#', S: '.###...#...###.', T: '###.#..#..#..#.', U: '#.##.##.##.####', V: '#.##.##.##.#.#.', W: '#.##.##.#####.#', X: '#.##.#.#.#.##.#', Z: '###..#.#.#..###', J: '..#..#..##.#.#.', '!': '.#..#..#.....#.', '?': '##...#.#.....#.', ',': '..........#.#..',
};

/** `size` is the edge of one of its pixels. */
export const write = (p, text, x, y, colour, size = 1) => [...text].forEach((letter, i) => [...LETTERS[letter] ?? ''].forEach((cell, n) =>
  cell === '#' && p.rect(x + (i * 4 + n % 3) * size, y + Math.floor(n / 3) * size, size, size, colour)));

/** Somebody calls something: it pops up around the column `x`, stays `lasts` seconds and is always completely in the picture, whose origin has to be its corner. */
export function shout(p, { width }, text, x, y, age, lasts, { size = 1, colour = WHITE, rim = INK } = {}) {
  if (age < 0 || age > lasts) return;
  const long = (text.length * 4 - 1) * size, at = Math.round(clamp(x - long / 2, 3, Math.max(3, width - long - 3))), row = Math.round(y - Math.sin(clamp(age / 0.4) * Math.PI) * 2 * size);
  p.faded((lasts - age) * 3, () => {
    for (const [dx, dy] of [[-1, 0], [1, 0], [0, -1], [0, 1], [1, 1]]) write(p, text, at + dx, row + dy, rim, size);
    write(p, text, at, row, colour, size);
  });
}
