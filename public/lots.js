// What was it like outside at another moment? All devices draw their lots with the weather of that moment, no matter when they are opened.
const LAG = 90;                     // seconds until a measured value counts, by then everybody has heard of it, also those who ask for a visit in advance
const MOST = 300;                   // moments to keep in mind

export class Lots {
  moments = new Map();              // beginning of a minute -> state of the scene
  latest = -Infinity;

  /** `imagine(clock, climate)` gives the state of the scene, `forget()` is called when the past turns out to be another one. */
  constructor(imagine, forget) {
    Object.assign(this, { imagine, forget });
  }

  /** `climate.past` holds rows of the server: when it was measured, then the values in the same order as in `climate`. */
  learn(climate) {
    const { past = [], ...now } = climate ?? {}, last = this.rows?.at(-1)?.[0], news = !this.rows || past.some(([at]) => last === undefined || at > last && at + LAG <= this.latest);
    Object.assign(this, { rows: past, now: climate && now });
    if (news) this.clear();
  }

  climate(clock) {
    const { rows, now } = this;
    if (!rows?.length) return now;
    const [, ...values] = rows.findLast(([at]) => at <= clock - LAG) ?? rows[0];
    return Object.fromEntries(Object.keys(now).map((name, i) => [name, values[i]]));
  }

  /** State of the scene in this minute. */
  recall(clock) {
    const { moments } = this, minute = Math.floor(clock / 60) * 60;
    if (!moments.has(minute)) {
      if (moments.size >= MOST) moments.clear();
      moments.set(minute, this.imagine(minute, this.climate(minute)));
      this.latest = Math.max(this.latest, minute);
    }
    return moments.get(minute);
  }

  clear() {
    this.moments.clear();
    this.latest = -Infinity;
    this.forget();
  }
}
