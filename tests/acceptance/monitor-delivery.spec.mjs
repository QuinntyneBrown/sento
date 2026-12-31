// Acceptance Test — private delivery diagnostics
// Traces to: L2-023.1, L2-023.2, L2-023.3
// Description: Advance a minute per real loopback probe round, inspect transitions and aggregate sinks.
import { expect } from '@playwright/test';
import { matrix, test } from './practice-fixture.mjs';
import { rehearsal } from './health-fixture.mjs';
import { AppShell } from './app-shell.mjs';

class HealthPage extends AppShell {
  history = this.main.getByRole('listitem');
  alerts = this.main.getByRole('alert');
  refresh() { return this.main.getByRole('button', { name: 'Refresh' }).click(); }
}

const paths = ['/catalog.json', '/content/v1/body-cues.json', '/content/v1/focus.mp4'];
const classes = ['Catalogue', 'Articles', 'Video delivery'];

matrix(() => {
  test.use({ ignoreHTTPSErrors: true });
  test('L2-023.1 alert only on the third consecutive failure per class', async ({ page }) => {
    const job = await rehearsal(page);
    const ui = new HealthPage(page);
    try {
      expect((await page.request.get(job.url)).status()).toBe(401);
      for (const faults of [paths, paths, [], paths, paths]) {
        await job.minute(faults);
        expect(job.snapshot().history).toHaveLength(0);
      }
      await job.minute(paths);
      await ui.open(job.url);
      await expect(ui.alerts).toHaveCount(3);
      for (const name of classes) {
        await expect(ui.history.filter({ hasText: name })).toContainText('10:06');
      }
      await job.minute(paths);
      expect(job.alerts).toHaveLength(3);
      expect(new Set(job.alerts.map(event => event.id)).size).toBe(3);
      for (const resource of classes) expect(job.alerts).toContainEqual(expect.objectContaining({
        resource, release: 'v1', state: 'Open', time: '2026-01-01T10:06:00.000Z'
      }));
      expect(await ui.fits()).toBe(true);
      await job.minute();
      await job.minute();
      job.corrupt(true);
      for (let i = 0; i < 3; i++) await job.minute();
      await ui.refresh();
      await expect(ui.alerts).toHaveCount(3);
      await expect(ui.history).toHaveCount(6);
    } finally { job.close(); }
  });

  test('L2-023.2 resolve once after two healthy probes and retry refresh', async ({ page }) => {
    const job = await rehearsal(page);
    const ui = new HealthPage(page);
    try {
      const outage = [paths[2]];
      for (const faults of [outage, outage, outage, [], outage, []]) await job.minute(faults);
      await ui.open(job.url);
      await expect(ui.alerts).toHaveCount(1);
      await expect(ui.history).toContainText('Open');
      await job.minute();
      job.interrupt(true);
      await ui.refresh();
      await expect(ui.recovery.message).toContainText('Health unavailable');
      job.interrupt(false);
      await ui.recovery.restore();
      await expect(ui.alerts).toHaveCount(0);
      for (const label of ['Resolved', '10:01', '10:03', '10:07']) await expect(ui.history).toContainText(label);
      await job.minute();
      expect(job.alerts.map(event => event.state)).toEqual(['Open', 'Resolved']);
      expect(await ui.fits()).toBe(true);
    } finally { job.close(); }
  });

  test('L2-023.3 retain aggregate counts and latency without private fields', async ({ page }) => {
    const job = await rehearsal(page);
    try {
      for (let i = 0; i < 3; i++) await job.minute(paths);
      await job.minute();
      for (const path of paths) {
        const result = await page.request.post(job.origin + path + '?q=private-search', {
          data: { goal: 'private-goal', reflection: 'private-thought' }, headers: { 'x-user': 'private-user' }
        });
        expect(result.status()).toBe(401);
      }
      const ui = new HealthPage(page);
      await ui.open(job.url);
      await page.request.get(job.origin + '/content/v1/body-scan.json');
      const snapshot = job.snapshot();
      expect(JSON.stringify([snapshot, job.alerts, await ui.main.innerText()])).not.toContain('private-');
      for (const name of classes) {
        const metric = snapshot.metrics[name];
        expect(metric.failures).toBe(4);
        expect(metric.histogram.reduce((sum, n) => sum + n, 0)).toBe(5);
        expect(snapshot.logs.filter(row => row.resource === name)).toHaveLength(5);
      }
      await expect(ui.main).toContainText('4 failures');
    } finally { job.close(); }
  });
});
