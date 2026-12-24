// All events at one glance: how often they come and what the weather makes of it. To see one more or less often, move it to another tier.
import { chance } from './pixels.js';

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
};

/** What may happen now? Takes the state of the scene, see `updateScene()`. */
export function events(now, mood) {
  const { altitude, night, rain, fog, frost, guests, busy } = mood, page = busy ? 1 : 0, date = now.getMonth() * 100 + now.getDate(), today = Math.floor((now - now.getTimezoneOffset() * 6e4) / 864e5);
  const weather = {
    ...mood, day: altitude > 1, light: altitude > -4, dark: night > 0.3, dry: !rain && !fog, open: frost < 2,
    alone: !guests.sleigh && !guests.fireworks,                                   // nobody else in the night sky
    eerie: date === 931 || date === 330,                                          // Halloween, Walpurgis Night
  };
  return Object.fromEntries(Object.entries(EVENTS).map(([name, [tier, likely]], i) => {
    const { turns, days } = TIERS[tier], odds = likely(weather);
    return [name, { turns: turns[page], salt: 60 + i, odds: odds >= ANYWAY || chance(today, 60 + i) < days[page] ? odds : 0 }];
  }));
}
