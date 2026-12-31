import { readFileSync } from 'node:fs';

const read = path => readFileSync(new URL('../../' + path, import.meta.url), 'utf8');
const article = read('docs/mocks/pages/article/default.html');
export const resize = article.match(/<svg aria-hidden="true" class="art".+?<\/svg>/)[0]
  .replace('aria-hidden="true" class="art"', 'xmlns="http://www.w3.org/2000/svg" width="220" height="165"')
  .replaceAll(/var\(--swatch-(\w+)\)/g, '#$1');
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
