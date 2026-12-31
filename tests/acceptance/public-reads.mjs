// Acceptance Test — Local public reads
// Traces to: L2-022.3
// Description: Pace independent clients on monotonic deadlines and check complete public responses.
import { Agent, get } from 'node:http';
import { readFile } from 'node:fs/promises';
import { setTimeout as delay } from 'node:timers/promises';
import catalog from '../candidate/catalog.json' with { type: 'json' };

async function resource(path) {
  if (path !== '/catalog.json' && !/^\/content\/v1\/[a-z0-9-]+\.json$/.test(path))
    throw Error('Expected a local article or catalogue');
  return { path, expected: await readFile(new URL('../candidate' + path, import.meta.url)) };
}

function read(port, agent, { path, expected }) {
  return new Promise(resolve => {
    const request = get({ hostname: '127.0.0.1', port, path, agent, signal: AbortSignal.timeout(1800) }, response => {
      const chunks = [];
      response.on('data', chunk => chunks.push(chunk));
      response.on('error', () => resolve(false));
      response.on('end', () => resolve(response.statusCode === 200 &&
        response.headers['content-type'] === 'application/json' && Buffer.concat(chunks).equals(expected)));
    });
    request.on('error', () => resolve(false));
  });
}

async function until(deadline) {
  while (performance.now() < deadline) await delay(Math.max(1, deadline - performance.now()));
}

export async function publicReads(origin) {
  if (!/^http:\/\/127\.0\.0\.1:\d+$/.test(origin)) throw Error('Loopback fixture required');
  const port = Number(new URL(origin).port);
  const catalogue = await resource('/catalog.json');
  const articles = await Promise.all(catalog.cards.filter(c => c.format === 'article').map(c => resource(c.path)));
  const samples = [];
  const start = performance.now();
  // One slot every 20 ms. Each reader owns a connection and gets every
  // hundredth slot, switching resource class on each round.
  async function reader(id) {
    const agent = new Agent({ keepAlive: true, maxSockets: 1 });
    try {
      for (let round = 0; round < 300; round++) {
        const slot = round * 100 + id;
        const article = (round + id) % 2 === 1;
        const target = article ? articles[Math.floor(slot / 2) % articles.length] : catalogue;
        await until(start + slot * 20);
        const sent = performance.now();
        const ok = await read(port, agent, target);
        samples[slot] = { reader: id, article, sent: sent - start, ms: performance.now() - sent, ok };
      }
    } finally {
      agent.destroy();
    }
  }
  await Promise.all(Array.from({ length: 100 }, (_, id) => reader(id)));
  await until(start + 600000);
  return { samples, duration: performance.now() - start };
}
