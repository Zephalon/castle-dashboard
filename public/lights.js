// Light and shadow: which windows are lit, lamps and their glow, the low sun and what glitters on the water.
import { LAMPS, TERRACE, WATER } from './castle.js';
import { GLOW, INK, WHITE, bayer, chance, clamp, mix, range } from './pixels.js';

const BRIGHT = [255, 236, 178], CANDLE = [240, 172, 92], NIGHTLIGHT = [206, 138, 80], FIRE = [[255, 150, 70], [255, 184, 92], [236, 118, 56]];
const EVENING = 0.54;           // share of the lit windows
const STAY = [900, 2700];       // seconds until somebody switches a light on or off
const GOLD = [255, 168, 84], ROSE = [240, 120, 120], SHADE = [44, 48, 104];

/** How strongly lamps shine, from 0 (sunny day) to 1 (from dusk on). */
export const shine = ({ altitude, cover }) => clamp((5 - altitude) / 9 + cover * 0.3);

/** Share of the windows with light: hardly any on a bright day, more in bad weather, most of them in the evening, a few at night. */
export function occupied(hour, { altitude, cover, rain, thunder, mist }) {
  const gloom = clamp((6 - altitude) / 10), day = 0.04 + cover * 0.12 + rain * 0.12 + mist * 0.1 + thunder * 0.25;
  const awake = hour < 5 ? 0.06 : hour < 7.5 ? 0.06 + (hour - 5) / 2.5 * 0.4 : hour < 21.5 ? EVENING : EVENING - (hour - 21.5) / 2.5 * (EVENING - 0.08);
  return Math.max(day * (hour > 7 && hour < 22 ? 1 : 0.3), day + (awake - day) * gloom);
}

/** Decides for every window whether there is light behind it. The top window of each part always shines as long as its service runs. */
export function switchLights(scene) {
  const { clock, state, windows } = scene, { occupied: share, ball } = state.rooms;
  for (const pane of windows) {
    const { room, id, y } = pane, [least, most] = STAY, stay = least + chance(room, 71) * (most - least), slot = Math.floor(clock / stay + chance(room, 72));
    pane.on = scene.runs(pane) && (pane.beacon || ball && id === 'dashboard' && y === 115 || chance(slot, room) < share);
  }
}

export function paintWindows(p, scene) {
  const { tick, state, windows } = scene, { late } = state.rooms, dusk = shine(state), strength = 0.35 + dusk * 0.65;
  for (const pane of windows) {
    if (!pane.on) continue;
    const { x, y, width, height, index, room } = pane, mood = chance(room, 73), arch = width > 2 ? 1 : 0;
    // Candles, a fire in the hearth, lamps
    const tone = late && !pane.beacon ? NIGHTLIGHT : mood < 0.1 ? FIRE[Math.floor(chance(tick >> 2, index) * 3)] : mood < 0.3 ? CANDLE : GLOW;
    p.faded(strength, () => p.rect(x + arch, y, width - arch * 2, 1, tone).rect(x, y + 1, width, height - 1, tone).rect(x, y + height - 2, Math.max(1, width - 1), 1, late ? CANDLE : BRIGHT));
  }
  if (dusk > 0.3) for (const { on, x, y, width, height } of windows) if (on) p.glow(x + (width >> 1), y + (height >> 1), 7, dusk * 0.2);
}

/** Lamps on the wall go on one after the other at dusk, late at night they burn low. Two torches light the gate. */
export function paintLamps(p, scene) {
  const { clock, state } = scene, dusk = shine(state), iron = scene.dim()([92, 84, 96]), low = state.rooms.late ? 0.6 : 1;
  LAMPS.forEach((x, i) => {
    const on = dusk > 0.42 + chance(i, 74) * 0.2, y = TERRACE.top + 6, flicker = 0.9 + chance(Math.floor(clock * 6), i) * 0.1;
    p.rect(x - 1, y - 2, 4, 1, iron).rect(x, y + 2, 2, 1, iron).rect(x, y, 2, 2, on ? BRIGHT : mix(iron, WHITE, 0.25));
    if (on) p.glow(x + 1, y + 1, 17, 0.42 * low * flicker).glow(x + 1, y + 1, 5, 0.4 * low);
  });
  if (scene.since.pihole === undefined) return;
  for (const x of [184, 215]) {
    const y = TERRACE.top + 9, beat = Math.floor(clock * 8), sway = chance(beat, x) < 0.5 ? 0 : 1;
    p.rect(x, y, 2, 4, iron);
    if (dusk > 0.35) p.rect(x, y - 2, 2, 2, FIRE[beat % 3]).dot(x + sway, y - 3, FIRE[1]).dot(x + 1 - sway, y - 1, BRIGHT).glow(x + 1, y - 2, 15, 0.42 * (0.8 + chance(beat, x + 1) * 0.2), FIRE[1]);
  }
}

/** The low sun gilds the side that faces it and leaves the other one in blue shade. Works on finished layers. */
export function gild(layer, { glow, light, late }) {
  if (!glow) return;
  const { context, canvas: { width, height } } = layer.origin();
  context.globalCompositeOperation = 'source-atop';
  range(width, x => {
    const share = clamp(0.5 + (x / width - 0.5) * light * 1.3), quant = value => Math.floor(value * 40 + bayer(x, 0)) / 40;
    layer.faded(quant(glow * (0.05 + share * 0.24)), () => layer.rect(x, 0, 1, height, late ? ROSE : GOLD));
    layer.faded(quant(glow * (1 - share) * 0.2), () => layer.rect(x, 0, 1, height, SHADE));
  });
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

/** Sun and moon leave a glittering path on the water. */
export function paintGlitter(p, scene) {
  const { top, clock, state, heaven, height } = scene, { cover, altitude, frost, stars } = state;
  const strength = frost > 1 ? 0 : heaven.sun ? clamp((26 - altitude) / 20) * clamp(1.2 - cover * 1.6) : stars * (1 - Math.cos(state.moon.phase * 2 * Math.PI)) / 2;
  if (strength < 0.05) return;
  const behind = Math.abs(heaven.x - scene.left - 200) < 95 ? 0.4 : 1, beat = Math.floor(clock * 4);
  p.faded(strength * behind * 0.75, () => range(height - top - WATER - 1, row => range(2, i => {
    const pick = chance(row * 2 + i + beat * 31, 75), spread = 3 + row * 0.8;
    if (pick < 0.62) p.rect(heaven.x + (chance(row * 2 + i + (beat >> 1) * 17, 76) - 0.5) * spread * 2, top + WATER + 1 + row, 1 + Math.floor(pick * 6), 1, heaven.sun ? (pick < 0.2 ? WHITE : GLOW) : [214, 224, 250]);
  })));
}

/** Warm air above the town at night, as a share of light for a point of the sky. */
export const townglow = (x, y, { width, top, state }) => state.night * clamp(1 - Math.hypot((x - width / 2) / 190, (y - top - 146) / 74)) ** 1.5;
/** Faint band of the milky way. */
export const milky = (x, y, { width, state }) => state.stars > 0.6 ? clamp(1 - Math.abs(y - 78 + (x / width - 0.5) * 96 + Math.sin(x / 19) * 5) / 17) * (0.5 + chance(Math.floor(x / 3) * 7 + Math.floor(y / 2), 77) * 0.5) : 0;

export const NIGHT = { town: [150, 92, 74], stars: [120, 128, 190], ink: INK };
