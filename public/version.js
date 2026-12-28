// The number of this version, in gold on the flag of the keep. One up with every release: tablets fetch new files by themselves, and the flag tells whether they have.
export const VERSION = 10;

const VALUES = [[50, 'L'], [40, 'XL'], [10, 'X'], [9, 'IX'], [5, 'V'], [4, 'IV'], [1, 'I']];
const LETTERS = { I: ['#', '#', '#', '#', '#', '#'], V: ['#.#', '#.#', '#.#', '#.#', '.#.', '.#.'], X: ['#.#', '#.#', '.#.', '.#.', '#.#', '#.#'], L: ['#..', '#..', '#..', '#..', '#..', '###'] };

export function roman(number) {
  const [value, letters] = VALUES.find(([value]) => value <= number) ?? [];
  return letters ? letters + roman(number - value) : '';
}

/** As rows of pixels. */
export function numeral(number) {
  const letters = [...roman(number)].map(letter => LETTERS[letter]);
  return letters[0].map((_, y) => letters.map(letter => letter[y]).join('.'));
}
