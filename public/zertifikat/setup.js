// Helps a device to trust the certificate authority of this house. As soon as it does, the page goes on with https.
const PACE = 3000;      // milliseconds between two looks
const $ = selector => document.querySelector(selector);
const { userAgent, maxTouchPoints } = navigator;

/** iPads pretend to be a Mac, but no Mac has a touch screen. */
const device = /iPhone|iPad/.test(userAgent) || /Macintosh/.test(userAgent) && maxTouchPoints > 1 ? 'apple'
  : [['android', /Android/], ['mac', /Macintosh/], ['windows', /Windows/]].find(([, pattern]) => pattern.test(userAgent))?.[0];

const mine = $(`[data-device="${device}"]`);
if (mine) {
  mine.open = true;
  $('#devices').prepend(mine);
}

const home = `https://${location.hostname}/`;

/** An answer only comes if the browser trusts the certificate. */
async function look() {
  clearTimeout(look.timer);
  if (document.hidden) return;
  const trusted = await fetch(`${home}icon.svg`, { mode: 'no-cors', cache: 'no-store' }).then(() => true, () => false);
  if (trusted) location.replace(home);
  else look.timer = setTimeout(look, PACE);
}

if (location.protocol === 'https:') $('#result').textContent = 'Diese Seite ist schon über HTTPS geöffnet.';
else {
  $('#result').textContent = 'Sobald alles eingerichtet ist, geht es hier von selbst weiter.';
  document.addEventListener('visibilitychange', look);
  look();
}
