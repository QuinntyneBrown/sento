// Acceptance Test — Follow a guided plan
// Traces to: L2-008.1, L2-008.2, L2-008.3, L2-008.4, L2-009.1, L2-009.2, L2-009.3
// Description: Preview both sequences and recover an interrupted first save.
import { PlayerPanel } from './player-panel.mjs';
import { expect } from '@playwright/test';
import { PlansPage } from './plan-editor.mjs';
import { matrix, persistent, test } from './practice-fixture.mjs';
import { OutlinePage } from './guides-page.mjs';
import { LessonPage } from './release-pages.mjs';
import { DiscoveryPage } from './discovery-page.mjs';

const first = 'What is this feeling?';
const signals = [first, 'Feelings in focus', 'Body scan', 'When a pattern repeats',
  'Compare two moments', 'A pause before replying', 'Take one breath'];
const empathy = ['Another point of view', 'Switch seats', 'A moment to pause',
  'Take one breath', 'Looking back with care', 'One small discovery'];

matrix(() => {
  test('L2-008.1 guide cards and numbered outlines follow the approved layout', async ({ page, origin }) => {
    const guide = new OutlinePage(page, origin);
    await guide.browse();
    await expect(guide.cards).toHaveCount(2);
    await expect(guide.landscapes.first()).toBeVisible();
    const [left, right] = await guide.cards.evaluateAll(all => all.map(el => el.getBoundingClientRect().toJSON()));
    if (page.viewportSize().width >= 992) expect(right.top).toBe(left.top);
    else expect(right.top).toBeGreaterThanOrEqual(left.bottom);
    await guide.choose('Know your signals');
    await expect(guide.rows).toHaveCount(7);
    // One run of text keeps the number and the title evenly spaced.
    await expect(guide.stepNames).toHaveText(signals.map((name, i) => (i + 1) + ' ' + name));
    expect(await guide.stepNames.evaluateAll(all => all.every(el => el.childNodes.length === 1))).toBe(true);
  });

  test('L2-008.1 ordered previews include exercise time', async ({ page, origin }) => {
    const guide = new OutlinePage(page, origin);
    for (const [title, objective, titles, formats] of [
      ['Know your signals', 'Connect body cues', signals, 'aveaeae'],
      ['Listen with care', 'Practice perspective', empathy, 'aeveae']
    ]) {
      await guide.browse();
      await expect(guide.title).toHaveText('Learn at your pace');
      await guide.choose(title);
      await expect(guide.title).toHaveText(title);
      await expect(guide.main).toContainText(objective);
      const minutes = { a: 4, v: 3, e: 3 };
      const labels = { a: 'Article', v: 'Video', e: 'Exercise' };
      const total = [...formats].reduce((sum, key) => sum + minutes[key], 0);
      await expect(guide.main).toContainText(titles.length + ' steps · ' + total + ' min');
      await expect(guide.rows).toHaveText(titles.map((name, i) =>
        (i + 1) + ' ' + name + ' · ' + labels[formats[i]] + ' · ' + minutes[formats[i]] + ' min'));
      expect(await guide.fits()).toBe(true);
    }
  });

  test('L2-008.1 an empty guide index links to available lessons', async ({ page, origin }) => {
    const guide = new OutlinePage(page, origin);
    const library = new DiscoveryPage(page, origin);
    await guide.emptyGuideIndex();
    await guide.browse();
    await expect(guide.title).toHaveText('Learn at your pace', { timeout: 2000 });
    await expect(guide.main).toContainText('No guided plans are published yet. Start with a single lesson.');
    await guide.browseLessons();
    await expect(library.count).toHaveText(/[1-9][0-9]* results/);
    await expect(library.titles.first()).toBeVisible();
  });

  test('L2-008.2 five pairs required and missing references rejected', async ({ page, origin }) => {
    const guide = new OutlinePage(page, origin);
    for (const change of [
      guides => {
        for (const guide of guides) guide.steps = guide.steps.filter(step => step.resource !== 'take-one-breath');
      },
      guides => { guides[1].steps[1].id = guides[1].steps[0].id; },
      guides => { guides[0].steps[0].resource = 'missing'; }
    ]) {
      await guide.breakOnce(change);
      await guide.visit();
      await expect(guide.recovery.message).toContainText('Plan unavailable');
      await expect(guide.start).toHaveCount(0);
      await guide.recovery.restore();
      await expect(guide.start).toBeVisible();
    }
  });

  test('L2-008.3 L2-013.2 disclose and retry start', async ({ page, origin }) => {
    const guide = new OutlinePage(page, origin);
    const lesson = new LessonPage(page, origin);
    await guide.visit();
    await expect(guide.main).toContainText('Saved in this browser only');
    await guide.deny();
    await guide.startPlan();
    await expect(guide.recovery.message).toContainText('Allow storage');
    await expect(guide.main).toContainText('0 of 7 complete');
    await guide.interrupt();
    await guide.recovery.restore();
    await expect(guide.recovery.retry).toBeEnabled();
    await guide.recovery.retryTwice();
    await expect(lesson.title).toHaveText(first);
    await expect(lesson.main).toContainText('Step 1 of 7');
    await guide.showOutline();
    await expect(guide.title).toHaveText('Know your signals');
    await expect(guide.start).toHaveCount(0);
  });

  test('L2-008.4 L2-021.1 L2-021.2 recover once and advance to the video', async ({ page, origin }) => {
    const guide = new OutlinePage(page, origin);
    const lesson = new LessonPage(page, origin);
    const player = new PlayerPanel(lesson);
    await guide.visit();
    await guide.startPlan();
    await expect(lesson.title).toHaveText(first);
    await expect(guide.complete).toBeVisible();
    await guide.deny();
    await guide.twice(guide.complete);
    await expect(guide.recovery.message).toContainText('Allow storage');
    await guide.interrupt();
    await guide.recovery.retryTwice();
    await expect(guide.recovery.retry).toBeEnabled();
    await expect(guide.count).toContainText('0 of 7 complete');
    await expect(guide.next).toHaveCount(0);
    await guide.recovery.retryTwice();
    await expect(guide.next).toHaveText('Next · Feelings in focus');
    await expect(guide.count).toContainText('1 of 7 complete');
    await expect(guide.currentSection).toHaveText('Guided plans');
    await guide.advance();
    await expect(guide.currentSection).toHaveText('Explore');
    await expect(guide.currentSection).toHaveAttribute('aria-current', 'location');
    await expect(player.play).toBeVisible();
    await expect(lesson.title).toHaveText(signals[1]);
    await expect(lesson.main).toContainText('Step 2 of 7');
    await guide.showOutline();
    await expect(guide.count).toContainText('1 of 7 complete');
    await expect(guide.rows.filter({ hasText: '✓' })).toHaveCount(1);
    await expect(guide.rows.first()).toContainText('✓');
    expect(await guide.fits()).toBe(true);
  });

  test('L2-008.4 follow the second sequence in order without skipping', async ({ page, origin }) => {
    const guide = new OutlinePage(page, origin);
    await guide.visit('empathy');
    await guide.startPlan();
    await expect(guide.title).toHaveText(empathy[0]);
    await guide.visit('empathy/try-pause');
    await expect(guide.recovery.message).toContainText('Plan unavailable');
    await guide.showOutline();
    await guide.choose('Resume · ' + empathy[0]);
    for (const [index, title] of empathy.entries()) {
      await expect(guide.title).toHaveText(title);
      await expect(guide.currentSection).toHaveText('Explore');
      await expect(guide.count).toContainText(index + ' of 6 complete');
      expect(await guide.fits()).toBe(true);
      await guide.twice(guide.complete);
      await expect(guide.count).toContainText((index + 1) + ' of 6 complete');
      if (index < 5) await guide.choose('Next · ' + empathy[index + 1]);
    }
    await guide.choose('View completed plan');
    await expect(guide.count).toContainText('6 of 6 complete');
  });

  test('L2-009.1 progress survives a step leaving its plan', async ({ page, origin }) => {
    const guide = new OutlinePage(page, origin);
    await guide.visit('empathy');
    await guide.startPlan();
    await guide.markComplete();
    await expect(guide.count).toContainText('1 of 6 complete');
    // Save progress against a longer edition of the plan.
    await guide.rename('try-empathy', 'try-retired');
    await guide.browse();
    await expect(guide.resume).toHaveCount(1);
    await guide.choose('Resume · Listen with care');
    await expect(guide.title).toHaveText(empathy[0]);
    await expect(guide.count).toContainText('0 of 6 complete');
    await guide.markComplete();
    await expect(guide.count).toContainText('1 of 6 complete');
    await guide.visit('empathy');
    await expect(guide.count).toContainText('1 of 6 complete');
  });

  persistent('L2-009.1 repeated shared step survives browser restart only in G', async ({ restart, origin }) => {
    const page = await restart();
    const guide = new OutlinePage(page, origin);
    await guide.visit('empathy');
    await guide.startPlan();
    await expect(guide.title).toHaveText(empathy[0]);
    await guide.visit();
    await guide.startPlan();
    await expect(guide.title).toHaveText(first);
    const peer = new OutlinePage(await page.context().newPage(), origin);
    await peer.open(page.url());
    await expect(peer.complete).toBeVisible();
    await guide.markComplete();
    await expect(guide.count).toContainText('1 of 7 complete');
    await peer.markComplete();
    await expect(peer.count).toContainText('1 of 7 complete');
    const fresh = new OutlinePage(await restart(), origin);
    await fresh.browse();
    await expect(fresh.resume).toHaveCount(2);
    await fresh.choose('Resume · Know your signals');
    await expect(fresh.title).toHaveText(signals[1]);
    await expect(fresh.count).toContainText('1 of 7 complete');
    await fresh.browse();
    await fresh.choose('Resume · Listen with care');
    await expect(fresh.title).toHaveText(empathy[0]);
    await expect(fresh.count).toContainText('0 of 6 complete');
    // Both plans include Take one breath. Finishing it in one leaves the other unchanged.
    await fresh.browse();
    await fresh.choose('Resume · Know your signals');
    for (const title of signals.slice(2)) {
      await fresh.markComplete();
      await fresh.choose('Next · ' + title);
    }
    await fresh.markComplete();
    await expect(fresh.count).toContainText('7 of 7 complete');
    await fresh.visit('empathy');
    await expect(fresh.count).toContainText('0 of 6 complete');
    await expect(fresh.reviews).toHaveCount(0);
  });

  test('L2-009.2 review every step and start a personal plan', async ({ page, origin }) => {
    const guide = new OutlinePage(page, origin);
    await guide.finish(signals);
    await expect(guide.main).toContainText('Plan complete');
    await expect(guide.reviews).toHaveCount(7);
    expect(await guide.fits()).toBe(true);
    for (const title of signals) {
      await guide.choose('Review · ' + title);
      await expect(guide.title).toHaveText(title);
      await expect(guide.uncheck).toBeVisible();
      await guide.showOutline();
      await expect(guide.count).toHaveText('7 of 7 complete · 100%');
    }
    await guide.choose('Start a personal plan');
    await expect(new PlansPage(page, origin).title).toHaveText('Build your plan');
  });

  test('L2-009.3 uncheck only after explicit retry and resume the gap', async ({ page, origin }) => {
    const guide = new OutlinePage(page, origin);
    await guide.finish(signals);
    await expect(guide.reviews).toHaveCount(7);
    await guide.choose('Review · Feelings in focus');
    await expect(guide.count).toContainText('7 of 7 complete');
    await guide.deny();
    await guide.undoStep();
    await expect(guide.recovery.message).toContainText('Allow storage');
    await guide.interrupt();
    await guide.recovery.retryTwice();
    await expect(guide.recovery.retry).toBeEnabled();
    await expect(guide.count).toContainText('7 of 7 complete');
    await guide.recovery.retryTwice();
    await expect(guide.count).toContainText('6 of 7 complete');
    await guide.showOutline();
    await expect(guide.reviews).toHaveCount(6);
    await expect(guide.count).toContainText('6 of 7 complete');
    await guide.choose('Resume · Feelings in focus');
    await expect(guide.main).toContainText('Step 2 of 7');
    await guide.markComplete();
    await guide.choose('View completed plan');
    await expect(guide.count).toContainText('7 of 7 complete');
  });

  test('L2-009.1 L2-005.3 transcript practice keeps the resumed guide after explicit completion', async ({ page, origin }) => {
    const guide = new OutlinePage(page, origin);
    const lesson = new LessonPage(page, origin);
    const player = new PlayerPanel(lesson);
    await guide.visit();
    await guide.startPlan();
    await guide.markComplete();
    await guide.advance();
    await player.openTranscript();
    await expect(lesson.activity).toBeVisible();
    await expect(guide.count).toContainText('1 of 7 complete');
    await guide.markComplete();
    await expect(guide.count).toContainText('2 of 7 complete');
    await lesson.beginActivity();
    await expect(lesson.title).toHaveText('Body scan');
    await expect(guide.main).toContainText('Step 3 of 7');
    await expect(guide.count).toContainText('2 of 7 complete');
  });
});
