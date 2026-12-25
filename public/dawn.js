// What only happens in the morning: the cock crows, fresh rolls, the milk, and the guards have to do their exercises. See moments.js for how the scenes take turns.
import { CHIMNEY } from './castle.js';
import { WHITE, chance, clamp, facing, lamp, mix, puff, ramp, range, tinted } from './pixels.js';
import { call, calm, free, guest, love, onstage, shown } from './stages.js';
import { SKIN, WALKING } from './village.js';
import { FLOOR, GUARD, UNIFORM } from './watch.js';

const GOLD = [246, 196, 74], RED = [222, 62, 54], ROLL = [222, 156, 82], STEEL = [186, 192, 208], WOOD = [150, 100, 62];
const DORMER = [165, 104], SPIRE = [65, 112];             // where the cock lives, and the tip of the church tower with his rival
const PATH = 159, WALL = 110;                             // row of the path in the village, and the column where it disappears behind the terrace

/** Stage -> scenes, see `STAGES` in moments.js. */
export const DAWN = {
  towers: {
    rooster: { plane: 'hall', takes: 31, paint: paintRooster, place: calm },
  },
  terrace: {
    baker: { takes: 36, paint: paintBaker, place: free, crowds: true },
    drill: { takes: 38, paint: paintDrill, place: free, crowds: true },
  },
  banks: {
    milk: { layer: 'path', takes: 40, paint: paintMilk, place: ({ left }) => left < -20 ? null : 0 },
  },
};

/* ---------- Roof ---------- */

const COCK = ['........', '.....rr.', '.....wwo', 't....wwr', 'tt..www.', 'ttwwwww.', '.twwwww.', '..wwww..', '...o.o..'];
const CROWING = ['....rr.o', '....wwo.', 't...wwwo', 'tt..wwr.', 'ttwwwww.', '.twwwww.', '..wwwww.', '..wwww..', '...o.o..'];
const FLYING = ['..v..rr.', '..vv.wwo', 't.vvvwwr', 'ttvvwww.', 'ttwwwww.', '.twwwww.', '..wwww..', '........', '........'];
const RIVAL = ['..rr.', '..bbo', 't.bb.', 'tbbb.', '..o..'], CROWS = { first: 3.4, second: 9.6, third: 17 };

/** The whole country hears it. The cock on the church tower hears it too, and that cannot remain unanswered. */
function paintRooster(p, scene, { time, takes }) {
  const { clock, planes, left, top } = scene, dim = scene.dim(0, 0.3), [cx, cy] = [CHIMNEY[0] - 3, CHIMNEY[1] - 9], { first, second, third } = CROWS, loud = age => age >= 0 && age < 1.6;
  const colours = tinted({ r: RED, w: [246, 240, 228], v: [214, 206, 196], o: GOLD, t: [44, 128, 112] }, dim), away = ramp(time, 0, 1.6) - ramp(time, takes - 1.8, takes - 0.2), flies = away < 1;
  const x = Math.round(DORMER[0] - 3 + (cx - DORMER[0] + 3) * away), y = Math.round(DORMER[1] - 6 + (cy - DORMER[1] + 6) * away - Math.sin(away * Math.PI) * 7), crows = [first, second, third].some(at => loud(time - at)) || time > third && time < third + 2.6;
  const breathes = time > 14.6 && time < third ? 1 + Math.floor((time - 14.6) * 1.2) : 0, dizzy = time > third + 3 && time < takes - 3, looks = time > 6 && time < 9 || time > 12 && time < 14.4;
  const { sprite, at } = facing(p, x, y, 8, !(looks || time > takes - 1.8));
  p.faded(shown(time, takes, 0.4), () => {
    sprite(0, crows ? Math.floor(clock * 8) % 2 : dizzy ? Math.floor(clock * 2) % 2 : 0, flies ? Math.floor(clock * 8) % 2 ? FLYING : COCK : crows ? CROWING : COCK, colours);
    // He takes a deep breath, and another one
    if (breathes) p.rect(at(5, 2), y + 5 - breathes, 2, breathes + 1, colours.w);
  });
  if (crows) range(3, i => { const age = (clock * 1.6 + i / 3) % 1; p.faded(1 - age, () => p.rect(x + 9 + age * 8, y - 2 + (i - 1) * (3 + age * 4), 2, 1, dim(GOLD))); });
  // The third time it costs him some feathers, and soot falls down the chimney
  const since = time - third - 0.6;
  if (since > 0 && since < 7) range(7, i => p.faded((7 - since - i * 0.4) / 2, () => p.rect(cx + 4 + (chance(i, 501) - 0.5) * 22 * clamp(since * 1.5) + Math.sin(since * 2.4 + i) * 2, cy + 3 - Math.min(since * 14, 7) + since * (1.6 + chance(i, 502)), 2, 1, i % 3 ? colours.w : colours.t)));
  if (since > 0 && since < 3) p.faded((3 - since) / 3, () => range(4, i => puff(p, cx + 2 + (i - 1.5) * since * 3, cy + 7 - since * 5, 2 + Math.floor(since), dim([84, 80, 92]))));
  if (dizzy) range(4, i => { const angle = clock * 5 + i * Math.PI / 2; p.rect(x + 5 + Math.cos(angle) * 6, y - 1 + Math.sin(angle) * 1.6, 1, 1, GOLD); });
  // The rival, if the church is in the picture
  if (SPIRE[0] + left > 8) {
    const bank = planes.bank.origin(left, top), answers = [6.6, 12.6].some(at => loud(time - at)), startled = time > third && time < third + 5, falls = startled ? Math.min((time - third) * 9, 14) : 0;
    bank.faded(shown(time, takes, 1) * (falls < 14 ? 1 : 0), () => bank.sprite(SPIRE[0] - 3 + Math.round(falls / 3), SPIRE[1] - 5 - (answers ? Math.floor(clock * 8) % 2 : 0) + Math.round(falls), RIVAL, tinted({ r: RED, b: [112, 78, 60], o: GOLD, t: [60, 60, 84] }, dim)));
    call(bank, scene, 'KIKERIKI?', SPIRE[0], SPIRE[1] - 14, time - 6.6, 2.4, { colour: [236, 214, 178] });
    call(bank, scene, 'KIKERIKI!', SPIRE[0], SPIRE[1] - 14, time - 12.6, 2, { colour: [236, 214, 178] });
    call(bank, scene, 'HUCH!', SPIRE[0] + 6, SPIRE[1] - 8, time - third - 0.4, 2, { colour: [236, 214, 178] });
  }
  call(p, scene, 'KIKERIKI!', cx + 4, cy - 11, time - first, 2.4, { colour: GOLD });
  call(p, scene, 'KIKERIKI!!', cx + 4, cy - 11, time - second, 2.4, { colour: GOLD });
  call(p, scene, 'KIKERIKIII!', cx + 4, cy - 19, time - third, 3, { size: 2, colour: GOLD });
  call(p, scene, 'HUST!', cx + 6, cy - 11, time - third - 3.6, 1.8);
  call(p, scene, 'WIR SIND WACH!', DORMER[0] + 18, DORMER[1] + 6, time - third - 5.6, 2.8, { colour: [255, 206, 170] });
}

/* ---------- Terrace ---------- */

const BAKER = ['.www.', '.www.', '.fff.', 'wwwww', 'fwwwf', '.www.', '.pp.p'], RUNS = [...BAKER.slice(0, 6), '.p.p.'];
const BIRD = [['kk..kk.', '.kkkkk.', '...kkko'], ['.......', 'kkkkkk.', '.kkkkko', 'k....k.']];
const THIEVES = [[9, 0], [18, 0], [18.7, 1], [19.4, 2], [20.1, 3]], DIVE = 2.6;   // when they come and which roll they take

/** Fresh rolls! Not only the people in the castle like them. */
function paintBaker(p, scene, { time, takes }) {
  const { clock } = scene, dim = scene.dim(0, 0.25), man = guest(time, 0, takes, 146, false, 9, 6, 9), { x, down, walks, right } = man, y = FLOOR - 7 + down, stop = 4.2, tray = { x: x + (right ? 5 : -7), y: y + 1 };
  const colours = tinted({ w: [250, 246, 238], f: SKIN, p: [92, 96, 128], k: [46, 44, 62], o: GOLD, r: ROLL }, dim), coins = time > 24;
  const left = coins ? 0 : 4 - THIEVES.filter(([at], i) => i && time > at + DIVE / 2).length;   // the first one comes back for more, so he has put a new roll in its place
  if (man.here) onstage(p, () => {
    const upset = time > 19.5 && time < 24;
    p.sprite(x, y - (upset ? Math.floor(clock * 6) % 2 : 0), walks && Math.floor(clock * 5) % 2 ? RUNS : BAKER, colours);
    p.rect(tray.x, tray.y + 3, 8, 1, dim(WOOD));
    range(left, i => p.rect(tray.x + i * 2, tray.y + 1, 2, 2, i % 2 ? colours.r : dim([204, 134, 66])));
    if (left) range(3, i => { const age = (clock * 0.6 + i / 3) % 1; p.faded((1 - age) * 0.6, () => p.rect(tray.x + 1 + i * 2 + Math.sin(clock * 2 + i) * 0.8, tray.y - age * 8, 1, 2, dim(WHITE))); });
    if (coins) range(Math.min(5, Math.floor((time - 25) * 3)), i => p.rect(tray.x + 1 + i % 4 * 1.5, tray.y + 2 - (i > 3 ? 1 : 0), 1, 1, GOLD));
  });
  THIEVES.forEach(([begins, roll], i) => {
    const way = (time - begins) / DIVE;
    if (way <= 0 || way >= 1) return;
    const goal = 138 + roll * 2, bx = Math.round(goal + (way - 0.5) * 150), by = Math.round(FLOOR - 9 - (Math.abs(way - 0.5) * 2) ** 1.5 * 62), rows = BIRD[Math.floor(clock * 7 + i) % 2];
    p.faded(Math.min(way, 1 - way) * 8, () => p.sprite(bx - 3, by, rows, colours).rect(way > 0.5 ? bx + 3 : 0, by + 3, way > 0.5 ? 2 : 0, 2, colours.r));
  });
  // They know what is proper after all
  range(5, i => { const age = time - 24.4 - i * 0.33; if (age > 0 && age < 0.7) p.rect(tray.x + 1 + i % 4 * 1.5, tray.y + 2 - (0.7 - age) * 60, 1, 1, GOLD); });
  call(p, scene, 'FRISCHE BRÖTCHEN!', x, y - 11, time - stop - 0.4, 3, { colour: [255, 226, 170] });
  call(p, scene, 'HE!', x + 8, y - 11, time - 10.6, 1.6);
  call(p, scene, 'NOCH GANZ WARM!', x, y - 11, time - 13.6, 2.8, { colour: [255, 226, 170] });
  call(p, scene, 'MEINE BRÖTCHEN!', x, y - 13, time - 20.6, 2.6, { colour: [255, 170, 130] });
  call(p, scene, 'KLING!', x - 6, y - 12, time - 24.9, 1.6, { colour: GOLD });
  call(p, scene, 'OH! DANKE!', x, y - 12, time - 27, 2.6);
  love(p, x, y - 4, time - 27.4), love(p, x + 4, y - 5, time - 28.4);
}

const PLAIN = GUARD.map(row => row.slice(0, 4)), KNEES = PLAIN.slice(0, 4), SQUAD = [152, 143, 134, 125], DRILL = { from: 9.5, beat: 1.5, times: 6 };

/** Exercises before breakfast. One of them is not awake yet. */
function paintDrill(p, scene, { time, takes }) {
  const { clock } = scene, dim = scene.dim(0, 0.25), colours = tinted(UNIFORM, dim), { from, beat, times } = DRILL, step = Math.floor((time - from) / beat), busy = step >= 0 && step < times, over = from + beat * times, naps = over + 0.6, wakes = takes - 6.4;
  const guard = ({ here, x, down, walks, right }, { low, arms, hop = 0, coat = colours } = {}) => {
    if (!here) return;
    const y = FLOOR - 6 + down - hop, { sprite, rect } = facing(p, x, y + (low ? 2 : 0), 4, right);
    sprite(0, walks ? Math.floor(clock * 5 + x) % 2 : 0, low ? KNEES : PLAIN, coat);
    if (arms) rect(0, -2, 1, 4, colours.f), rect(3, -2, 1, 4, colours.f);
  };
  const chief = guest(time, 0, takes - 4, 161, false, 9);
  onstage(p, () => {
    guard({ ...chief, right: chief.walks && chief.right }, { arms: busy && step % 2 === 0, coat: { ...colours, b: dim(RED) } });
    SQUAD.forEach((goal, i) => {
      const last = i === 3, who = guest(time, 1 + i, last ? takes : takes - 3.4 + i * 0.4, goal, false, last && time > wakes ? 14 : 9);
      if (!last || time < naps) return guard({ ...who, right: who.walks ? who.right : true }, busy ? { low: step % 2 === (last ? 1 : 0), arms: step % 2 === (last ? 0 : 1) } : {});
      if (time > wakes) return guard(who, { hop: time < wakes + 0.4 ? 2 : 0 });
      // Lies down and sleeps on
      const flat = clamp((time - naps) / 0.5), y = FLOOR - 3;
      if (flat < 1) return void p.sprite(goal, FLOOR - 5, PLAIN.slice(0, 5), colours);
      p.rect(goal - 3, y + 1, 5, 2, colours.b).rect(goal + 2, y, 2, 3, colours.f).rect(goal + 4, y, 1, 3, colours.h);
      if (Math.floor(clock * 1.2) % 2) p.rect(goal - 2, y, 3, 1, colours.b);
    });
  });
  range(times, i => call(p, scene, i % 2 ? 'ZWEI!' : 'EINS!', 160, FLOOR - 20, time - from - i * beat, beat - 0.1, { colour: [196, 220, 255] }));
  call(p, scene, 'FRÜHSPORT!', 156, FLOOR - 20, time - 6.8, 2.2, { colour: [196, 220, 255] });
  call(p, scene, 'CHRRR...', SQUAD[3] + 1, FLOOR - 17, time - naps - 1, 2.6);
  call(p, scene, 'AUFWACHEN!', 156, FLOOR - 24, time - wakes + 1.6, 2, { colour: [255, 170, 130] });
  call(p, scene, 'WARTET!', 126, FLOOR - 17, time - wakes - 0.9, 1.8);
}

/* ---------- Village ---------- */

const CART = ['.mm.mm..', '.mm.mm..', '.mm.mm.b', 'bbbbbbb.', '.o...o..'], CAT = [['.....k.k', 'k....kkk', 'k.kkkkkk', '.kkkkk..', '.k..k...'], ['.....k.k', 'k....kkk', 'k.kkkkkk', '.kkkkk..', '..kk....']], SITS = ['k.k..', 'kkk..', '.kkk.', '.kkkk', '.kkkk'];
const CATS = [[52, 50, 64], [226, 150, 78], [240, 234, 226], [140, 136, 150], [96, 70, 58]], MAID = { stops: 56, from: 18, to: 24, speed: 7.5 };   // where and when she turns round

/** The milk cart leaks. Some have noticed, the milkmaid has not. */
function paintMilk(p, scene, { time, takes }) {
  const { left, clock, state } = scene, dim = scene.distant(0.3, 0.5), { stops: at, from, to, speed } = MAID, walk = seconds => at + speed * (Math.min(seconds - from, 0) + Math.max(0, seconds - to));
  const x = Math.round(walk(time)), stops = time > from && time < to, beat = stops ? 0 : Math.floor(clock * 4) % 2, turned = time > from + 1 && time < to - 0.6;
  // On wide screens she does not come from the edge of the picture
  p.within([[-left, 130, left + WALL, 34]], () => p.faded(shown(time, takes), () => {
    // Drops on the path, they dry slowly
    range(Math.floor(Math.max(0, x - 6 + left) / 4), i => p.faded(clamp(1 - i / 16) * 0.8, () => p.rect(x - 6 - i * 4, PATH - (i & 1), 2, 1, dim([246, 246, 250]))));
    p.sprite(x - 6, PATH - 5, CART, tinted({ m: STEEL, b: WOOD, o: [70, 50, 48] }, dim)).dot(x - 6, PATH - 2 + Math.floor(clock * 4) % 2, dim(WHITE));
    facing(p, x + 2, PATH - 6, 4, !turned).sprite(0, 0, WALKING[beat], tinted({ h: [236, 202, 104], f: SKIN, j: [206, 88, 110], p: [240, 234, 226] }, dim));
    if (state.night > 0.2) lamp(p, x + (turned ? 0 : 6), PATH - 3);
    CATS.forEach((fur, i) => {
      const late = 1.6 + i * 1.5, cx = Math.round(walk(time) - 17 - i * 10 - Math.max(0, late - time) * 3), sneaks = !stops && (Math.floor(clock * 5) + i) % 2, colour = { k: dim(fur) };
      if (turned) facing(p, cx + 1, PATH - 5, 5, i % 2 > 0).sprite(0, 0, SITS, colour);
      else p.sprite(cx, PATH - 5 + (i & 1), CAT[sneaks ? 1 : 0], colour);
    });
  }));
  if (x < 4 - left || x > WALL - 8 && !stops) return;
  call(p, scene, 'MILCH!', x, PATH - 18, time - 6, 2.4), call(p, scene, 'FRISCHE MILCH!', x, PATH - 18, time - 13, 2.6);
  call(p, scene, 'NANU?', x + 3, PATH - 18, time - from - 0.8, 2);
  call(p, scene, 'MIAU?', x - 30, PATH - 17, time - from - 3.1, 1.8, { colour: mix(CATS[1], WHITE, 0.4) });
}
