import { PLACES, SIZE } from './castle.js';
import { deepen } from './depth.js';
import { TILTS } from './device.js';
import { Control } from './control.js';
import { dragon } from './dragon.js';
import { dream } from './dream.js';
import { events } from './events.js';
import { fair } from './fair.js';
import { guests } from './guests.js';
import { rooms } from './rooms.js';
import { village } from './village.js';
import { mountains } from './mountains.js';
import { INK, clamp, css, mix, step } from './pixels.js';
import { Reach } from './reach.js';
import { Scene } from './scene.js';
import { season } from './seasons.js';
import { asleep, darkened } from './lights.js';
import { Lots } from './lots.js';
import { across, cloudCover, moonPhase, palette, sun } from './sky.js';
import { load } from './source.js';
import { prowling } from './watch.js';
import { Weather } from './weather.js';

const POLL = 10_000;      // regular refresh
const RETRY = 2_000;      // while the server is still collecting fresh values
const PATIENCE = 900;     // the first picture waits that long for them
const FRESH = 45;         // seconds until values count as outdated
const FRAME = 125;        // milliseconds per animation step
const SKY = 1000;         // milliseconds until sky and weather move on a little
const FROST = 0.5;        // up to this temperature rain is shown as snow
const AFTERGLOW = 1800;   // seconds after a shower in which a rainbow may still show
const DOWNPOUR = 4;       // rain value that counts as full strength

const $ = selector => document.querySelector(selector);
const each = (selector, run) => document.querySelectorAll(selector).forEach(run);
const root = document.documentElement, { title } = document;

// The Android app castle names itself, what only makes sense in a browser is left out there
if (navigator.userAgent.includes('castle-app')) each('[data-web]', node => node.remove());

const number = (value, digits = 0) => value.toLocaleString('de-DE', { minimumFractionDigits: digits, maximumFractionDigits: digits });
const known = (value, format) => value == null ? null : format(value);

/** Opened with https the page leads to https as well, where a service offers it. Devices without the certificate authority stay on http. */
function href({ url, port, tls, path }) {
  const address = (scheme, port) => `${scheme}://${location.hostname}:${port}${path}`;
  return tls && location.protocol === 'https:' ? address('https', tls) : url ?? address('http', port);
}

function element(tag, attributes = {}, ...children) {
  const node = Object.assign(document.createElement(tag), attributes);
  node.append(...children.filter(child => child != null));
  return node;
}

let services = [], names = {}, place, version, parallax, https, arrange;
let state = {}, reach, served = null;   // does the server answer right now?
const scene = new Scene($('#scene'));
const calm = matchMedia('(prefers-reduced-motion: reduce)');
const weather = new Weather(), control = new Control();
const menu = $('#legend');   // kind/index.html has none: a mere picture without links, numbers and values of the house

/* ---------- Static parts ---------- */

function legendItem(service, index) {
  const link = element('a', { href: href(service) },
    element('span', { className: index < 9 ? 'key' : 'key wide', role: 'img', textContent: index + 1 }),
    element('span', { className: 'name', textContent: service.name }),
    element('span', { className: 'note', textContent: service.info }));
  const item = element('li', {}, link);
  item.dataset.id = service.id;
  return item;
}

/** Invisible links above the drawing. The legend holds the same links for keyboard and screen reader. */
function hotspots() {
  return services.flatMap(service => (PLACES[service.id]?.areas ?? []).map(([x, y, width, height]) => {
    const link = element('a', { href: href(service), tabIndex: -1, ariaHidden: 'true', title: service.name });
    link.dataset.id = service.id;
    link.style.cssText = `--x:${x};--y:${y};--w:${width};--h:${height}`;
    return link;
  }));
}

/** A tablet with a fine display? Held in the hands the castle would be too close, one step back still leaves it large. */
function tablet() {
  const { width, height } = screen;
  return matchMedia('(pointer: coarse)').matches && Math.min(width, height) >= 600 && Math.max(width, height) * devicePixelRatio >= 2400;
}

/** Fits the pixel grid into the available area and keeps the links on top of the buildings. */
function fit() {
  const view = $('#view').getBoundingClientRect(), wallpaper = $('.wallpaper');
  // The water goes on behind the menu down to the end of the page
  const below = menu ? view.bottom - $('nav').getBoundingClientRect().top : 0;
  const texts = [$('header'), $('#house')].filter(Boolean).map(node => node.getBoundingClientRect()).filter(box => box.top < view.bottom - below && box.height);
  // Without any room for the river first: would the texts cover the castle at its full size? Then it has to stay below them
  scene.resize(view.width, view.height, { below, texts: Infinity });
  const middle = view.left + view.width / 2, beside = () => texts.every(box => Math.max(middle - box.right, box.left - middle) >= SIZE.castle / 2 * scene.scale);
  // The texts of the wallpaper are invisible, but keep the castle as large as in the app. What it leaves free at the bottom for icons counts as well
  const dock = wallpaper ? root.clientHeight - view.height : 0, headroom = wallpaper || !beside() ? Math.max(0, ...texts.map(box => box.bottom - view.top - dock)) : 0;
  const size = { headroom, back: tablet() ? 1 : 0, below };
  scene.resize(view.width, view.height, size);
  // Now it may be small enough to stand beside them, then there is more room for the river
  if (headroom && beside()) scene.resize(view.width, view.height, { ...size, texts: 0 });
  const { margin, sink, scale } = scene;
  scene.quiet = wallpaper ? [] : texts.map(box => ({ left: box.left / scale + margin - 2, right: box.right / scale + margin + 2, bottom: (box.bottom - view.top) / scale + sink + 2 }));
  const { style } = $('#stage');
  for (const name of ['scale', 'margin', 'sink', 'width', 'full', 'left', 'top']) style.setProperty(`--${name}`, scene[name]);
  // How much of the footer and the legend is in view while the page is not scrolled, the menu keeps to it
  for (const [name, node] of [['foot', $('footer')], ['legend', $('nav')]]) {
    const { top = 0, height = 0 } = node?.getBoundingClientRect() ?? {};
    root.style.setProperty(`--${name}`, `${clamp(root.clientHeight - top - scrollY, 0, height)}px`);
  }
  arrange?.();
  updateScene();
}

function build() {
  if (menu) buildMenu();
  if (https && location.protocol === 'http:') $('#lock')?.removeAttribute('hidden');
  if ('popover' in HTMLElement.prototype) control.mount($('#control'), $('#adjust'), element, updateScene);
  else $('#adjust').remove();
  // Only where something can give the direction
  if (!calm.matches && (TILTS || parallax && matchMedia('(hover: hover) and (pointer: fine)').matches)) arrange = deepen(scene, $('#scene'), $('#places'));
  fit();
  const watcher = new ResizeObserver(fit);
  each('#view, header, #house, nav, footer', part => watcher.observe(part));
  // Where the page can be scrolled only a real click counts, small hands on the picture alone get their answer at once
  if (!calm.matches) addEventListener(document.querySelector('.picture') ? 'pointerdown' : 'click', ({ target, button, clientX, clientY }) => !button && target.closest?.('#view') && !target.closest('a') && scene.touch.tap(scene, clientX, clientY));
  scene.paint();
  root.classList.add('ready');
  setInterval(() => document.hidden || calm.matches || scene.paint(), FRAME);
  setInterval(() => document.hidden || calm.matches || updateScene(), SKY);
}

/** The window with the Android apps. Services may offer one as well. castle leaves all of it out, see above. */
function appWindow() {
  const button = $('#get'), window = $('#apps');
  if (!button) return;
  const offers = services.filter(({ apk }) => apk).map(service => element('li', {},
    element('span', { className: 'name', textContent: service.name }), element('span', { className: 'note', textContent: service.info }),
    element('a', { className: 'button', href: href({ ...service, path: service.apk }), download: '', textContent: 'Laden', ariaLabel: `${service.name} laden` })));
  window.querySelector('ul').append(...offers);
  button.addEventListener('click', () => window.showModal());
  window.addEventListener('click', event => { if (event.target === window || event.target.closest('a, button')) window.close(); });
}

function buildMenu() {
  menu.replaceChildren(...services.map(legendItem));
  menu.style.setProperty('--half', Math.ceil(services.length / 2));   // two full rows
  menu.classList.toggle('many', services.length > 8);
  appWindow();
  $('#places').replaceChildren(...hotspots());
  scene.numbered = true;
  // Whoever does not run needs no question
  reach = new Reach(() => services.filter(({ id }) => !served || state.services?.[id] !== false).map(service => [service.id, href(service)]), () => (showServices(), updateScene()));

  // Building and legend entry highlight each other
  for (const type of ['pointerover', 'pointerout', 'focusin', 'focusout']) {
    document.addEventListener(type, event => {
      const id = event.target.closest?.('[data-id]')?.dataset.id;
      if (!id) return;
      scene.active = /over|in$/.test(type) ? id : null;
      each('#legend li', node => node.classList.toggle('active', node.dataset.id === scene.active));
      if (calm.matches) scene.paint();
    });
  }
  document.addEventListener('keydown', event => {
    if (event.metaKey || event.ctrlKey || event.altKey || event.target.closest?.('#control, #apps')) return;
    const service = services[event.key === '0' ? 9 : event.key - 1];
    if (service) location.href = href(service);
  });
}

/* ---------- Sky ---------- */

/** What the scene has to know at this moment (seconds). `follow` turns what the weather is like into what the picture shows of it. */
function moodAt(clock, outside, follow = aims => aims) {
  const now = control.now(new Date(clock * 1000)), climate = control.climate(outside, now);
  const { altitude, azimuth } = sun(now, place);
  const { rain = 0, temperature = 10, humidity = 0, wind = 2 } = climate ?? {};
  const month = now.getMonth(), day = now.getDate(), hour = now.getHours();
  const clouds = climate?.cover ?? cloudCover(altitude, climate?.radiation), foggy = humidity >= 97 && wind < 2.5, stormy = rain >= DOWNPOUR && temperature >= 12, snowy = temperature <= FROST;
  const clearing = rain ? 1 : climate?.rained ? step(Math.max(0, 1 - (clock - climate.rained) / AFTERGLOW), 0.1) : 0;
  const { cover, rain: falling, flakes, mist, thunder, rainbow, wind: breeze } = follow({
    cover: Math.max(stormy ? 1 : rain ? 0.7 : foggy ? 0.8 : 0, clouds),
    rain: rain && clamp(rain / DOWNPOUR, 0.15),
    flakes: rain ? +snowy : weather.shown?.flakes ?? 0,
    mist: +foggy, thunder: +stormy, wind,
    rainbow: temperature > FROST && altitude > 5 && altitude < 42 && clouds < (menu ? 0.65 : 0.8) ? clearing : 0,
  });
  const wet = clamp(falling * 6.7), snow = falling > 0 && flakes > 0.5, frost = rain > 0 && snowy || temperature <= 0 ? 2 : month === 11 || month < 2 ? 1 : 0;
  const night = clamp((-altitude - 5) / 8), low = clamp((13 - altitude) / 6) * clamp((altitude + 2) / 3), dry = !falling && mist < 0.3;
  const sleep = asleep(now), colours = darkened(palette(step(altitude, 0.5), step(cover, 0.05), step((1 - flakes) * wet * (0.35 + falling * 0.65), 0.05)), sleep);
  const hours = (hour + now.getMinutes() / 60 + 8) % 24;   // 16:00 -> 0, 8:00 -> 16
  const mood = {
    now: now.getTime(), place, settled: Boolean(state.updated) && !calm.matches, hurry: control.hurry,
    colours, cover, altitude, wind: breeze, snow, frost, clearing, night, asleep: sleep,
    sunny: altitude > 5 && cover < 0.5,
    rain: falling, flakes, mist, thunder,
    rainbow: rainbow * clamp((altitude - 2) / 3),        // never without the sun, even if the time jumps
    fog: mist > 0.5, storm: thunder > 0.6,
    dew: hour < 11 && dry && breeze < 4 && humidity > 72 ? clamp((9 - altitude) / 5) * clamp((altitude + 9) / 5) : 0,
    rays: dry ? step(low * clamp(1.2 - cover * 1.4), 0.1) : 0,
    cold: temperature < 6,
    down: altitude < -0.8,                                // the sun has set, also its upper edge
    stars: night * (1 - cover),
    sun: { x: across(azimuth), y: Math.sign(altitude) * Math.sin(Math.abs(altitude) * Math.PI / 180) ** 0.6 },   // high enough for the mountains in winter
    moon: { x: Math.min(hours, 16) / 16, y: Math.sin(Math.min(hours, 16) / 16 * Math.PI), phase: moonPhase(now) },
    up: state.services ?? {},
    away: Object.fromEntries(services.map(({ id }) => [id, status(id) === 'away'])),
    order: services.map(service => service.id),
    blocked: state.pihole?.blocked ?? 0,
    festive: month === 11 || month === 0 && day <= 6,
    busy: !menu,
  };
  Object.assign(mood, { season: season(now, mood), guests: guests(now, mood), dragon: dragon(now, mood) });
  return { ...mood, events: state.updated ? events(now, mood) : null, fair: fair(now, mood), village: village(now, mood), rooms: rooms(now, mood), prowling: prowling(now, mood), mountains: mountains(now, { ...mood, cover: step(cover, 0.05), humidity, temperature: climate?.temperature }) };
}

const lots = new Lots(moodAt, () => scene.forget());
scene.recall = clock => lots.recall(clock);

function updateScene() {
  // Set by hand it was always like that
  if (lots.set !== (lots.set = `${control.season} ${control.weather} ${control.minutes}`)) lots.clear();
  // The picture follows the measured values slowly
  const mood = moodAt((Date.now() + scene.ahead) / 1000, state.climate, aims => weather.follow(aims, { leap: !state.updated || calm.matches || !scene.state?.settled, hurry: control.hurry })), { colours, frost } = mood;
  // The page goes on with the colour the picture ends with
  for (const [name, colour] of Object.entries({ sky0: colours.sky0, water1: scene.deep && scene.water ? scene.water[2] : colours.water1, shade: mix(colours.sky0, INK, 0.5) })) root.style.setProperty(`--${name}`, css(colour));
  $('meta[name=theme-color]')?.setAttribute('content', css(colours.sky0));     // the bar of the browser or of the phone continues the sky
  root.classList.toggle('frost', frost > 0);
  scene.update(mood);
  if (calm.matches) {
    scene.tick += 500;      // skip the fade-in of the lights
    scene.portcullis = Math.round(15 * (state.pihole?.blocked ?? 0) / 100);
    scene.paint();
  }
}

/* ---------- Values ---------- */

const watts = value => `${number(value)} W`;

const NOTES = {
  pihole: ({ pihole }) => pihole && `${number(pihole.blocked)} % geblockt`,
  battery: ({ energy }) => known(energy?.soc, v => `${number(v)} % geladen`),
  energy: ({ energy }) => known(energy?.grid, watts),
  portainer: ({ containers: all }) => all && (all.ill ? `${all.ill} von ${all.total} nicht gesund` : all.running < all.total ? `${all.running} von ${all.total} laufen` : `${all.total} Container laufen`),
  mediathek: ({ kinderkino: now }) => now && (now.stage === 'load' ? 'lädt gerade Folgen' : now.stage === 'library' ? 'macht Vorschaubilder' : now.waiting ? `${number(now.waiting)} ${now.waiting > 1 ? 'Folgen stehen' : 'Folge steht'} an` : now.running ? 'arbeitet gerade' : 'nichts steht an'),
  zigbee: ({ low_batteries: low }) => low ? `${low} ${low > 1 ? 'Batterien' : 'Batterie'} schwach` : null,
};

const STATUS = { up: 'online', down: 'offline', away: 'nicht erreichbar' };
/** Runs and can be reached from here, does not run, or cannot be reached from here. */
const status = id => reach?.status(id, served ? state.services?.[id] : undefined);

function showServices() {
  // Also to be seen while another tab is open
  const lost = services.filter(({ id }) => status(id) === 'down').length;
  document.title = lost ? `${title} (${lost} offline)` : title;
  for (const { id, name, info } of services) {
    const now = status(id), text = STATUS[now] ?? '';
    each(`[data-id="${id}"]`, node => Object.keys(STATUS).forEach(type => node.classList.toggle(type, type === now)));
    each(`#places [data-id="${id}"]`, node => { node.title = text ? `${name}: ${text}` : name; });
    const item = $(`li[data-id="${id}"]`), key = item.querySelector('.key');
    key.title = text;
    key.ariaLabel = [key.textContent, text].filter(Boolean).join(', ');
    item.querySelector('.note').textContent = now === 'down' || now === 'away' ? text : NOTES[id]?.(state) || info;
  }
}

function uptime(seconds) {
  const [value, unit] = seconds < 7200 ? [seconds / 60, 'min'] : seconds < 172800 ? [seconds / 3600, 'h'] : [seconds / 86400, 'Tage'];
  return `${number(Math.floor(value))} ${unit}`;
}

/** Time of the last backup, the day only if it was not today. */
function backupTime({ state: result, time }) {
  const when = new Date(time * 1000), today = when.toDateString() === new Date().toDateString();
  return `${result === 'ok' ? '' : 'fehlgeschlagen '}${when.toLocaleString('de-DE', today ? { hour: '2-digit', minute: '2-digit' } : { day: '2-digit', month: '2-digit' })}`;
}

/** Fills a list with names and values, entries without a value are left out. */
const fill = (list, rows) => $(list).replaceChildren(...rows.filter(([, value]) => value != null).map(([name, value, className = '']) =>
  element('div', { className }, element('dt', { textContent: name }), element('dd', { textContent: value }))));

function showValues() {
  const { climate, rooms, energy, host, nas, backup } = state, share = value => known(value, v => `${number(v)} %`);
  const weather = climate && !climate.imagined ? [`${number(climate.temperature, 1)} °C draußen`, `Wind ${number(climate.wind, 1)} m/s`, climate.rain > 0 && (climate.temperature <= FROST ? 'Schnee' : 'Regen')].filter(Boolean) : [];
  $('#weather').replaceChildren(...weather.map(text => element('span', { textContent: text })));

  if (!menu) return;

  fill('#house', [
    ...Object.entries(rooms ?? {}).map(([id, value]) => [names[id] ?? id, known(value, v => `${number(v, 1)} °C`)]),
    ['Netzbezug', known(energy?.grid, watts)],
    ['Akku', share(energy?.soc)],
  ]);
  fill('#host', [
    ['CPU', share(host?.load)],
    ['RAM', share(host?.memory)],
    ['SSD', share(host?.disk)],
    ['NAS', share(nas)],
    ['Laufzeit', known(host?.uptime, uptime)],
    ['Backup', backup && backupTime(backup), backup?.state === 'ok' ? '' : 'alarm'],
  ]);
}

function showTime(now = new Date()) {
  $('#time').textContent = now.toLocaleTimeString('de-DE', { hour: '2-digit', minute: '2-digit' });
  $('#date').textContent = now.toLocaleDateString('de-DE', { weekday: 'long', day: 'numeric', month: 'long' });
}

/** Offers to reload as soon as the server has another version of this page. The mere picture reloads by itself. */
function showUpdate(available) {
  if (!menu) return void (available && location.reload());
  if (available === $('#update').hasChildNodes()) return;
  $('#update').replaceChildren(...available ? [element('div', {},
    element('span', { textContent: 'Neue Version verfügbar' }),
    element('button', { type: 'button', className: 'button', textContent: 'Neu laden', onclick: () => location.reload() }))] : []);
}

/* ---------- Loop ---------- */

const ask = () => load('state').catch(() => null);

let heard = null;
/** All devices follow the clock of the server, so they show the same at the same moment. Only a fresh answer counts, the app keeps one for a while. The one that took the shortest way is the best. */
function setClock({ now, climate }) {
  if (now === heard) return;
  heard = now;
  const ahead = climate?.imagined ? 0 : now * 1000 - Date.now();
  if (ahead > scene.ahead || scene.ahead - ahead > 500) scene.ahead = ahead;
}

function take(answer) {
  state = answer;
  setClock(answer);
  lots.learn(answer.climate);
}

/** `answer` is one that is already on its way. */
async function poll(answer) {
  clearTimeout(poll.timer);
  const next = document.hidden ? null : await (answer ?? ask());
  const outdated = next && next.now - next.updated > FRESH;
  poll.timer = setTimeout(() => poll(), outdated ? RETRY : POLL);
  if (document.hidden) return;
  root.classList.toggle('offline', !next);
  if (next?.updated) take(next);
  else if (!next && (!state.updated || state.climate?.imagined)) take(dream());      // on the road since it was opened
  if (served !== Boolean(next)) served = Boolean(next), reach?.look();
  if (next?.version) showUpdate(next.version !== version);
  if (menu) showServices();
  showValues();
  fit();      // the new texts may need more or less room
}

document.addEventListener('visibilitychange', () => document.hidden || (showTime(), poll()));

showTime();
setInterval(() => showTime(), 1000);
const first = ask();
({ services, rooms: names = {}, place, version, parallax, https } = await load('services'));
const early = await Promise.race([first, new Promise(done => setTimeout(done, PATIENCE))]);
if (early?.updated) take(early);      // so the first picture has the right weather
build();
poll(first);
