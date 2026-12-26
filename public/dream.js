// What the castle dreams of where no server tells it anything: the weather is made up and everybody is at home. The Android app uses it as well.
import { PLACES } from './castle.js';
import { conditions } from './control.js';
import { usual } from './mountains.js';
import { chance } from './pixels.js';

const LASTS = 3 * 3_600_000;      // milliseconds, one kind of weather
const WET = ['rain', 'thunder'];

const services = Object.fromEntries(Object.keys(PLACES).map(id => [id, true]));   // lights in every tower

/** How likely each kind of weather is at this time. */
function chances(when) {
  const month = when.getMonth(), hour = when.getHours(), cold = usual(when) < 5;
  return {
    sun: 5, clouds: 4, gale: 0.5,
    rain: cold ? 0.7 : 2.2,
    snow: cold ? 3 : 0,
    thunder: month > 3 && month < 9 && hour >= 12 && hour < 21 ? 1.2 : 0,
    fog: (month > 7 || month < 2) && hour < 10 ? 1.5 : 0,
  };
}

/** Depends on nothing but date and time, so all who dream see the same. */
function kind(block) {
  const entries = Object.entries(chances(new Date((block + 0.5) * LASTS)));
  let rest = chance(block, 771) * entries.reduce((sum, [, share]) => sum + share, 0);
  return entries.find(([, share]) => (rest -= share) < 0)?.[0] ?? 'sun';
}

function imagine(now) {
  const block = Math.floor(now / LASTS), date = new Date(now), name = kind(block);
  const warmth = usual(date) - 4 * Math.cos((date.getHours() + date.getMinutes() / 60 - 3) / 12 * Math.PI);   // coldest at 3, warmest at 15
  return { imagined: true, ...conditions(name, warmth), rained: !WET.includes(name) && WET.includes(kind(block - 1)) ? block * LASTS / 1000 : null };
}

/** In the shape of `/api/state`. */
export function dream(time = Date.now()) {
  const now = time / 1000;
  return { now, updated: now, services, pihole: { blocked: 50 }, climate: imagine(time) };
}
