// For less than a minute the river stands as high as the towers. See visitors.js for how the great events take turns, depths.js for those who live in the water and magic.js for spells on the castle.
import { EDGE, FISH, JELLIES, SHOALS, WHALE, bubbles, jelly, sponge, star, turtle, tideway, waves, wet } from './depths.js';
import { BASE, TALL, bend } from './magic.js';
import { INK, WHITE, chance, clamp, facing, mix, ramp, range, tinted } from './pixels.js';
import { FLOOR } from './watch.js';

const RISES = [1.5, 13], SINKS = [37, 46], HIGH = 15, WHIRL = 200;                                    // seconds, highest row, and the column where it runs off again
const WEEDS = [[70, 158, 92], [44, 128, 96], [150, 162, 70], [176, 82, 96]], SPOUTS = [[151, 100], [140, 78], [258, 78], [167, 84], [236, 84], [200, 66]];   // colours, and where air gets out of the castle

/** Row of the water line at the glass: the same one as always, it only climbs. */
export const tide = time => EDGE - (EDGE - HIGH) * (ramp(time, ...RISES) - ramp(time, ...SINKS));

/** Below the water line nothing stands quite still. */
export function sways(p, stage, scene, { time }) {
  const line = (BASE - tide(time)) / TALL;
  bend(p, stage, scene, { lean: h => h < line ? Math.sin(h * 9 + scene.clock * 1.8) * 1.5 * clamp((line - h) * 8) * clamp(h * 6) : 0 });
}

export function paintFlood(p, scene, { time, takes }) {
  const { left, top, width, clock, state, water, colours } = scene, line = tide(time), pulls = ramp(time, SINKS[0], SINKS[0] + 2) * (1 - ramp(time, SINKS[1] - 1.5, SINKS[1])), row = x => line + Math.exp(-(((x - WHIRL) / 15) ** 2)) * 9 * pulls, full = ramp(time, 12, 15) - ramp(time, SINKS[0], SINKS[0] + 3), deep = y => clamp((y - line) / 150);
  p.origin(left, top);
  if (line < EDGE) {
    const floor = EDGE, wide = 4;
    p.faded(0.5, () => range(Math.ceil(width / wide), i => { const x = i * wide - left, y = Math.round(row(x)); p.rect(x, y, wide, floor - y, water[0]); }));
    range(6, i => { const y = Math.round(line + (floor - line) * (i + 2) / 8); p.faded(0.1, () => p.rect(-left, y, width, floor - y, water[1])); });
    const shine = (colours.daylight * (1 - state.cover * 0.8) * 0.12 + state.mountains.moonlight * 0.05) * clamp((EDGE - line) / 60);
    if (shine > 0.01) range(12, i => p.faded(shine * (1 - i / 12), () => range(Math.ceil(width / 64), k => p.rect((k + chance(k, 801)) * 64 - left + Math.sin(clock * 0.3 + k) * 6 - i * 5, line + i * 11, 9 + i, 11, WHITE))));
    tideway(p, scene, line, -1);
    paintLodgers(p, scene, time, line, full, deep);
    waves(p, scene, row);
    // It has pulled the plug
    if (pulls) p.faded(0.6 * pulls, () => range(26, i => { const share = i / 26, angle = clock * 7 + i * 0.7, far = 13 * (1 - share); p.rect(WHIRL + Math.cos(angle) * far, line + 8 + share * 46 + Math.sin(angle) * far * 0.2, 2, 1, WHITE); }));
  }
  // Afterwards the whole castle drips
  const drips = ramp(time, SINKS[0] + 3, SINKS[0] + 6) * (1 - ramp(time, takes - 2, takes));
  if (drips) p.faded(drips * 0.85, () => range(70, i => { const x = 122 + chance(i, 802) * 156, from = 66 + chance(i, 803) * 56, y = from + (clock * (0.8 + chance(i, 804) * 0.5) + chance(i, 805)) % 1 * (BASE - from); if (y < line - 2) p.rect(x, y, 1, 2, mix(water[0], WHITE, 0.55)); }));
  p.origin();
}

/** Weeds on the terrace, fish before the windows, and two old friends. */
function paintLodgers(p, scene, time, line, full, deep) {
  const { left, width, clock, state, watch: { guard } } = scene, right = width - left, grows = ramp(time, 9, 17) - ramp(time, SINKS[0] + 1, SINKS[0] + 5), under = y => y > line + 5;
  if (grows) range(26, i => {
    const x = 111 + i * 7 + Math.round(chance(i, 811) * 4), tall = Math.round((5 + chance(i, 812) * 13) * grows), tone = wet(scene, 0.4)(WEEDS[Math.floor(chance(i, 813) * 4)]);
    if (x < 182 || x > 218) range(tall, k => under(FLOOR - k) && p.dot(x + Math.sin(clock * 1.4 + x * 0.2 - k * 0.45) * k / 6, FLOOR - 1 - k, tone));
  });
  SPOUTS.forEach(([x, y], i) => under(y) && bubbles(p, scene, x, y, (time + i * 1.7) % 7, 7, 0.35, 11, line));
  // A whale looks for the way back to the sea
  const at = right + 10 - (time - 14) * 14;
  if (full && at > -left - 70) p.faded(0.45 * full, () => { const { sprite, rect } = facing(p, Math.round(at), Math.round(46 + Math.sin(clock * 0.7) * 3), 32, false); sprite(0, 0, WHALE, { b: wet(scene, 0.5)([56, 78, 120]) }), rect(25, 3, 1, 1, WHITE); });
  range(Math.ceil(width / 46), i => {
    const speed = 6 + i % 3 * 2, way = width + 50, on = (chance(i, 821) * way + clock * speed) % way, east = i % 2 === 0, x = (east ? on - 30 : width - on) - left, y = 36 + chance(i, 822) * 106, colour = wet(scene, deep(y))(SHOALS[i % 3]);
    range(8, k => { const fy = y + (chance(k, 823 + i) - 0.5) * 12 + Math.sin(clock + k) * 1.5; if (under(fy)) p.rect(x + chance(k, 824 + i) * 24, fy, 2, 1, colour); });
  });
  range(Math.ceil(width / 44), i => {
    const { rows, colours } = FISH[i % 3], way = width + 30, on = (chance(i, 831) * way + clock * (4 + i % 2 * 2)) % way, east = i % 2 === 1, x = (east ? on - 10 : width - on) - left, y = 32 + chance(i, 832) * 108 + Math.sin(clock * 0.8 + i) * 2;
    if (under(y)) facing(p, Math.round(x), Math.round(y), 8, east).sprite(0, 0, rows, tinted(colours, wet(scene, deep(y) * 0.6)));
  });
  JELLIES.concat(JELLIES).forEach((colour, i) => { const x = [116, 164, 188, 224, 247, 288][i] + Math.sin(clock * 0.3 + i) * 5, y = 60 + i * 29 % 62 + Math.sin(clock * 0.5 + i * 2) * 7; if (under(y - 3)) jelly(p, scene, x, y, colour, i, state.night * 0.9 + 0.1); });
  if (under(96)) turtle(p, scene, -left - 20 + (time - 10) * 13, 94 + Math.sin(clock * 0.8) * 3, true);
  // Hide and seek around the towers
  if (time > 15 && time < SINKS[0] + 3) {
    const lap = at => { const angle = at * 0.42; return [200 + Math.cos(angle) * 72, 106 + Math.sin(angle * 2) * 20, Math.sin(angle) < 0]; }, [sx, sy, east] = lap(time), [tx, ty, back] = lap(time - 1.9), seen = ramp(time, 15, 17) - ramp(time, SINKS[0] + 1, SINKS[0] + 3);
    p.faded(seen, () => { under(ty) && star(p, scene, tx, ty, { right: back, swims: true }); under(sy) && sponge(p, scene, sx, sy, { right: east, swims: true, cheers: Math.sin(time) > 0.6 }); });
  }
  // The guard has thought of everything
  if (under(FLOOR - 9)) {
    range(12, i => p.dot(guard.x + 2 + Math.cos(i * 0.524) * 3.4, FLOOR - 4 + Math.sin(i * 0.524) * 3.4, i > 6 && i < 10 ? WHITE : mix(INK, WHITE, 0.75)));
    bubbles(p, scene, guard.x + 4, FLOOR - 8, time % 4, 4, 0.3, 11, line);
  }
}
