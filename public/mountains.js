// The mountains behind the hills. The date sets the snow line and the colour of the meadows, the measured weather
// adds haze, clouds and drifting snow, sun and moon decide which slopes are bright.
import { GLOW, INK, Layer, Painter, WHITE, bayer, chance, clamp, mix, monthly, range, step } from './pixels.js';

// Middle of each month: share of the slopes under snow, usual temperature in the valley (rough values), meadows and woods
const MONTHS = [
  [0.95, 2, [142, 130, 110]], [0.93, 3, [142, 134, 108]], [0.78, 7, [138, 142, 100]], [0.58, 11, [132, 162, 98]],
  [0.4, 15, [122, 178, 92]], [0.22, 19, [106, 168, 84]], [0.11, 21, [102, 156, 82]], [0.07, 20, [124, 152, 80]],
  [0.15, 16, [168, 150, 74]], [0.34, 11, [212, 132, 58]], [0.6, 6, [156, 110, 74]], [0.84, 3, [142, 124, 106]],
];
const NOTICED = 5;                       // degrees warmer or colder than usual until the snow line reacts
const TOP = 72, FOOT = 130;              // rows between which the mountains are drawn
const FAR = [[-40, 92, 0.7], [6, 86, 0.8], [44, 91, 0.7], [82, 85, 0.8], [128, 83, 0.75], [180, 90, 0.7], [232, 87, 0.8], [276, 84, 0.75], [322, 89, 0.7], [362, 83, 0.8], [404, 90, 0.7], [446, 85, 0.8]];
export const NEAR = [[-22, 81, 0.95], [28, 90, 0.8], [64, 83, 0.9], [102, 76, 1.05], [152, 91, 0.8], [211, 84, 0.95], [301, 82, 0.9], [337, 74, 1.1], [381, 88, 0.85], [424, 80, 0.95]];
const HUT = [86, 98];
const ROCK = [[186, 178, 172], [140, 134, 142], [92, 92, 114]], SNOW = [[255, 255, 255], [214, 226, 244], [142, 168, 210]];
const DAWN = [255, 142, 96], DUSK = [236, 112, 128], EMBERS = [[255, 236, 150], [255, 170, 70], [236, 92, 48]];

/** Usual temperature on this day. */
export function usual(now) {
  const [a, b, share] = monthly(now, MONTHS);
  return a[1] + (b[1] - a[1]) * share;
}

const smooth = t => t * t * (3 - 2 * t);
const noise = (at, salt) => chance(Math.floor(at), salt) + (chance(Math.floor(at) + 1, salt) - chance(Math.floor(at), salt)) * smooth(at - Math.floor(at));

/** More mountains to the left and right for very wide windows. */
const extended = (peaks, salt) => [...peaks, ...range(24, i => {
  const [side, turn] = [i % 2 ? 1 : -1, i >> 1];
  return [200 + side * (270 + turn * 42 + chance(i, salt) * 16), 80 + chance(i, salt + 1) * 12, 0.75 + chance(i, salt + 2) * 0.3];
})];
const RANGES = [{ peaks: extended(FAR, 11), distance: 0.3 }, { peaks: extended(NEAR, 21), distance: 0 }];

/** What the mountains look like now. All values are coarse, the picture is only redrawn when one of them changes. */
export function mountains(now, { altitude, cover, sun, moon, stars, rain, snow, mist, frost, temperature, humidity }) {
  const [a, b, share] = monthly(now, MONTHS), between = i => a[i] + (b[i] - a[i]) * share;
  const unusual = between(1) - (temperature ?? between(1)), reaction = Math.sign(unusual) * Math.max(0, Math.abs(unusual) - NOTICED) / 40;
  const low = altitude > -4 ? clamp((7 - altitude) / 5) * (1 - cover) : 0;
  const light = altitude > -4 ? sun.x : 0.94 - moon.x * 0.6;
  return {
    snow: step(clamp(between(0) + clamp(reaction, -0.2, 0.2), snow || frost > 1 ? 0.95 : 0), 0.02),
    meadow: mix(a[2], b[2], share).map(Math.round),
    light: step(clamp((light - 0.5) * 2.6, -1, 1), 0.1),
    contrast: step(1 - cover * 0.6, 0.1),
    glow: step(low, 0.1),
    shadow: Math.round(TOP + 2 + clamp((altitude + 3) / 7) * 56),        // above this row the low sun still reaches the slopes
    late: altitude < 1,
    moonlight: step(stars * (1 - Math.cos(moon.phase * 2 * Math.PI)) / 2, 0.1),
    haze: step(0.24 + clamp((humidity - 55) / 45) * 0.24 + cover * 0.06, 0.02),
    veil: step(Math.max(mist * 0.92, clamp(rain * 6.7) * (0.4 + rain * 0.5)), 0.04),
    bonfires: now.getMonth() === 5 && now.getDate() > 20 && now.getDate() < 25 && stars > 0.1,
  };
}

export class Mountains {
  constructor() {
    this.still = new Layer();
    this.lively = new Painter();
    this.shade = new Painter().reset(76, 34).plot((x, y) => {
      const away = Math.hypot((x - 38 + Math.sin(y / 4) * 4) / 36, (y - 17 + Math.sin(x / 6) * 2) / 15);
      return (1 - away) * 3 > bayer(x, y) && INK;
    });
  }

  draw({ width, height, left, top, state, colours }) {
    const { snow, meadow, light, contrast, glow, shadow, late, moonlight, haze } = state.mountains, { hill0, air, daylight: day } = colours;
    const line = TOP - 4 + snow * 62, sunset = late ? DUSK : DAWN;
    const grass = [mix(meadow, WHITE, 0.16), meadow, mix(meadow, [40, 56, 92], 0.36)];

    const misty = (colour, y, distance = 0) => mix(colour, air, clamp(haze + distance + (step(y, 4) - 96) / 110));
    const slope = (x, y, [px, py], index, distance) => {
      const fan = (x - px) / (y - py + 6), grain = bayer(x, y) - 0.5;
      const rib = noise(fan * 7 + index * 9, 5) - noise(fan * 7 + index * 9 + 0.6, 5);              // gullies run down from the summit
      const facing = clamp((x - px - (noise(y / 4, index + 40) - 0.5) * 7) / 3, -1, 1) * 0.55 + rib * 1.1;
      const bright = 0.52 + facing * light * 0.55 * contrast + rib * (1 - Math.abs(light)) * 0.45 + grain * 0.24;
      const tone = bright > 0.66 ? 0 : bright > 0.36 ? 1 : 2;
      const white = y < line + rib * 16 + noise(x / 3, 8) * 5 + grain * 5 - distance * 6 && noise(fan * 13 + index * 5, 9) + noise(y / 2.5 + index * 3, 10) * 0.7 < 1.05 + snow * 0.36;
      const green = (y - 90 + noise(x / 5, 6) * 8) / 12 > grain + 0.5;
      let colour = (white ? SNOW : green ? grass : ROCK)[tone];
      if (green && !white && noise(x * 1.3 + y / 5, 7) + grain * 0.8 > 0.62) colour = mix(colour, [44, 78, 72], 0.5);   // woods
      colour = mix(mix(hill0, colour, white ? 0.1 + moonlight * 0.3 : 0.05), mix(hill0, colour, 0.88), day);
      if (glow && y < shadow + grain * 6) colour = mix(colour, sunset, glow * [0.7, 0.42, 0.12][tone]);
      return misty(colour, y + grain * 4, distance);
    };

    // Outline of each range: the highest slope at this column
    const outlines = RANGES.map(({ peaks, distance }, salt) => range(width, column => {
      const x = column - left;
      return peaks.reduce((best, peak, index) => {
        const away = Math.abs(x - peak[0]), y = Math.round(peak[1] + away * peak[2] + (noise(x / 3.5, 30 + salt) - 0.5) * Math.min(5, away * 0.7));
        return y < best.y ? { y, peak, index, distance } : best;
      }, { y: Infinity });
    }));
    this.still.reset(width, height).plot((column, row) => {
      const y = row - top;
      if (y < TOP - 2 || y > FOOT) return;
      const hit = outlines.findLast(outline => outline[column].y <= y)?.[column];
      return hit && slope(column - left, y, hit.peak, hit.index, hit.distance);
    });

    const tint = colour => misty(mix(hill0, colour, 0.25 + day * 0.65), HUT[1], 0.08), wood = [[168, 116, 76], [84, 56, 50]].map(tint), roof = tint(snow > 0.5 ? WHITE : [122, 66, 54]), [x, y] = HUT;
    this.still.origin(left, top).rect(x, y, 6, 3, wood[0]).rect(x + 2, y + 1, 2, 1, wood[1]).rect(x - 1, y - 1, 8, 1, roof).rect(x + 1, y - 2, 4, 1, roof).origin();
  }

  /** Shadows of the passing clouds on whatever `p` shows, from `row` on. There are some as long as the sun shines between them. */
  cast(p, { width, top, tick, blown, state: { altitude, cover } }, row, strength) {
    const { context } = p;
    context.globalCompositeOperation = 'source-atop';
    p.faded(strength * clamp((altitude - 5) / 4) * clamp(cover / 0.15) * clamp((0.65 - cover) / 0.15), () => range(4, i => p.stamp(this.shade, (i * 0.31 * width + row + tick * 0.03 + blown * 0.012) % (width + 90) - 76, top + row + (i * 7) % 15)));
    context.globalCompositeOperation = 'source-over';
  }

  paint(p, scene) {
    const { width, height, left, top, tick, blown, state, fog } = scene, { veil, snow, haze, bonfires } = state.mountains, { cover, wind, rain, night } = state;
    const seen = 1 - veil, shaded = cover > 0 && cover < 0.65 && state.altitude > 5;
    if (shaded) this.cast(this.lively.reset(width, height).stamp(this.still.shown), scene, 78, 0.2);
    p.faded(seen, () => p.stamp(shaded ? this.lively : this.still.shown));
    p.origin(left, top);
    if (night > 0.1) p.faded(seen * (1.1 - haze), () => p.rect(HUT[0] + 2, HUT[1] + 1, 2, 1, GLOW));
    if (bonfires) NEAR.forEach(([x, y], i) => {
      p.faded(0.22 * seen, () => p.blob(x, y - 1, 4, [EMBERS[1], EMBERS[1], EMBERS[1]]));
      p.rect(x - 1, y - 1, 3, 1, EMBERS[2]).dot(x, y - 2, EMBERS[1]).dot(x + (tick + i) % 3 - 1, y - 2 - (tick + i * 3) % 2, EMBERS[0]);
    });
    // Strong wind blows snow off the summits
    if (snow > 0.35 && wind > 6 && !rain) NEAR.forEach(([x, y], i) => range(12, n => {
      const age = (blown * 0.05 + n * 2.3 + i) % 28;
      p.faded((0.75 - age / 40) * (1 - haze), () => p.rect(x + age, y - 1 - Math.sin(age / 6 + i) * 1.5 - chance(n, i) * age * 0.16, 2, 1, mix(state.colours.sky2, WHITE, 0.6)));
    }));
    p.origin();
    // Clouds hang around the summits when the sky is grey
    if (cover > 0.4) p.faded((cover - 0.4) * 0.92, () => range(Math.ceil(width / 110) + 1, i => p.stamp(fog, (i * 127 + (tick * 0.02 + blown * 0.006) * (1 + i % 2)) % (width + 170) - 170, top + 70 + (i * 17) % 22)));
  }
}
