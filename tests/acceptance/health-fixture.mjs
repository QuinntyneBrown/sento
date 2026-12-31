// Acceptance Test — controlled operator rehearsal
// Traces to: L2-023.1, L2-023.2, L2-023.3
// Description: Intercept selected resource reads before the candidate and advance its worker clock.
import { AppShell } from './app-shell.mjs';
import { createServer } from 'node:http';
import { candidate } from '../../tools/candidate.mjs';
import { listen } from '../../tools/loopback.mjs';
import { startHealth } from '../../tools/health.mjs';

export async function rehearsal(page) {
  const app = candidate();
  let down = [], now = Date.UTC(2026, 0, 1, 10), tick, unavailable = false, retry = true;
  let malformed = false;
  const edge = createServer((req, res) => {
    if (malformed) return res.writeHead(200, { 'Content-Type': 'application/json' }).end('{}');
    if (down.some(path => req.url.startsWith(path))) return res.writeHead(503).end();
    app.emit('request', req, res);
  });
  const origin = 'http://' + await listen(edge);
  const alerts = [];
  const health = await startHealth(edge, {
    clock: () => now,
    schedule: (callback, delay) => {
      if (delay !== 60000) throw Error('Wrong probe interval');
      tick = callback;
    },
    notify: event => {
      if (retry) { retry = false; throw Error('Temporary sink failure'); }
      alerts.push(event);
    },
    available: () => !unavailable
  });
  await page.route(health.url + '**', route => route.continue({
    headers: { ...route.request().headers(), authorization: health.authorization }
  }));
  return {
    origin, url: health.url, alerts, snapshot: health.snapshot,
    corrupt: value => malformed = value,
    interrupt: value => unavailable = value,
    async minute(paths = []) {
      down = paths;
      now += 60000;
      await tick();
    },
    close() { health.server.close(); edge.closeAllConnections(); edge.close(); }
  };
}

export class HealthPage extends AppShell {
  history = this.main.getByRole('listitem');
  loading = this.main.getByRole('status').filter({ hasText: 'Loading delivery health' });
  alerts = this.main.getByRole('alert');
  refresh() { return this.main.getByRole('button', { name: 'Refresh' }).click(); }
}
