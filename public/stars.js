// The constellations that are really up there. Right ascension in hours and declination in degrees (J2000), and which stars belong together.
import { range } from './pixels.js';
import { horizon } from './sky.js';

const FIGURES = {
  'Großer Wagen': { stars: [[11.062, 61.75], [11.031, 56.38], [11.897, 53.69], [12.257, 57.03], [12.9, 55.96], [13.399, 54.93], [13.792, 49.31]], lines: [[0, 1], [1, 2], [2, 3], [3, 0], [3, 4], [4, 5], [5, 6]] },
  Kassiopeia: { stars: [[0.153, 59.15], [0.675, 56.54], [0.945, 60.72], [1.43, 60.24], [1.907, 63.67]], lines: [[0, 1], [1, 2], [2, 3], [3, 4]] },
  Orion: { stars: [[5.919, 7.41], [5.419, 6.35], [5.533, -0.3], [5.604, -1.2], [5.679, -1.94], [5.796, -9.67], [5.242, -8.2]], lines: [[0, 1], [1, 2], [2, 3], [3, 4], [4, 0], [4, 5], [5, 6], [6, 2]] },
  Zwillinge: { stars: [[7.577, 31.89], [7.755, 28.03], [6.732, 25.13], [6.383, 22.51], [7.335, 21.98], [7.068, 20.57], [6.629, 16.4]], lines: [[3, 2], [2, 0], [0, 1], [1, 4], [4, 5], [5, 6]] },
  Löwe: { stars: [[10.14, 11.97], [10.122, 16.76], [10.333, 19.84], [10.278, 23.42], [9.879, 26.01], [9.764, 23.77], [11.235, 20.52], [11.818, 14.57], [11.237, 15.43]], lines: [[5, 4], [4, 3], [3, 2], [2, 1], [1, 0], [0, 8], [8, 7], [7, 6], [6, 2]] },
  Bärenhüter: { stars: [[14.261, 19.18], [14.75, 27.07], [15.258, 33.31], [15.032, 40.39], [14.535, 38.31], [14.531, 30.37]], lines: [[0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [5, 0]] },
  Schwan: { stars: [[20.69, 45.28], [20.37, 40.26], [19.938, 35.08], [19.512, 27.96], [19.75, 45.13], [20.77, 33.97]], lines: [[0, 1], [1, 2], [2, 3], [4, 1], [1, 5]] },
  Pegasus: { stars: [[23.079, 15.21], [23.063, 28.08], [0.14, 29.09], [0.22, 15.18], [22.691, 10.83], [22.17, 6.2], [21.736, 9.88]], lines: [[0, 1], [1, 2], [2, 3], [3, 0], [0, 4], [4, 5], [5, 6]] },
};
const LOWEST = 8;                                         // degrees above the horizon, below that the hills are in the way
const RAD = Math.PI / 180, DETAIL = 1.45;                 // columns per degree

const toward = (altitude, azimuth) => [Math.sin(azimuth) * Math.cos(altitude), Math.cos(azimuth) * Math.cos(altitude), Math.sin(altitude)];
const dot = (a, b) => a.reduce((sum, value, i) => sum + value * b[i], 0);

/** All figures that are up completely, the way they stand in the sky at that moment, not larger than `most` columns and rows. */
export function constellations(date, place, most) {
  return Object.entries(FIGURES).flatMap(([name, { stars, lines }]) => {
    const seen = stars.map(([hours, declination]) => horizon(date, place, hours * 15 * RAD, declination * RAD));
    if (seen.some(({ altitude }) => altitude < LOWEST)) return [];
    // Where the middle is, and from there how far to the side and up each star stands
    const rays = seen.map(({ altitude, azimuth }) => toward(altitude * RAD, azimuth * RAD)), [east, north, up] = range(3, i => rays.reduce((sum, ray) => sum + ray[i], 0) / rays.length);
    const azimuth = Math.atan2(east, north), altitude = Math.atan2(up, Math.hypot(east, north)), side = toward(0, azimuth + Math.PI / 2), above = toward(altitude + Math.PI / 2, azimuth);
    const flat = rays.map(ray => [dot(ray, side) / RAD, -dot(ray, above) / RAD]), [left, top] = [0, 1].map(i => Math.min(...flat.map(point => point[i]))), size = [left, top].map((low, i) => Math.max(...flat.map(point => point[i])) - low);
    const scale = Math.min(DETAIL, ...size.map((value, i) => most[i] / value));
    return { name, lines, points: flat.map(([x, y]) => [Math.round((x - left) * scale), Math.round((y - top) * scale)]), size: size.map(value => Math.ceil(value * scale)), altitude: altitude / RAD, azimuth: (azimuth / RAD + 360) % 360 };
  });
}
