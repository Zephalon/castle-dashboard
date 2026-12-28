// Where the values come from. The Android app brings its own version of this file, see castle-apps/schloss/web/source.js.
const PATIENCE = 6_000;      // milliseconds: on the road a question may get lost without any answer

export const load = async path => (await fetch(`/api/${path}`, { signal: AbortSignal.timeout(PATIENCE) })).json();

// Keeps the page on this device, see worker.js. Without https the browser does not offer that
navigator.serviceWorker?.register('/worker.js').catch(error => console.warn(`This page will not open on the road: ${error.message}`));
