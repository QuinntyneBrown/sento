// Acceptance Test — private delivery diagnostics and performance budgets
// Traces to: L2-022.1, L2-022.2, L2-022.3, L2-022.4, L2-023.1, L2-023.2, L2-023.3
// Description: Measure cold entries and painted interactions. Advance a minute per real loopback probe round, inspect transitions and aggregate sinks.
import { expect } from '@playwright/test';
import { matrix, test } from './practice-fixture.mjs';
import { rehearsal, HealthPage } from './health-fixture.mjs';
import { publicReads } from './public-reads.mjs';
import { accepts, rank, readSummary } from '../../tools/performance.mjs';
import { HomePage } from './home-page.mjs';
import { GuidesPage } from './guides-page.mjs';
import { PlanEditor, PersonalPlanPage } from './plan-editor.mjs';
import { DiscoveryPage } from './discovery-page.mjs';
import { shaped, evidence, seeded, painted } from './performance-page.mjs';

const paths = ['/catalog.json', '/content/v1/body-cues.json', '/content/v1/focus.mp4'];
const classes = ['Catalogue', 'Articles', 'Video delivery'];

matrix(() => {
  test.use({ ignoreHTTPSErrors: true });
  test('L2-023.1 alert only on the third consecutive failure per class', async ({ page }) => {
    const job = await rehearsal(page);
    const ui = new HealthPage(page);
    try {
      const denied = await page.request.get(job.url);
      expect(denied.status()).toBe(401);
      expect(denied.headers()['www-authenticate']).toContain('Basic');
      const denial = await denied.text();
      expect(denial).toContain('Maintainer access required');
      expect(denial).not.toContain('Incident history');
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
      const [opened, first] = ['2026-01-01T10:03:00.000Z', '2026-01-01T10:01:00.000Z'];
      expect(await ui.incidentTimes()).toEqual([opened, first]);
      await job.minute();
      await ui.holdFormNavigation();
      await ui.refresh();
      await expect(ui.loading).toBeVisible();
      await expect(ui.history).toHaveCount(0);
      await ui.open(job.url);
      job.interrupt(true);
      await ui.refresh();
      await expect(ui.recovery.message).toContainText('Health unavailable');
      job.interrupt(false);
      await ui.recovery.restore();
      await expect(ui.alerts).toHaveCount(0);
      for (const label of ['Resolved', '10:01', '10:03', '10:07']) await expect(ui.history).toContainText(label);
      expect(await ui.incidentTimes()).toEqual([opened, first, '2026-01-01T10:07:00.000Z']);
      await job.minute();
      expect(job.alerts.map(event => event.state)).toEqual(['Open', 'Resolved']);
      expect(await ui.fits()).toBe(true);
    } finally { job.close(); }
  });

  test('L2-023.3 retain aggregate counts and latency without private fields', async ({ page }) => {
    const job = await rehearsal(page);
    try {
      const empty = new HealthPage(page);
      await empty.open(job.url);
      await expect(empty.empty).toBeVisible();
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
      await expect(ui.review).toContainText(/p95 \d+ ms · Error rate 80\.0%/);
      expect(await ui.refreshOpacity(false)).toBe('0');
      expect(await ui.refreshOpacity(true)).toBe('1');
      await expect(ui.counts.first()).toBeHidden();
      await ui.showCounts();
      await expect(ui.counts).toHaveCount(3);
      for (const name of classes) await expect(ui.counts.filter({ hasText: name })).toContainText('4 failures');
      expect(await ui.fits()).toBe(true);
    } finally { job.close(); }
  });
});

matrix(() => {
  for (const entry of ['home', 'guided', 'personal']) {
    const transferCase = entry === 'home' ? ' L2-022.4' : '';
    test('L2-022.1' + transferCase + ' cold ' + entry, async ({
      browser, viewport, hasTouch, colorScheme, origin,
    }, info) => {
      test.setTimeout(180000);
      expect(accepts('lcp', Array(30).fill(2501))).toBe(false);
      expect(accepts('cls', Array(30).fill(.11))).toBe(false);
      const samples = [];
      for (let i = entry === 'home' ? -1 : 0; i < 30; i++) {
        const { page, transfer } = await shaped(browser, { viewport, hasTouch, colorScheme }, origin);
        try {
          if (entry === 'home') {
            if (i < 0) await page.addInitScript(() => {
              window.addEventListener('load', () => fetch('/content/v1/focus.mp4').then(r => r.arrayBuffer()));
            });
            const home = new HomePage(page, origin);
            await home.visit();
            await expect(home.main).toHaveAttribute('aria-busy', 'false');
            await expect(home.title).toHaveText('Make room for what you feel.');
          } else if (entry === 'guided') {
            const guides = new GuidesPage(page, origin);
            await guides.browse();
            await expect(guides.title).toHaveText('Learn at your pace');
          } else {
            const editor = new PlanEditor(page, origin);
            await editor.open();
            await expect(editor.goal).toBeVisible();
          }
          await page.waitForLoadState('networkidle');
          await page.waitForFunction(() => window.metrics.lcp > 0, null, { timeout: 5000 });
          const metrics = await page.evaluate(() => window.metrics);
          if (i < 0) {
            expect(accepts('video', [transfer.video])).toBe(false);
            expect(accepts('bytes', [transfer.bytes])).toBe(false);
          } else samples.push({ ...metrics, ...transfer });
        } finally {
          await page.close();
        }
      }
      const lcp = samples.map(s => s.lcp);
      const cls = samples.map(s => s.cls);
      await evidence(info, browser, samples, { lcp75: rank(lcp, .75), cls75: rank(cls, .75),
        maxBytes: Math.max(...samples.map(s => s.bytes)), video: Math.max(...samples.map(s => s.video)) });
      expect(accepts('lcp', lcp)).toBe(true);
      expect(accepts('cls', cls)).toBe(true);
      if (entry === 'home') for (const { bytes, video } of samples) {
        expect(bytes).toBeGreaterThan(0);
        expect(accepts('bytes', [bytes])).toBe(true);
        expect(accepts('video', [video])).toBe(true);
      }
    });
  }

  test('L2-022.2 search and saved progress', async ({
    browser, viewport, hasTouch, colorScheme, origin,
  }, info) => {
    test.setTimeout(120000);
    expect(accepts('interaction', Array(100).fill(301))).toBe(false);
    const { page } = await shaped(browser, { viewport, hasTouch, colorScheme }, origin);
    page.setDefaultTimeout(5000);
    try {
      await page.route(origin + '/catalog.json', route => route.fulfill({ json: seeded }));
      const library = new DiscoveryPage(page, origin);
      await library.open();
      await expect(library.count).toHaveText('1–14 of 1,000 results');
      const search = [], toggle = [];
      const total = seeded.cards.filter(card => card.id.startsWith('sample42-')).length;
      for (let i = 0; i < 100; i++) {
        const expected = i % 2 ? '1 result' : '1–14 of ' + total + ' results';
        search.push(await painted(library.count, expected, () =>
          library.search(i % 2 ? 'sample42-' + (900 + i) : 'sample42')));
        await expect(library.count).toHaveText(expected);
      }
      const editor = new PlanEditor(page, origin);
      await editor.open();
      await editor.enter('Practice pausing');
      await editor.select();
      await editor.add('Take one breath');
      await editor.save();
      const plan = new PersonalPlanPage(page, origin).plan('Practice pausing');
      await plan.open();
      const box = plan.box('Body scan');
      for (let i = 0; i < 100; i++) {
        const expected = i % 2 ? '0 of 2 complete · 0%' : '1 of 2 complete · 50%';
        toggle.push(await painted(plan.notice.message, expected, () => plan.toggle('Body scan', hasTouch)));
        await expect(plan.progress).toHaveAccessibleName(expected);
        await expect(box).toBeChecked({ checked: i % 2 === 0 });
      }
      await evidence(info, browser, { search, toggle }, {
        search95: rank(search, .95), toggle95: rank(toggle, .95),
      });
      expect(accepts('interaction', search)).toBe(true);
      expect(accepts('interaction', toggle)).toBe(true);
    } finally {
      await page.close();
    }
  });
});

test('L2-022.3 reject slow, incomplete and failed reads at strict boundaries', async () => {
  const samples = Array(30000).fill({ ms: 500, ok: true });
  expect(readSummary(samples).passed).toBe(false);
  samples.fill({ ms: 499, ok: true });
  samples.fill({ ms: 1800, ok: false }, 0, 300);
  expect(readSummary(samples).passed).toBe(false);
  samples[0] = { ms: 499, ok: true };
  expect(readSummary(samples).passed).toBe(true);
  expect(readSummary(samples.slice(1)).passed).toBe(false);
  await expect(publicReads('https://invalid.example')).rejects.toThrow('Loopback fixture required');
});

test('L2-022.3 sustain 100 readers at 50 public reads per second for ten minutes', async ({ origin }, info) => {
  test.setTimeout(630000);
  const { samples, duration } = await publicReads(origin);
  const summary = readSummary(samples);
  const articles = samples.filter(s => s.article).length;
  const maxLag = Math.max(...samples.map((s, i) => s.sent - i * 20));
  await evidence(info, null, samples, { ...summary, articles, duration, maxLag });
  expect(duration).toBeGreaterThanOrEqual(600000);
  expect(samples.at(-1).sent).toBeLessThan(600000);
  expect(maxLag).toBeLessThan(1000);
  expect(articles).toBe(15000);
  expect(new Set(samples.map(s => s.reader)).size).toBe(100);
  expect(summary.passed).toBe(true);
});
