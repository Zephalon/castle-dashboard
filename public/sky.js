// Sun position and colours of the scene. All colours are mixed from a few key moments of the day.

import { clamp, mix, range } from './pixels.js';

const RAD = Math.PI / 180;
const PLACE = { lat: 51.2, lon: 10.4 };   // middle of Germany, config.json holds the real place

const GLOOM = [26, 32, 52];
const COLOURS = 'sky0 sky1 sky2 hill0 hill1 tree lit wall shade trim slate slate-lit water0 water1 glass'.split(' ');

// [sun altitude in degrees, colours in the order above]
const MOMENTS = [
  [-14, '#090d22 #141c42 #2a3263 #1a2247 #121838 #0b1029 #5a303a #432430 #2d1825 #7a4d50 #1b2243 #2a3358 #182148 #070b1c #1b1220'],
  [-6, '#18224f #56437e #d97a62 #4a3c70 #2f2b57 #191a3a #85464a #64313c #452131 #a86e62 #2c3057 #42456f #5a4270 #0f1430 #28151f'],
  [0, '#2b4685 #a97f9b #ffbf8c #75638b #4d4d77 #29304e #b85c4c #924241 #683036 #e0a07e #3f4768 #5c6487 #8b6980 #14203c #3a1d22'],
  [9, '#26609f #7fb0d8 #f6dfc0 #7d9bb5 #56788f #2f4f4a #cf7256 #ad5443 #823c36 #ecc09a #4a5a70 #6b7d94 #5d8aa3 #15334a #42211f'],
  [28, '#205b9d #6aa6da #d9e9f0 #86a9bf #5c8a86 #335c48 #d07a5c #b35a46 #893f37 #f0cba8 #4e6074 #72869b #4f8aa6 #143c52 #45231f'],
].map(([altitude, colours]) => [altitude, colours.split(' ').map(parse)]);

function parse(hex) {
  return [1, 3, 5].map(i => parseInt(hex.slice(i, i + 2), 16));
}

const since = date => date / 864e5 - 10957.5;            // days since the beginning of 2000

/** Altitude and azimuth in degrees of what stands at this right ascension and declination (both in radians). */
export function horizon(date, { lat, lon } = PLACE, ascension, declination) {
  const hour = (280.46062 + 360.98564737 * since(date) + lon) * RAD - ascension;
  const altitude = Math.asin(Math.sin(lat * RAD) * Math.sin(declination) + Math.cos(lat * RAD) * Math.cos(declination) * Math.cos(hour));
  const azimuth = Math.atan2(-Math.sin(hour), Math.tan(declination) * Math.cos(lat * RAD) - Math.sin(lat * RAD) * Math.cos(hour));
  return { altitude: altitude / RAD, azimuth: (azimuth / RAD + 360) % 360 };
}

/** Altitude and azimuth of the sun in degrees (accurate to a fraction of a degree). */
export function sun(date, place) {
  const days = since(date);
  const anomaly = (357.529 + 0.98560028 * days) * RAD;
  const longitude = (280.459 + 0.98564736 * days + 1.915 * Math.sin(anomaly) + 0.02 * Math.sin(2 * anomaly)) * RAD;
  const tilt = 23.439 * RAD;
  const declination = Math.asin(Math.sin(tilt) * Math.sin(longitude));
  const ascension = Math.atan2(Math.cos(tilt) * Math.sin(longitude), Math.cos(longitude));
  return horizon(date, place, ascension, declination);
}
/** From left to right in the picture (0..1): it looks south, east is on the left and west on the right. */
export const across = azimuth => (azimuth - 60) / 240 * 0.92 + 0.04;

/** Age of the moon as a fraction: 0 new, 0.5 full. */
export const moonPhase = date => ((date / 864e5 - 10962.76) / 29.530588 % 1 + 1) % 1;

/** Cloud cover 0..1, derived from the measured radiation compared to a clear sky. Unknown at night. */
export function cloudCover(altitude, radiation) {
  if (altitude < 5 || radiation == null) return 0;
  return clamp(1 - radiation / (990 * Math.sin(altitude * RAD) - 30));
}

/** Named colours for the given sun altitude and cloud cover, `gloom` (0..1) is the darkness of rain clouds. */
export function palette(altitude, clouds = 0, gloom = 0) {
  const last = MOMENTS.length - 1;
  const next = MOMENTS.findIndex(([limit]) => altitude < limit);
  const upper = next < 0 ? last : Math.max(next, 1);
  const [[from, a], [to, b]] = [MOMENTS[upper - 1], MOMENTS[upper]];
  const t = clamp((altitude - from) / (to - from));
  return Object.fromEntries(COLOURS.map((name, i) => {
    let colour = mix(a[i], b[i], t);
    // An overcast sky takes the colour out of the landscape, and a bit of it out of the buildings
    const grey = colour[0] * 0.3 + colour[1] * 0.5 + colour[2] * 0.2;
    colour = mix(colour, [grey * 0.84, grey * 0.89, grey * 0.97], clouds * (/sky|hill|water/.test(name) ? 0.75 : 0.34));
    colour = mix(colour, GLOOM, gloom * 0.34);
    return [name, colour.map(Math.round)];
  }));
}

/**
 * How much of its noon colour everything keeps that has no light of its own, as [r, g, b]:
 * `near` like the walls of the castle with their lit windows, `far` like meadows and trees. `now` is a palette.
 */
const NOON = palette(90);
export function light(now) {
  const share = names => {
    const tint = range(3, i => names.reduce((sum, name) => sum + Math.min(1, now[name][i] / NOON[name][i]), 0) / names.length), grey = (tint[0] + tint[1] + tint[2]) / 3;
    return tint.map(value => value + (grey - value) * 0.45);   // otherwise white turns violet at night
  };
  return { near: share(['trim', 'lit', 'wall', 'slate']), far: share(['tree', 'hill1']) };
}
