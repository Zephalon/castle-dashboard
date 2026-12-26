// A small menu to set time, season and weather by hand. It only changes the picture on this device: measured values and services stay real,
// and after loading the page again everything is as it is outside.
import { usual } from './mountains.js';

const SEASONS = { today: ['heute'], spring: ['Frühling', 3, 14], summer: ['Sommer', 6, 12], autumn: ['Herbst', 9, 22], halloween: ['Halloween', 9, 31], winter: ['Winter', 0, 20], christmas: ['Weihnachten', 11, 20], eve: ['Silvester', 11, 31, [23, 59, 40]] };   // month, day, and the time from which it is played
const WEATHERS = {
  outside: ['wie draußen'],
  sun: ['Sonne', { rain: 0, humidity: 55, wind: 2.5, cover: 0 }],
  clouds: ['Wolken', { rain: 0, humidity: 75, wind: 4, cover: 0.85 }],
  rain: ['Regen', { rain: 2, humidity: 90, wind: 4, cover: 0.9 }],
  thunder: ['Gewitter', { rain: 6, humidity: 88, wind: 8, cover: 1, least: 14 }],
  fog: ['Nebel', { rain: 0, humidity: 99, wind: 1, cover: 0.8 }],
  snow: ['Schnee', { rain: 1.5, humidity: 88, wind: 2.5, cover: 0.8, most: -3 }],
  gale: ['Sturm', { rain: 0, humidity: 70, wind: 12, cover: 0.5 }],
};
const SLOW = 100;        // milliseconds between two pictures while the slider moves

/** Weather of the given name (see WEATHERS), the temperature is moved to where it can happen. */
export function conditions(name, temperature) {
  const { least = -Infinity, most = Infinity, ...weather } = WEATHERS[name][1] ?? {};
  return { ...weather, temperature: Math.min(most, Math.max(least, temperature)) };
}

const clock = date => date.toLocaleTimeString('de-DE', { hour: '2-digit', minute: '2-digit' });

export class Control {
  constructor() {
    Object.assign(this, { minutes: null, season: 'today', weather: 'outside', changed: -Infinity });
  }

  get active() {
    return this.minutes !== null || this.season !== 'today' || this.weather !== 'outside';
  }

  /** What is set by hand, in words. */
  get summary() {
    return [this.season !== 'today' && SEASONS[this.season][0], this.weather !== 'outside' && WEATHERS[this.weather][0], this.minutes !== null && `${clock(this.now())} Uhr`].filter(Boolean).join(', ');
  }

  /** Shortly after a change the picture follows quickly. */
  get hurry() {
    return performance.now() - this.changed < 15_000;
  }

  /** Date and time of the picture. */
  now(real = new Date()) {
    const now = new Date(real), [, month, day, from] = SEASONS[this.season];
    if (month !== undefined) now.setMonth(month, day);
    if (from && this.minutes === null) return new Date(now.setHours(...from, 0) + performance.now() - this.began);
    if (this.minutes !== null) now.setHours(Math.floor(this.minutes / 60), this.minutes % 60);
    return now;
  }

  climate(real, now) {
    if (this.season === 'today' && this.weather === 'outside') return real;
    const temperature = this.season === 'today' ? real?.temperature ?? usual(now) : usual(now);
    return { ...real, ...this.weather !== 'outside' && { rained: null }, ...conditions(this.weather, temperature) };
  }

  /** Builds the menu into `box`, `button` opens it, `show` is called after every change. */
  mount(box, button, element, show) {
    let waiting;
    const change = values => {
      Object.assign(this, values, { changed: performance.now() });
      refresh();
      waiting ??= setTimeout(() => (waiting = null, show()), SLOW);
    };
    const slider = element('input', { type: 'range', min: 0, max: 1430, step: 10, id: 'clock', oninput: () => change({ minutes: +slider.value }) }), output = element('output', { htmlFor: 'clock' });
    const choice = (title, name, entries) => element('fieldset', { style: `--columns: ${Object.keys(entries).length / 2}` }, element('legend', { textContent: title }), ...Object.entries(entries).map(([value, [text]]) =>
      element('label', {}, element('input', { type: 'radio', name, value, onchange: () => change({ [name]: value, ...SEASONS[value]?.[3] && { minutes: null, began: performance.now() } }) }), element('span', { textContent: text }))));
    const back = element('button', { type: 'button', className: 'button', textContent: 'Zurück zu jetzt', onclick: () => change({ minutes: null, season: 'today', weather: 'outside' }) });
    const refresh = () => {
      const now = this.now();
      slider.value = now.getHours() * 60 + now.getMinutes();
      output.textContent = clock(now);
      slider.setAttribute('aria-valuetext', output.textContent);
      box.querySelectorAll('[type=radio]').forEach(input => { input.checked = input.value === this[input.name]; });
      back.disabled = !this.active;
      button.classList.toggle('on', this.active);
      button.title = this.active ? `Eingestellt: ${this.summary}` : '';
      button.setAttribute('aria-label', this.active ? `Bild einstellen, eingestellt: ${this.summary}` : 'Bild einstellen');
    };
    box.replaceChildren(element('form', { onsubmit: event => event.preventDefault() },
      element('div', {}, element('div', { className: 'row' }, element('label', { htmlFor: 'clock', textContent: 'Uhrzeit' }), output), slider),
      choice('Jahreszeit', 'season', SEASONS), choice('Wetter', 'weather', WEATHERS), back));
    box.addEventListener('toggle', ({ newState }) => (refresh(), newState === 'open' && scrollTo({ top: 0, behavior: 'smooth' })));   // the picture has to be in view
    refresh();
  }
}
