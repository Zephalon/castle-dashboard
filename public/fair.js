// Circus and market on the bank to the right of the castle. They come every few days and stay for a day or two.
import { GLOW, WHITE, bayer, chance, clamp, facing, mix, puff, range } from './pixels.js';
import { COATS, SKIN, UMBRELLA, WALKING } from './village.js';

const CYCLE = [8, 4];                                  // days until they come again, [usually, on the children's page]
const BASE = 153, REACH = 24, PLACE = [334, 346];      // middle of the place, further right if the picture is wide enough
const TENT = { wall: 9, roof: 15, half: 20 };
const RED = [208, 62, 46], CREAM = [248, 238, 216], GOLD = [250, 214, 98], WOOD = [150, 100, 62];
const AWNINGS = [RED, [70, 116, 176], [92, 142, 88], [226, 168, 66]];
const GOODS = [[[226, 74, 56], [246, 190, 70], [120, 176, 84]], [[232, 196, 132], [206, 150, 88], [240, 220, 176]], [[240, 130, 170], [250, 214, 98], [150, 110, 200]], [[186, 116, 70], [232, 226, 216], [96, 150, 190]]];
const BULBS = [[255, 206, 92], [255, 118, 88], [140, 214, 130], [120, 190, 255]];

/** Who is there today? The circus spends the winter elsewhere, before Christmas there are more markets instead. */
export function fair(now, { storm, wind, busy }) {
  const month = now.getMonth(), day = now.getDate(), hour = now.getHours() + now.getMinutes() / 60, today = Math.floor((now - now.getTimezoneOffset() * 6e4) / 864e5);
  const cycle = CYCLE[busy ? 1 : 0], at = today % cycle, advent = month === 11 && day < 24, market = at === Math.floor(cycle * 0.625);
  const kind = month === 11 && !advent ? null : market || advent && at < 2 ? 'market' : at < 2 && month > 1 && month < 11 ? 'circus' : null;
  return kind && { kind, open: !storm && wind < 11 && (kind === 'circus' ? hour >= 10 && hour < 22.5 : hour >= 8 && hour < (advent ? 21 : 18)) };
}

/** Before the houses, behind the bushes. */
export function paintFair(p, scene) {
  const { fair: at } = scene.state;
  const edge = scene.width - scene.left, middle = Math.round(clamp(edge - REACH, ...PLACE));
  if (!at || middle > edge) return;           // on narrow screens there is no room beside the castle
  const dim = scene.distant(0.5, 0.4, at.open && scene.state.night > 0.15 ? 0.2 : 0);   // the lights of the fair fall on everything around
  (at.kind === 'circus' ? paintCircus : paintMarket)(p, scene, middle, at.open, dim);
  if (at.open) paintVisitors(p, scene, middle, dim);
}

function paintCircus(p, scene, x, open, dim) {
  const { clock, state } = scene, { wall, roof, half } = TENT, lit = open && state.night > 0.15, eaves = BASE - wall, tip = eaves - roof;
  const cloth = (stripe, across, at, row) => {
    const shade = across + (bayer(at, row) - 0.5) * 0.2, colour = mix(stripe % 2 ? CREAM : RED, shade < -0.4 ? WHITE : [40, 20, 50], shade < -0.4 ? 0.15 : shade > 0.45 ? 0.26 : 0);
    return lit ? mix(dim(colour), GLOW, 0.3 * state.night) : dim(colour);
  };
  range(roof, row => {
    const wide = Math.round(1 + (half - 1) * (row / (roof - 1)) ** 1.35);
    for (let dx = -wide; dx <= wide; dx++) p.dot(x + dx, tip + row, cloth(Math.abs(Math.round(dx / (wide + 0.5) * 4)), dx / wide, x + dx, tip + row));
  });
  range(wall, row => {
    for (let dx = 2 - half; dx <= half - 2; dx++) p.dot(x + dx, eaves + row, cloth(Math.abs(Math.round(dx / 5)), dx / half, x + dx, eaves + row));
  });
  range(half + 1, i => p.dot(x - half + i * 2, eaves, dim(GOLD)));
  // Entrance, light falls out of it while the show is on
  range(7, row => p.rect(x - 1 - (row >> 1), BASE - 7 + row, 3 + (row >> 1) * 2, 1, lit ? GLOW : dim([66, 34, 48])));
  p.rect(x, tip - 6, 1, 6, dim(WOOD));
  range(6, i => p.rect(x + 1 + i, tip - 6 + Math.round(Math.sin(clock * (2 + state.wind * 0.4) - i * 0.9) * Math.min(1, i / 3)), 1, 3, dim(i % 4 < 2 ? GOLD : RED)));
  if (lit) range(half, i => p.dot(x - half + 1 + i * 2, eaves + 1, (i + Math.floor(clock * 3)) % 3 ? BULBS[i % 4] : dim(CREAM)));
  if (open && !state.rain) paintJuggler(p, clock, x - 15, dim);
}

function paintJuggler(p, clock, x, dim) {
  p.sprite(x, BASE - 8, WALKING[Math.floor(clock * 2) % 2], { h: dim(GOLD), f: dim(SKIN), j: dim([150, 98, 168]), p: dim([62, 118, 186]) });
  range(3, i => {
    const way = (clock * 0.9 + i / 3) % 1;
    p.dot(x - 1 + way * 6, BASE - 7 - Math.sin(way * Math.PI) * 7, BULBS[i + 1]);
  });
}

function paintMarket(p, scene, x, open, dim) {
  const { clock, state, colours } = scene, lit = open && state.night > 0.15, glow = scene.hazy(0.4)(GLOW);
  range(4, i => {
    const at = x - 25 + i * 13, top = BASE - 10, tone = AWNINGS[i];
    p.rect(at, top + 2, 10, 8, dim(WOOD)).rect(at + 1, top + 2, 8, 5, lit ? mix(glow, dim(WOOD), 0.25) : dim([88, 62, 58]));
    if (open) {
      p.rect(at + 4, top + 2, 2, 1, dim(COATS[i])).rect(at + 4, top + 3, 2, 1, dim(SKIN)).rect(at + 3, top + 4, 4, 2, dim(CREAM));
      range(4, n => p.rect(at + 1 + n * 2, top + 6, 2, 1, dim(GOODS[i][n % 3])));
    } else p.rect(at + 1, top + 2, 8, 5, dim([170, 126, 84]));
    p.rect(at, top + 7, 10, 1, dim([198, 148, 96]));
    range(2, row => range(10 + row * 2, n => p.dot(at - row + n, top + row, dim((n - row + 12 >> 1) % 2 ? CREAM : tone))));
    range(6, n => p.dot(at - 1 + n * 2, top + 2, dim(n % 2 ? CREAM : tone)));
    if (state.frost) p.rect(at, top - 1, 10, 1, colours.snow);
  });
  // A chain of lights from pole to pole
  for (const pole of [-29, 29]) p.rect(x + pole, BASE - 17, 1, 17, dim(WOOD));
  range(29, i => p.dot(x - 28 + i * 2, BASE - 17 + Math.round(Math.sin(i / 28 * Math.PI) * 3), i % 2 ? dim([90, 70, 72]) : lit ? BULBS[(i / 2 + Math.floor(clock * 1.2)) % 4 | 0] : dim(BULBS[i / 2 % 4])));
  if (open && state.cold) range(4, i => {
    const age = (clock * 0.3 + i / 4) % 1;
    p.faded((1 - age) * 0.7, () => puff(p, x - 8 + Math.sin(age * 6 + i) + age * state.wind * 0.6, BASE - 11 - age * 10, age > 0.4 ? 2 : 1, scene.steam(0.6)));
  });
}

/** The better the weather, the more people. */
function paintVisitors(p, scene, middle, dim) {
  const { clock, state } = scene, { rain, snow, sunny, cold } = state, beat = Math.floor(clock * 3.5) % 2;
  range(rain ? 2 : sunny ? 6 : 4, i => {
    const way = clock * (1.1 + chance(i, 81) * 0.8) + chance(i, 82) * 90, reach = 44, there = way % (reach * 2), right = there < reach, stands = (clock + i * 7) % 23 < 6;
    const x = Math.round(middle - 22 + (right ? there : reach * 2 - there)), { sprite } = facing(p, x, BASE - 7 + i % 2, 4, right), coat = dim(COATS[Math.floor(chance(i, 83) * 5)]);
    sprite(0, 0, WALKING[stands ? 1 : beat], { h: cold ? dim(COATS[(i + 2) % 5]) : dim([92, 62, 48]), f: dim(SKIN), j: coat, p: dim([58, 60, 88]) });
    if (rain && !snow) sprite(0, -4, UMBRELLA, { u: dim(COATS[(i + 1) % 5]), s: dim(CREAM) });
  });
}
