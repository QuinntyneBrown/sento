import { createServer } from 'node:https';
import { randomUUID } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { listen, localTLS } from './loopback.mjs';
import { candidate } from './candidate.mjs';
import { operatorLoading, operatorLoadingPolicy } from './operator-loading.mjs';
import { interrupted, operatorPage, outcome, refused, scriptPolicy } from './operator-page.mjs';

const resources = {
  Catalogue: '/catalog.json',
  Articles: '/content/v1/body-cues.json',
  'Video delivery': '/content/v1/focus.mp4'
};
const catalog = JSON.parse(readFileSync(new URL('../tests/candidate/catalog.json', import.meta.url)));
const articles = new Set(catalog.cards.filter(card => card.format === 'article').map(card => card.path));
const videos = new Set(catalog.cards.filter(card => card.format === 'video').map(card => card.path.replace(/\.json$/, '.mp4')));
const names = Object.keys(resources);

async function probe(origin, resource, release, timeout) {
  try {
    const video = resource === 'Video delivery';
    const response = await fetch(origin + resources[resource], {
      redirect: 'error', signal: AbortSignal.timeout(timeout),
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
  } catch (error) { return error.name === 'TimeoutError' ? 'timeout' : false; }
}

function observe(edge, release, latency) {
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
      const ms = Math.round(latency(resource, performance.now() - start));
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
  notify = () => {}, password = randomUUID(),
  // A rehearsal can name its release, shorten the timeout and supply repeatable latencies.
  release = catalog.release, timeout = 5000, latency = (resource, ms) => ms
} = {}) {
  const origin = 'http://127.0.0.1:' + edge.address().port;
  const { logs, metrics } = observe(edge, release, latency);
  const history = [], pending = [];
  const states = Object.fromEntries(names.map(name => [name, { bad: 0, good: 0 }]));
  function sample(resource, result, ms, time) {
    const ok = result === true;
    const row = states[resource];
    row.latest = ok ? Math.round(latency(resource, ms)) + ' ms' : result === 'timeout' ? 'Timeout' : 'Failed';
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
    await Promise.all(names.map(async name => {
      const start = performance.now();
      sample(name, await probe(origin, name, release, timeout), performance.now() - start, time);
    }));
    await deliver();
  }, 60000);
  const authorization = 'Basic ' + Buffer.from('operator:' + password).toString('base64');
  const server = createServer(localTLS(), (req, res) => {
    res.setHeader('Cache-Control', 'no-store');
    const policy = "default-src 'none'; style-src 'unsafe-inline'; frame-ancestors 'none'; form-action 'self'";
    res.setHeader('Content-Security-Policy', policy + '; ' + scriptPolicy());
    const isHealth = req.method === 'GET' && req.url.split('?')[0] === '/health';
    if (req.headers.authorization !== authorization) {
      res.writeHead(401, { 'WWW-Authenticate': 'Basic realm="Sento operations"',
        'Content-Type': 'text/html; charset=utf-8' });
      return res.end(isHealth ? refused(origin) : '');
    }
    if (!isHealth) return res.writeHead(404).end();
    res.setHeader('Content-Security-Policy', policy + '; ' + operatorLoadingPolicy);
    const ready = available();
    res.writeHead(ready ? 200 : 503, { 'Content-Type': 'text/html; charset=utf-8' })
      .end(render(ready, { origin, release, now: clock(), logs, states, metrics, history }));
  });
  server.on('close', () => clearInterval(timer));
  return { server, authorization, snapshot, url: 'https://' + await listen(server) + '/health' };
}

const clockTime = time => time.slice(11, 16);

// Name the day only when it isn't today, so an old incident can't look current.
function moment(time, now) {
  const today = time.slice(0, 10) === new Date(now).toISOString().slice(0, 10);
  return (today ? '' : time.slice(0, 10) + ' ') + clockTime(time);
}

function condition({ active, bad, good }, recovered) {
  if (active) {
    return outcome('warn', 'alert', good ? 'Confirming recovery' : `Unavailable · ${bad} failed probes`, 'alert');
  }
  if (bad) return outcome('notice', 'alert', bad + (bad === 1 ? ' failed probe' : ' failed probes'), 'status');
  if (!good) return '<div class="notice" role="status">Awaiting first probe</div>';
  return recovered && good === 2 ? '<div class="notice" role="status">Healthy · Two successful probes</div>'
    : outcome('notice', 'check', 'Healthy', 'status');
}

function incident(row, now) {
  const parts = row.resolved
    ? [`${moment(row.resolved, now)} UTC`, row.resource, 'Resolved after two healthy probes',
      'First failure ' + moment(row.first, now)]
    : [`${moment(row.opened, now)} UTC`, row.resource, 'Open', 'First failure ' + moment(row.first, now),
      row.resource === 'Video delivery' ? 'Check media origin' : 'Check delivery origin'];
  // The visible line stays one run of text. The dated times follow it for screen readers and scripts.
  const dated = [['Opened', row.opened], ['First failure', row.first], ['Resolved', row.resolved]].filter(([, time]) => time)
    .map(([label, time]) => ` · ${label} <time datetime="${time}">${time.slice(0, 10)} ${clockTime(time)} UTC</time>`);
  return `<div class="line" role="listitem">${parts.join(' · ')}<span class="visually-hidden">${dated.join('')}</span></div>`;
}

function traffic(logs, metrics) {
  const total = Object.values(metrics).reduce((sum, { histogram }) => sum + histogram.reduce((a, b) => a + b), 0);
  if (!total) return '';
  const failures = Object.values(metrics).reduce((sum, metric) => sum + metric.failures, 0);
  const sorted = logs.map(row => row.ms).sort((a, b) => a - b);
  const p95 = sorted[Math.ceil(.95 * sorted.length) - 1];
  return `<div class="notice">Load review · p95 ${p95} ms · Error rate ${(100 * failures / total).toFixed(1)}% · Synthetic sample</div>`;
}

function render(ready, { origin, release, now, logs, states, metrics, history }) {
  const reported = names.some(name => states[name].latest);
  const refresh = (label, style) => `<form action="/health" data-operator-refresh><button class="${style}">${label}</button></form>`;
  const plain = (body, label) => `<h1>Delivery health</h1><div class="stack" data-operator-content>${body}
    ${refresh(label, 'primary')}</div>`;
  const cards = names.map(name => `<section class="panel stack"><h2 class="compact">${name}</h2>
    ${condition(states[name], history.some(row => row.resource === name && row.resolved))}
    <strong>${states[name].latest ?? 'No reading yet'}</strong></section>`).join('');
  const counts = names.map(name => {
    const { histogram, failures } = metrics[name];
    return `<li><strong>${name}</strong> · ${failures} failures · ${histogram.reduce((a, b) => a + b)} reads ·
      Under 100 ms ${histogram[0]} · 100–499 ms ${histogram[1]} · 500–999 ms ${histogram[2]} · 1 s or longer ${histogram[3]}</li>`;
  }).join('');
  const body = !ready
    ? plain(interrupted.replace('>', '><span class="visually-hidden">Health unavailable. </span>'), 'Retry')
    : !reported ? plain('<p>No probes have reported yet. Check again after the first minute.</p>', 'Refresh')
      : `<span class="tag">Operations · Release ${release}</span>
      <div class="operator-title"><h1>Delivery health</h1>${refresh('Refresh', 'outline')}</div>
      <div class="stack" data-operator-content><div class="grid">${cards}</div>
      <section class="panel stack"><h2>Incident history</h2>
      ${history.length ? `<div role="list" class="operator-incidents">${history.map(row => incident(row, now)).join('')}</div>`
    : '<p>No incidents this session.</p>'}
      <details class="operator-counts"><summary>One probe per minute. Aggregate latency and failures only.</summary>
      <ul>${counts}</ul></details></section>${traffic(logs, metrics)}</div>`;
  return operatorPage('Delivery health', body + operatorLoading('Loading delivery health…', 'grid', 3), origin);
}

if (import.meta.main) {
  const password = process.env.SENTO_OPERATOR_PASSWORD;
  if (!password) throw Error('Set SENTO_OPERATOR_PASSWORD for this loopback session');
  const edge = candidate();
  console.log('Local probe target http://' + await listen(edge));
  const health = await startHealth(edge, { password, notify: event => console.log(JSON.stringify(event)) });
  console.log(health.url);
}
