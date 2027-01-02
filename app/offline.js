// Keep the plan views for review without a connection. Learner records stay in IndexedDB.
// Pages register this worker once there is saved work and drop it with that work.
const name = 'sento-offline';
const shells = ['/', '/plans', '/offline'];
const assets = ['/tokens.css', '/components.css', '/reader.css', '/app-brand.svg', '/header.js', '/unsupported.js',
  '/home.js', '/reader.js', '/library/watch.css', '/view.js', '/player.js', '/guides.js', '/sequences.mjs', '/exercise/practice.js',
  '/plans/chooser.js', '/plans/disclosure.js', '/plans/editor.js', '/plans/storage.js'];

// Replace the copy as a set, so its files always belong together. Plans name their exercises
// from the published files, so those come too.
async function keep() {
  // The server sends its service pages only to requests that accept HTML.
  const ask = path => new Request(path, { cache: 'reload', headers: { accept: 'text/html, */*' } });
  const { cards } = await (await fetch(ask('/catalog.json'))).json();
  const exercises = cards.filter(card => card.format === 'exercise').map(card => card.path);
  const cache = await caches.open(name);
  await cache.addAll([...shells, ...assets, '/catalog.json', ...exercises].map(ask));
}

async function kept(path) {
  const cache = await caches.open(name);
  return await cache.match(path) ?? Response.error();
}

self.addEventListener('install', event => event.waitUntil(keep()));

self.addEventListener('fetch', event => {
  const { request } = event;
  const { origin, pathname } = new URL(request.url);
  if (origin !== location.origin || request.method !== 'GET') return;
  const page = request.mode === 'navigate';
  // With a connection every request goes to the server. Opening the plan list renews the copy.
  if (navigator.onLine) {
    if (page && pathname === '/plans') event.waitUntil(keep().catch(() => {}));
  } else if (page) {
    event.respondWith(kept(shells.includes(pathname) ? pathname : '/offline'));
  } else if (assets.includes(pathname)) {
    event.respondWith(kept(pathname));
  } else if (pathname === '/catalog.json' || pathname.startsWith('/content/')) {
    // Other views report their own interrupted reads, so only the plan views use the kept ones.
    event.respondWith(self.clients.get(event.clientId).then(client =>
      client && new URL(client.url).pathname === '/plans' ? kept(pathname) : Response.error()));
  }
});
