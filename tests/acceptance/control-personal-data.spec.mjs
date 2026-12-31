// Acceptance Test — Private reflection
// Traces to: L2-013.1
// Description: Inspect direct, video follow-up and recovered prompts through finish.
import { expect } from '@playwright/test';
import { bodyScan, matrix, test } from './practice-fixture.mjs';
import { ExercisePage } from './exercise-page.mjs';

matrix(() => {
  test('L2-013.1 private thought without answer controls', async ({ page, origin }) => {
    const exercise = new ExercisePage(page, origin);
    for (const entry of ['direct', 'video', 'retry']) {
      if (entry === 'video') await exercise.followVideo();
      else {
        if (entry === 'retry') await exercise.interruptOnce();
        await exercise.open();
        if (entry === 'retry') {
          await expect(exercise.recovery.message).toBeVisible();
          await expect(exercise.controls).toHaveCount(0);
          await expect(exercise.capture).toHaveCount(0);
          await exercise.recovery.restore();
        }
      }
      await expect(exercise.title).toHaveText(bodyScan.title);
      await expect(exercise.text('Keep the answer in your thoughts. Nothing is recorded.')).toBeVisible();
      await expect(exercise.text(bodyScan.prompt)).toBeVisible();
      await expect(exercise.controls).toHaveCount(0);
      await expect(exercise.capture).toHaveCount(0);
      await expect(exercise.buttons).toHaveCount(1);
      await exercise.complete();
      await expect(exercise.buttons).toHaveCount(0);
      await expect(exercise.status).toHaveText('Practice finished.');
      await expect(exercise.controls).toHaveCount(0);
      await expect(exercise.capture).toHaveCount(0);
    }
  });
});
