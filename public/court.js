// The king takes the air on the terrace now and then, and a guard climbs the keep to look around with his spyglass.
import { DOORS, KEEP } from './castle.js';
import { GLOW, WHITE, chance, clamp, facing, lamp, mix, range, tinted } from './pixels.js';
import { FLOOR, UNIFORM, paintUmbrella, raid } from './watch.js';

// Seconds, `every` is [usually, on the children's page]
const AUDIENCE = { every: [700, 110], stays: 17, pace: 3.2, door: 1.2 }, POST = { every: [600, 100], climbs: 2, looks: 16, walks: 5 };
const WAY = { left: [162, 180], right: 240 };          // where the king stops, on the left without and with the Christmas tree
const SPOTS = [KEEP.x - 6, KEEP.x + 6];                // where the lookout stands

const CLOAK = ['....gjg', '....ggg', '....hff', '..rwww.', '..rrwbg', '.rrrbb.'];
const STEPS = ['rrrr.b.', 'rrrrb..'], WAVES = [[6, 2], [6, 1]];
const ROBE = { g: [246, 186, 44], j: [222, 58, 66], h: [236, 232, 224], f: [240, 190, 150], w: [250, 246, 236], r: [128, 62, 172], b: [70, 44, 96] };

const COAT = ['bbb....', 'bbb....', 'bbb....', 'b.b....'], HELMET = ['.hh....', 'hhhh...'];
const LOOKS = [...HELMET, '.hfgggk', 'bbbs...', ...COAT], RESTS = [...HELMET, '.hff...', 'bbbb...', 'bbbgg..', ...COAT.slice(1)];

/** Where is the king? He goes out, waves to his people and walks back. Not while there is a thief about. */
export function audience(scene) {
  const { stays, pace, door } = AUDIENCE, every = scene.interval(AUDIENCE), turn = Math.floor(scene.clock / every), time = scene.clock % every, begin = turn * every;
  const right = chance(turn, 51) < 0.6, from = DOORS[right ? 1 : 0], way = Math.abs((right ? WAY.right : WAY.left[scene.state.festive ? 1 : 0]) - from), walk = way / pace, end = 2 * (door + walk) + stays;
  if (time > end || !scene.comes('king', turn) || raid(scene, begin - 20, begin + end)) return null;
  const there = clamp((time - door) / walk), back = clamp((time - door - walk - stays) / walk), gone = (there - back) * way, waits = there === 1 && !back;
  return {
    x: from + (right ? gone : -gone), waits, door: from,
    // Looks to both sides while he is waiting
    right: right === (waits ? Math.floor((time - door - walk) / 6) % 2 === 0 : !back),
    open: Math.min(1, time / door, (end - time) / door) * clamp(2 - gone / 5),
  };
}

export function paintKing(p, scene) {
  const { king, tick, state } = scene, dim = scene.dim();
  if (!king) return;
  const { x, door, open, right, waits } = king, frame = [door - 2, 131, 5, 11], inside = Math.abs(x - door) < 1;
  if (open > 0) p.rect(door - 2, 131, Math.max(1, Math.round(open * 5)), 11, mix(GLOW, scene.colours.shade, 0.35));
  const draw = () => {
    const left = Math.round(x) - 3, { sprite, rect } = facing(p, left, FLOOR - 7, 7, right), colours = tinted(ROBE, dim), walks = !waits && !inside;
    sprite(0, 0, [...CLOAK, STEPS[walks ? tick >> 2 & 1 : 0]], colours);
    if (state.rain && !state.snow) paintUmbrella(p, left + (right ? 2 : -2), FLOOR - 13, dim);
    else if (waits) rect(...WAVES[tick >> 2 & 1], 1, 1, colours.f);
  };
  // In the doorway only what fits through the door shows
  if (inside) p.within([frame], () => p.faded(open, draw));
  else draw();
}

/** Up the ladder, a long look to one side, over to the other one and down again. Only what rises above the battlements shows. */
export function paintLookout(p, scene) {
  const { clock, tick, state } = scene, { climbs, looks, walks } = POST, every = scene.interval(POST), turn = Math.floor(clock / every), time = clock % every, end = 2 * (climbs + looks) + walks;
  if (time > end || !scene.comes('lookout', turn)) return;
  const first = chance(turn, 52) < 0.5 ? 0 : 1, over = clamp((time - climbs - looks) / walks), moves = over > 0 && over < 1, up = clamp(Math.min(time, end - time) / climbs);
  const x = Math.round(SPOTS[first] + (SPOTS[1 - first] - SPOTS[first]) * over), right = (over > 0) !== (first === 1), pause = (time % 8) < 1.6, watches = up === 1 && !moves && !pause;
  const top = KEEP.y - 9 + Math.round((1 - up) * 9) - (moves ? tick >> 1 & 1 : 0), dim = scene.dim(0, 0.3);
  const gaps = range(3, i => [KEEP.x - KEEP.half + 1 + i * 5, KEEP.y - 4, 3, 3]);
  p.within([[KEEP.x - 20, KEEP.y - 20, 40, 16], ...gaps], () => {
    const { sprite, rect } = facing(p, x - (right ? 2 : 5), top, 7, right);
    if (state.night > 0.3) lamp(p, KEEP.x - 1, KEEP.y - 6);
    sprite(0, 0, watches ? LOOKS : RESTS, tinted({ ...UNIFORM, g: [214, 160, 74], k: [64, 48, 52] }, dim));
    // The lens flashes in the sun
    if (watches && state.sunny && tick % 24 < 3) rect(6, 2, 1, 1, WHITE);
  });
}
