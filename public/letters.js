// Text inside the picture, as little of it as possible: a scene gets one short call at most, better none. Every letter is 5 pixels high and 3 wide, only a few are wider.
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

/** Somebody calls something: it pops up around the column `x` and stays `lasts` seconds. Column and row count from the corner of the picture. Nobody is painted here, see `speak()`. */
export function shout(p, scene, text, x, y, age, lasts, { size = 1, colour = WHITE, rim = INK } = {}) {
  if (age >= 0 && age <= lasts) scene.words.push({ text, x, y, age, size, colour, rim, opacity: clamp((lasts - age) * 3) * p.context.globalAlpha });
}

/** All that has been called in this picture. It comes last, so nothing stands before it, stays in the picture, below the texts of the page and beside everybody else's words. */
export function speak(p, scene) {
  const { words, width, margin } = scene;
  const known = [];
  for (const { text, x, y, age, size, colour, rim, opacity } of words) {
    const long = breadth(text) * size, tall = 5 * size, edge = margin + 3, left = Math.round(clamp(x - long / 2, edge, Math.max(edge, width - edge - long)));
    let top = Math.max(y - Math.sin(clamp(age / 0.4) * Math.PI) * 2 * size, scene.clearance(left + long / 2, long / 2));
    for (const other of known) if (left < other.right + 3 && left + long > other.left - 3 && top < other.bottom + 3 && top + tall > other.top - 3) top = other.bottom + 3;
    known.push({ left, right: left + long, top, bottom: top + tall });
    p.faded(opacity, () => {
      for (const [dx, dy] of [[-1, 0], [1, 0], [0, -1], [0, 1], [1, 1]]) write(p, text, left + dx, Math.round(top) + dy, rim, size);
      write(p, text, left, Math.round(top), colour, size);
    });
  }
}
