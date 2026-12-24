// Lets the weather change slowly. Measured values jump every few minutes, the picture follows them within a minute or two.
const TAKES = { cover: 120, rain: 90, flakes: 60, mist: 120, thunder: 60, rainbow: 45, wind: 90 };   // seconds from one end to the other
const REACH = { wind: 10 };             // everything else goes from 0 to 1
const HURRY = 12;                       // times faster after a change by hand

export class Weather {
  constructor() {
    this.shown = null;
    this.time = 0;
  }

  /** `goal` holds the values the picture should get to, `leap` shows them at once. */
  follow(goal, { leap = false, hurry = false } = {}) {
    const now = performance.now() / 1000, passed = now - this.time;
    this.time = now;
    if (leap || !this.shown || passed > 60) return this.shown = { ...goal };
    for (const name of Object.keys(goal)) {
      const most = passed * (REACH[name] ?? 1) / TAKES[name] * (hurry ? HURRY : 1), way = goal[name] - this.shown[name];
      this.shown[name] = Math.abs(way) <= most ? goal[name] : this.shown[name] + Math.sign(way) * most;
    }
    return this.shown;
  }
}
