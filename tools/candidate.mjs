import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { extname } from 'node:path';

const assets = new Map([
  ['/plans/chooser.js', 'app/plans/chooser.js'],
  ['/plans', 'app/index.html'],
  ['/plans/storage.js', 'app/plans/storage.js'],
  ['/plans/editor.js', 'app/plans/editor.js'],
  ['/plans/disclosure.js', 'app/plans/disclosure.js'],
  ['/explore', 'app/library/index.html'],
  ['/library/browse.js', 'app/library/browse.js'],
  ['/library/cards.css', 'app/library/cards.css'],
  ['/tokens.css', 'docs/design-system/tokens/tokens.css'],
  ['/lockup.svg', 'docs/assets/sento/lockup.svg'],
  ['/components.css', 'docs/design-system/assets/components.css'],
  ['/reader.css', 'app/reader.css'],
  ['/exercise/practice.js', 'app/exercise/practice.js'],
  ['/reader.js', 'app/reader.js'],
  ['/catalog.json', 'tests/candidate/catalog.json']
]);
const types = { '.json': 'application/json', '.css': 'text/css', '.js': 'text/javascript',
  '.html': 'text/html', '.svg': 'image/svg+xml' };

export function candidate({ videoFixture = false, discoveryFixture } = {}) {
  return createServer(async (request, response) => {
    const path = request.url.split('?')[0];
    if (discoveryFixture && path === '/catalog.json') {
      return response.writeHead(200, { 'Content-Type': 'application/json' }).end(JSON.stringify(discoveryFixture.catalogue));
    }
    if (discoveryFixture?.destinations.has(path)) {
      const title = discoveryFixture.destinations.get(path);
      return response.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' }).end(
        `<!doctype html><meta name="viewport" content="width=device-width"><link rel="stylesheet" href="/tokens.css">
        <link rel="stylesheet" href="/components.css"><body class="sento"><main><h1>${title}</h1></main>`);
    }
    if (videoFixture && path === '/video/ended') {
      return response.writeHead(200, { 'Content-Type': 'text/html' }).end(
        '<main><a href="/exercise/body-scan/">Try Body scan</a></main>');
    }
    let file = assets.get(path);
    if (videoFixture && path === '/guided-preview') file = 'tests/candidate/guided-preview.html';
    if (!file && /^\/(lesson|exercise)\/[^/]+\/?$/.test(path)) file = 'app/index.html';
    if (!file && /^\/content\/[a-z0-9-]+\/[a-z0-9-]+\.json$/.test(path)) file = 'tests/candidate' + path;
    try {
      if (file) {
        const body = await readFile(new URL('../' + file, import.meta.url));
        response.writeHead(200, { 'Content-Type': types[extname(file)], 'Cache-Control': 'no-store' });
        return response.end(body);
      }
    } catch (error) {
      if (error.code !== 'ENOENT') return response.writeHead(500).end();
    }
    response.writeHead(404).end();
  });
}

if (import.meta.main) {
  candidate().listen(4322, '127.0.0.1', () => console.log('http://127.0.0.1:4322/lesson/body-cues'));
}
