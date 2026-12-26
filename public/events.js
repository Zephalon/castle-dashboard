// All events at one glance: how often they come and what the weather makes of it. To see one more or less often, move it to another tier.
import { chance, ramp, range } from './pixels.js';

/**
 * Always [usually, on the children's page]. `days`: share of the days on which it comes at all.
 * Whoever has a rhythm of its own takes one of so many opportunities (`turns`). All others draw lots: `weight` is their share, and `rest` how much of the usual break they need until they may come again.
 */
const TIERS = {
  often: { turns: [1, 1], days: [1, 1], weight: [3, 3], rest: 0.5 },          // tame, may be seen again and again
  regular: { turns: [4, 2], days: [1, 1], weight: [1, 1], rest: 1 },          // several times a day
  seldom: { turns: [1, 1], days: [1 / 3, 2 / 3], weight: [0.35, 0.35], rest: 1 },   // every few days, for children on most of them
  rare: { turns: [1, 1], days: [1 / 7, 1 / 3], weight: [0.2, 0.2], rest: 1 },      // the great spectacles: on one day of the week, for children on every third, and then only a few times
};
const ANYWAY = 10;                                 // from this value on it comes on any day
// As a third entry, for whom it is. For children alone: whatever is loud, silly or makes a mess of the whole castle, unless it is its own feast. Not for them: whatever is gloomy or has teeth
const CHILDREN = (weather, busy) => busy, GROWNUPS = (weather, busy) => !busy, except = feast => (weather, busy) => busy || weather[feast];

/**
 * Tier and weather of every event, and whether only `CHILDREN` (`except` on some days) or only `GROWNUPS` see it. 0 keeps it away, 1 is usual.
 * The great events in the middle part share one beat (see visitors.js) and all the small scenes after them another one (see moments.js).
 */
const EVENTS = {
  dragon: ['often', ({ dragon, rain, wind }) => dragon !== 'lively' ? 0 : rain ? 0.4 : wind > 9 ? 0.5 : 1],
  train: ['often', ({ bustle }) => bustle],
  barge: ['often', ({ storm, wind, bustle }) => storm ? 0 : wind > 10 ? 0.5 * bustle : bustle],
  passers: ['often', ({ storm, snow, rain, fog, sunny, cold, bustle }) => bustle * (storm ? 0 : snow ? 0.9 : rain ? 0.35 : fog ? 0.5 : sunny ? 1 : cold ? 0.6 : 0.8)],
  stroll: ['often', ({ rain, cold }) => rain || cold ? 1 : 0.6],                                                       // in bad weather everybody stays inside
  spell: ['often', ({ storm, fog, dark }) => storm || fog || dark ? 1 : 0.6],
  thief: ['regular', ({ fog, rain }) => fog ? 1 : rain ? 0.4 : 0.75],
  lookout: ['regular', ({ storm, fog, rain }) => storm ? 0 : fog ? 0.3 : rain ? 0.4 : 1],                              // there is not much to see in the fog
  king: ['regular', ({ light, storm, rain, fog, cold, guests }) => storm || !light && !guests.fireworks ? 0 : rain ? 0.2 : fog || cold ? 0.5 : 1],
  balloon: ['regular', ({ sunny }) => sunny ? 1 : 0.4],

  inventor: ['often', ({ day, dry, wind, sunny }) => day && dry && wind < 6 ? sunny ? 2 : 1 : 0],
  party: ['often', ({ day, dry, wind, sunny }) => day && dry && wind < 9 ? sunny ? 1.5 : 0.7 : 0],
  plane: ['often', ({ day, dry, wind }) => day && dry && wind < 8 ? wind < 4 ? 1.5 : 1 : 0],
  bottle: ['regular', ({ open, storm, light, wind, clearing }) => open && light && !storm ? clearing || wind > 6 ? 2 : 1 : 0],   // washed ashore after bad weather
  submarine: ['regular', ({ open, fog, rain }) => open ? fog || rain ? 2 : 1 : 0],
  monster: ['seldom', ({ open, storm, fog, dark, cover }) => !open ? 0 : storm || fog ? 4 : dark ? 2 : cover > 0.6 ? 1 : 0],
  witch: ['seldom', ({ dark, fog, alone, eerie, storm, wind }) => dark && !fog && alone ? eerie ? 20 : storm || wind > 6 ? 3 : 1 : 0],
  ufo: ['seldom', ({ dark, dry, alone, stars }) => dark && dry && alone ? stars > 0.6 ? 2 : 0.5 : 0],
  rope: ['often', ({ light, dry, wind, cold }) => light && dry && wind < 8 ? cold ? 0.7 : 1 : 0],
  jumpers: ['often', ({ day, dry, wind, cover }) => day && dry && wind < 7 && cover < 0.9 ? 1 : 0],
  duckie: ['regular', ({ open, light, rain, storm }) => open && light && !storm ? rain ? 2 : 1 : 0, CHILDREN],
  airship: ['often', ({ dry, wind, alone }) => dry && wind < 9 && alone ? 1 : 0],
  carpet: ['often', ({ altitude, dry, alone }) => altitude < 6 && dry && alone ? 1 : 0],
  surfer: ['often', ({ season, day, storm, fog, open }) => season.summer && day && !storm && !fog && open ? 1.5 : 0],
  whale: ['regular', ({ open }) => open ? 1 : 0],
  pirates: ['seldom', ({ open, fog, storm, dark }) => !open ? 0 : fog || storm ? 3 : dark ? 1.5 : 1],
  rocket: ['seldom', ({ dry, wind, alone, dark }) => dry && wind < 8 && alone ? dark ? 1.5 : 1 : 0],
  kraken: ['seldom', ({ open, storm, rain }) => open ? storm || rain ? 3 : 1 : 0, CHILDREN],
  dino: ['seldom', ({ light, storm, fog }) => light && !storm ? fog ? 2 : 1 : 0],

  gate: ['rare', ({ storm, bustle }) => bustle * (storm ? 0.4 : 1), GROWNUPS],                                                  // from here on again everybody for himself
  duel: ['regular', ({ light, storm, rain, snow }) => storm ? 0 : rain && !snow ? 0.15 : light ? 1 : 0.6],

  // Roofs and towers
  sweep: ['often', ({ day, dry, wind, lucky }) => day && dry && wind < 8 ? lucky ? 5 : 1 : 0],                         // brings luck for the new year
  bubbles: ['often', ({ day, dry, cold, wind, sunny }) => day && dry && !cold && wind < 6 ? sunny ? 2 : 1 : 0],
  holle: ['often', ({ light, storm, snow, cold }) => !light || storm ? 0 : snow ? 4 : cold ? 1.5 : 0.4],               // when she shakes the beds, it snows
  fanfare: ['often', ({ light, dry }) => light && dry ? 1 : 0],
  rapunzel: ['often', ({ altitude, dry, wind }) => altitude > -6 && dry && wind < 8 ? 1 : 0],
  owl: ['often', ({ dusk, dry, wind }) => dusk && dry && wind < 7 ? 1.2 : 0],
  // Terrace
  jester: ['often', ({ light, dry, sunny }) => light && dry ? sunny ? 2 : 1 : 0],
  bard: ['often', ({ altitude, dry, evening, cold }) => dry && evening && altitude < 10 ? cold ? 0.7 : 1.5 : 0],
  dwarfs: ['often', ({ storm, awake, altitude }) => storm || !awake ? 0 : altitude < 8 ? 1.2 : 0.5],                   // to the mine in the morning, back in the evening
  musicians: ['regular', ({ storm, awake }) => storm || !awake ? 0 : 1],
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
  blaze: ['seldom', ({ dry, open, wind, dark }) => dry && open && wind < 9 ? dark ? 1.5 : 1 : 0],
  cake: ['regular', ({ storm, awake }) => storm || !awake ? 0 : 1, CHILDREN],
  phoenix: ['regular', ({ dry, wind, dark }) => dry && wind < 8 ? dark ? 1 : 0.4 : 0],
  salute: ['regular', ({ light, dry, lucky }) => light && dry ? lucky ? 5 : 0.8 : 0, except('lucky')],
  fireeater: ['regular', ({ altitude, dry, evening, wind }) => dry && evening && altitude < 4 && wind < 8 ? 1.5 : 0],
  candles: ['often', ({ altitude, frost, dry, awake, wind }) => !frost && altitude < 0 && dry && awake && wind < 6 ? 1.2 : 0],
  smith: ['often', ({ awake, rain }) => awake ? rain ? 1.5 : 0.8 : 0],                                                 // works in any weather, his fire is under the vault
  rumpel: ['regular', ({ dark, dry }) => dark && dry ? 1 : 0],                                                         // how good that nobody knows
  matches: ['regular', ({ frost, dark, evening, storm, rain, snow, festive }) => frost && dark && evening && !storm && (!rain || snow) ? festive ? 2 : 1 : 0, GROWNUPS],
  skylights: ['often', ({ dusk, dry, awake, wind, lucky }) => dusk && dry && awake && wind < 4 ? lucky ? 5 : 1.2 : 0],
  beacons: ['often', ({ dusk, dry, cover }) => dusk && dry && cover < 0.8 ? 1 : 0],

  // Some more, see fables.js
  laundry: ['often', ({ day, dry, wind, sunny }) => day && dry && wind < 10 ? sunny ? 1.5 : 0.6 : 0],
  booted: ['often', ({ storm, rain, awake }) => storm || rain || !awake ? 0 : 1],
  otter: ['often', ({ frost, light, storm }) => frost || !light || storm ? 0 : 1],
  quixote: ['often', ({ light, dry }) => light && dry ? 1 : 0],
  glowworms: ['often', ({ season: { month }, dark, dry, wind }) => (month === 5 || month === 6) && dark && dry && wind < 5 ? 2.5 : 0],
  constellation: ['often', ({ stars, dry }) => dry && stars > 0.6 ? 1.2 : 0],

  // The great spectacles, see haunted.js, enchanted.js and legends.js. The small ghost is on its way more often
  ghost: ['regular', ({ down, storm, eerie }) => !down || storm ? 0 : eerie ? 8 : 1.5],
  phantom: ['rare', ({ dark, storm, eerie }) => dark && !storm ? eerie ? 20 : 1 : 0, except('eerie')],
  sneeze: ['rare', ({ storm, awake }) => storm || !awake ? 0 : 1, GROWNUPS],                                           // the castle has a face then, so only once in a while
  disco: ['seldom', ({ dark, storm, rain, evening }) => dark && !storm && !rain && evening ? 1 : 0, CHILDREN],
  gingerbread: ['seldom', ({ storm, awake, festive }) => storm || !awake ? 0 : festive ? 3 : 1, except('festive')],
  liftoff: ['rare', ({ storm, fog, awake }) => storm || fog || !awake ? 0 : 1, CHILDREN],
  giant: ['rare', ({ altitude, storm, fog }) => altitude < -6 || storm ? 0 : fog ? 1.3 : 1, CHILDREN],
  beanstalk: ['rare', ({ light, storm, frost }) => light && !storm ? frost ? 0.5 : 1 : 0],
  squadron: ['regular', ({ dry, wind, alone, awake }) => dry && wind < 9 && alone && awake ? 1 : 0],

  // Calamities that end well, see calamities.js
  volcano: ['rare', ({ storm, fog, awake }) => storm || fog || !awake ? 0 : 1],
  asteroid: ['rare', ({ dry, alone, awake }) => dry && alone && awake ? 1 : 0],
  shrink: ['rare', ({ storm, awake, eerie }) => eerie ? 20 : storm || !awake ? 0 : 1, except('eerie')],

  // For bad weather and for the night, see capers.js
  watchman: ['often', ({ dark, storm, awake }) => !dark || storm ? 0 : awake ? 1 : 3],
  creature: ['regular', ({ storm, eerie, dark }) => storm ? 6 : eerie && dark ? 8 : 0],
  umbrellas: ['often', ({ light, rain, storm, snow }) => light && rain && !storm && !snow ? 2 : 0],
  snails: ['often', ({ light, rain, fog, storm, frost, snow }) => !light || storm || frost || snow ? 0 : rain || fog ? 1.5 : 0.2],
  carp: ['often', ({ rain, light, storm, frost, snow }) => rain && light && !storm && !frost && !snow ? 1.5 : 0],
  yeti: ['regular', ({ snow, frost, light, storm }) => !light || storm ? 0 : snow ? 4 : frost > 1 ? 2 : 0],
  bats: ['often', ({ dusk, dry, wind, cold, eerie }) => dusk && dry && wind < 9 ? eerie ? 8 : cold ? 0.4 : 1.2 : 0],

  // Only in the morning, see dawn.js. Around sunrise the cock goes before everybody else
  rooster: ['often', ({ sunrise, morning, storm }) => storm ? 0 : sunrise ? 15 : morning ? 0.5 : 0],
  baker: ['often', ({ morning, dry }) => morning && dry ? 1.5 : 0],
  drill: ['often', ({ morning, light, dry }) => morning && light && dry ? 1.5 : 0],
  milk: ['often', ({ morning, storm }) => morning && !storm ? 1.5 : 0],

  // The school of magic, small scenes in wizards.js
  owlpost: ['often', ({ awake, storm, dry }) => !awake || storm ? 0 : dry ? 1.5 : 0.5],
  feathers: ['regular', ({ light, dry }) => light && dry ? 1.2 : 0, CHILDREN],
  wands: ['regular', ({ awake, dry }) => awake && dry ? 1.2 : 0],
  sorting: ['regular', ({ awake, evening, dry, season: { month } }) => awake && dry ? evening && month === 8 ? 4 : 1 : 0],   // term begins in September
  cloak: ['regular', ({ storm, rain }) => storm || rain ? 0 : 1],                                                      // at night he is on his way, too
  pillar: ['regular', ({ awake, storm, morning, season: { month } }) => !awake || storm ? 0 : morning && month === 8 ? 4 : 1],
  hound: ['regular', ({ storm, rain }) => storm || rain ? 0 : 1],
  chess: ['often', ({ awake, dry }) => awake && dry ? 1 : 0],
  mandrakes: ['regular', ({ light, frost, storm }) => light && !frost && !storm ? 1.2 : 0, CHILDREN],
  howler: ['regular', ({ light, storm }) => light && !storm ? 1 : 0, CHILDREN],
  ferries: ['often', ({ frost, storm, awake, dusk }) => frost || storm || !awake ? 0 : dusk ? 2.5 : 0.5],
  keeper: ['often', ({ awake, storm, dusk }) => !awake || storm ? 0 : dusk ? 1.5 : 1],
  car: ['regular', ({ awake, dry, wind, alone }) => awake && dry && wind < 9 && alone ? 1.2 : 0],
  // And the great ones in school.js
  broomball: ['seldom', ({ awake, storm, fog, wind }) => !awake || storm || fog || wind > 9 ? 0 : 1],                  // they play in the rain, too
  express: ['seldom', ({ awake, storm, fog, alone }) => awake && !storm && !fog && alone ? 1 : 0],
  serpent: ['rare', ({ awake, storm }) => awake && !storm ? 1 : 0, GROWNUPS],
  wraiths: ['rare', ({ dark, storm, evening, eerie }) => dark && !storm && evening ? eerie ? 20 : 1 : 0, GROWNUPS],
  shield: ['seldom', ({ awake, storm, dusk }) => !awake || storm ? 0 : dusk ? 1.5 : 1],
  housecup: ['seldom', ({ awake, storm, dusk, festive }) => !awake || storm ? 0 : festive ? 2 : dusk ? 1.5 : 1, CHILDREN],
  // An evening at the cinema, small scenes in films.js and great ones in cinema.js
  hoverboard: ['regular', ({ awake, dry }) => awake && dry ? 1.2 : 0],
  guitar: ['regular', ({ awake, dry, dusk }) => awake && dry ? dusk ? 2 : 1 : 0],
  trap: ['seldom', ({ awake, dry, eerie }) => awake && dry ? eerie ? 4 : 1 : 0, CHILDREN],
  wagon: ['regular', ({ awake, storm, eerie }) => awake && !storm ? eerie ? 4 : 1.2 : 0],
  timecar: ['seldom', ({ awake, storm, fog }) => !awake || fog ? 0 : storm ? 20 : 1],                                  // a real thunderstorm, that is what he has been waiting for
  marshmallow: ['rare', ({ awake, storm, fog, eerie }) => !awake || storm || fog ? 0 : eerie ? 10 : 1, CHILDREN],
  // The road goes ever on, small scenes in fellows.js and great ones in quest.js
  rider: ['seldom', ({ awake, storm, dusk, fog }) => !awake || storm ? 0 : dusk || fog ? 1.5 : 0, GROWNUPS],
  birthday: ['regular', ({ awake, dry, dusk, season: { month } }) => awake && dry && dusk ? month === 8 ? 5 : 2 : 0],  // he was born in September
  moondoor: ['regular', ({ dark, dry }) => dark && dry ? 1.5 : 0],
  contest: ['often', ({ light, dry }) => light && dry ? 1.2 : 0],
  treasure: ['regular', ({ frost, storm }) => frost || storm ? 0 : 1, CHILDREN],
  nine: ['regular', ({ awake, storm }) => awake && !storm ? 1 : 0],
  eye: ['rare', ({ dark, storm, fog }) => dark && !storm && !fog ? 1 : 0, GROWNUPS],
  bridge: ['rare', ({ awake, storm, fog, dusk }) => !awake || storm || fog ? 0 : dusk ? 1.5 : 1, GROWNUPS],
  siege: ['rare', ({ awake, storm, fog }) => awake && !storm && !fog ? 1 : 0, GROWNUPS],
  elephant: ['rare', ({ awake, storm, fog }) => awake && !storm && !fog ? 1 : 0, CHILDREN],
  // Below the water line no weather matters, see seabed.js and deepsea.js. They only come where the river is deep enough
  jellyfishing: ['often', ({ awake }) => awake ? 1 : 0],
  leash: ['often', ({ awake, dusk }) => !awake ? 0 : dusk ? 1.5 : 1],
  clarinet: ['often', ({ awake, evening }) => !awake ? 0 : evening ? 1.5 : 1],
  lessons: ['regular', ({ awake }) => awake ? 1.5 : 0, CHILDREN],
  diver: ['often', ({ awake }) => awake ? 1 : 0],
  bathysphere: ['regular', ({ awake }) => awake ? 1.5 : 0],
  mermaid: ['often', ({ dusk }) => dusk ? 1.5 : 1],
  swarm: ['often', () => 1],
  arms: ['regular', ({ dark }) => dark ? 2 : 1.2],
  whales: ['often', ({ dark }) => dark ? 1.5 : 1],
  seahorses: ['often', ({ awake }) => awake ? 1 : 0, CHILDREN],
  wreck: ['seldom', ({ dark, fog, eerie }) => eerie ? 8 : dark || fog ? 2 : 0.5, GROWNUPS],
  flood: ['rare', ({ frost, awake, storm }) => frost < 1 && awake && !storm ? 1 : 0],                                        // sometimes the water comes up instead, see flood.js
  // A world of cubes, small scenes in blocks.js and the great one in cubes.js
  hisser: ['regular', ({ awake, dry }) => awake && dry ? 1.2 : 0],
  hut: ['often', ({ awake, dry, dusk }) => awake && dry ? dusk ? 1.3 : 1 : 0],
  portal: ['regular', ({ awake, storm }) => awake && !storm ? 1.2 : 0],
  blocks: ['rare', ({ awake, storm, fog }) => awake && !storm && !fog ? 1 : 0, CHILDREN],
  // Stops at the gate like the pirates, see harbour.js
  steamer: ['regular', ({ open, awake, storm, fog, sunny }) => open && awake && !storm && !fog ? sunny ? 1.4 : 1 : 0],
  // Cherry blossom, only while the trees really bloom, a picnic and Easter, see blossom.js
  blossom: ['often', ({ awake, storm, rain, snow, season: { cherry } }) => awake && !storm && (!rain || snow) && cherry > 0.3 ? 1 : 0],
  picnic: ['often', ({ day, dry, cold, wind, season: { cherry } }) => day && dry && !cold && wind < 8 ? cherry ? 3 : 1 : 0],
  eggs: ['often', ({ light, storm, easter }) => light && !storm && easter ? 2.5 : 0],
  queen: ['often', ({ light, storm, dry, snow, wind }) => light && !storm && (dry || snow) && wind < 9 ? 0.8 : 0],
  royals: ['regular', ({ light, storm, dry, wind, frost }) => light && !storm && dry && wind < 9 && !frost ? 1.5 : 0],       // when it freezes, they throw snowballs
  // Tales for bedtime, see nursery.js
  goose: ['regular', ({ awake, storm, rain, snow }) => awake && !storm && (!rain || snow) ? 1 : 0],
  pea: ['often', ({ awake, dusk, evening, dry }) => awake && dusk && evening && dry ? 1.5 : 0],
  brownies: ['often', ({ awake, dark, evening, rain }) => !dark || rain ? 0 : !awake ? 5 : evening ? 0.6 : 0],              // while everybody sleeps
  sandman: ['often', ({ dark, dry, alone, evening }) => dark && dry && alone ? evening ? 1.5 : 1 : 0],
  starkeeper: ['often', ({ dark, dry, stars, wind }) => dark && dry && wind < 8 && stars > 0.3 ? 1.2 : 0],
  // Only in the cold, see frosty.js
  snowman: ['often', ({ frost, light, storm, rain, snow }) => frost && light && !storm && (!rain || snow) ? 1 : 0],
  prank: ['regular', ({ frost, light, awake, storm, rain, snow }) => frost && awake && !storm && (!rain || snow) ? light ? 1.4 : 0.7 : 0],
  carolers: ['often', ({ kings, awake, storm, rain, snow }) => kings && awake && !storm && (!rain || snow) ? 2 : 0],
  floe: ['often', ({ frost, light, storm }) => frost && light && !storm ? 0.8 : 0],
  frostwork: ['often', ({ frost, altitude, awake }) => frost && awake && altitude < 3 ? 0.8 : 0],
  // Mishaps and acrobatics, see pranks.js
  kitten: ['often', ({ light, dry, wind }) => light && dry && wind < 9 ? 1 : 0],
  piano: ['regular', ({ day, dry, wind }) => day && dry && wind < 7 ? 1.5 : 0],
  gargoyles: ['often', ({ rain, snow, awake, clearing }) => !awake || snow ? 0 : rain ? 1 : clearing ? 1 : 0],
  lumberjack: ['often', ({ open, light, storm, frost }) => open && light && !storm && !frost ? 0.8 : 0],
  crocodile: ['often', ({ open, light, storm, frost }) => open && light && !storm && !frost ? 0.8 : 0],
  unicorn: ['regular', ({ light, storm, fog, clearing }) => !light || storm || fog ? 0 : clearing ? 4 : 1],
  scarecrow: ['often', ({ season: { month }, light, dry, wind }) => month > 7 && month < 11 && light && dry && wind < 9 ? 1 : 0],
  // Two more below the water line, see deepsea.js
  bedtime: ['often', ({ dusk, evening }) => dusk && evening ? 2 : 0],
  hiccup: ['often', ({ awake }) => awake ? 0.8 : 0],
  // From the land of candy, see candy.js
  stretchy: ['regular', ({ awake, dry, wind }) => awake && dry && wind < 9 ? 1.4 : 0],
  gumdrops: ['regular', ({ awake, dry }) => awake && dry ? 1.4 : 0],
  icebeard: ['regular', ({ awake, storm, rain, snow, frost }) => !awake || storm || rain && !snow ? 0 : frost ? 2 : 1],
  bassist: ['regular', ({ dark, dry }) => dark && dry ? 2 : 0],
  // A family of dogs, see pups.js
  keepup: ['often', ({ awake, dry, wind }) => awake && dry && wind < 7 ? 0.8 : 0],
  freezers: ['often', ({ awake, dry }) => awake && dry ? 0.8 : 0],
  grannies: ['regular', ({ awake, storm, rain, snow }) => awake && !storm && (!rain || snow) ? 1 : 0],
  claw: ['often', ({ awake, dry }) => awake && dry ? 0.8 : 0],
  dreamer: ['regular', ({ dark, dry, alone, evening }) => dark && dry && alone ? evening ? 1.5 : 1 : 0],
};

const REST = [[0, 0.2], [5, 0.2], [6.5, 1], [21, 1], [23, 0.2], [24, 0.2]];   // hour -> how much of all this is left, at night the country sleeps

/** Share of the usual events at this time, only in the great nights of the year nobody goes to bed. */
export function bustle(now, { eerie, lucky, guests }) {
  const hour = now.getHours() + now.getMinutes() / 60, next = REST.findIndex(([at]) => at > hour), [[from, before], [to, after]] = [REST[next - 1], REST[next]];
  return eerie || lucky || guests.fireworks ? 1 : before + (after - before) * (hour - from) / (to - from);
}

/** What may happen now? Takes the state of the scene, see `updateScene()`. */
export function events(now, mood) {
  const { altitude, night, rain, fog, frost, guests, busy } = mood, page = busy ? 1 : 0, hour = now.getHours(), date = now.getMonth() * 100 + now.getDate(), today = Math.floor((now - now.getTimezoneOffset() * 6e4) / 864e5);
  const weather = {
    ...mood, day: altitude > 1, light: altitude > -4, dark: night > 0.3, dusk: altitude <= -4, dry: !rain && !fog, open: frost < 2,
    alone: !guests.sleigh && !guests.fireworks,                                   // nobody else in the night sky
    eerie: date === 931 || date === 330,                                          // Halloween, Walpurgis Night
    lucky: date === 1131 || date === 1,                                           // turn of the year
    kings: date > 1126 || date < 7,                                               // three of them go from door to door
    easter: date > 214 && date < 326,                                             // whenever it is exactly
    awake: hour > 5 && hour < 23,
    evening: hour > 14 && hour < 23,
    morning: hour < 10 && (hour > 5 || altitude > -4),
    sunrise: hour < 12 && altitude > -3 && altitude < 1.5,
  };
  weather.bustle = bustle(now, weather);
  const list = Object.entries(EVENTS).map(([name, [tier, likely, audience = () => true]], i) => {
    const { turns, days, weight, rest } = TIERS[tier], odds = audience(weather, busy) ? likely(weather) : 0;
    return [name, { turns: turns[page], weight: weight[page], rest, salt: 60 + i, odds: odds >= ANYWAY || chance(today, 60 + i) < days[page] ? odds : 0 }];
  });
  return { ...Object.fromEntries(list), bustle: weather.bustle };
}

const CYCLE = 24, MEMORY = 4, FRESH = 8;           // turns after which nobody remembers what has really been on, cycles after which not even the last ones matter, and how many turns these are

const SPAN = CYCLE * MEMORY;

/**
 * Draws lots among events that share one beat: whatever suits the weather, preferably what has not been on for a long time.
 * Only the clock and the weather of that moment decide, on a screen that all devices imagine (see `moment()` in scene.js), so all of them show the same. One that has just been opened goes through the turns since the last common beginning once more and imagines those before, just as everybody does.
 */
export class Programme {
  plans = new Map();                               // turn -> who comes, or nobody
  visits = new Map();                              // the same with the columns of this screen, later changes do not make anybody vanish

  /** `rest`: turns until an event is as likely again as at first, in the first quarter of them it does not come at all. `when(scene, turn)` is the beginning, `invite(scene, name, turn)` gives the visit, or nothing if there is no room. */
  constructor(names, rest, when, invite) {
    Object.assign(this, { names, rest, when, invite });
  }

  /** Who comes in this turn? */
  at(scene, turn) {
    if (scene.imagined) return this.plan(scene, turn);
    if (this.width !== scene.width) Object.assign(this, { width: scene.width, visits: new Map() });
    const { visits } = this;
    if (!visits.has(turn)) {
      visits.set(turn, this.seat(scene, turn));
      for (const known of visits.keys()) if (known < turn - CYCLE) visits.delete(known);
    }
    return visits.get(turn);
  }

  /** Whoever has no room on this screen sends the next one, and nobody twice. That does not change what comes later. */
  seat(scene, turn) {
    const plan = this.plan(scene, turn), lately = range(turn % FRESH, i => this.at(scene, turn - 1 - i)?.name);
    return plan && this.first(scene.moment(this.when(scene, turn)), [plan.name, ...plan.names.filter(name => !lately.includes(name))], turn);
  }

  plan(scene, turn) {
    const { plans, rest } = this, first = turn - turn % CYCLE, past = new Map(), then = turn => scene.moment(this.when(scene, turn), true);
    if (plans.has(turn)) return plans.get(turn);
    const before = then(first);
    for (let next = first - 2 * rest; next < first; next++) past.set(next, this.order(before, past, next)[0]);
    // Only the last ones must not come again so soon. Where nobody remembers them, those who would have been the first to come stay away for a moment
    const last = first / CYCLE % MEMORY ? range(FRESH, i => [this.plan(scene, first - 1 - i)?.name]) : range(2, i => this.order(before, past, first - 1 - i).slice(0, 8 - i * 4));
    for (let next = first; next <= turn; next++) {
      if (!plans.has(next)) {
        const there = then(next), gone = last.slice(0, Math.max(0, last.length - next + first)).flat(), names = this.order(there, past, next).filter(name => !gone.includes(name)), visit = this.first(there, names, next);
        plans.set(next, visit && { ...visit, names });
      }
      past.set(next, plans.get(next)?.name);
    }
    for (const known of plans.keys()) if (known < first - 2 * CYCLE) plans.delete(known);
    return plans.get(turn);
  }

  /** The first one with enough room. */
  first(scene, names, turn) {
    for (const name of names) {
      const visit = this.invite(scene, name, turn);
      if (visit) return { name, turn, ...visit };
    }
    return null;
  }

  /** First turn after the next common beginning. Until then everybody has to be gone, because nobody remembers them. */
  afresh(turn) {
    return (Math.floor(turn / SPAN) + 1) * SPAN;
  }

  /** Who has come in the last `turns` before this one? Only since the last common beginning. */
  before(scene, turn, turns) {
    const known = scene.imagined ? this.plans : this.visits;
    return range(Math.min(turns, turn % SPAN), i => known.get(turn - 1 - i)).filter(Boolean);
  }

  /** Everybody who may come, the winner first. Each one has a lot of its own, so a missing candidate does not change the order of the others. */
  order({ state }, past, turn) {
    const { names, rest } = this, lots = [], seen = new Map();
    if (chance(turn, 380 + rest) >= state.events.bustle) return lots;           // a turn off, mostly at night
    for (let ago = rest; ago; ago--) seen.set(past.get(turn - ago), ago);
    for (const name of names) {
      const { odds, salt, weight, rest: share } = state.events[name], full = rest * share, age = Math.min(seen.get(name) ?? full, full);
      if (odds && age >= full / 4) lots.push([name, -Math.log(chance(turn, 400 + salt)) / odds / weight / (age / full) ** 2]);
    }
    return lots.sort(([, a], [, b]) => a - b).map(([name]) => name);
  }
}

/** Is a visit on this layer? `also` names one more or several. */
export const on = ({ layer, also }, name) => layer === name || [also].flat().includes(name);

export const NOTICE = 4;                         // seconds in which the castle gets ready for a visit
/** From 1 (every part of the castle has its own distance) to 0 (it is one piece), in time before a visit that needs all of them and for a moment after it. */
export const loose = ({ time, takes }) => 1 - ramp(time, -NOTICE, -0.5) + ramp(time, takes + 0.2, takes + NOTICE - 1);

/** Does something (`what` gets the scene) go on at any time between `start` and the end? */
export const during = (scene, start, takes, what) => range(takes / 3 + 1, i => start + i * 3).some(clock => what(Object.create(scene, { clock: { value: clock } })));
