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
  constructor(page) { super(page, undefined, 'Retry'); }
  loading = this.main.getByRole('status').filter({ hasText: 'Loading delivery health' });
  alerts = this.main.getByRole('alert');
  empty = this.main.getByText('No probes have reported yet.');
  review = this.main.getByText('Load review');
  counts = this.main.getByRole('group').getByRole('listitem');
  history = this.main.getByRole('list').first().getByRole('listitem');
  // Every incident time as a date a script can read, in document order.
  incidentTimes() { return this.history.locator('time').evaluateAll(times => times.map(time => time.dateTime)); }
  refreshButton = this.main.getByRole('button', { name: 'Refresh' });
  refresh() { return this.refreshButton.click(); }
  showCounts() { return this.main.getByText('One probe per minute.').click(); }
  // Refresh stays out of sight until the page is hovered or its button takes focus.
  async refreshOpacity(focused) {
    await this.page.mouse.move(0, 0);
    if (focused) await this.refreshButton.focus();
    return this.refreshButton.evaluate(button => getComputedStyle(button.form).opacity);
  }
}
