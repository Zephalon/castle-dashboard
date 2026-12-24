// The cuckoo clock in the gable, and the last seconds of the year. Its hands show the time of the picture, and the cuckoo comes out of the door below them at every full and half hour, on the children's page at every quarter.
import { CLOCK, MIDDLE } from './castle.js';
import { shine } from './lights.js';
import { SPARKS } from './guests.js';
import { INK, WHITE, chance, clamp, facing, mix, ramp, range, tinted } from './pixels.js';
import { call, tune } from './stages.js';

const EVERY = [1800, 900];                                // seconds [usually, on the children's page]
const OPENS = 0.8, STEPS_OUT = 1.6, CALLS = 2.6, SAYS = 1.3;   // seconds until the door is open, the bird is out and calls for the first time, and how long every call takes
const FACE = [2, 3, 3, 3, 3, 3, 2], SHINE = [255, 238, 190], LEAF = [92, 146, 96], YELLOW = [255, 236, 150];
const BIRD = {
  sits: ['..bbbb..', '..bbeboo', '..bbbb..', 'd.bwww..', 'dddwww..', '.ddwww..', '...o.o..'],
  calls: ['..bbbb.o', '..bbeboo', '..bbbbr.', 'd.bwwwoo', 'dddwww..', '.ddwww..', '...o.o..'],
  dozes: ['.nn.....', 'nnnnn...', '..bbkboo', '..bbbb..', 'd.bwww..', 'dddwww..', '...o.o..'],
};
const COLOURS = { b: [84, 128, 200], d: [56, 88, 156], w: [246, 238, 214], k: INK, e: WHITE, o: [250, 170, 60], r: [214, 70, 70], n: [214, 74, 72] };

/** What the cuckoo is up to, or nothing: for how many seconds already, and how often it calls. At night it would rather sleep. */
function outing(scene) {
  const now = new Date(scene.now), hour = now.getHours(), past = now.getMinutes() * 60 + now.getSeconds() + now.getMilliseconds() / 1000, asleep = hour > 21 || hour < 6, turn = Math.floor(scene.now / 9e5);
  const visits = [{ time: past % EVERY[scene.state.busy ? 1 : 0], calls: past < 900 ? hour % 12 || 12 : 1 }, { time: scene.touch.since('clock'), calls: 1 }];
  const visit = visits.map(({ time, calls }) => ({ time, calls: asleep ? 1 : calls })).find(({ time, calls }) => time < CALLS + calls * SAYS + 2.4);
  return visit && { ...visit, asleep, right: turn % 2 === 0, cheers: hour === 0 && now.getMonth() === 0 && now.getDate() === 1 };
}

export function paintClock(p, scene) {
  const { x, y } = CLOCK, now = new Date(scene.now), dim = scene.dim(), glows = scene.since.dashboard === undefined ? 0 : shine(scene.state), minutes = now.getMinutes() + now.getSeconds() / 60;
  if (glows > 0.1) p.faded(glows, () => FACE.forEach((half, row) => p.rect(x - half, y - 3 + row, half * 2 + 1, 1, SHINE))).glow(x, y, 11, glows * 0.35);
  const hand = (turn, long, colour) => p.line(x, y, x + Math.sin(turn * 2 * Math.PI) * long, y - Math.cos(turn * 2 * Math.PI) * long, colour);
  hand(minutes / 60, 3, dim([64, 52, 70])), hand((now.getHours() % 12 + minutes / 60) / 12, 2, dim([176, 52, 44]));
  const visit = outing(scene);
  if (visit) paintCuckoo(p, scene, visit);
}

/** The door opens, the bird comes to the sill and bows with every call. */
function paintCuckoo(p, scene, { time, calls, asleep, right, cheers }) {
  const [left, top, width, height] = CLOCK.door, dim = scene.dim(0, 0.2), ends = CALLS + calls * SAYS, open = ramp(time, 0, OPENS) - ramp(time, ends + 1.3, ends + 2.1), out = ramp(time, OPENS, STEPS_OUT) - ramp(time, ends + 0.3, ends + 1.1);
  const inside = dim([62, 36, 44]), leaf = dim(LEAF), swung = open > 0.66;
  // First ajar, then the leaves lie flat on the wall at both sides
  if (open > 0.33) p.rect(left + (swung ? 0 : 1), top, width - (swung ? 0 : 2), height, inside).glow(MIDDLE, top + 3, 6, 0.3);
  if (swung) p.rect(left - 3, top, 2, height, leaf).rect(left + width + 1, top, 2, height, leaf);
  if (!out) return;
  const count = Math.floor((time - CALLS) / SAYS), beat = (time - CALLS) / SAYS % 1, says = time > CALLS && count < calls && beat < 0.55, before = out > 0.6;
  const rows = asleep && !cheers ? BIRD.dozes : says ? BIRD.calls : BIRD.sits, colours = tinted(tinted(COLOURS, dim), colour => mix(inside, colour, before ? 1 : out));
  const bird = () => facing(p, left - 1, top + height - rows.length + (before ? 1 : 0), rows[0].length, right).sprite(says ? 1 : 0, says && !asleep ? 1 : 0, rows, colours);
  before ? bird() : p.within([[left, top, width, height]], bird);
  range(calls, i => call(p, scene, cheers ? 'PROSIT!' : asleep ? 'PSST!' : 'KUCKUCK!', MIDDLE + (i % 2 === (right ? 0 : 1) ? 1 : -1) * 30, top - 19 - i % 3 * 3, time - CALLS - i * SAYS, 1.15, { colour: YELLOW }));
  if (says && !asleep) tune(p, scene, MIDDLE + (right ? 8 : -9), top - 1, right ? 2 : -2, 2);
}

const COUNTS = 10, CHEERS = 40;                           // seconds
/** Counts down to the new year in large numbers before the castle, and then everybody cheers. */
export function paintCountdown(p, scene) {
  const now = new Date(scene.now), year = now.getFullYear(), rest = (new Date(year + 1, 0, 1) - now) / 1000, time = (now - new Date(year, 0, 1)) / 1000, shows = (text, y, age, lasts, size) => call(p, scene, text, MIDDLE, y, age, lasts, { size, colour: YELLOW });
  if (rest <= COUNTS) shows(`${Math.ceil(rest)}`, 88, Math.ceil(rest) - rest, 1, 9);
  if (time > CHEERS) return;
  shows(`${year}`, 84, time, CHEERS - 10, 7), shows('PROSIT NEUJAHR!', 126, time - 0.8, CHEERS - 11, 2);
  p.origin(), range(scene.width / 2, i => {
    const age = time - chance(i, 511) * 14, y = age * (13 + chance(i, 512) * 9) - 6;
    if (age > 0 && y < scene.height) p.faded(clamp((CHEERS - time) / 4), () => p.rect(chance(i, 513) * scene.width + Math.sin(age * 2 + i) * 5, y, 1 + Math.floor(age * 5 + i) % 2, 2 - Math.floor(age * 5 + i) % 2, SPARKS[i % 6]));
  });
}
