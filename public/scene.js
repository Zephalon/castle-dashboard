// Brings the castle to life: sky, lights, water, weather and the numbers of the services.
import { CHIMNEY, PANELS, PLACES, SIZE, SPIRES, TERRACE, WATER, drawLand, shades } from './castle.js';
import { Clouds } from './clouds.js';
import { paintClock, paintCountdown } from './clock.js';
import { DEPTH, drawDepths, paintDepths } from './depths.js';
import { paintDragon } from './dragon.js';
import { paintFacade, paintTreeLights, paintYard } from './festive.js';
import { paintRiverGuests, paintSkyGuests } from './guests.js';
import { speak } from './letters.js';
import { NIGHT, drawLight, drawRays, illuminate, milky, paintGlitter, paintLamps, paintWindows, switchLights, townglow } from './lights.js';
import { Mountains } from './mountains.js';
import { GLOW, INK, Layer, Painter, Plane, WHITE, bayer, chance, clamp, mirrored, mix, random, range, step } from './pixels.js';
import { paintRooms } from './rooms.js';
import { paintAdrift, paintAurora, paintDrift, paintFlock, paintGarden, paintPumpkins } from './seasons.js';
import { paintBank, paintFarVillage, paintPath, paintVillage } from './village.js';
import { Visitors } from './visitors.js';
import { Moments } from './moments.js';
import { audience, paintKing, paintLookout } from './court.js';
import { gateShow, paintGate, paintGateShow } from './gate.js';
import { duel, paintDuel } from './knights.js';
import { VERSION, numeral } from './version.js';
import { Touch } from './touch.js';
import { Watch } from './watch.js';

const CREAM = [246, 236, 220], ALARM = [214, 58, 52], LOST = [112, 114, 132], FINE = [120, 210, 120];
const SKATER = ['.hh..', '.ff..', 'rrrr.', '.rr.r', '.bb..', 'b..b.', 'k..kk'];
const RAINBOW = [[236, 98, 92], [244, 158, 84], [248, 222, 110], [112, 200, 128], [96, 158, 236], [156, 116, 220]];
const SKY_BANDS = 26, WATER_BANDS = 7, FOG_STEPS = 9, HORIZON = 130;
const REFLECTION = 0.62, CLEAR = 0.6, FADES = 0.026;   // of the river: how far it is squeezed, how clear at the bank, and less with every row
const THUNDER = 110;   // steps of the animation between two flashes
const BLEND = [56, 260];   // steps in which the picture turns into its next version, [usually, when snow or decoration comes or goes]
const EMBLEM = numeral(VERSION), FLAG = Math.max(13, EMBLEM[0].length + 6);   // on the flag and how long that has to be
const FADE = 40;           // steps in which guests appear or leave

const starsAt = (count, next = random(42)) => range(count, () => ({ x: next(), y: next() ** 1.3, rank: next(), phase: Math.floor(next() * 40), big: next() > 0.93 }));
const STARS = starsAt(190);

/**
 * From back to front: sky and mountains, hills, the town, the gardens before its houses, the towers behind the great hall, the hall, the great towers at its corners,
 * terrace, gate and river, and whatever passes in front of it (boats, rain).
 * Some never show more than a part of the picture [left, top, right, bottom], counted from the corner of the castle. The smaller a canvas is, the less there is to put together.
 */
// Room for everybody: a wide screen with deep water
const MODEL = { imagined: true, width: 480, height: SIZE.height, full: SIZE.height + 60, left: 240 - SIZE.width / 2, top: 0, open: 30, deep: 60, margin: 0, sink: 0, quiet: [] };
const ALL = Infinity, WHOLE = [-ALL, -ALL, ALL, ALL], CLOSE = 0.8, PLANES = { far: WHOLE, middle: WHOLE, land: [-ALL, 98, ALL, ALL], bank: [-ALL, 112, ALL, ALL], towers: [130, 0, 290, 116], hall: WHOLE, corners: WHOLE, wall: WHOLE, signs: [120, 0, 280, 144], fore: WHOLE };
const CASTLE = ['towers', 'hall', 'corners'];     // its parts, each one with a layer of the same name
/** Light on the layers: how much their outlines catch of it, and how much air lies before them. */
const LIGHT = { hills: { shine: 0.5 }, land: { shine: 0.8 }, bank: { shine: 0.8 }, towers: { shine: 1, haze: 0.1 }, hall: { shine: 1 }, corners: { shine: 1 }, eaves: {}, front: { shine: 0.8 }, river: {} };

/** Everything that is drawn for one size of the picture and then only shown. */
const stock = () => ({
  sky: new Layer(),
  hills: new Layer(),
  land: new Layer(),
  bank: new Layer(),           // meadow and gardens before the houses
  towers: new Layer(),         // those behind the great hall
  hall: new Layer(),
  corners: new Layer(),        // the great towers
  castle: new Layer(),         // all three of them
  eaves: new Layer(),          // icicles before the lit windows
  front: new Layer(),          // terrace and gate
  river: new Layer(),
  ice: new Layer(),
  below: new Layer(),          // the world below the water line, see depths.js
  mountains: new Mountains(),
  rainbow: new Painter(),
  rays: new Painter(),
  wash: new Painter(),         // light and shade over the whole picture, see `drawLight()`
  edges: new Painter(),
  kept: {},                    // light that stays the same for a while, see lights.js
  colours: null, windows: null, icicles: null, village: null,
  form: null, drawnFor: null, drawing: null, turning: null, dress: null, settled: false,
});

export class Scene {
  constructor(canvas) {
    this.view = new Plane(canvas);
    this.planes = Object.fromEntries(Object.keys(PLANES).map(name => [name, this.view]));   // usually everything is on one canvas, see `split()`
    this.deep = this.open = 0;    // rows of the river that show below its surface, and how many of them no menu covers
    this.full = 0;                // rows of the whole picture, `height` ends just below the water line at the front
    this.margin = this.sink = 0;  // columns at both sides and rows above and below that are out of sight
    Object.assign(this, stock());
    this.other = null;            // the same for the size before this one, see `change()`
    this.stage = new Painter();   // the castle with its lights while somebody enchants it, see enchanted.js
    this.clouds = new Clouds();
    this.fog = new Painter();
    this.watch = new Watch();
    this.visitors = new Visitors();
    this.moments = new Moments();
    this.touch = new Touch();
    this.decided = {};        // event -> turn -> does it take place?
    this.around = {};         // guest -> what is shown of it and how clearly, see `gently()`
    this.tick = 0;
    this.blown = 0;           // sum of the wind, everything it carries moves by this
    this.portcullis = 0;
    this.since = {};          // service id -> tick at which its lights went on
    this.active = null;       // highlighted service
    this.numbered = false;    // shows numbers and signals of the services
    this.state = null;
    this.quiet = [];          // areas with text, no stars there
    this.words = [];          // what is called in this picture, see letters.js
    this.moved = {};          // how far the planes have moved, in CSS pixels, see depth.js
    this.ahead = 0;           // milliseconds the clock of the server is ahead of that of this device
    this.recall = () => this.state;      // gives the state at another moment (seconds), see lots.js
    this.model = Object.assign(Object.create(this), MODEL);
  }

  /**
   * Puts the PLANES of the picture on canvases of their own, so they can move, the great hall stays on the view.
   * `margin` columns and `sink` rows stay hidden beyond the edges, `place` puts the canvases where they belong.
   */
  split(canvases, margin, sink, place) {
    for (const name in PLANES) if (canvases[name] !== this.view.canvas) this.planes[name] = new Plane(canvases[name]);
    Object.assign(this, { margin, sink, place });
    this.glass = new Painter();   // what stands just above the river once more in one piece, for the reflection
  }

  /**
   * Fits the grid into the given area (CSS pixels), `headroom` stays free above the castle. A drawn pixel always covers whole device pixels, `back` makes it that much smaller and shows more of the country.
   * `texts` is what the river below has to leave free at the top, `below` is the part at the bottom where the menu stands: behind it there is only water.
   */
  resize(width, height, { headroom = 0, back = 0, texts = headroom, below = 0, ratio = window.devicePixelRatio || 1 } = {}) {
    const free = height - below, unit = Math.max(1, Math.floor(Math.min(width * ratio / SIZE.terrace, (free - headroom) * ratio / SIZE.tall)) - back);
    // A good part of the free sky above the castle goes to the fish
    const spare = pixels => Math.floor(((free - texts) * ratio / pixels - SIZE.tall) * DEPTH.share), wet = pixels => spare(pixels) >= (below ? DEPTH.menu : DEPTH.least);
    // A little step back if there is water to see then
    const drawn = range(unit - Math.ceil(unit * CLOSE) + 1, i => unit - i).find(wet) ?? unit;
    this.scale = drawn / ratio;
    this.width = Math.ceil(width / this.scale) + 2 * this.margin;
    this.full = Math.ceil(height / this.scale) + 2 * this.sink;
    this.left = Math.floor(this.width / 2) - SIZE.width / 2;
    // The children's page has no menu that covers a part of it, so half of that is plenty there
    const rows = wet(drawn) ? Math.min(DEPTH.most, spare(drawn)) : 0;
    this.open = below ? rows : Math.max(Math.min(rows, DEPTH.enough), Math.round(rows / 2));
    this.deep = this.open + Math.floor(below / this.scale);
    this.height = this.full - this.deep;
    this.top = this.height - this.sink - SIZE.height;
    if (this.place) for (const [name, area] of Object.entries(PLANES)) {
      const whole = [this.width, name === 'fore' ? this.full : this.height], [left, top, right, bottom] = area.map((value, i) => clamp(value + (i % 2 ? this.top : this.left), 0, whole[i % 2])), { style } = this.planes[name].canvas;
      this.planes[name].crop(left, top, right, bottom);
      Object.entries({ left, top, width: right - left, height: bottom - top }).forEach(([side, value]) => { style[side] = `${value * this.scale}px`; });
    }
  }

  get size() {
    return `${this.width} ${this.height} ${this.full}`;
  }

  /** Whatever turns slowly into its next version. */
  get layers() {
    const { sky, hills, land, bank, castle, eaves, front, river, ice, below, clouds, mountains, glass } = this;
    return [sky, hills, land, bank, castle, eaves, front, river, ice, below, ...clouds.layers, mountains.still, ...glass ? CASTLE.map(name => this[name]) : []];
  }

  /** The picture has another size now. The old one stays in stock: a tablet is soon turned back, and then everything is there at once. */
  change() {
    const empty = stock(), old = Object.fromEntries(Object.keys(empty).map(name => [name, this[name]]));
    if (old.drawing) Object.assign(old, { form: null, drawing: null });      // half of it would be from another time
    Object.assign(this, this.other ?? empty, { other: old });
  }

  /** Date and time of the picture in milliseconds, they may be set by hand. */
  get now() {
    return this.clock * 1000 + this.shift;
  }

  /** From 1 (every part of the castle has its own distance) to 0 (it is one piece). */
  apart() {
    return Math.min(this.visitors.apart(), this.moments.apart());
  }

  /**
   * `state`: colours, `night` (darkness 0..1), `asleep` (0..1, the lights are out), stars, cover, altitude, sun, moon, wind, blocked, `up` and `away` (services that run or cannot be reached from here), order, festive, `cold` (visible breath), `down` (the sun has set),
   * `busy` (more going on, for children), `now` (date and time of the picture), season,
   * `rain`, `flakes` (share of snow in it), `mist`, `thunder`, `rainbow`, `dew` (morning mist), `rays` (all 0..1 and changing slowly), `snow`, `fog`, `storm`, `sunny`,
   * `frost` (0 none, 1 winter, 2 hard frost)
   * and `guests`, `dragon`, `village`, `rooms`, `fair`, `mountains`, `events` (see the files with these names), `prowling` (time for thieves, see watch.js)
   */
  update(state) {
    this.state = state;
    this.shift = step(state.now - Date.now() - this.ahead, 1000);
    for (const [id, up] of Object.entries(state.up)) {
      if (!up) delete this.since[id];
      else this.since[id] ??= this.tick;
    }
    const turned = this.form !== null && this.form !== this.size;
    if (turned) this.change();
    const key = JSON.stringify([this.width, this.height, state.colours, state.night > 0.3, state.festive, state.frost, step(state.thunder, 0.25), state.rainbow > 0, state.rays > 0, state.mountains, state.season, step(state.night, 0.1), state.stars > 0.6]), form = this.size, dress = `${state.frost} ${state.festive}`;
    const blends = this.form === form && this.settled;
    // While the picture still turns, the next change has to wait
    if (key !== this.drawnFor && !(blends && (this.drawing || this.tick < this.turning.from + this.turning.takes))) {
      if (blends) this.layers.forEach(layer => layer.remember());
      this.drawing = this.drawBackdrop();
      if (!blends) while (this.drawing) this.drawOn();
      this.turning = { from: this.tick, takes: blends ? BLEND[dress === this.dress ? 0 : 1] / (state.hurry || turned ? 6 : 1) : 0 };
      Object.assign(this, { drawnFor: key, form, dress, settled: state.settled });
    }
  }

  /** Draws the next part of the new picture. As long as it is not complete, the old one stays. */
  drawOn() {
    if (this.drawing.next().done) this.drawing = null;
  }

  *drawBackdrop() {
    const { width, height, left, top, state } = this;
    this.colours = shades(state);
    const { sky0, sky1, sky2, water0, water1 } = this.colours;

    this.sky.reset(width, height);
    const ramp = range(SKY_BANDS + 1, i => i / SKY_BANDS < 0.55 ? mix(sky0, sky1, i / SKY_BANDS / 0.55) : mix(sky1, sky2, (i / SKY_BANDS - 0.55) / 0.45));
    this.sky.plot((x, y) => {
      const colour = ramp[Math.floor(clamp(y / (top + HORIZON)) * (SKY_BANDS - 0.01) + bayer(x, y))], lit = (colour, light, share, strength) => share > 0 ? mix(colour, light, Math.floor(share * 16 + bayer(x, y)) / 16 * strength) : colour;
      return state.night ? lit(lit(colour, NIGHT.town, townglow(x, y, this), 0.5), NIGHT.stars, milky(x, y, this), 0.3) : colour;
    });
    yield;
    this.mountains.draw(this);
    yield;

    const lamp = state.night > 0.3 ? this.colours.houseDark : mix(this.colours.plaster[0][0], GLOW, 0.35);
    for (const name in LIGHT) this[name].reset(width, height, left, top);
    const land = yield* drawLand(this, this.colours, { from: -left, to: width - left, lamp, festive: state.festive }), lit = {};
    for (const pane of land.windows) {
      pane.index = lit[pane.id] = (lit[pane.id] ?? -1) + 1;
      // Neighbouring windows belong to one room. The top one of each building always shines.
      pane.room = Object.keys(PLACES).indexOf(pane.id) * 100 + (pane.index >> 1);
      pane.beacon = pane.y === Math.min(...land.windows.filter(({ id }) => id === pane.id).map(({ y }) => y));
    }
    // Only now, the picture is painted between the steps and without a number no window has light
    Object.assign(this, land);
    yield;
    const depths = range(WATER_BANDS + 1, i => mix(water0, water1, i / WATER_BANDS));
    for (let y = WATER; y < SIZE.height + this.sink; y++) {
      for (let x = -left; x < width - left; x++) this.river.dot(x, y, depths[Math.floor(clamp((y - WATER) / 18) * (WATER_BANDS - 0.01) + bayer(x, y))]);
    }
    drawDepths(this);
    yield;
    drawLight(this);
    yield;
    for (const name in LIGHT) {
      illuminate(this[name], this, LIGHT[name]);
      if (name === 'bank' || name === 'corners') yield;
    }
    for (const layer of [this.sky, this.mountains.still]) illuminate(layer, { ...this, wash: null });
    if (this.place) this.bank.skirt(top + WATER, this.sink), this.hall.skirt(top + TERRACE.top, this.sink), this.corners.skirt(top + TERRACE.top, this.sink);
    this.castle.reset(width, height);
    for (const name of CASTLE) this.castle.stamp(this[name].origin());

    this.clouds.draw(this);
    this.drawWeather();
  }

  /** Where sun or moon stands in the picture, never behind the texts. */
  look() {
    const { width, top, state } = this, sun = state.altitude > -4, x = Math.round((sun ? state.sun.x : 0.94 - state.moon.x * 0.6) * width);
    return { sun, x, y: Math.round(Math.max(sun ? 16 : 12, top + (sun ? 116 - state.sun.y * 100 : 34 - state.moon.y * 20), this.clearance(x, 9) + 9)) };
  }

  /** Larger dithered areas are prepared once and only moved afterwards. */
  drawWeather() {
    const { width, top, colours, state } = this, { snow, ice, water0, sky2 } = colours;
    const depth = SIZE.height + this.sink - WATER, next = random(8);
    this.ice.reset(width, depth);
    if (state.frost > 1) {
      const tones = [mix(ice, water0, 0.35), mix(ice, water0, 0.55)];
      for (let y = 0; y < depth; y++) for (let x = 0; x < width; x++) this.ice.dot(x, y, tones[Math.sin(x / 31 + y / 3) + Math.sin(x / 13 - y / 2) > bayer(x, y) * 1.4 ? 1 : 0]);
      range(Math.ceil(width / 26), i => {
        let x = i * 26 + next() * 18, y = 2 + next() * 6;
        range(6 + next() * 9, () => this.ice.dot(x += next() * 3 - 0.6, y += next(), mix(ice, WHITE, 0.6)));
      });
      range(Math.ceil(width / 14), () => this.ice.rect(next() * width, 1 + next() * (depth - 2), 3 + next() * 9, 1, snow));
    } else if (state.frost) {
      // Thin ice along the far bank
      for (let y = 0; y < 4; y++) for (let x = 0; x < width; x++) if (0.95 - y * 0.27 + Math.sin(x / 17) * 0.2 > bayer(x, y)) this.ice.dot(x, y, y ? ice : snow);
    }

    this.fog.reset(170, 22);
    const mist = mix(sky2, WHITE, 0.3);
    this.fog.plot((x, y) => {
      const thick = Math.sin(y / 21 * Math.PI) * Math.sin(x / 169 * Math.PI) * (0.75 + 0.25 * Math.sin(x / 9 + y / 3));
      return [...mist, 255 * Math.floor(clamp(thick * 1.3) * FOG_STEPS + bayer(x, y)) / FOG_STEPS];
    });

    const { x: sunX, y: sunY } = this.look();
    drawRays(this.rays, this, sunX, sunY);
    this.rainbow.reset(width, this.height);
    if (state.rainbow) {
      // Always on the side away from the sun
      const x = width / 2 + (state.sun.x > 0.5 ? -60 : 60), y = top + 150;
      RAINBOW.forEach((colour, band) => range(720, i => {
        const angle = Math.PI * i / 720, radius = 126 - band * 2;
        this.rainbow.rect(x - Math.cos(angle) * radius, y - Math.sin(angle) * radius, 2, 2, colour);
      }));
    }
  }

  /**
   * Shows colours in the light of the moment, like the walls and hills around them. `away` from 0 (at the castle) to 1 (out on the hills),
   * `lamp` is the share that a light close by leaves of the full colour. Only what shines itself is painted without it.
   */
  dim(away = 0, lamp = 0) {
    const { near, far } = this.colours.light, light = mix(near, far, away);
    return colour => colour.map((value, i) => value * (light[i] + (1 - light[i]) * lamp));
  }

  /** Smoke, steam and breath: `share` of white in the colour of the sky. */
  steam(share) {
    return mix(this.colours.sky1, this.dim(0.3)(WHITE), share);
  }

  /** Makes colours fade in haze, rain and fog like the landscape around them, `distance` from 0 (here) to 1 (hill below the mountains). */
  hazy(distance) {
    const { veil, haze } = this.state.mountains, lost = clamp(distance * (veil * 0.75 + haze * 0.4 + this.state.cover * 0.15), 0, 0.94);
    return colour => mix(colour, this.colours.air, lost);
  }

  /** Light and haze together, for everything that stands or moves in the landscape. */
  distant(away, distance, lamp) {
    const dim = this.dim(away, lamp), hazy = this.hazy(distance);
    return colour => hazy(dim(colour));
  }

  /**
   * Whoever comes or goes with the weather fades in or out instead of popping up: `draw` gets what is around, first the old, then the new.
   * Nothing is painted while `value` is empty.
   */
  gently(p, name, value, draw) {
    const key = JSON.stringify(value), known = this.around[name] ??= { key, value, share: 1 };
    if (known.key === key) known.value = value;
    known.share = clamp(known.share + (known.key === key ? 1 : -1) / FADE);
    if (!known.share) Object.assign(known, { key, value });
    if (known.value && known.share) p.faded(known.share, () => draw(known.value));
  }

  /** This place at another moment, or, if it is `imagined`, the screen that all devices have in mind when they draw lots. */
  moment(clock, imagined) {
    return Object.create(imagined ? this.model : this, { clock: { value: clock }, state: { value: this.recall(clock) } });
  }

  /** From now on other things were on outside, see lots.js. Whoever is here stays. */
  forget() {
    for (const { programme } of [this.visitors, this.moments]) programme.plans.clear();
  }

  /** Seconds between two visits: `every` holds the usual number and the one for children. */
  interval({ every: [usual, busy] }) {
    return this.state.busy ? busy : usual;
  }

  /** Does the visit number `turn` of an event take place? There is one after `every` so many seconds. The weather at its beginning counts, so nobody vanishes halfway when it changes. */
  comes(name, turn, every) {
    const known = this.decided[name] ??= new Map();
    if (known.has(turn)) return known.get(turn);
    const { events } = this.recall(turn * every);
    if (!events) return false;
    const { turns, salt, odds } = events[name], comes = (turn + salt) % turns === 0 && chance(turn, salt) < odds;
    known.set(turn, comes);
    if (known.size > 9) known.delete(Math.min(...known.keys()));
    return comes;
  }

  /** Lowest row that something at `x`, reaching `half` to both sides, has to keep below the texts. It may climb once it has passed them. */
  clearance(x, half) {
    return Math.max(3, ...this.quiet.map(({ left, right, bottom }) => bottom + 3 - 0.6 * Math.max(0, left - x - half, x - half - right)));
  }

  /**
   * Height in the free sky between the texts and the spires, or beside the spires if it is too narrow there.
   * With `x` and `half` it stays clear of the texts, `lift` raises it above the usual height.
   */
  aloft(x, half, lift = 0) {
    const { top, quiet } = this, texts = Math.max(0, ...quiet.map(area => area.bottom)), height = top + 20 - texts > 36 ? (texts + top) / 2 : top + 24;
    return x === undefined ? height : Math.max(height - lift, this.clearance(x, half));
  }

  paint() {
    if (!this.state || this.form !== this.size) return;
    this.clock = (Date.now() + this.ahead) / 1000;
    this.words = [];
    this.blown += this.state.wind;
    this.heaven = this.look();
    const { turning } = this;
    if (this.drawing) this.drawOn(), turning.from = this.tick;
    if (!this.drawing) this.layers.forEach(layer => layer.blend(turning.takes ? (this.tick - turning.from) / turning.takes : 1));
    switchLights(this);
    this.duel = duel(this);
    this.gate = gateShow(this);
    this.king = audience(this);
    this.watch.move(this);
    this.visitors.move(this);
    this.moments.move(this);
    const { view, width, height, left, top, windows, planes, planes: { far, middle, land, bank, towers, hall, corners, wall, fore } } = this, split = far !== view, { festive } = this.state;
    if (split) this.place();
    for (const p of new Set(Object.values(planes))) p.reset(width, p === fore ? this.full : height);
    far.stamp(this.sky.shown);
    this.paintHeavens(far);
    this.mountains.cast(middle.stamp(this.hills.shown), this, 112, 0.13);
    middle.origin(left, top);
    paintFarVillage(middle, this);
    this.touch.paint(this, 'hills');
    this.moments.paint(middle, this, 'hills');
    this.visitors.paint(middle.origin(), this, 'sky');
    this.moments.paint(middle, this, 'sky');
    if (split) wall.within([[0, top + WATER, width, height]], () => wall.stamp(this.sky.shown));
    // Under a spell the castle gets a canvas of its own, so it can move as a whole
    const visit = this.visitors.here(), spell = visit?.enchant, walls = spell ? this.stage.reset(width, height) : view;
    paintVillage(land.stamp(this.land.shown).origin(left, top), this);
    paintBank(bank.origin().stamp(this.bank.shown).origin(left, top), this);
    this.touch.paint(this, 'town');
    wall.origin().stamp(this.river.shown);
    // Otherwise each of its parts may have a plane of its own
    const parts = split && !spell ? CASTLE.map(name => [planes[name], this[name], [name]]) : [[walls, this.castle, CASTLE]];
    for (const [p, layer] of parts) p.origin().stamp(layer.shown).origin(left, top);
    visit?.dress?.(walls, this, visit);
    for (const [p, , names] of parts) {
      this.windows = windows.filter(({ id }) => names.includes(PLACES[id].plane));
      paintWindows(p, this, names.join());
      if (names.includes('hall')) this.paintPanels(p), paintClock(p, this), paintPumpkins(p, this), festive && paintTreeLights(p, this);
      paintRooms(p, this);
      if (festive) paintFacade(p, this, names);
      if (names.includes('towers')) paintLookout(p, this);
    }
    this.windows = windows;
    if (spell) {
      visit.lights?.(walls, this, visit);
      this.paintRoofs({ towers: walls, hall: walls, corners: walls });
      spell(view.origin(), walls.origin().stamp(this.eaves.shown), this, visit);
    }
    for (const p of [towers, hall, corners, wall]) p.origin(left, top);
    paintKing(wall, this);
    paintDuel(wall, this);
    this.watch.paintTerrace(wall, this);
    this.moments.paint(corners, this, 'castle');
    this.visitors.paint(corners.origin(), this, 'castle');
    if (!spell) hall.origin().stamp(this.eaves.shown);
    wall.origin().stamp(this.front.shown).origin(left, top);
    paintPath(wall, this);
    this.moments.paint(wall, this, 'path');
    this.watch.paintWall(wall, this);
    for (const p of [towers, hall, corners]) p.origin(left, top);
    if (!spell) this.paintRoofs(planes);
    this.touch.paint(this, 'castle');
    this.paintLife(wall, spell);
    paintLamps(wall, this);
    paintGarden(wall, this);
    this.paintWater(wall.origin());
    this.paintRiver(fore);
    paintGateShow(wall.origin(left, top), this);
    this.watch.paintRiver(fore.origin(left, top), this);
    this.touch.paint(this, 'front');
    paintDepths(fore, this, p => (this.moments.paint(p, this, 'depths'), this.touch.paint(this, 'depths')));
    fore.origin();
    this.paintFog(wall.origin());
    if (split) {
      // Fog also covers the boats, but not twice what is behind them
      fore.context.globalCompositeOperation = 'source-atop';
      this.paintFog(fore);
      fore.context.globalCompositeOperation = 'source-over';
    }
    // The numbers are in front of all who play on the castle. Nobody can read them while it jumps
    if (this.numbered) this.state.order.forEach((id, index) => PLACES[id] && planes.signs.origin(...this.beside(PLACES[id].plane)).faded(this.visitors.still(), p => this.paintBadge(p, id, index + 1)));
    paintCountdown(fore, this);
    if (this.deep) fore.origin().within([[0, 0, width, top + SIZE.height]], () => this.paintAir(fore));
    else this.paintAir(fore.origin());
    speak(fore, this);
    this.tick++;
  }

  paintHeavens(p) {
    const { width, height, top, tick, state } = this;
    for (const { x, y, rank, phase, big } of STARS) {
      if (rank > state.stars || (tick + phase * 5) % 97 < 3) continue;
      const left = Math.floor(x * width), row = Math.floor(y * height * 0.66);
      if (this.quiet.some(area => left > area.left && left < area.right && row < area.bottom)) continue;
      p.dot(left, row, rank < 0.35 ? WHITE : [168, 178, 224]);
      if (big) for (const [dx, dy] of [[-1, 0], [1, 0], [0, -1], [0, 1]]) p.dot(left + dx, row + dy, [112, 122, 180]);
    }
    const { sun, x, y } = this.heaven, clear = 1 - state.cover;
    if (sun) {
      p.glow(x, y, 46, 0.34 * clear, [255, 196, 120]).glow(x, y, 22, 0.5 * clear);
      p.faded(1 - state.cover ** 2, () => p.blob(x, y, 8, [[255, 252, 232], [255, 240, 184], [255, 218, 132]]));
    } else p.faded(clear * clamp((-4 - state.altitude) / 3), () => this.paintMoon(p, x, y));
    paintAurora(p, this);
    if (state.rays) {
      p.context.globalCompositeOperation = 'lighter';
      p.faded(state.rays * (0.1 + Math.sin(this.clock * 0.6) * 0.025), () => p.stamp(this.rays));
      p.context.globalCompositeOperation = 'source-over';
    }
    this.visitors.paint(p, this, 'space');
    this.mountains.paint(p, this);
    if (state.rainbow) p.faded(0.4 * state.rainbow, () => p.stamp(this.rainbow));
    this.clouds.paint(p, this);
    this.moments.paint(p, this, 'clouds');
    this.visitors.paint(p, this, 'clouds');
    if (state.thunder) {
      if (state.storm && tick % THUNDER < 3) this.paintLightning(p);
      // Dark clouds side by side, the lightning comes out of them
      const count = Math.ceil((width + 60) / 22);
      range(count, i => p.faded(state.thunder * 1.6 - chance(i, 93) * 0.6, () => p.stamp(this.clouds.small, (i * 22 + tick * 0.12) % (count * 22) - 50, top + 26 + (i * 7) % 13)));
    }
    if (state.altitude > 4 && !state.rain) {
      range(4, i => {
        const x = (tick * 0.45 + i * 9 + (i % 2) * 4) % (width * 2) - 30, y = Math.max(top + 44, this.clearance(x, 12) + 7) + i * 4 - (i % 3) * 5, flap = (tick + i) >> 2 & 1;
        p.dot(x, y, INK).dot(x - 1, y - flap, INK).dot(x + 1, y - flap, INK).dot(x - 2, y - flap, INK).dot(x + 2, y - flap, INK);
      });
    }
    paintFlock(p, this);
    paintDragon(p, this);
    paintSkyGuests(p, this);
    this.touch.paint(this, 'sky'), p.origin();
  }

  /** One short, dim flash every few seconds. It reaches from the clouds to the hills and stays below the texts. */
  paintLightning(p) {
    const { width, top, tick } = this, next = random(1 + Math.floor(tick / THUNDER) * 71), bright = [255, 252, 224], from = width * (0.1 + next() * 0.8), start = Math.max(top + 36, this.clearance(from, 12));
    const bolt = (x, y, end, size, lean) => {
      for (; y < end; y += 3) {
        p.rect(x, y, size, 3, next() > 0.3 ? bright : WHITE);
        if (size > 1 && next() < 0.16) bolt(x, y + 3, Math.min(end, y + 8 + next() * 16), 1, next() < 0.5 ? -1.6 : 1.6);
        x += next() * 5 - 2.5 + lean;
      }
    };
    bolt(from, start, top + 114, 2, 0);
  }

  paintMoon(p, x, y, radius = 7) {
    const { phase } = this.state.moon, edge = Math.cos(phase * 2 * Math.PI);
    p.glow(x, y, 38, 0.3 * (1 - Math.cos(phase * 2 * Math.PI)) / 2 + 0.05, [170, 186, 240]);
    for (let dy = -radius; dy <= radius; dy++) {
      const half = Math.sqrt(radius * radius + radius * 0.6 - dy * dy);
      for (let dx = -Math.floor(half); dx <= half; dx++) {
        const lit = phase < 0.5 ? dx >= edge * half : dx <= -edge * half;
        const crater = [[-3, -2], [-2, -2], [2, 1], [3, 1], [2, 2], [-1, 4], [1, -4]].some(([cx, cy]) => cx === dx && cy === dy);
        p.dot(x + dx, y + dy, !lit ? mix(this.colours.sky0, WHITE, 0.1) : crater ? [206, 200, 178] : [246, 240, 218]);
      }
    }
  }

  /** The windows of a running service light up one after the other. */
  runs({ id, index }) {
    return this.tick - this.since[id] > index * 0.6;
  }

  paintPanels(p) {
    const { tick } = this;
    // Solar panels, blue and sparkling in sunshine
    const { sunny, frost } = this.state, { snow } = this.colours;
    PANELS.forEach(([x, y], i) => {
      p.rect(x, y, 5, 4, sunny ? [44, 104, 186] : [24, 28, 50]).rect(x, y, 5, 1, frost ? snow : sunny ? [92, 156, 226] : [40, 46, 74]);
      if (sunny && (tick >> 1) % 40 === i) p.rect(x + 1, y + 1, 2, 2, WHITE);
    });
  }

  /** What moves on the roofs: smoke, signals and the flag. */
  paintRoofs({ towers, hall, corners }) {
    const { tick, since, state } = this;
    // Chimney smoke
    range(5, i => {
      const age = (tick * 0.35 + i * 6) % 30, drift = Math.min(3, state.wind * 0.35);
      hall.faded(0.55 - age / 60, () => hall.blob(CHIMNEY[0] + Math.round(age * 0.12 * drift + Math.sin(age * 0.5 + i)), CHIMNEY[1] - Math.round(age), age > 14 ? 2 : 1, [0.95, 0.5, 0.3].map(share => this.steam(share))));
    });
    // Flag, faster in strong wind
    const [poleX, poleY] = SPIRES.flag, folds = [[236, 92, 66], [208, 62, 46], [158, 40, 42]].map(this.dim()), gold = [[255, 214, 92], [250, 200, 74], [232, 176, 62]].map(this.dim(0, 0.3));
    range(FLAG, x => {
      const wave = Math.sin(tick * 0.3 + this.blown * 0.07 - x * 0.65), y = poleY + Math.round(wave * Math.min(1, x / 4) * 1.3), fold = wave > 0.35 ? 0 : wave > -0.5 ? 1 : 2;
      towers.rect(poleX + 1 + x, y, 1, 8, folds[fold]);
      EMBLEM.forEach((row, line) => row[x - 3] === '#' && towers.dot(poleX + 1 + x, y + 1 + line, gold[fold]));
    });
    if (this.numbered && since.zigbee !== undefined) {
      const [x, y] = SPIRES.zigbee;
      range((tick >> 2) % 5, ring => range(7, i => {
        const radius = 5 + ring * 3, angle = (i - 3) * 0.24;
        for (const side of [-1, 1]) ring < 3 && corners.dot(x + side * Math.round(Math.cos(angle) * radius), y + Math.round(Math.sin(angle) * radius), GLOW);
      }));
    }
  }

  paintLife(p, spell) {
    const { tick, state, colours, planes } = this;
    // Icicles glitter, and drip as long as it is not freezing. Those of an enchanted castle are somewhere else
    this.icicles.forEach(([x, y, plane], i) => {
      const beat = tick + i * 37;
      if (spell && plane !== 'wall') return;
      if (beat % 160 < 2) planes[plane].dot(x, y, WHITE);
      if (state.frost === 1 && i % 7 === 0 && beat % 90 < 12) planes[plane].dot(x, Math.min(WATER, y + 1 + (beat % 90) * 1.5), colours.ice);
    });
    paintGate(p, this);
    if (state.festive) paintYard(p, this);
  }

  paintWater(p) {
    const { width, height, top, tick, state, colours } = this, surface = top + WATER, frozen = state.frost > 1, { planes, glass } = this;
    // The reflection fades with every row, further down nothing is left of it
    const rows = Math.min(height - surface, Math.ceil(CLEAR / FADES)), reach = Math.round(rows / REFLECTION) + 1, above = glass ? surface - reach : 0;
    if (glass) glass.reset(width, reach), Object.values(planes).slice(0, -1).forEach(({ canvas, corner: [x, y] }) => glass.stamp(canvas, x, y - above));
    for (let row = 0; row < rows; row++) {
      const source = surface - 1 - Math.round(row / REFLECTION) - above, shift = frozen ? 0 : Math.round(Math.sin(row * 1.1 + tick * 0.22) * (0.4 + row / 9));
      p.faded(CLEAR - row * FADES, () => p.context.drawImage((glass ?? p).canvas, 0, source, width, 1, shift, surface + row, width, 1));
    }
    p.faded(frozen ? 0.62 : 0.8, () => p.stamp(this.ice.shown, 0, surface));
    paintGlitter(p, this);
    if (frozen) p.faded(1 - this.state.asleep, () => this.paintSkater(p, surface));
    else if (state.frost) range(Math.ceil(width / 55), i => {
      const x = (i * 61 + tick * (0.04 + (i % 3) * 0.02)) % (width + 24) - 18, y = surface + 6 + (i * 5) % 11, size = 6 + (i * 5) % 9;
      p.rect(x, y, size, 1, colours.snow).rect(x + 1, y + 1, size - 1, 1, colours.ice);
    });
    // Drops hitting the water
    if (state.rain && !state.snow && !frozen) p.faded(0.6 * clamp(state.rain * 6), () => range(width / 14 * (0.4 + state.rain), i => {
      const beat = (tick + i * 5) % 9, turn = Math.floor((tick + i * 5) / 9), x = (i * 83 + turn * 47) % width, y = surface + 3 + (i * 11 + turn * 5) % 16;
      if (beat < 3) p.rect(x - beat, y, 1, 1, colours.trim).rect(x + beat, y, 1, 1, colours.trim);
    }));
    if (!frozen) p.faded(0.5, () => range(Math.floor(width / 9), i => {
      const blink = (tick + i * 37) % 48;
      if (blink < 14) p.rect((i * 71 + (i % 5) * 13) % width, surface + 2 + (i * 7) % 16, 2 + (blink >> 2), 1, this.colours.trim);
    }));
    p.rect(0, surface, width, 1, mix(this.colours.water0, this.colours.trim, 0.35));
  }

  /** Whoever is on the river. */
  paintRiver(p) {
    paintAdrift(p, this);
    paintRiverGuests(p, this);
    this.visitors.paint(p, this, 'river');
    this.moments.paint(p, this, 'river');
  }

  /** Skates back and forth on the frozen river. */
  paintSkater(p, surface) {
    const { width, tick } = this, reach = width + 40, step = tick % (reach * 2), right = step < reach;
    const x = (right ? step : reach * 2 - step) - 20, y = surface + 3 + Math.round(Math.sin(tick * 0.045) * 2 + 2);
    const dim = this.dim(0.5);
    const rows = right ? SKATER : mirrored(SKATER);
    p.sprite(x, y, rows, { h: dim([70, 150, 110]), f: dim([240, 190, 150]), r: dim([214, 74, 62]), b: dim([56, 66, 120]), k: dim([40, 40, 60]) });
    p.faded(0.5, () => p.rect(right ? x - 14 : x + 6, y + 7, 13, 1, this.colours.snow));
  }

  paintFog(p) {
    const { width, top, tick, state } = this;
    const bank = (share, rows) => share && p.faded(share, () => range(Math.ceil(width / 60) + 2, i => p.stamp(this.fog, (i * 83 + tick * (0.1 + (i % 3) * 0.05)) % (width + 170) - 170, top + rows[0] + (i * 13) % rows[1])));
    bank(state.mist * 0.4, [118, 34]);
    bank(state.dew * 0.26, [140, 16]);
  }

  /** Where the castle begins on the plane of the numbers, so they stay with their part of it. */
  beside(plane) {
    const { left, top, scale, moved: { signs, [plane]: own } } = this;
    return [left, top].map((from, i) => from + (signs ? Math.round((own[i] - signs[i]) / scale) : 0));
  }

  paintBadge(p, id, number) {
    const [centre, middle] = PLACES[id].badge, active = this.active === id, { up, away } = this.state;
    const x = centre - 3, y = middle - 4, back = active ? GLOW : up[id] === false ? ALARM : away[id] ? LOST : INK;
    p.rect(x + 1, y, 5, 9, back).rect(x, y + 1, 7, 7, back);
    p.digit(x + 2, y + (back === INK ? 1 : 2), number, active ? INK : CREAM);
    if (back === INK && up[id]) p.rect(x + 1, y + 7, 5, 1, FINE);
    if (active) range(3, row => p.rect(centre - 2 + row, y - 6 + row + (this.tick >> 2 & 1), 5 - row * 2, 1, GLOW));
  }

  /** Everything the wind carries: rain, snow, leaves, petals and gusts. */
  paintAir(p) {
    const { width, height, tick, blown } = this, { rain, flakes, wind, storm } = this.state;
    if (storm && tick % THUNDER < 3) p.faded(tick % THUNDER ? 0.1 : 0.2, () => p.rect(0, 0, width, height, [214, 224, 255]));
    const wrap = x => (x % width + width) % width, dim = this.dim(), begins = clamp(rain * 6.7);
    // Rain turns into snow and back drop by drop
    const fall = (share, colour, opacity, draw) => rain && share && p.faded(opacity * clamp(share * 2), () => range(width / 5 * begins * share * (0.6 + rain * 2.4), i => draw(i, colour)));
    fall(1 - flakes, dim([190, 210, 250]), 0.5 + rain * 0.2, (i, colour) => {
      const y = (chance(i, 91) * height + tick * (7 + i % 3)) % (height + 10) - 5;
      p.rect(wrap(chance(i, 92) * width + y * wind * 0.06), y, 1, 4, colour);
    });
    fall(flakes, mix(this.colours.snow, WHITE, 0.3), 0.92, (i, colour) => {
      const size = i % 6 ? 1 : 2;
      p.rect(wrap(chance(i, 92) * width + Math.sin(tick * 0.08 + i) * 3 + blown * 0.05), (chance(i, 91) * height + tick * (0.5 + (i % 3) * 0.25)) % (height + 10) - 5, size, size, colour);
    });
    paintDrift(p, this);
    if (wind > 6) p.faded(0.3 * clamp((wind - 6) / 3), () => range(wind / 2, i => {
      const x = (i * 131 + tick * (5 + i % 3)) % (width + 120) - 60;
      p.rect(x, height * (0.12 + (i * 29 % 60) / 100), 14 + i % 4 * 5, 1, dim(WHITE));
    }));
  }
}
