import { createServer } from 'node:https';
import { randomUUID } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { listen, localTLS } from './loopback.mjs';
import { candidate } from './candidate.mjs';

const resources = {
  Catalogue: '/catalog.json',
  Articles: '/content/v1/body-cues.json',
  'Video delivery': '/content/v1/focus.mp4'
};
const catalog = JSON.parse(readFileSync(new URL('../tests/candidate/catalog.json', import.meta.url)));
const release = catalog.release;
const articles = new Set(catalog.cards.filter(card => card.format === 'article').map(card => card.path));
const videos = new Set(catalog.cards.filter(card => card.format === 'video').map(card => card.path.replace(/\.json$/, '.mp4')));
const names = Object.keys(resources);
const styles = ['tokens/tokens.css', 'assets/components.css'].map(file =>
  readFileSync(new URL('../docs/design-system/' + file, import.meta.url), 'utf8')).join('\n');

async function probe(origin, resource) {
  try {
    const video = resource === 'Video delivery';
    const response = await fetch(origin + resources[resource], {
      redirect: 'error', signal: AbortSignal.timeout(5000),
      headers: video ? { Range: 'bytes=0-31' } : {}
    });
    if (video) {
      const bytes = Buffer.from(await response.arrayBuffer());
      return response.status === 206 && /^bytes 0-31\/\d+$/.test(response.headers.get('content-range')) &&
        bytes.length === 32 && bytes.toString('ascii', 4, 8) === 'ftyp';
    }
    if (!response.ok || !response.headers.get('content-type')?.startsWith('application/json')) return false;
    const data = await response.json();
    if (data.release !== release) return false;
    if (resource === 'Articles') return data.id === 'body-cues' && data.exampleTitle === 'Before a meeting';
    return data.topics && Object.keys(data.topics).length === 5 &&
      Array.isArray(data.cards) && new Set(data.cards.map(card => card.id)).size === data.cards.length && data.cards.some(card => card.path === resources.Articles) &&
      data.cards.every(card => typeof card.title === 'string' && card.title.trim() &&
        /^[a-z0-9-]+$/.test(card.id) && card.path === '/content/v1/' + card.id + '.json');
  } catch { return false; }
}

function observe(edge) {
  const logs = [];
  const metrics = Object.fromEntries(names.map(name => [name, { failures: 0, histogram: [0, 0, 0, 0] }]));
  edge.prependListener('request', (req, res) => {
    const path = req.url.split('?')[0];
    const resource = path === resources.Catalogue ? 'Catalogue' :
      videos.has(path) ? 'Video delivery' :
      articles.has(path) ? 'Articles' : undefined;
    if (!resource) return;
    const start = performance.now();
    res.once('close', () => {
      const ms = Math.round(performance.now() - start);
      const failed = !res.writableFinished || res.statusCode >= 400;
      const metric = metrics[resource];
      if (failed) metric.failures++;
      metric.histogram[ms < 100 ? 0 : ms < 500 ? 1 : ms < 1000 ? 2 : 3]++;
      logs.push({ resource, release, ms, failed });
      if (logs.length > 300) logs.shift();
    });
  });
  return { logs, metrics };
}

export async function startHealth(edge, {
  clock = Date.now, schedule = setInterval, available = () => true,
  notify = () => {}, password = randomUUID()
} = {}) {
  const origin = 'http://127.0.0.1:' + edge.address().port;
  const { logs, metrics } = observe(edge);
  const history = [], pending = [];
  const states = Object.fromEntries(names.map(name => [name, { bad: 0, good: 0 }]));
  function sample(resource, ok, time) {
    const row = states[resource];
    row.good = ok ? row.good + 1 : 0;
    row.bad = ok ? 0 : row.bad + 1;
    if (row.bad === 1) row.first = time;
    if (!row.active && row.bad === 3) {
      row.active = { resource, release, first: row.first, opened: time };
      history.unshift(row.active);
      pending.push({ resource, release, time, state: 'Open' });
    } else if (row.active && row.good === 2) {
      row.active.resolved = time;
      row.active = null;
      pending.push({ resource, release, time, state: 'Resolved' });
    }
  }
  const snapshot = () => structuredClone({ logs, metrics, history, pending, states });
  let delivering = false;
  async function deliver() {
    if (delivering) return;
    delivering = true;
    try {
      while (pending.length) {
        const event = pending[0];
        await notify({ ...event, id: [release, event.resource, event.time, event.state].join('/') });
        pending.shift();
      }
    } catch {
      // Retain the transition for the next tick with the same deduplication key.
    } finally { delivering = false; }
  }
  const timer = schedule(async () => {
    const time = new Date(clock()).toISOString();
    await Promise.all(names.map(async name => sample(name, await probe(origin, name), time)));
    await deliver();
  }, 60000);
  const authorization = 'Basic ' + Buffer.from('operator:' + password).toString('base64');
  const server = createServer(localTLS(), (req, res) => {
    res.setHeader('Cache-Control', 'no-store');
    res.setHeader('Content-Security-Policy', "default-src 'none'; style-src 'unsafe-inline'; frame-ancestors 'none'; form-action 'self'");
    if (req.headers.authorization !== authorization) {
      return res.writeHead(401, { 'WWW-Authenticate': 'Basic realm="Sento operations"' }).end();
    }
    if (req.method !== 'GET' || req.url.split('?')[0] !== '/health') return res.writeHead(404).end();
    const ready = available();
    res.writeHead(ready ? 200 : 503, { 'Content-Type': 'text/html; charset=utf-8' })
      .end(render(ready, states, metrics, history));
  });
  server.on('close', () => clearInterval(timer));
  return { server, authorization, snapshot, url: 'https://' + await listen(server) + '/health' };
}

function render(ready, states, metrics, history) {
  const cards = names.map(name => {
    const { active, bad, good } = states[name];
    const { histogram, failures } = metrics[name];
    const status = active ? (good ? 'Confirming recovery' : 'Unavailable') :
      bad ? bad + ' failed probes' : good ? 'Healthy' : 'Awaiting first probe';
    return `<section class="panel stack"><h2>${name}</h2>
      <strong ${active ? 'class="warn" role="alert"' : 'class="notice" role="status"'}>${status}</strong>
      <p>${failures} failures · ${histogram.reduce((a, b) => a + b)} reads</p>
      <p>Under 100 ms · ${histogram[0]}<br>100–499 ms · ${histogram[1]}<br>
      500–999 ms · ${histogram[2]}<br>1 s or longer · ${histogram[3]}</p></section>`;
  }).join('');
  const entries = history.map(row => `<li><strong>${row.resource} · ${row.resolved ? 'Resolved' : 'Open'}</strong>
    <p>First failure ${row.first}<br>Opened ${row.opened}<br>
    ${row.resolved ? 'Resolved ' + row.resolved : 'Check the delivery origin.'}</p></li>`).join('');
  return `<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width">
    ${ready ? '<meta http-equiv="refresh" content="60">' : ''}
    <title>Delivery health · Sento</title><style>${styles}</style><body class="sento">
    <main class="stack"><span class="tag">Operations · Release ${release}</span><h1>Delivery health</h1>
    ${ready ? `<p>One probe per minute. Times in UTC. Only aggregate traffic is shown.</p>
      <div class="grid">${cards}</div><section class="panel stack"><h2>Incident history</h2>
      ${entries ? '<ol>' + entries + '</ol>' : '<p>No incidents this session.</p>'}</section>`
      : '<p role="alert" class="warn">Health unavailable. Try refreshing this view.</p>'}
    <form action="/health"><button class="primary">${ready ? 'Refresh' : 'Try again'}</button></form>
    </main></body></html>`;
}

if (import.meta.main) {
  const password = process.env.SENTO_OPERATOR_PASSWORD;
  if (!password) throw Error('Set SENTO_OPERATOR_PASSWORD for this loopback session');
  const edge = candidate();
  console.log('Local probe target http://' + await listen(edge));
  const health = await startHealth(edge, { password, notify: event => console.log(JSON.stringify(event)) });
  console.log(health.url);
}
