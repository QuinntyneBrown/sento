import { createServer as secureServer } from 'node:https';
import { localTLS, redirectTo } from './loopback.mjs';
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { extname } from 'node:path';

import { reviewIllustration } from './publication/illustration.mjs';
import { grant, resize } from '../tests/candidate/illustration.mjs';

const previewPauseCover = '/assets/pause-cover.svg';
const previewIllustration = '/preview/landscape.svg';
const videos = { focus: 'Feelings in focus', pause: 'A moment to pause' };

const videoCredits = id => `<div class="panel stack">
    <h2>${videos[id]}</h2>
    <p>Landscape illustration and lesson excerpt · Sento design project</p>
    <p>The player uses an original poster. Audio, description and timed captions will be reviewed together before release.</p>
    <p>Interface icons · Lucide contributors, ISC license.</p>
  </div>
  <div class="row">
    <a class="primary" href="/lesson/${id}?release=v1">Back to lesson<svg aria-hidden="true"
      width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"
      stroke-linecap="round" stroke-linejoin="round"><path d="M5 12h14"/><path d="m12 5 7 7-7 7"/></svg></a>
  </div>`;

const explore = '<a class="primary" href="/explore">Explore lessons</a>';
const plans = '<a class="primary" href="/plans">My plans</a>';

const views = {
  missing: [404, 'Page not found', 'The address may have changed. Find a lesson in the library.', explore],
  error: [500, 'Sento couldn’t respond', 'Try again in a moment. Your browser still holds your saved plans.', explore],
  forbidden: [403, 'Access restricted', 'Only maintainers can open this area. Ask the release owner for access.', explore],
  maintenance: [503, 'Lessons are being updated', 'Try again shortly or review a saved plan.', plans],
  offline: [200, 'You’re offline', 'Reconnect to open lessons. You can still review plans saved in this browser.', plans],
  unsupported: [200, 'This browser needs an update',
    'Open Sento in a current browser to use captions and local plans.', explore],
};

// Static pages share the learner header without the lesson reader.
const staticPage = (html, title, content) => html
  .replace('<title>Loading lesson · Sento</title>', `<title>${title} · Sento</title>`)
  .replace('<script type="module" src="/reader.js"></script>', '')
  .replace('</main>', () => content + '</main>');

// These pages belong to no section. The approved views show Home as active, so none is announced as current.
const unplaced = html => html.replace('<main class="narrow"', '<main')
  .replace('<a href="/">Home</a>', '<a class="active" href="/">Home</a>');

// The personal library plays YouTube videos in place. Nothing else may be framed or drawn from elsewhere.
const policy = library => "default-src 'self'; script-src 'self'; object-src 'none'; base-uri 'none'; frame-ancestors 'none'; form-action 'self'" +
  (library ? "; frame-src https://www.youtube-nocookie.com; img-src 'self' https://i.ytimg.com" : '');

const escape = value => String(value).replace(/[&<>"]/g, mark => `&#${mark.charCodeAt()};`);

// Home opens the library with a few videos to watch.
function featured({ release, cards, featured = [] }) {
  const videos = featured.map(id => cards.find(card => card.id === id)).filter(Boolean);
  return `<section class="stack featured" aria-labelledby="watch">
      <div class="row between">
        <h2 id="watch">Watch an expert</h2>
        <a class="quiet" href="/explore?format=video">See all ${cards.filter(card => card.format === 'video').length} videos</a>
      </div>
      <div class="grid">${videos.map(card => `
        <a class="card" data-topic="${escape(card.topics[0])}" href="/lesson/${escape(card.id)}?release=${escape(release)}">
          <span class="watch-thumb"><img alt="" loading="lazy" referrerpolicy="no-referrer" src="https://i.ytimg.com/vi/${escape(card.youtube)}/mqdefault.jpg"></span>
          <h3>${escape(card.title)}</h3>
          <span class="byline">${escape(card.speaker)} · ${card.minutes} min</span>
        </a>`).join('')}
      </div>
    </section>`;
}

// People get a way back. Missing data and media stay empty.
async function sendService(request, response, name) {
  const [status, title, message, action] = views[name];
  if (name === 'maintenance') response.setHeader('Retry-After', '300');
  if (request.method !== 'GET' || !request.headers.accept?.includes('text/html')) {
    return response.writeHead(status).end();
  }
  const shell = await readFile(new URL('../app/index.html', import.meta.url), 'utf8').catch(() => '');
  if (!shell) return response.writeHead(status).end();
  const content = `<h1>${title}</h1>
  <p>${message}</p>
  ${action}
  <a class="outline" href="/">Return home</a>`;
  return response.writeHead(status, { 'Content-Type': types['.html'], 'Cache-Control': 'no-store' })
    .end(unplaced(staticPage(shell, title, content)));
}

const assets = new Map([
  ['/', 'app/home.html'],
  ['/header.js', 'app/header.js'],
  ['/unsupported.js', 'app/unsupported.js'],
  ['/home.js', 'app/home.js'],
  ['/view.js', 'app/view.js'],
  ['/sequences.mjs', 'app/sequences.mjs'],
  ['/plans/chooser.js', 'app/plans/chooser.js'],
  ['/guides.js', 'app/guides.js'],
  ['/plans', 'app/index.html'],
  ['/plans/storage.js', 'app/plans/storage.js'],
  ['/offline.js', 'app/offline.js'],
  ['/plans/editor.js', 'app/plans/editor.js'],
  ['/plans/disclosure.js', 'app/plans/disclosure.js'],
  ['/explore', 'app/library/index.html'],
  ['/library/browse.js', 'app/library/browse.js'],
  ['/library/cards.css', 'app/library/cards.css'],
  ['/tokens.css', 'docs/design-system/tokens/tokens.css'],
  ['/app-brand.svg', 'app/brand.svg'],
  ['/lockup.svg', 'docs/assets/sento/lockup.svg'],
  ['/components.css', 'docs/design-system/assets/components.css'],
  ['/reader.css', 'app/reader.css'],
  ['/exercise/practice.js', 'app/exercise/practice.js'],
  ['/player.js', 'app/player.js'],
  ['/reader.js', 'app/reader.js'],
  ['/watch.js', 'app/watch.js'],
  ['/library/watch.css', 'docs/design-system/assets/watch.css'],
  ['/catalog.json', 'tests/candidate/catalog.json']
]);
const types = { '.mjs': 'text/javascript', '.mp4': 'video/mp4', '.vtt': 'text/vtt', '.png': 'image/png',
  '.json': 'application/json', '.css': 'text/css', '.js': 'text/javascript',
  '.html': 'text/html', '.svg': 'image/svg+xml' };

// The candidate clips fit in memory. Serve one byte range per media request.
function sendClip(request, response, bytes) {
  const size = bytes.length;
  response.setHeader('Accept-Ranges', 'bytes');
  const range = request.headers.range;
  if (request.method === 'GET' && range) {
    const match = /^bytes=(\d*)-(\d*)$/.exec(range);
    if (match && (match[1] || match[2])) {
      const start = match[1] ? Number(match[1]) : Math.max(0, size - Number(match[2]));
      const end = match[1] && match[2] ? Math.min(size - 1, Number(match[2])) : size - 1;
      if (start > end) return response.writeHead(416, { 'Content-Range': 'bytes */' + size }).end();
      response.statusCode = 206;
      response.setHeader('Content-Range', `bytes ${start}-${end}/${size}`);
      bytes = bytes.subarray(start, end + 1);
    }
  }
  response.setHeader('Content-Length', bytes.length);
  response.end(bytes);
}

export function candidate({ secure = false, library = false, preview = !library, videoFixture = false, discoveryFixture,
  maintenance = false, read = readFile } = {}) {
  const art = preview && reviewIllustration(grant, {
    id: 'LAND-01', channel: 'web', edit: 'resize', svg: resize
  }, { imagePath: previewIllustration, lesson: 'What is this feeling?' });
  if (preview && !art.approved) throw new Error(art.id + ': ' + art.reason);
  const serve = secure ? handler => secureServer(localTLS(), handler) : createServer;
  return serve(async (request, response) => {
    if (secure) {
      response.setHeader('Strict-Transport-Security', 'max-age=31536000');
    }
    if (secure || library) {
      response.setHeader('Content-Security-Policy', policy(library));
      response.setHeader('X-Content-Type-Options', 'nosniff');
    }
    if (!['GET', 'HEAD'].includes(request.method)) return response.writeHead(401).end();
    const path = request.url.split('?')[0];
    // Operator tools keep their own origins, so nothing here can open them.
    if (/^\/(health|review)\/?$/.test(path)) return sendService(request, response, 'forbidden');
    if (path === '/unsupported') return sendService(request, response, 'unsupported');
    // The offline worker keeps this page and shows it when a page can't be fetched.
    if (path === '/offline') return sendService(request, response, 'offline');
    // A lesson update leaves home and saved plans open.
    if (maintenance && !extname(path) && /^\/(explore|guides|lesson|exercise)(\/|$)/.test(path)) {
      return sendService(request, response, 'maintenance');
    }
    if (preview && path === previewIllustration) {
      return response.writeHead(200, { 'Content-Type': 'image/svg+xml', 'Cache-Control': 'no-store' }).end(resize);
    }
    // The design reference is for local review. It ships with no learner release, and the app starts without it.
    if (preview && /^\/reference(?:\.css|\/|$)/.test(path)) {
      const reference = await import('./reference.mjs').catch(() => null);
      const shell = await readFile(new URL('../app/index.html', import.meta.url), 'utf8').catch(() => null);
      if (!reference || !shell) return sendService(request, response, 'error');
      const { references, referenceStyles } = reference;
      if (path === '/reference.css') {
        return response.writeHead(200, { 'Content-Type': types['.css'], 'Cache-Control': 'no-store' }).end(referenceStyles);
      }
      if (Object.hasOwn(references, path)) {
        const [title, content] = references[path];
        return response.writeHead(200, { 'Content-Type': types['.html'], 'Cache-Control': 'no-store' })
          .end(unplaced(staticPage(shell, title, content))
            .replace('</head>', '  <link rel="stylesheet" href="/reference.css">\n</head>'));
      }
    }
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
    let file = preview && path === previewPauseCover ? 'app/pause-cover.svg' : assets.get(path);
    if (preview && path === '/credits') file = 'app/index.html';
    if (/^\/guides(\/[a-z0-9-]+){0,2}\/?$/.test(path)) file = 'app/index.html';
    if (!file && /^\/(lesson|exercise)\/[^/]+\/?$/.test(path)) file = 'app/index.html';
    if (!file && /^\/content\/[a-z0-9-]+\/[a-z0-9-]+\.(json|transcript\.json|mp4|vtt|png)$/.test(path)) file = (library ? '' : 'tests/candidate/') + path.slice(1);
    if (library && path === '/catalog.json') file = 'content/catalog.json';
    try {
      if (file) {
        const body = await read(new URL('../' + file, import.meta.url));
        response.setHeader('Content-Type', types[extname(file)]);
        response.setHeader('Cache-Control', 'no-store');
        if (extname(file) === '.mp4') return sendClip(request, response, body);
        if (preview && path === '/credits') {
          const lesson = new URLSearchParams(request.url.split('?')[1]).get('lesson') ?? '';
          const html = staticPage(body.toString(), 'Media credits', '<span class="tag">Lesson details</span>' +
            art.credits + videoCredits(Object.hasOwn(videos, lesson) ? lesson : 'focus'));
          return response.end(html);
        }
        if (preview && extname(file) === '.html') {
          const figure = /^\/lesson\/body-cues\/?$/.test(path)
            ? `<template id="local-art">${art.figure}</template>` : '';
          const html = body.toString().replace('<video class=', '<video data-pause-cover="' + previewPauseCover + '" class=');
          return response.end(html.replace('<main ', () => figure + '<main '));
        }
        if (library && path === '/') {
          const catalog = await read(new URL('../content/catalog.json', import.meta.url)).then(JSON.parse, () => null);
          if (catalog) {
            const minutes = id => catalog.cards.find(card => card.id === id)?.minutes;
            // The first guided plan gives the Learn card its time, as on the design.
            const plan = catalog.guides[0]?.steps.reduce((sum, step) => sum + (minutes(step.resource) ?? 0), 0);
            return response.end(body.toString()
              .replace('</head>', '  <link rel="stylesheet" href="/library/watch.css">\n</head>')
              .replace('Read · 4 min', `Read · ${minutes('body-cues') ?? 4} min`)
              .replace('Learn · 24 min', `Learn · ${plan || 24} min`)
              .replace('Practice · 3 min', `Practice · ${minutes('body-scan') ?? 3} min`)
              .replace('</main>', () => featured(catalog) + '</main>'));
          }
        }
        return response.end(body);
      }
    } catch (error) {
      if (error.code !== 'ENOENT') return sendService(request, response, 'error');
    }
    sendService(request, response, 'missing');
  });
}

if (import.meta.main) {
  const ephemeral = process.argv.includes('--ephemeral');
  console.log(await redirectTo(candidate({ secure: true, library: process.argv.includes('--library'), maintenance: process.argv.includes('--maintenance') }), ephemeral ? 0 : 4322, ephemeral ? 0 : 4323));
}
