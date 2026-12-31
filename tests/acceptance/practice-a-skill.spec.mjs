// Acceptance Test — Read an example and finish Body scan independently
// Traces to: L2-004.3, L2-005.1
// Description: Follow a direct lesson and check authored actions. Recover from mismatched releases and missing actions.
import { expect } from '@playwright/test';
import { bodyScan, matrix, test } from './practice-fixture.mjs';
import { LessonPage } from './release-pages.mjs';
import { ExercisePage } from './exercise-page.mjs';

matrix(() => {
  test('L2-005.1 direct practice and recovery', async ({ page, origin }) => {
    const exercise = new ExercisePage(page, origin);
    await exercise.open();
    await expect(exercise.title).toHaveText(bodyScan.title);
    await expect(exercise.text(bodyScan.finish)).toBeVisible();
    for (const value of [bodyScan.skill, bodyScan.purpose, 'Practice · 3 min', 'Optional', bodyScan.prompt]) {
      await expect(exercise.text(value)).toBeVisible();
    }
    await expect(exercise.steps).toHaveText(bodyScan.actions);
    for (const step of await exercise.steps.all()) {
      await expect(step).toBeVisible();
      await expect(step).toHaveCSS('list-style-type', 'decimal');
    }
    await exercise.complete();
    await expect(exercise.status).toHaveText('Practice finished.');
    await exercise.interruptOnce();
    await exercise.open();
    await expect(exercise.recovery.message).toHaveText('This exercise is unavailable. Your progress hasn’t changed.');
    await expect(exercise.recovery.retry).toBeFocused();
    await expect(exercise.finish).toHaveCount(0);
    await exercise.recovery.restore();
    await expect(exercise.title).toBeFocused();
    await expect(exercise.steps).toHaveText(bodyScan.actions);
    await expect(exercise.text(bodyScan.finish)).toBeVisible();
    await exercise.complete();
    await expect(exercise.status).toBeVisible();
    await expect(exercise.status).toHaveText('Practice finished.');
  });

  test('L2-004.3 reads the direct article in order and opens the named exercise', async ({ page, origin, hasTouch }) => {
    const lesson = new LessonPage(page, origin);
    expect((await lesson.openArticle('body-cues')).ok()).toBe(true);
    await expect(lesson.title).toHaveText('What is this feeling?');
    await expect(lesson.activity).toBeVisible();
    await expect(lesson.reading).toHaveText([
      'What is this feeling?',
      'Connect a sensation to a feeling so you can respond with more care.',
      'Before a meeting',
      'Your shoulders lift as you wait to speak. Is it fear of getting it wrong, or excitement about sharing your idea? Try each word and notice which fits.',
      'Try this',
      'Settle your feet. Notice one sensation in your shoulders or hands. Try two feeling words and choose the closer one.',
      'Try Body scan'
    ]);
    for (const part of await lesson.reading.all()) await expect(part).toBeVisible();
    const exercise = await lesson.follow(hasTouch);
    await expect(page).toHaveURL(origin + '/exercise/body-scan?release=v1');
    await expect(exercise.title).toHaveText('Body scan');
    await expect(exercise.finish).toBeVisible();
    await expect(exercise.controls).toHaveCount(0);
    await expect(exercise.text(bodyScan.prompt)).toBeVisible();
    await expect(exercise.steps).toHaveText([
      'Settle your feet.', 'Notice one sensation in your shoulders or hands.',
      'Try two feeling words and choose the closer one.'
    ]);
  });

  test('L2-004.3 refuses a release change during navigation', async ({ page, origin, hasTouch }) => {
    const lesson = new LessonPage(page, origin);
    await lesson.openArticle('body-cues');
    await expect(lesson.activity).toBeVisible();
    await page.route('**/catalog.json', async route => {
      const response = await route.fetch();
      const catalog = await response.json();
      catalog.release = 'other';
      for (const card of catalog.cards) card.path = card.path.replace('/v1/', '/other/');
      await route.fulfill({ response, json: catalog });
    }, { times: 1 });
    await page.route('**/content/other/body-scan.json', async route => {
      const response = await route.fetch({ url: origin + '/content/v1/body-scan.json' });
      await route.fulfill({ response, json: { ...await response.json(), release: 'other' } });
    });
    const exercise = await lesson.follow(hasTouch);
    await expect(exercise.recovery.message).toContainText('Lesson unavailable');
    await expect(exercise.steps).toHaveCount(0);
    await exercise.recovery.restore();
    await expect(exercise.title).toHaveText('Body scan');
  });

  for (const field of ['id', 'release']) {
    test('L2-004.3 rejects a mismatched exercise ' + field + ' and retries', async ({ page, origin, hasTouch }) => {
      const lesson = new LessonPage(page, origin);
      await page.route('**/content/v1/body-scan.json', async route => {
        const response = await route.fetch();
        await route.fulfill({ response, json: { ...await response.json(), [field]: 'other' } });
      }, { times: 1 });
      await lesson.openArticle('body-cues');
      await expect(lesson.recovery.message).toContainText('Lesson unavailable');
      await expect(lesson.activity).toHaveCount(0);
      await expect(lesson.recovery.retry).toBeFocused();
      await lesson.recovery.restore();
      await expect(lesson.activity).toBeVisible();
      const exercise = await lesson.follow(hasTouch);
      await expect(exercise.title).toHaveText('Body scan');
    });
  }
});
