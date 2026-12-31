// Acceptance Test — isolated rendition fault host
// Traces to: L2-016.2
// Description: Serve a real rendition and targeted invalid variants on loopback.
import { reviewIllustration } from '../../tools/publication/illustration.mjs';
import { createServer } from 'node:http';
import { readFileSync } from 'node:fs';
import { once } from 'node:events';

import { resize, grant } from '../candidate/illustration.mjs';
export { resize, grant };

const read = file => readFileSync(file, 'utf8');
const article = read('docs/mocks/pages/article/default.html');
const example = article.match(/<h1>What is this feeling[\s\S]+?(?=<figure)/)[0];
export const crop = resize.replace('0 0 440 330', '0 0 220 165');
const css = read('docs/design-system/tokens/tokens.css') + read('docs/design-system/assets/components.css');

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
