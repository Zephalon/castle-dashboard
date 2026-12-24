// All events at one glance: how often they come and what the weather makes of it. To see one more or less often, move it to another tier.
import { chance, range } from './pixels.js';

// Always [usually, on the children's page]. `turns`: one of so many opportunities is taken, `days`: share of the days on which it comes at all
const TIERS = {
  often: { turns: [1, 1], days: [1, 1] },          // every few minutes
  regular: { turns: [4, 2], days: [1, 1] },        // several times a day
  seldom: { turns: [1, 1], days: [1 / 3, 1] },     // every few days, for children every day
};
const ANYWAY = 10;                                 // from this value on it comes on any day

/**
 * Tier and weather of every event. 0 keeps it away, 1 is usual.
 * The events in the middle part share their opportunities (see visitors.js), there the numbers are weights against each other.
 * So do the small scenes in the last part, each with the others at the same place (see moments.js).
 */
const EVENTS = {
  dragon: ['often', ({ dragon, rain, wind }) => dragon !== 'lively' ? 0 : rain ? 0.4 : wind > 9 ? 0.5 : 1],
  train: ['often', () => 1],
  barge: ['often', ({ storm, wind }) => storm ? 0 : wind > 10 ? 0.5 : 1],
  passers: ['often', ({ storm, snow, rain, fog, sunny, cold }) => storm ? 0 : snow ? 0.9 : rain ? 0.35 : fog ? 0.5 : sunny ? 1 : cold ? 0.6 : 0.8],
  stroll: ['often', ({ rain, cold }) => rain || cold ? 1 : 0.6],                   // in bad weather everybody stays inside
  spell: ['often', ({ storm, fog, dark }) => storm || fog || dark ? 1 : 0.6],
  thief: ['regular', ({ fog, rain }) => fog ? 1 : rain ? 0.4 : 0.75],
  lookout: ['regular', ({ storm, fog, rain }) => storm ? 0 : fog ? 0.3 : rain ? 0.4 : 1],            // there is not much to see in the fog
  king: ['regular', ({ light, storm, rain, fog, cold, guests }) => storm || !light && !guests.fireworks ? 0 : rain ? 0.2 : fog || cold ? 0.5 : 1],
  balloon: ['seldom', ({ sunny }) => sunny ? 1 : 0.4],

  inventor: ['regular', ({ day, dry, wind, sunny }) => day && dry && wind < 6 ? sunny ? 3 : 1 : 0],
  party: ['regular', ({ day, dry, wind, sunny }) => day && dry && wind < 9 ? sunny ? 2 : 0.7 : 0],
  plane: ['regular', ({ day, dry, wind }) => day && dry && wind < 8 ? wind < 4 ? 2 : 1 : 0],
  bottle: ['regular', ({ open, storm, light, wind, clearing }) => open && light && !storm ? clearing || wind > 6 ? 3 : 1 : 0],   // washed ashore after bad weather
  submarine: ['seldom', ({ open, fog, rain }) => open ? fog || rain ? 2 : 1 : 0],
  monster: ['seldom', ({ open, storm, fog, dark, cover }) => !open ? 0 : storm || fog ? 4 : dark ? 2 : cover > 0.6 ? 1 : 0],
  witch: ['seldom', ({ dark, fog, alone, eerie, storm, wind }) => dark && !fog && alone ? eerie ? 20 : storm || wind > 6 ? 3 : 1 : 0],
  ufo: ['seldom', ({ dark, dry, alone, stars }) => dark && dry && alone ? stars > 0.6 ? 2 : 0.5 : 0],
  rope: ['regular', ({ light, dry, wind, cold }) => light && dry && wind < 8 ? cold ? 1 : 2 : 0],
  jumpers: ['regular', ({ day, dry, wind, cover }) => day && dry && wind < 7 && cover < 0.9 ? 1.5 : 0],
  duckie: ['regular', ({ open, light, rain, storm }) => open && light && !storm ? rain ? 3 : 1 : 0],
  airship: ['regular', ({ dry, wind, alone }) => dry && wind < 9 && alone ? 1 : 0],
  carpet: ['regular', ({ altitude, dry, alone }) => altitude < 6 && dry && alone ? 2 : 0],
  surfer: ['regular', ({ season, day, storm, fog, open }) => season.summer && day && !storm && !fog && open ? 3 : 0],
  whale: ['seldom', ({ open }) => open ? 1 : 0],
  pirates: ['seldom', ({ open, fog, storm, dark }) => !open ? 0 : fog || storm ? 3 : dark ? 1.5 : 1],
  rocket: ['seldom', ({ dry, wind, alone, dark }) => dry && wind < 8 && alone ? dark ? 1.5 : 1 : 0],
  kraken: ['seldom', ({ open, storm, rain }) => open ? storm || rain ? 3 : 1 : 0],
  dino: ['seldom', ({ light, storm, fog }) => light && !storm ? fog ? 2 : 1 : 0],

  gate: ['often', ({ storm }) => storm ? 0.4 : 1],                                                   // from here on again everybody for himself
  duel: ['regular', ({ light, storm, rain, snow }) => storm ? 0 : rain && !snow ? 0.15 : light ? 1 : 0.6],

  // Roofs and towers
  sweep: ['often', ({ day, dry, wind, lucky }) => day && dry && wind < 8 ? lucky ? 5 : 1 : 0],                  // brings luck for the new year
  bubbles: ['often', ({ day, dry, cold, wind, sunny }) => day && dry && !cold && wind < 6 ? sunny ? 2 : 1 : 0],
  holle: ['often', ({ light, storm, snow, cold }) => !light || storm ? 0 : snow ? 4 : cold ? 1.5 : 0.4],        // when she shakes the beds, it snows
  fanfare: ['often', ({ light, dry }) => light && dry ? 1 : 0],
  rapunzel: ['often', ({ altitude, dry, wind }) => altitude > -6 && dry && wind < 8 ? 1 : 0],
  owl: ['often', ({ dark, dry, wind }) => dark && dry && wind < 7 ? 1.2 : 0],
  // Terrace
  jester: ['often', ({ light, dry, sunny }) => light && dry ? sunny ? 2 : 1 : 0],
  bard: ['often', ({ altitude, dry, evening, cold }) => dry && evening && altitude < 10 ? cold ? 0.7 : 1.5 : 0],
  dwarfs: ['often', ({ storm, awake, altitude }) => storm || !awake ? 0 : altitude < 8 ? 1.2 : 0.5],            // to the mine in the morning, back in the evening
  musicians: ['seldom', ({ storm, awake }) => storm || !awake ? 0 : 1],
  snowballs: ['often', ({ frost, light, storm, rain, snow }) => frost && light && !storm && (!rain || snow) ? 2 : 0],
  // River
  frog: ['often', ({ frost, cold, light, storm, rain }) => frost || cold || !light || storm ? 0 : rain ? 3 : 1],
  swans: ['often', ({ open, light, dry, wind }) => open && light && dry && wind < 7 ? 1 : 0],
  nutshells: ['often', ({ frost, storm, awake, wind }) => frost || storm || !awake || wind > 8 ? 0 : 1],
  seal: ['often', ({ frost, light, storm }) => frost && light && !storm ? 1.5 : 0],
  // Banks and hills
  hare: ['often', ({ light, storm, rain, snow }) => !light || storm || snow ? 0 : rain ? 0.3 : 1],
  sheep: ['often', ({ dark, dry }) => dark && dry ? 1.2 : 0],
  // Sky
  baron: ['seldom', ({ dry, wind, alone, awake }) => dry && wind < 10 && alone && awake ? 1 : 0],
  stork: ['often', ({ season: { month }, light, dry, wind }) => month > 1 && month < 8 && light && dry && wind < 8 ? 1 : 0],
  shapes: ['often', ({ day, dry, cover, wind }) => day && dry && cover < 0.75 && wind < 8 ? 1.5 : 0],

  // Everything with fire. The great one belongs to the visitors in the middle part
  blaze: ['regular', ({ dry, open, wind, dark }) => dry && open && wind < 9 ? dark ? 1.5 : 1 : 0],
  cake: ['often', ({ storm, awake }) => storm || !awake ? 0 : 0.8],
  phoenix: ['often', ({ dry, wind, dark }) => dry && wind < 8 ? dark ? 1 : 0.4 : 0],
  salute: ['often', ({ light, dry, lucky }) => light && dry ? lucky ? 5 : 0.8 : 0],
  fireeater: ['often', ({ altitude, dry, evening, wind }) => dry && evening && altitude < 4 && wind < 8 ? 1.5 : 0],
  candles: ['often', ({ altitude, frost, dry, awake, wind }) => !frost && altitude < 0 && dry && awake && wind < 6 ? 1.2 : 0],
  smith: ['often', ({ awake, rain }) => awake ? rain ? 1.5 : 0.8 : 0],                                          // works in any weather, his fire is under the vault
  rumpel: ['often', ({ dark, dry }) => dark && dry ? 1 : 0],                                                    // how good that nobody knows
  matches: ['often', ({ frost, dark, evening, storm, rain, snow, festive }) => frost && dark && evening && !storm && (!rain || snow) ? festive ? 3 : 1.5 : 0],
  skylights: ['often', ({ dark, dry, awake, wind, lucky }) => dark && dry && awake && wind < 4 ? lucky ? 5 : 1.2 : 0],
  beacons: ['often', ({ dark, dry, cover }) => dark && dry && cover < 0.8 ? 1 : 0],

  // Some more, see fables.js
  laundry: ['often', ({ day, dry, wind, sunny }) => day && dry && wind < 10 ? sunny ? 1.5 : 0.6 : 0],
  booted: ['often', ({ storm, rain, awake }) => storm || rain || !awake ? 0 : 1],
  otter: ['often', ({ frost, light, storm }) => frost || !light || storm ? 0 : 1],
  quixote: ['often', ({ light, dry }) => light && dry ? 1 : 0],
  glowworms: ['often', ({ season: { month }, dark, dry, wind }) => (month === 5 || month === 6) && dark && dry && wind < 5 ? 2.5 : 0],
  constellation: ['often', ({ stars, dry }) => dry && stars > 0.6 ? 1.2 : 0],
};

/** What may happen now? Takes the state of the scene, see `updateScene()`. */
export function events(now, mood) {
  const { altitude, night, rain, fog, frost, guests, busy } = mood, page = busy ? 1 : 0, date = now.getMonth() * 100 + now.getDate(), today = Math.floor((now - now.getTimezoneOffset() * 6e4) / 864e5);
  const weather = {
    ...mood, day: altitude > 1, light: altitude > -4, dark: night > 0.3, dry: !rain && !fog, open: frost < 2,
    alone: !guests.sleigh && !guests.fireworks,                                   // nobody else in the night sky
    eerie: date === 931 || date === 330,                                          // Halloween, Walpurgis Night
    lucky: date === 1131 || date === 1,                                           // turn of the year
    awake: now.getHours() > 5 && now.getHours() < 23,
    evening: now.getHours() > 14 && now.getHours() < 23,
  };
  return Object.fromEntries(Object.entries(EVENTS).map(([name, [tier, likely]], i) => {
    const { turns, days } = TIERS[tier], odds = likely(weather);
    return [name, { turns: turns[page], salt: 60 + i, odds: odds >= ANYWAY || chance(today, 60 + i) < days[page] ? odds : 0 }];
  }));
}

/**
 * One of several events that share their opportunities, `place` gives its column or nothing if there is no room.
 * Steps of the golden ratio: neighbouring turns hardly ever pick the same.
 */
export function pick({ state }, names, turn, place) {
  let rest = names.map(name => [name, state.events[name].odds]).filter(([, weight]) => weight);
  while (rest.length) {
    let at = turn * 0.618034 % 1 * rest.reduce((sum, [, weight]) => sum + weight, 0);
    const [name] = rest.find(([, weight]) => (at -= weight) < 0) ?? rest[0], x = place(name);
    if (x !== null) return { name, turn, x };
    rest = rest.filter(([other]) => other !== name);
  }
  return null;
}

/** Does something (`what` gets the scene) go on at any time between `start` and the end? */
export const during = (scene, start, takes, what) => range(takes / 3 + 1, i => start + i * 3).some(clock => what(Object.create(scene, { clock: { value: clock } })));
