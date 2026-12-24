// Which services can be reached from this device? The server only knows which of them run, on the road their addresses may lead nowhere.
const PATIENCE = 6000, PACE = { all: 120_000, some: 30_000 };   // milliseconds: for an answer, and until the next look if all or only some have answered

/** Any answer counts, its content stays hidden from this page. Nothing if the browser does not let a page ask: with https only for https. */
const knock = url => location.protocol === 'https:' && url.startsWith('http:') ? null
  : fetch(url, { mode: 'no-cors', credentials: 'omit', cache: 'no-store', signal: AbortSignal.timeout(PATIENCE) }).then(() => true, () => false);

export class Reach {
  answers = {};      // service id -> true, false or nothing

  /** `list` gives [id, url] of everybody worth asking, `changed` is called with every new answer. The first `look()` is up to the page. */
  constructor(list, changed) {
    Object.assign(this, { list, changed });
    for (const type of ['online', 'offline']) addEventListener(type, () => this.look());
    document.addEventListener('visibilitychange', () => document.hidden || this.look());
  }

  async look() {
    clearTimeout(this.timer);
    if (document.hidden) return;
    const round = this.round = {};
    const heard = await Promise.all(this.list().map(async ([id, url]) => {
      const answer = navigator.onLine ? await knock(url) : false;
      if (this.round === round && this.answers[id] !== answer) this.answers[id] = answer, this.changed();
      return answer;
    }));
    if (this.round === round) this.timer = setTimeout(() => this.look(), heard.includes(false) ? PACE.some : PACE.all);
  }

  /** `up` is what the server says, nothing if it does not answer either. */
  status(id, up) {
    return up === false ? 'down' : this.answers[id] ?? up ? 'up' : this.answers[id] === undefined ? null : 'away';
  }
}
