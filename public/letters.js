// Text inside the picture, every letter is 5 pixels high and 3 wide, only a few are wider.
import { DIGITS, INK, WHITE, clamp } from './pixels.js';

const LETTERS = {
  A: '.#.#.#####.##.#', B: '##.#.###.#.###.', C: '.###..#..#...##', D: '##.#.##.##.###.', E: '####..##.#..###', F: '####..##.#..#..', G: '.###..#.##.#.##', H: '#.##.#####.##.#', I: '###.#..#..#.###', K: '#.##.###.#.##.#', L: '#..#..#..#..###',
  M: '#...###.###.#.##...##...#', N: '#..###.##.###..##..#', O: '.#.#.##.##.#.#.', P: '##.#.###.#..#..', Q: '.#.#.##.####.##', R: '##.#.###.#.##.#', S: '.###...#...###.', T: '###.#..#..#..#.', U: '#.##.##.##.####', V: '#.##.##.##.#.#.', W: '#...##...##.#.###.###...#', X: '#.##.#.#.#.##.#', Z: '###..#.#.#..###', Ä: '#.#....#.####.#', Ö: '#.#...####.####', Ü: '#.#...#.##.####', J: '..#..#..##.#.#.', '!': '.#..#..#.....#.', '?': '##...#.#.....#.', ',': '..........#.#..', '.': '.............#.',
};

const cells = letter => LETTERS[letter] ?? DIGITS[letter] ?? '.'.repeat(15);
/** Width of a text in pixels. */
export const breadth = text => [...text].reduce((sum, letter) => sum + cells(letter).length / 5 + 1, -1);

/** `size` is the edge of one of its pixels. */
export function write(p, text, x, y, colour, size = 1) {
  for (const letter of text) {
    const wide = cells(letter).length / 5;
    [...cells(letter)].forEach((cell, n) => cell === '#' && p.rect(x + n % wide * size, y + Math.floor(n / wide) * size, size, size, colour));
    x += (wide + 1) * size;
  }
}

/** Somebody calls something: it pops up around the column `x`, stays `lasts` seconds and is always completely in the picture, whose origin has to be its corner. */
export function shout(p, { width }, text, x, y, age, lasts, { size = 1, colour = WHITE, rim = INK } = {}) {
  if (age < 0 || age > lasts) return;
  const long = breadth(text) * size, at = Math.round(clamp(x - long / 2, 3, Math.max(3, width - long - 3))), row = Math.round(y - Math.sin(clamp(age / 0.4) * Math.PI) * 2 * size);
  p.faded((lasts - age) * 3, () => {
    for (const [dx, dy] of [[-1, 0], [1, 0], [0, -1], [0, 1], [1, 1]]) write(p, text, at + dx, row + dy, rim, size);
    write(p, text, at, row, colour, size);
  });
}
