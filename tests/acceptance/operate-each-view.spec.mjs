// Acceptance Test — Operate each view
// Traces to: L2-017.1, L2-017.2, L2-017.3, L2-017.4, L2-018.1, L2-018.2, L2-018.3, L2-018.4, L2-019.1, L2-019.2, L2-019.3, L2-019.4, L2-019.5
// Description: Exercise real candidate routes, focus order and live changes with synthetic plans.
import { AppShell } from './app-shell.mjs';
import { measure, scan } from './visual-audit.mjs';
import { views, AccessView } from './access-views.mjs';
import { expect } from '@playwright/test';
import { matrix, test } from './practice-fixture.mjs';
import { PlanEditor, RemovalPage } from './plan-editor.mjs';
import { DiscoveryPage } from './discovery-page.mjs';
import { OutlinePage } from './guides-page.mjs';
import { LessonPage } from './release-pages.mjs';
import { PlayerPanel } from './player-panel.mjs';
import { ServicePage } from './service-page.mjs';
import { HealthPage, rehearsal } from './health-fixture.mjs';

async function reach(page, target) {
  const access = new AccessView(page);
  await target.waitFor();
  for (let i = 0; i < 32; i++) {
    if (await target.evaluate(el => el === document.activeElement)) break;
    await access.press('Tab');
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
  await expect(plans.goals).toBeFocused();
  const check = plans.checkState(0, /Body scan/);
  await activate(check, 'Space', true);
  await expect(plans.progress).toHaveAccessibleName('1 of 1 complete · 100%');

  const guide = new OutlinePage(page, origin);
  await guide.visit();
  await activate(guide.start);
  for (let step = 1; step <= 7; step++) {
    await expect(guide.count).toContainText((step - 1) + ' of 7 complete');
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
    await expect(guide.count).toContainText(step + ' of 7 complete');
    await activate(step < 7 ? guide.next : guide.completedLink);
  }
  await expect(guide.completedTitle).toBeVisible();
}

matrix(() => {
  test.use({ ignoreHTTPSErrors: true });
  test('L2-018.1 keyboard through both plans and out of the player', async ({ page, origin }) => {
    const access = new AccessView(page);
    await journeys(page, origin, async (target, key = 'Enter', immediate) => {
      if (immediate) await access.press('Tab');
      else if (key === 'seek') await access.press('Shift+Tab');
      else await reach(page, target);
      await expect(target).toBeFocused();
      if (key === 'type') await access.type('Observe a pause');
      else if (key === 'seek') {
        await access.press('ArrowRight');
        await expect.poll(() => target.evaluate(el => el.valueAsNumber)).toBeGreaterThan(0);
      } else await access.press(key);
    });
  });

  test('L2-018.2 wrap modal focus, escape, reopen and delete', async ({ page, origin }) => {
    const access = new AccessView(page);
    const editor = new PlanEditor(page, origin);
    const plans = new RemovalPage(page, origin);
    await editor.open();
    await editor.create('Observe');
    await plans.list();
    await plans.enterPlan(0);
    const modal = plans.confirmation;
    await plans.enterDelete();
    await expect(modal.cancelButton).toBeFocused();
    await access.press('Shift+Tab');
    await expect(modal.confirmButton).toBeFocused();
    await access.press('Tab');
    await expect(modal.cancelButton).toBeFocused();
    await modal.escape();
    await expect(plans.remove).toBeFocused();
    await access.press('Enter');
    await modal.enterConfirm();
    await expect(plans.empty).toBeVisible();
  });

  test('L2-018.3 navigable landmarks and accessible names', async ({ page, origin }) => {
    const access = new AccessView(page);
    const view = new OutlinePage(page, origin);
    for (const path of ['/', '/explore', '/guides', '/guides/signals', '/lesson/body-cues',
      '/lesson/focus', '/exercise/body-scan', '/plans', '/lesson/missing']) {
      await view.open(origin + path);
      await expect(view.title).toHaveAccessibleName(/\S/);
      await expect(access.navigation).toBeVisible();
      await expect(view.main).toHaveCount(1);
      expect(await view.main.ariaSnapshot()).toContain('heading');
      await expect(access.missingAlternatives).toHaveCount(0);
      for (const control of await access.namedControls.all())
        await expect(control).toHaveAccessibleName(/\S/);
    }
    const health = await rehearsal(page);
    try {
      await view.open(health.url);
      await expect(view.title).toHaveText('Delivery health');
      await expect(access.refresh).toHaveCount(0);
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
    await expect(editor.formAlert).toContainText('Enter a goal.');
    await expect(editor.goal).toHaveAccessibleDescription(/Enter a goal/);
    await expect(editor.formStatus).toHaveCount(0);
    await editor.result.evaluate(el => {
      window.saves = [];
      new MutationObserver(records => window.saves.push(...records.map(r => r.target.textContent)))
        .observe(el, { childList: true });
    });
    await editor.enter('Observe');
    await editor.select();
    await editor.save();
    await expect(editor.result).toHaveText('Plan saved in this browser.');
    expect(await page.evaluate(() => window.saves)).toEqual(['Plan saved in this browser.']);
    const guide = new OutlinePage(page, origin);
    await guide.visit();
    await guide.startPlan();
    await guide.complete.waitFor();
    const count = await guide.count.elementHandle();
    await count.evaluate(el => {
      window.updates = [];
      new MutationObserver(records => window.updates.push(...records.map(r => r.target.textContent)))
        .observe(el, { childList: true });
    });
    await guide.markComplete();
    await expect(guide.count).toContainText('1 of 7 complete');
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
    const access = new AccessView(page);
    const library = new DiscoveryPage(page, origin);
    const player = new PlayerPanel(library);
    for (const width of [320, 575]) {
      await page.setViewportSize({ width, height: 640 });
      await library.open();
      await library.links.first().waitFor();
      for (const items of [library.links, library.formItems]) {
        const rows = await items.evaluateAll(els => els.map(el => el.getBoundingClientRect()));
        expect(rows.length).toBeGreaterThan(1);
        rows.slice(1).forEach((row, i) => expect(row.top).toBeGreaterThanOrEqual(rows[i].bottom));
      }
      await access.visit(origin + '/lesson/focus');
      await player.play.waitFor();
      expect(await page.evaluate(bounds)).toEqual([]);
    }
  });

  test('L2-017.1 narrow forms and empty results keep the approved spacing', async ({ page, origin }) => {
    const editor = new PlanEditor(page, origin);
    const library = new DiscoveryPage(page, origin);
    await page.setViewportSize({ width: 320, height: 640 });
    await editor.open();
    // A name too long to sit beside its checkbox moves below it on one line.
    const long = await editor.labelOffset(/Compare two moments/);
    expect(long.below).toBeGreaterThanOrEqual(0);
    expect(long.lines).toBe(1);
    expect((await editor.labelOffset(/Switch seats/)).below).toBeLessThan(0);
    expect(await editor.fits()).toBe(true);
    await library.open();
    await library.search('zz404');
    await expect(library.empty).toBeVisible();
    expect(await library.spaceAfterEmpty()).toBe(16);
    expect(await library.fits()).toBe(true);
  });

  test('L2-017.3 wrapped actions stay centred at 200%', async ({ page, origin }) => {
    const access = new AccessView(page);
    await page.setViewportSize({ width: 320, height: 640 });
    await access.visit(origin + '/plans');
    await expect(access.wideActions.first()).toBeVisible();
    await page.evaluate(() => document.documentElement.style.fontSize = '200%');
    // Compare the spare space on each side of every wrapped line.
    const offsets = await access.wideActions.evaluateAll(links => links.flatMap(link => {
      const text = document.createRange();
      text.selectNodeContents(link.firstChild);
      const lines = [...text.getClientRects()];
      const middles = lines.map(line => line.x + line.width / 2);
      return lines.length > 1 ? [Math.max(...middles) - Math.min(...middles)] : [];
    }));
    expect(offsets.length).toBeGreaterThan(0);
    for (const offset of offsets) expect(offset).toBeLessThan(1);
    expect(await page.evaluate(bounds)).toEqual([]);
  });

  test('L2-017.1 a short title stays in the middle of a card beside a taller one', async ({ page, origin }) => {
    const library = new DiscoveryPage(page, origin);
    await page.setViewportSize({ width: 576, height: 844 });
    await library.open();
    const [above, below] = await library.titleSpace('One small discovery');
    expect(above).toBeGreaterThan(20);
    expect(Math.abs(above - below)).toBeLessThan(1);
  });

  test('L2-017.3 reach Refresh results inside the page with enlarged text', async ({ page, origin }) => {
    const library = new DiscoveryPage(page, origin);
    await library.open();
    // Opening the list moves focus to its heading.
    await expect(library.title).toBeFocused();
    for (const width of [320, 390, 768]) {
      await page.setViewportSize({ width, height: 844 });
      await library.tabToRefresh();
      // Refresh is painted after Clear all. Painted before it, showing Refresh shifted the smoothing of that button's edge.
      await expect(library.refresh).toHaveCSS('position', 'relative');
      await library.replaceOnce(data => { data.cards[0].title = 'Fresh at ' + width; });
      await library.refreshResults();
      await expect(library.titles.filter({ hasText: 'Fresh at ' + width })).toHaveCount(1);
      await library.pressRefresh();
      await expect(library.titles.filter({ hasText: 'Fresh at ' + width })).toHaveCount(0);
      await expect(library.count).toHaveText('14 results');
      await expect(library.title).toBeFocused();
      expect(await library.fits()).toBe(true);
    }
  });

  for (const total of [14, 914]) test(`L2-017.3 keep Refresh results clear of a count of ${total} at every text size`, async ({ page, origin }) => {
    const library = new DiscoveryPage(page, origin);
    if (total > 14) {
      await library.replaceOnce(data => data.cards.push(...Array.from({ length: total - data.cards.length - data.guides.length }, (_, i) =>
        ({ ...data.cards[0], id: 'extra-' + i, path: '/content/v1/extra-' + i + '.json' }))));
    }
    await library.open();
    await expect(library.count).toHaveText(total > 14 ? '1–14 of 914 results' : '14 results');
    await expect(library.title).toBeFocused();
    for (const width of [320, 360, 390, 430, 480, 576, 768]) {
      await page.setViewportSize({ width, height: 844 });
      for (const size of [100, 125, 150, 175, 200]) {
        const view = `${width}px at ${size}%`;
        await library.enlargeText(size);
        await library.leaveResults();
        const rest = await library.clearPlace();
        const clear = { inside: true, clear: true, covered: false, overCount: false, overCards: false };
        await library.tabToRefresh();
        await expect(library.refresh).toBeFocused();
        await expect.poll(() => library.refreshPlace(), view).toMatchObject(clear);
        expect(await library.refreshOpacity()).toBe('1');
        expect(await library.clearPlace(), view).toEqual(rest);
        // A pointer on Clear all also shows Refresh, and the button stays under that pointer.
        await library.pointAtClear();
        await expect.poll(() => library.refreshPlace(), view).toMatchObject(clear);
        expect(await library.refreshOpacity()).toBe('1');
        expect(await library.clearPlace(), view).toEqual(rest);
        expect(await library.fits(), view).toBe(true);
      }
    }
  });

  test('L2-017.3 Clear all stays in place when the page widens while Refresh results shows', async ({ page, origin }) => {
    const library = new DiscoveryPage(page, origin);
    await library.open();
    await expect(library.title).toBeFocused();
    await library.enlargeText(125);
    await page.setViewportSize({ width: 360, height: 844 });
    await library.tabToRefresh();
    await expect.poll(async () => (await library.refreshPlace()).overCount).toBe(false);
    await page.setViewportSize({ width: 376, height: 844 });
    await expect.poll(async () => (await library.refreshPlace()).beside).toBe(true);
    // The header settles a frame after the page changes size.
    const offset = await library.clearOffset();
    await library.leaveResults();
    expect(await library.clearOffset()).toEqual(offset);
    const rest = await library.clearPlace();
    await library.tabToRefresh();
    await expect.poll(() => library.clearPlace()).toEqual(rest);
  });

  test('L2-017.3 the lock notice keeps its words together', async ({ page, origin }) => {
    const editor = new PlanEditor(page, origin);
    await editor.open();
    // Kept apart from its words, the space beside the lock gave them another part of a pixel.
    expect(await editor.noticeTexts()).toEqual([' Saved in this browser only']);
  });

  test('L2-017.3 the seek track stays on whole pixels at every text size', async ({ page, origin }) => {
    const lesson = new LessonPage(page, origin);
    const player = new PlayerPanel(lesson);
    await lesson.open(origin + '/lesson/pause?release=v1');
    await expect(player.seek).toBeEnabled();
    for (const size of [100, 125, 150, 175, 200]) {
      await lesson.enlargeText(size);
      const track = await player.seekTrack();
      expect(Math.abs(track.offset % 1), size + '%').toBe(0);
      expect(track.height, size + '%').toBeGreaterThanOrEqual(44 * size / 100);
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
          const cancel = editor.cancelButton;
          const submit = await editor.submit.boundingBox();
          expect((await cancel.boundingBox()).y).toBeGreaterThanOrEqual(submit.y + submit.height);
        }
        expect(await page.evaluate(bounds)).toEqual([]);
      }
      if (save) {
        await editor.save();
        await expect(editor.result).toHaveText('Plan saved in this browser.');
        expect((await editor.plans()).map(row => row.goal)).toEqual([goal]);
      } else {
        await editor.cancel();
        await expect(editor.form).toBeHidden();
        expect(await editor.plans()).toEqual([]);
      }
    }
  });
});

matrix(() => {
  test.use({ ignoreHTTPSErrors: true });
  test('L2-019.1 L2-019.2 contrast, focus, status text and touch sizes', async ({ page, origin }, info) => {
    const access = new AccessView(page);
    test.setTimeout(90000);
    await views(page, origin, info, async state => {
      expect.soft(await page.evaluate(measure), state).toEqual({ small: [], contrast: [] });
      if (state === 'invalid') await expect(access.alert).toContainText('Enter a goal');
      if (state === 'complete') await expect(access.badge).toHaveText(/^Personal plan · \d\d · Complete$/);
      const controls = access.controls;
      const seen = new Set();
      for (const control of await controls.all()) {
        const kind = await control.evaluate(el => el.checkVisibility() && !el.closest('[inert]') &&
          el.parentElement.className + el.localName + el.className + el.type);
        if (!kind || seen.has(kind)) continue;
        seen.add(kind);
        await access.press('Tab');
        await access.focusControl(control);
        await access.hoverControl(control);
        expect.soft((await page.evaluate(measure)).contrast, state + ' ' + kind).toEqual([]);
      }
    });
  });

  test('L2-019.5 the palette fills actions, danger, the page and artwork', async ({ page, origin, colorScheme }) => {
    const access = new AccessView(page);
    const light = colorScheme === 'light';
    await access.visit(origin + '/');
    await access.linkButtons.first().waitFor();
    expect(await access.paint('.sento')).toEqual(light
      ? { background: 'rgb(255, 255, 255)', color: 'rgb(0, 0, 0)' } : { background: 'rgb(16, 24, 15)', color: 'rgb(255, 255, 255)' });
    expect(await access.paint('main .primary')).toEqual({ background: 'rgb(92, 143, 87)', color: 'rgb(0, 0, 0)' });
    expect(await access.artFills()).toEqual(expect.arrayContaining(
      ['rgb(220, 197, 115)', 'rgb(234, 118, 113)', 'rgb(92, 143, 87)', 'rgb(255, 255, 255)', 'rgb(0, 0, 0)']));
    const plans = new RemovalPage(page, origin);
    const editor = new PlanEditor(page, origin);
    await editor.open();
    await editor.enter('Pause before replying');
    await editor.select();
    await editor.save();
    await expect(editor.result).toHaveText('Plan saved in this browser.');
    await plans.visit();
    await plans.clearAll();
    expect(await access.paint('dialog .danger')).toEqual({ background: 'rgb(234, 118, 113)', color: 'rgb(0, 0, 0)' });
  });

  test('L2-019.1 pressed links, focused cards and the seek slider show the approved states', async ({ page, origin }) => {
    const access = new AccessView(page);
    for (const [path, count] of [['/', 3], ['/lesson/focus', 3], ['/exercise/body-scan', 1]]) {
      await access.visit(origin + path);
      await access.linkButtons.nth(count - 1).waitFor();
      for (const control of await access.linkButtons.all()) {
        expect.soft(await access.pressedShadow(control), path).toBe('rgb(220, 197, 115) 0px 0px 0px 3px inset');
      }
    }

    await access.visit(origin + '/lesson/focus');
    await access.seek.waitFor();
    await access.press('Tab');
    await access.focusControl(access.seek);
    expect(await access.ring(access.seekSlot)).toBe(3);
    expect(await access.ring(access.seek)).toBe(0);
    expect((await access.seekSlot.boundingBox()).height).toBe(24);
    expect((await access.seek.boundingBox()).height).toBe(44);
    const places = await access.dragSeek();
    expect(new Set(places).size).toBeGreaterThan(1);
    expect(places.filter(place => !Number.isInteger(place))).toEqual([]);

    await access.visit(origin + '/guides');
    await access.guideLink.waitFor();
    expect(await access.ring(access.guideCard)).toBe(0);
    await access.press('Tab');
    await access.focusControl(access.guideLink);
    expect(await access.ring(access.guideCard)).toBe(3);
    expect(await access.ring(access.guideLink)).toBe(0);

    await access.visit(origin + '/explore');
    await access.lessonCard.waitFor();
    await access.hoverControl(access.lessonCard);
    await expect(access.lessonCardTitle).toHaveCSS('text-decoration-line', 'none');
  });

  test('L2-019.2 finish both plans and seek by tap or click', async ({ page, origin, hasTouch }) => {
    const access = new AccessView(page);
    await journeys(page, origin, async (target, action) => {
      await access.activate(target, action, hasTouch);
      if (action === 'seek') {
        await expect.poll(() => target.evaluate(el => el.valueAsNumber)).toBeGreaterThan(8);
        await expect(access.video).toHaveJSProperty('paused', true);
      }
    });
  });

  test('L2-019.3 reduced motion before entry, explicit playback only', async ({ page, origin }) => {
    const access = new AccessView(page);
    await page.emulateMedia({ reducedMotion: 'reduce' });
    const guide = new OutlinePage(page, origin);
    for (const path of ['/', '/explore', '/plans', '/guides/signals', '/lesson/focus', '/lesson/pause']) {
      await access.visit(origin + path);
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

matrix(() => {
  test('L2-017.4 keep navigation visible while scrolling and skipping', async ({ page, origin }) => {
    const shell = new AppShell(page, origin);
    for (const [path, section] of [
      ['/', 'Home'], ['/explore', 'Explore'], ['/lesson/pause', 'Explore'],
      ['/guides/signals', 'Guided plans'], ['/plans#goal', 'My plans'],
    ]) {
      await shell.open(origin + path);
      await expect(shell.title).toBeVisible();
      await expect(shell.navLinks).toHaveText(['', 'Home', 'Explore', 'Guided plans', 'My plans']);
      await expect(shell.currentSection).toHaveText(section);
      const bounds = await shell.nav.boundingBox();
      expect(bounds.width).toBeLessThanOrEqual(1140);
      expect(Math.abs(bounds.x - (page.viewportSize().width - bounds.width) / 2)).toBeLessThan(1);
      const colors = await shell.headerColors();
      expect(colors.header).toBe(colors.page);
      if (path === '/lesson/pause') continue;
      await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
      expect(await page.evaluate(() => window.scrollY), path).toBeGreaterThan(0);
      expect((await shell.header.boundingBox()).y, path).toBe(0);
      await shell.skipToContent();
      await expect(shell.main).toBeFocused();
      expect((await shell.main.boundingBox()).y).toBeGreaterThanOrEqual((await shell.header.boundingBox()).height);
    }
  });
});

matrix(() => {
  async function tightens(shell) {
    await expect(shell.title).toBeVisible();
    await shell.enlargeText();
    // The design gives the brand and each link their enlarged padding.
    await expect(shell.navLinks.nth(1)).toHaveCSS('min-height', '88px');
    await expect(shell.navLinks.nth(1)).toHaveCSS('padding-top', '16px');
    for (const link of await shell.navLinks.all()) await expect(link).toHaveCSS('text-align', 'center');
    const full = await shell.headerHeight();
    const place = await shell.contentPlace();
    await shell.scrollDown(400);
    await expect.poll(() => shell.headerHeight()).toBeLessThan(full - 60);
    expect(await shell.contentPlace()).toBe(place);
    expect((await shell.header.boundingBox()).y).toBe(0);
    await shell.skipToContent();
    await expect(shell.main).toBeFocused();
    await expect.poll(async () => await shell.contentTop() - await shell.headerHeight()).toBeGreaterThanOrEqual(0);
    await shell.scrollDown(0);
    await expect.poll(() => shell.headerHeight()).toBe(full);
  }

  test('L2-017.4 show enlarged navigation in full, then tighten it on the way down', async ({ page, origin }) => {
    const shell = new AppShell(page, origin);
    await shell.open(origin + '/explore');
    await tightens(shell);
  });

  test.describe('on operator pages', () => {
    test.use({ ignoreHTTPSErrors: true });
    test('L2-017.4 show enlarged navigation in full on operator pages too', async ({ page }) => {
      const job = await rehearsal(page);
      try {
        const health = new HealthPage(page);
        await job.minute();
        await health.open(job.url);
        await tightens(health);
        // Its refusal needs no scrolling, so its navigation stays whole.
        await page.unroute(job.url + '**');
        await health.open(job.url);
        await expect(health.title).toHaveText('Maintainer access required');
        await health.enlargeText();
        await expect(health.navLinks.nth(1)).toHaveCSS('min-height', '88px');
      } finally { job.close(); }
    });
  });

  test('L2-017.4 tighten enlarged navigation without moving the page after a video', async ({ page, origin }) => {
    const shell = new AppShell(page, origin);
    const player = new PlayerPanel(shell);
    await shell.open(origin + '/lesson/focus?release=v1');
    await player.pauseWithCaptions(90);
    await expect(player.caption).toBeVisible();
    await shell.enlargeText();
    expect(await shell.movedScrolls()).toEqual([]);
  });

  test('L2-017.4 show enlarged navigation in full behind a dialog at the top of a page', async ({ page, origin }) => {
    const plans = new RemovalPage(page, origin);
    const editor = new PlanEditor(page, origin);
    await editor.open();
    await editor.enter('Pause before replying');
    await editor.select();
    await editor.save();
    await expect(editor.result).toHaveText('Plan saved in this browser.');
    await plans.visit();
    await plans.openPlan(0);
    await plans.enlargeText();
    const full = await plans.headerHeight();
    await plans.scrollDown(400);
    await expect.poll(() => plans.headerHeight()).toBeLessThan(full - 60);
    await plans.request();
    await expect(plans.confirmation.dialog).toBeVisible();
    await plans.returnToTop();
    await expect.poll(() => plans.headerHeight()).toBe(full);
  });
});

matrix(() => {
  test('L2-017.4 hold the page still behind a dialog and keep its place', async ({ page, origin }) => {
    const plans = new RemovalPage(page, origin);
    const editor = new PlanEditor(page, origin);
    await editor.open();
    await editor.enter('Pause before replying');
    await editor.select();
    await editor.save();
    await expect(editor.result).toHaveText('Plan saved in this browser.');
    await page.setViewportSize({ width: page.viewportSize().width, height: 420 });
    await plans.visit();
    await plans.openPlan(0);
    await plans.scrollDown(150);
    for (const dismiss of ['Cancel', 'Escape']) {
      await plans.remove.scrollIntoViewIfNeeded();
      const held = await plans.contentTop();
      expect(held).toBeLessThan(0);
      await plans.request();
      await expect(plans.confirmation.dialog).toBeVisible();
      expect(await plans.contentTop()).toBe(held);
      await plans.wheel(200);
      expect(await plans.contentTop()).toBe(held);
      expect(await page.evaluate(() => document.documentElement.scrollHeight === innerHeight)).toBe(true);
      expect((await plans.header.boundingBox()).y).toBe(0);
      if (dismiss === 'Cancel') await plans.confirmation.cancel();
      else await plans.confirmation.escape();
      await expect(plans.confirmation.dialog).toHaveCount(0);
      expect(await plans.contentTop()).toBe(held);
      await plans.wheel(-40);
      expect(await plans.contentTop()).toBeGreaterThan(held);
    }
  });
});

matrix(() => {
  test('L2-019.1 an unchecked box keeps a visible boundary', async ({ page, origin }) => {
    const access = new AccessView(page);
    const editor = new PlanEditor(page, origin);
    await editor.open();
    await expect(editor.exercise).not.toBeChecked();
    expect(await access.edgeContrast(editor.exercise)).toBeGreaterThanOrEqual(3);
  });
});

matrix(() => {
  test('L2-017.1 L2-019.4 the local design reference reflows and stays out of the learner site', async ({ page, origin }) => {
    const reference = await ServicePage.start(page, 'reference');
    try {
      for (const [path, title, next] of [['', 'Space to notice', 'Design system'],
        ['/foundations', 'Design system', 'Component states'], ['/components', 'Interaction states']]) {
        const response = await reference.open(reference.origin + '/reference' + path);
        expect(response.status()).toBe(200);
        await expect(reference.title).toHaveText(title);
        await expect(reference.currentSection).toHaveCount(0);
        await expect(reference.actions).toHaveText(next ? [next] : []);
        for (const width of [320, 575, 576, 850, page.viewportSize().width]) {
          await page.setViewportSize({ width, height: 640 });
          expect(await page.evaluate(bounds), path + width).toEqual([]);
        }
        expect((await scan(page)).violations).toEqual([]);
        if (next) await reference.follow(next);
      }
    } finally { reference.stop(); }
    expect((await page.request.get(origin + '/reference')).status()).toBe(404);
  });
});
