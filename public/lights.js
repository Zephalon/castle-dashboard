// Light and shadow: which windows are lit, lamps and their glow, the low sun and what glitters on the water.
import { LAMPS, TERRACE, WATER } from './castle.js';
import { GLOW, INK, Painter, WHITE, bayer, chance, clamp, mix, ramp, range, step } from './pixels.js';
import { STREET } from './town.js';

const BRIGHT = [255, 236, 178], CANDLE = [240, 172, 92], NIGHTLIGHT = [206, 138, 80], FIRE = [[255, 150, 70], [255, 184, 92], [236, 118, 56]];
const GROUND = 135;             // row of the lowest windows
const EVENING = 0.54;           // share of the lit windows
const STAY = [900, 2700];       // seconds until somebody switches a light on or off
const GOLD = [255, 168, 84], ROSE = [240, 120, 120], SHADE = [44, 48, 104], EMBER = [255, 186, 150], CREAM = [255, 246, 220], SILVER = [176, 196, 255], MOONSHINE = [214, 224, 250];

const NIGHTFALL = [22.6, 23.4], LATER = 26.5, DAYBREAK = [28.9, 29.7], PITCH = [4, 6, 18];     // hours, counted on after midnight, and the colour of the dark

/** How deep the country sleeps, from 0 to 1: from eleven at night until five in the morning. Only in the great nights of the year everybody stays up until half past two. */
export function asleep(now) {
  const evening = new Date(now - 12 * 36e5), hour = evening.getHours() + evening.getMinutes() / 60 + 12, begins = [330, 931, 1131].includes(evening.getMonth() * 100 + evening.getDate()) ? LATER : NIGHTFALL[0];
  return step(ramp(hour, begins, begins + NIGHTFALL[1] - NIGHTFALL[0]) * (1 - ramp(hour, ...DAYBREAK)), 0.1);
}
/** Without all the lamps it gets much darker, only moon and stars stay as they are. */
export const darkened = (colours, share) => share ? Object.fromEntries(Object.entries(colours).map(([name, colour]) => [name, mix(colour, PITCH, share * 0.6)])) : colours;

/** How strongly lamps shine, from 0 (sunny day, or everybody is asleep) to 1 (from dusk on). */
export const shine = ({ altitude, cover, asleep = 0 }) => clamp((5 - altitude) / 9 + cover * 0.3) * (1 - asleep);

/** Share of the windows with light: hardly any on a bright day, more in bad weather, most of them in the evening, none while everybody sleeps. */
export function occupied(hour, { altitude, cover, rain, thunder, mist, asleep }) {
  const gloom = clamp((6 - altitude) / 10), day = 0.04 + cover * 0.12 + rain * 0.12 + mist * 0.1 + thunder * 0.25;
  const awake = hour < 5 ? 0.06 : hour < 7.5 ? 0.06 + (hour - 5) / 2.5 * 0.4 : hour < 21.5 ? EVENING : EVENING - (hour - 21.5) / 2.5 * (EVENING - 0.08);
  return Math.max(day * (hour > 7 && hour < 22 ? 1 : 0.3), day + (awake - day) * gloom) * (1 - asleep);
}

/** Decides for every window whether there is light behind it. The top window of each part always shines as long as its service runs. */
export function switchLights(scene) {
  const { clock, state, windows } = scene, { occupied: share, ball } = state.rooms;
  for (const pane of windows) {
    const { room, id, y } = pane, [least, most] = STAY, stay = least + chance(room, 71) * (most - least), slot = Math.floor(clock / stay + chance(room, 72));
    pane.on = scene.runs(pane) && (pane.beacon || ball && id === 'dashboard' && y === 115 || chance(slot, room) < share) !== scene.touch.flips(pane);
  }
}

/** The light of these `windows` stays as it is for a while. So all halos are collected on a sheet and put into the picture at once, `halos` are lists of [columns and rows from the window, radius, strength]. */
function shed(p, { kept }, name, windows, strength, halos) {
  if (!windows.length) return;
  const key = `${strength.toFixed(2)} ${windows.map(({ x, y }) => x * 200 + y).join()}`, { context } = p, known = kept[name] ??= { sheet: new Painter() };
  if (known.key !== key) {
    const reach = i => halos.map(halo => halo[2] + Math.abs(halo[i])), ends = ['x', 'y'].map((side, i) => [Math.min(...windows.map(pane => pane[side])) - Math.max(...reach(i)), Math.max(...windows.map(pane => pane[side])) + Math.max(...reach(i)) + 3]);
    const [[x, right], [y, bottom]] = ends, sheet = known.sheet.reset(right - x, bottom - y, -x, -y);
    for (const { x, y, width, height } of windows) for (const [dx, dy, radius, share] of halos) sheet.glow(x + (width >> 1) + dx, y + (height >> 1) + dy, radius, strength * share);
    Object.assign(known, { key, x, y });
  }
  context.globalCompositeOperation = 'lighter';
  p.stamp(known.sheet, known.x, known.y);
  context.globalCompositeOperation = 'source-over';
}
const lit = windows => windows.filter(({ on }) => on);

/** `part` is the name of what they belong to. */
export function paintWindows(p, scene, part) {
  const { tick, state, windows } = scene, { late } = state.rooms, dusk = shine(state), strength = 0.35 + Math.max(dusk, state.asleep * 0.4) * 0.65;     // what still burns at night only says that the service runs
  for (const pane of windows) {
    if (!pane.on) continue;
    const { x, y, width, height, index, room } = pane, mood = chance(room, 73), arch = width > 2 ? 1 : 0;
    // Candles, a fire in the hearth, lamps
    const tone = late && !pane.beacon || state.asleep > 0.5 ? NIGHTLIGHT : mood < 0.1 ? FIRE[Math.floor(chance(tick >> 2, index) * 3)] : mood < 0.3 ? CANDLE : GLOW;
    p.faded(strength, () => p.rect(x + arch, y, width - arch * 2, 1, tone).rect(x, y + 1, width, height - 1, tone).rect(x, y + height - 2, Math.max(1, width - 1), 1, late ? CANDLE : BRIGHT));
  }
  // A small halo around each of them, and a wide one that warms the walls
  if (dusk > 0.3) shed(p, scene, part, lit(windows), dusk, [[0, 0, 7, 0.2], [0, 0, 15, 0.05]]);
}

/** Is the lamp number `i` on the wall of the terrace on? They go on one after the other. */
const burns = (i, dusk) => dusk > 0.42 + chance(i, 74) * 0.2;

/** Late at night the lamps on the wall burn low. Two torches light the gate, and the lower windows shine on the terrace. */
export function paintLamps(p, scene) {
  const { clock, state } = scene, dusk = shine(state), iron = scene.dim()([92, 84, 96]), weak = state.rooms.late ? 0.6 : 1;
  if (dusk > 0.3) p.within([[TERRACE.left, TERRACE.top - 4, TERRACE.right - TERRACE.left, 8]], () => shed(p, scene, 'terrace', lit(scene.windows).filter(({ y }) => y === GROUND), dusk, [[0, 2, 9, 0.3]]));
  LAMPS.forEach((x, i) => {
    const on = burns(i, dusk), y = TERRACE.top + 6, flicker = 0.9 + chance(Math.floor(clock * 6), i) * 0.1;
    p.rect(x - 1, y - 2, 4, 1, iron).rect(x, y + 2, 2, 1, iron).rect(x, y, 2, 2, on ? BRIGHT : mix(iron, WHITE, 0.25));
    if (on) p.glow(x + 1, y + 1, 17, 0.42 * weak * flicker).glow(x + 1, y + 1, 5, 0.4 * weak);
  });
  if (scene.since.pihole === undefined) return;
  for (const x of [184, 215]) {
    const y = TERRACE.top + 9, beat = Math.floor(clock * 8), sway = chance(beat, x) < 0.5 ? 0 : 1;
    p.rect(x, y, 2, 4, iron);
    if (dusk > 0.35) p.rect(x, y - 2, 2, 2, FIRE[beat % 3]).dot(x + sway, y - 3, FIRE[1]).dot(x + 1 - sway, y - 1, BRIGHT).glow(x + 1, y - 2, 15, 0.42 * (0.8 + chance(beat, x + 1) * 0.2), FIRE[1]);
  }
}

/* ---------- Light that is painted into the picture once ---------- */

/**
 * Prepares what lies over the whole picture. `wash`: the low sun gilds the side that faces it and leaves the other one in blue shade, the moon does the same in silver.
 * `edges`: the borders of the picture are a little darker, at night and in a thunderstorm more so.
 */
export function drawLight({ wash, edges, width, height, top, state: { mountains: { glow, light, late, moonlight }, night, thunder } }) {
  const [bright, dark] = glow ? [late ? ROSE : GOLD, SHADE] : [SILVER, INK], deep = 0.1 + night * 0.24 + thunder * 0.14;
  const quant = (value, x, y) => Math.floor(value * 40 + bayer(x, y)) / 40 * 255;
  const columns = range(width, x => {
    const share = clamp(0.5 + (x / width - 0.5) * light * 1.3), lit = glow ? glow * (0.05 + share * 0.24) : moonlight * share * 0.2, shade = (glow || moonlight) * (1 - share) * 0.2;
    return { colour: mix(bright, dark, shade / (lit + shade || 1)), opacity: lit + shade };
  });
  wash.reset(width, height).plot((x, y) => columns[x].opacity && [...columns[x].colour, quant(columns[x].opacity, x, y)]);
  edges.reset(width, height).plot((x, y) => {
    const away = Math.hypot((x - width / 2) / (width * 0.6), (y - top - 96) / (height * 0.72));
    return away > 0.55 && [...INK, quant(clamp((away - 0.55) / 0.6) ** 1.4 * deep, x, y)];
  });
}

const mask = new Painter();
/** Brightens every pixel that has nothing beside it: `dx` and `dy` point away from the light. */
function rim(layer, colour, share, dx, dy) {
  const { width, height } = layer.canvas, { context } = mask.reset(width, height).stamp(layer);
  context.globalCompositeOperation = 'source-in';
  mask.rect(0, 0, width, height, colour);
  context.globalCompositeOperation = 'destination-out';
  mask.stamp(layer, dx, dy);
  context.globalCompositeOperation = 'source-over';
  if (dx) context.clearRect(dx < 0 ? width - 1 : 0, 0, 1, height);     // the picture ends there, nothing else does
  layer.faded(share, () => layer.stamp(mask));
}

/** Puts a finished layer into the light of the moment. `shine` is how much its outline catches of sun or moon, `haze` how much air lies before it. */
export function illuminate(layer, { wash, edges, width, height, colours: { air, sunlight }, state: { mountains: { glow, light, late, moonlight } } }, { shine = 0, haze = 0 } = {}) {
  const { context } = layer.origin(), [colour, strength] = glow ? [late ? EMBER : BRIGHT, glow * 0.6] : moonlight ? [SILVER, moonlight * 0.5] : [CREAM, sunlight * 0.3], aside = Math.min(1, Math.abs(light) * 2);
  context.globalCompositeOperation = 'source-atop';
  if (haze) layer.faded(haze, () => layer.rect(0, 0, width, height, air));
  if (wash) layer.stamp(wash);
  if (strength * shine > 0.02) {
    if (aside) rim(layer, colour, strength * shine * aside, -Math.sign(light), 0);
    rim(layer, colour, strength * shine * (0.9 - aside * 0.4), 0, 1);
  }
  layer.stamp(edges);
  context.globalCompositeOperation = 'source-over';
}

/** Rays of the low sun, prepared once and then only made stronger and weaker. */
export function drawRays(layer, { width, height, top, state }, x, y) {
  layer.reset(width, height);
  if (!state.rays) return;
  layer.plot((column, row) => {
    const dx = column - x, dy = row - y, away = Math.hypot(dx, dy);
    if (away < 12 || row > top + WATER) return null;
    const angle = Math.atan2(dy, dx), ray = Math.sin(angle * 23) * 0.5 + Math.sin(angle * 41 + 2) * 0.5;
    return ray * (1 - away / 190) > bayer(column, row) * 0.9 && GLOW;
  });
}

/** Glittering path on the water below a light at the column `x`. It gets `opens` columns wider with every row, `dense` is the share of the dots at the bank and `fades` what gets lost with every row. */
function trail(p, { top, clock, height }, x, strength, { rows = Infinity, dots = 1, long = 3, wide = 1.2, opens = 0.12, dense = 0.62, fades = 0, colour }) {
  const beat = Math.floor(clock * 4), surface = top + WATER + 1, seed = Math.round(x) * 7;
  p.faded(strength, () => range(Math.min(rows, height - surface), row => range(dots, i => {
    const at = seed + row * 2 + i, pick = chance(at + beat * 31, 75) / dense, spread = wide + row * opens;
    if (pick < 1 - row * fades) p.rect(x + (chance(at + (beat >> 1) * 17, 76) - 0.5) * spread * 2, surface + row, 1 + Math.floor(pick * long), 1, colour(pick));
  })));
}

/** Sun and moon leave a path on the river, at night the lamps on both banks and the gate do so as well. */
export function paintGlitter(p, scene) {
  const { left, state, heaven, since } = scene, { cover, altitude, frost, stars } = state, dusk = shine(state);
  if (frost > 1) return;
  const strength = heaven.sun ? clamp((26 - altitude) / 20) * clamp(1.2 - cover * 1.6) : stars * (1 - Math.cos(state.moon.phase * 2 * Math.PI)) / 2;
  if (strength > 0.05) trail(p, scene, heaven.x, strength * (Math.abs(heaven.x - left - 200) < 95 ? 0.4 : 1) * 0.75, { dots: 2, long: 4, wide: 3, opens: 0.8, colour: pick => heaven.sun ? pick < 0.3 ? WHITE : GLOW : MOONSHINE });
  if (dusk < 0.3) return;
  const lamps = [...LAMPS.filter((x, i) => burns(i, dusk)), ...STREET], glow = dusk * (state.rooms.late ? 0.35 : 0.55);
  for (const x of lamps) trail(p, scene, left + x + 0.5, glow, { rows: 15, long: 2, fades: 0.055, colour: () => GLOW });
  if (since.pihole !== undefined) trail(p, scene, left + 199, glow, { rows: 18, dots: 2, wide: 6, fades: 0.045, colour: () => BRIGHT });
}

/** Warm air above the town at night, as a share of light for a point of the sky. */
export const townglow = (x, y, { width, top, state }) => state.night * (1 - state.asleep) * clamp(1 - Math.hypot((x - width / 2) / 190, (y - top - 146) / 74)) ** 1.5;
/** Faint band of the milky way. */
export const milky = (x, y, { width, state }) => state.stars > 0.6 ? clamp(1 - Math.abs(y - 78 + (x / width - 0.5) * 96 + Math.sin(x / 19) * 5) / 17) * (0.5 + chance(Math.floor(x / 3) * 7 + Math.floor(y / 2), 77) * 0.5) : 0;

export const NIGHT = { town: [150, 92, 74], stars: [120, 128, 190], ink: INK };
