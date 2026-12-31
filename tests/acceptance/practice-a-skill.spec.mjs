// Acceptance Test — Finish Body scan independently
// Traces to: L2-005.1
// Description: Compare authored instructions, reject missing actions and retry.
import { expect } from '@playwright/test';
import { bodyScan, matrix, test } from './practice-fixture.mjs';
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
});
