// Acceptance Test — Operate each view
// Traces to: L2-018.1–4, L2-017.1–3, L2-019.1–4
// Description: Exercise real candidate routes, focus order and live changes with synthetic plans.
import { measure, scan } from './visual-audit.mjs';
import { views } from './access-views.mjs';
import { expect } from '@playwright/test';
import { matrix, test } from './practice-fixture.mjs';
import { PlanEditor, RemovalPage } from './plan-editor.mjs';
import { DiscoveryPage } from './discovery-page.mjs';
import { OutlinePage } from './guides-page.mjs';
import { PlayerPanel } from './player-panel.mjs';
import { rehearsal } from './health-fixture.mjs';

async function reach(page, target) {
  await target.waitFor();
  for (let i = 0; i < 32; i++) {
    if (await target.evaluate(el => el === document.activeElement)) break;
    await page.keyboard.press('Tab');
  }
  await expect(target).toBeFocused();
  await expect(target).toBeInViewport();
  await expect(target).toHaveCSS('outline-style', 'solid');
}

async function journeys(page, origin, activate) {
  const editor = new PlanEditor(page, origin);
  const plans = new RemovalPage(page, origin);
  await editor.open();
  await activate(editor.goal, 'type');
  await activate(editor.exercise, 'Space');
  await activate(editor.submit);
  await activate(plans.opener(0));
  const check = plans.checkState(0, /Body scan/);
  await activate(check, 'Space', true);
  await expect(plans.progress).toHaveAccessibleName('1 of 1 complete · 100%');

  const guide = new OutlinePage(page, origin);
  await guide.visit();
  await activate(guide.start);
  for (let step = 1; step <= 7; step++) {
    await expect(guide.count).toHaveText((step - 1) + ' of 7 complete');
    if (step === 2) {
      const player = new PlayerPanel(guide);
      await activate(player.play);
      await expect(player.pause).toBeVisible();
      await expect(player.seek).toBeEnabled();
      await activate(player.pause);
      await activate(player.seek, 'seek');
      await activate(player.captions);
      await expect(player.captions).toHaveAttribute('aria-pressed', 'true');
      await activate(player.transcript);
      await expect(player.paragraphs.first()).toBeVisible();
    }
    await activate(guide.complete);
    await expect(guide.count).toHaveText(step + ' of 7 complete');
    await activate(step < 7 ? guide.next : guide.main.getByText('View completed plan'));
  }
  await expect(guide.main.getByText('Plan complete', { exact: true })).toBeVisible();
}

matrix(() => {
  test.use({ ignoreHTTPSErrors: true });
  test('L2-018.1 keyboard through both plans and out of the player', async ({ page, origin }) => {
    await journeys(page, origin, async (target, key = 'Enter', immediate) => {
      if (immediate) await page.keyboard.press('Tab');
      else if (key === 'seek') await page.keyboard.press('Shift+Tab');
      else await reach(page, target);
      await expect(target).toBeFocused();
      if (key === 'type') await page.keyboard.type('Observe a pause');
      else if (key === 'seek') {
        await page.keyboard.press('ArrowRight');
        await expect.poll(() => target.evaluate(el => el.valueAsNumber)).toBeGreaterThan(0);
      } else await page.keyboard.press(key);
    });
  });

  test('L2-018.2 wrap modal focus, escape, reopen and delete', async ({ page, origin }) => {
    const editor = new PlanEditor(page, origin);
    const plans = new RemovalPage(page, origin);
    await editor.open();
    await editor.create('Observe');
    await plans.opener(0).press('Enter');
    const modal = plans.confirmation;
    await plans.remove.press('Enter');
    await expect(modal.cancelButton).toBeFocused();
    await page.keyboard.press('Shift+Tab');
    await expect(modal.confirmButton).toBeFocused();
    await page.keyboard.press('Tab');
    await expect(modal.cancelButton).toBeFocused();
    await modal.escape();
    await expect(plans.remove).toBeFocused();
    await page.keyboard.press('Enter');
    await modal.confirmButton.press('Enter');
    await expect(plans.empty).toBeVisible();
  });

  test('L2-018.3 navigable landmarks and accessible names', async ({ page, origin }) => {
    const view = new OutlinePage(page, origin);
    for (const path of ['/', '/explore', '/guides', '/guides/signals', '/lesson/body-cues',
      '/lesson/focus', '/exercise/body-scan', '/plans', '/lesson/missing']) {
      await view.open(origin + path);
      await expect(view.title).toHaveAccessibleName(/\S/);
      await expect(page.getByRole('navigation', { name: 'Primary' })).toBeVisible();
      await expect(view.main).toHaveCount(1);
      expect(await view.main.ariaSnapshot()).toContain('heading');
      await expect(page.locator('img:not([alt]), svg:not([aria-hidden=true]):not([aria-label])')).toHaveCount(0);
      for (const control of await page.locator('a[href]:visible, button:visible, textarea:visible, input:visible, progress:visible').all())
        await expect(control).toHaveAccessibleName(/\S/);
    }
    const health = await rehearsal(page);
    try {
      await view.open(health.url);
      await expect(view.title).toHaveText('Delivery health');
      await expect(page.locator('meta[http-equiv=refresh]')).toHaveCount(0);
    } finally { health.close(); }
  });

  test('L2-018.4 count, invalid draft, correction and committed progress', async ({ page, origin }) => {
    const library = new DiscoveryPage(page, origin);
    await library.open();
    await expect(library.count).toContainText('results');
    await library.observeCounts();
    await library.search('Body scan');
    await expect(library.count).toHaveText('1 result');
    expect(await library.counts()).toEqual(['1 result']);
    const editor = new PlanEditor(page, origin);
    await editor.open();
    await editor.save();
    await expect(editor.form.getByRole('alert')).toContainText('Enter a goal.');
    await expect(editor.goal).toHaveAccessibleDescription(/Enter a goal/);
    await expect(editor.form.getByRole('status')).toHaveCount(0);
    await editor.result.evaluate(el => {
      window.saves = [];
      new MutationObserver(records => window.saves.push(...records.map(r => r.target.textContent)))
        .observe(el, { childList: true });
    });
    await editor.enter('Observe');
    await editor.select();
    await editor.save();
    await expect(editor.result).toHaveText('Plan saved.');
    expect(await page.evaluate(() => window.saves)).toEqual(['Plan saved.']);
    const guide = new OutlinePage(page, origin);
    await guide.visit();
    await guide.start.click();
    await guide.complete.waitFor();
    const count = await guide.count.elementHandle();
    await count.evaluate(el => {
      window.updates = [];
      new MutationObserver(records => window.updates.push(...records.map(r => r.target.textContent)))
        .observe(el, { childList: true });
    });
    await guide.complete.click();
    await expect(guide.count).toHaveText('1 of 7 complete');
    expect(await count.evaluate(el => el.isConnected && el.getAttribute('aria-live'))).toBe('polite');
    expect(await page.evaluate(() => window.updates)).toEqual(['1 of 7 complete']);
  });
});

function bounds() {
  const problems = [];
  if (document.documentElement.scrollWidth > innerWidth) problems.push('page overflow');
  const scope = document.querySelector('dialog[open]') || document;
  for (const el of scope.querySelectorAll('button, a[href], summary, input, textarea, video, img')) {
    if (!el.checkVisibility() || el.matches('.skip') || el.closest('[inert]')) continue;
    el.scrollIntoView({ block: 'center' });
    const { x, y, width, height } = el.getBoundingClientRect();
    if (x < -1 || x + width > innerWidth + 1 ||
        !el.contains(document.elementFromPoint(x + width / 2, y + height / 2))) {
      problems.push(el.outerHTML.slice(0, 60));
    }
  }
  return problems;
}

matrix(() => {
  test.use({ ignoreHTTPSErrors: true });
  test('L2-017.1 integrated actions stay reachable across breakpoints', async ({ page, origin }, info) => {
    test.setTimeout(90000);
    page.setDefaultTimeout(5000);
    await views(page, origin, info, async state => {
      for (const width of [320, 575, 576, 767, 768, 991, 992, 1199, 1200, 1440]) {
        await page.setViewportSize({ width, height: 640 });
        expect.soft(await page.evaluate(bounds), state + ' ' + width).toEqual([]);
      }
    });
  });

  test('L2-017.2 single column lists and form actions below 576', async ({ page, origin }) => {
    const library = new DiscoveryPage(page, origin);
    const player = new PlayerPanel(library);
    for (const width of [320, 575]) {
      await page.setViewportSize({ width, height: 640 });
      await library.open();
      await library.links.first().waitFor();
      for (const items of [library.links, library.main.locator('form > *')]) {
        const rows = await items.evaluateAll(els => els.map(el => el.getBoundingClientRect()));
        expect(rows.length).toBeGreaterThan(1);
        rows.slice(1).forEach((row, i) => expect(row.top).toBeGreaterThanOrEqual(rows[i].bottom));
      }
      await page.goto(origin + '/lesson/focus');
      await player.play.waitFor();
      expect(await page.evaluate(bounds)).toEqual([]);
    }
  });

  test('L2-017.3 rotate a long draft at 200% and cancel or save', async ({ page, origin }) => {
    const editor = new PlanEditor(page, origin);
    const goal = 'Pause '.repeat(33).trim();
    await editor.open();
    for (const save of [false, true]) {
      await editor.enter(goal);
      await editor.select();
      await page.evaluate(() => document.documentElement.style.fontSize = '200%');
      await expect(editor.goal).toHaveCSS('font-size', '32px');
      for (const [width, height] of [[844, 390], [575, 844], [320, 568], [390, 844]]) {
        await page.setViewportSize({ width, height });
        await expect(editor.goal).toHaveValue(goal);
        await expect(editor.exercise).toBeChecked();
        if (width < 576) {
          const cancel = editor.form.getByRole('button', { name: 'Cancel' });
          const submit = await editor.submit.boundingBox();
          expect((await cancel.boundingBox()).y).toBeGreaterThanOrEqual(submit.y + submit.height);
        }
        expect(await page.evaluate(bounds)).toEqual([]);
      }
      if (save) {
        await editor.save();
        await expect(editor.result).toHaveText('Plan saved.');
        expect((await editor.plans()).map(row => row.goal)).toEqual([goal]);
      } else {
        await editor.cancel();
        await expect(editor.goal).toHaveValue('');
        expect(await editor.plans()).toEqual([]);
      }
    }
  });
});

matrix(() => {
  test.use({ ignoreHTTPSErrors: true });
  test('L2-019.1 L2-019.2 contrast, focus, status text and touch sizes', async ({ page, origin }, info) => {
    test.setTimeout(90000);
    await views(page, origin, info, async state => {
      expect.soft(await page.evaluate(measure), state).toEqual({ small: [], contrast: [] });
      if (state === 'invalid') await expect(page.getByRole('alert')).toContainText('Enter a goal');
      if (state === 'complete') await expect(page.locator('article .tag')).toHaveText('Complete');
      const controls = page.locator('dialog[open] button:enabled, body:not(:has(dialog[open])) :is(button:enabled,a[href],textarea,input:enabled,summary):not(.skip)');
      const seen = new Set();
      for (const control of await controls.all()) {
        const kind = await control.evaluate(el => el.checkVisibility() && !el.closest('[inert]') &&
          el.parentElement.className + el.localName + el.className + el.type);
        if (!kind || seen.has(kind)) continue;
        seen.add(kind);
        await page.keyboard.press('Tab');
        await control.focus();
        await control.hover();
        expect.soft((await page.evaluate(measure)).contrast, state + ' ' + kind).toEqual([]);
      }
    });
  });

  test('L2-019.2 finish both plans and seek by tap or click', async ({ page, origin, hasTouch }) => {
    await journeys(page, origin, async (target, action) => {
      if (hasTouch) await target.tap();
      else await target.click();
      if (action === 'type') await target.fill('Observe a pause');
      if (action === 'seek') {
        await expect.poll(() => target.evaluate(el => el.valueAsNumber)).toBeGreaterThan(8);
        await expect(page.locator('video')).toHaveJSProperty('paused', true);
      }
    });
  });

  test('L2-019.3 reduced motion before entry, explicit playback only', async ({ page, origin }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    const guide = new OutlinePage(page, origin);
    for (const path of ['/', '/explore', '/plans', '/guides/signals', '/lesson/focus', '/lesson/pause']) {
      await page.goto(origin + path);
      await guide.title.waitFor();
      expect(await page.evaluate(() => document.getAnimations().map(a => a.playState))).toEqual([]);
      expect(await page.evaluate(() => getComputedStyle(document.body).getPropertyValue('--duration-slow').trim())).toBe('0ms');
      if (path.startsWith('/lesson/')) {
        const player = new PlayerPanel(guide);
        await expect(player.video).toHaveJSProperty('paused', true);
        await expect(player.video).toHaveJSProperty('autoplay', false);
        await expect(player.video).toHaveJSProperty('currentTime', 0);
      }
    }
  });

  test('L2-019.4 automated A and AA checks with separate review findings', async ({ page, origin }, info) => {
    test.setTimeout(90000);
    const review = {};
    await views(page, origin, info, async state => {
      const audit = await scan(page);
      review[state] = audit.review;
      expect.soft(audit.violations, state).toEqual([]);
    });
    await info.attach('manual-review', { body: JSON.stringify(review), contentType: 'application/json' });
  });
});
