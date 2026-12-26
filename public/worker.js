// Service worker: keeps the whole page on this device, so that it also opens where the server is out of reach. Browsers want https for that, source.js starts it.
const NAME = 'castle ', SEAL = '/api/services', LEFT_OUT = /\.apk$/;
const PATIENCE = { answer: 2_000, update: 10_000, file: 30_000 };      // milliseconds: on the road questions may get lost without any answer

const pages = new Map();      // open page -> the store it is made of, null for the server. All parts of a page have to be of the same version
let filling = null;

async function ask(path, patience, cache = 'no-store') {
  const answer = await fetch(path, { cache, signal: AbortSignal.timeout(patience) });
  if (!answer.ok) throw new Error(`${path}: ${answer.status}`);
  return answer;
}

/** Version and checksums of what the server has right now. */
const offer = async patience => (await ask('/api/files', patience)).json();

const stores = async () => (await caches.keys()).filter(name => name.startsWith(NAME));
const look = (name, path) => caches.match(path, { cacheName: name });

/** The latest store that is complete. */
async function latest() {
  for (const name of (await stores()).reverse()) if (await look(name, SEAL)) return name;
  return null;
}

/** Collects one version and returns the name of its store, only changed files travel. The list of services goes in last and seals it. */
async function fill({ version, files }) {
  const name = NAME + version, last = await latest();
  if (last === name) return name;
  await caches.delete(name);      // left halfway
  const store = await caches.open(name);
  await Promise.all(Object.entries(files).filter(([file]) => !LEFT_OUT.test(file)).map(async ([file, checksum]) => {
    const path = `/${file}`, fits = answer => answer?.headers.get('ETag')?.includes(checksum.slice(0, 16));
    const kept = last && await look(last, path), answer = fits(kept) ? kept : await ask(path, PATIENCE.file, 'no-cache');
    if (!fits(answer)) throw new Error(`${path} has changed meanwhile`);
    await store.put(path, answer);
  }));
  const services = await ask(SEAL, PATIENCE.file);
  if ((await services.clone().json()).version !== version) throw new Error('The version has changed meanwhile');
  await store.put(SEAL, services);
  // The one before stays for pages that are still open
  for (const old of await stores()) if (old !== name && old !== last) await caches.delete(old);
  return name;
}

const update = wanted => filling ??= fill(wanted).finally(() => { filling = null; });

/** A new page: at home always the version of the server, elsewhere the one that was kept. */
async function open(event) {
  const last = await latest(), wanted = await offer(PATIENCE.answer).catch(() => null);
  let name = last;
  if (wanted?.version) {
    const updated = update(wanted).catch(() => null);
    event.waitUntil(updated);
    // Without a good store everything comes from the server, as if there was no worker
    name = last && await Promise.race([updated, new Promise(done => setTimeout(done, PATIENCE.update, null))]);
  }
  pages.set(event.resultingClientId, name);
  return part(event, event.resultingClientId);
}

async function part({ request }, page) {
  const { pathname } = new URL(request.url), name = pages.has(page) ? pages.get(page) : await latest();
  return name && await look(name, pathname.replace(/\/$/, '/index.html')) || fetch(request);
}

addEventListener('install', event => {
  skipWaiting();
  event.waitUntil(offer(PATIENCE.file).then(update));
});
addEventListener('activate', event => event.waitUntil(clients.claim()));
addEventListener('fetch', event => {
  const { request, clientId } = event, { origin, pathname } = new URL(request.url);
  if (request.method !== 'GET' || origin !== location.origin || pathname.startsWith('/api/') && pathname !== SEAL) return;
  const answer = request.mode === 'navigate' ? open(event) : part(event, clientId);
  event.respondWith(answer.catch(() => fetch(request)));
});
