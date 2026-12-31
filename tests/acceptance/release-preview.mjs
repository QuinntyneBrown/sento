// Acceptance Test — isolated article host while 005 is unfinished
// Traces to: L2-016.2
// Description: Serve a real rendition and targeted invalid variants on loopback.
import { reviewIllustration } from '../../tools/publication/illustration.mjs';
import { createServer } from 'node:http';
import { readFileSync } from 'node:fs';
import { once } from 'node:events';

const read = file => readFileSync(file, 'utf8');
const article = read('docs/mocks/pages/article/default.html');
const example = article.match(/<h1>What is this feeling[\s\S]+?(?=<figure)/)[0];
export const resize = article.match(/<svg aria-hidden="true" class="art".+?<\/svg>/)[0]
  .replace('aria-hidden="true" class="art"', 'xmlns="http://www.w3.org/2000/svg" width="220" height="165"')
  .replaceAll(/var\(--swatch-(\w+)\)/g, '#$1');
export const crop = resize.replace('0 0 440 330', '0 0 220 165');
const css = read('docs/design-system/tokens/tokens.css') + read('docs/design-system/assets/components.css');

// The source is MIT. Only this synthetic approval narrows use to web resizing
// and requires a specific caption. Never use this fixture as release evidence.
export const grant = {
  id: 'LAND-01', title: 'Landscape', creator: 'Quinntyne Brown',
  source: 'af7164508261c7ea807e9e68867792d02e1d9ff8:docs/mocks/pages/article/default.html',
  license: 'MIT', notice: read('LICENSE'), placement: 'figcaption',
  credit: 'Landscape · Quinntyne Brown · MIT · Resized.',
  renditions: [{
    channel: 'web', edit: 'resize', description: 'Resized for the article',
    credit: 'Landscape · Quinntyne Brown · MIT · Resized.',
    sha256: 'a8aa33a0b25ec5c2e27e086daa33eb131ca9ec332e2e0c7751f1229f916c4ea3'
  }]
};

export async function preview() {
  const server = createServer(({ url }, response) => {
    const svg = ['/crop', '/relabeled'].includes(url) ? crop : resize;
    const result = reviewIllustration(grant, {
      id: 'LAND-01', svg, channel: url === '/print' ? 'print' : 'web',
      edit: url === '/crop' ? 'crop' : 'resize'
    });
    const body = !result.approved
      ? `<p class="warn" role="alert">${result.id} · ${result.reason}</p><a href="/">Use approved resize</a>`
      : url === '/credits' ? result.credits : example + result.figure + '</div>';
    response.setHeader('Content-Type', 'text/html; charset=utf-8');
    response.end(`<!doctype html><html lang="en"><meta name="viewport" content="width=device-width">
      <title>Sento review</title><style>${css}</style><body class="sento">
      <main class="narrow">${body}</main></body></html>`);
  });
  server.listen(0, '127.0.0.1');
  await once(server, 'listening');
  return { origin: 'http://127.0.0.1:' + server.address().port, server };
}
