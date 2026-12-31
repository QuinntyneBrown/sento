// Acceptance Test — Create a personal plan
// Traces to: L2-010.1, L2-010.2, L2-010.3
// Description: Save boundary goals, recover invalid drafts and retry a denied insert.
import { expect } from '@playwright/test';
import { matrix, test } from './practice-fixture.mjs';
import { PlanEditor, PersonalPlanPage } from './plan-editor.mjs';

matrix(() => {
  for (const length of [1, 200]) {
    test('L2-010.1 saves ' + length + ' code points', async ({ page, origin }) => {
      const editor = new PlanEditor(page, origin);
      const plans = new PersonalPlanPage(page, origin);
      const goal = '🌱'.repeat(length);
      await editor.open();
      await editor.enter('  ' + goal + '  ');
      await editor.select();
      await editor.save();
      await expect(plans.rows).toHaveCount(1);
      await plans.reload();
      await expect(plans.goals).toHaveText([goal]);
      expect(await plans.goals.textContent()).toBe(goal);
      await expect(plans.items).toHaveText(['Body scan']);
      await expect(plans.progress).toHaveAccessibleName('0 of 1 complete · 0%');
      await expect(plans.rows).toContainText('0 of 1 complete · 0%');
      expect(await plans.fits()).toBe(true);
    });
  }

  test('L2-010.2 links all errors and retains valid values', async ({ page, origin }) => {
    const editor = new PlanEditor(page, origin);
    const plans = new PersonalPlanPage(page, origin);
    await editor.open();
    await editor.enter('   ');
    await editor.save();
    await expect(editor.goal).toBeFocused();
    await expect(editor.goal).toHaveAccessibleDescription(/Enter a goal/);
    await expect(editor.exercise).toHaveAccessibleDescription(/Choose at least one exercise/);
    await expect(plans.empty).toBeVisible();
    await editor.enter('Pause');
    await editor.save();
    await expect(editor.exercise).toBeFocused();
    await expect(editor.exercise).toHaveAccessibleDescription(/Choose at least one exercise/);
    await expect(editor.goal).toHaveValue('Pause');
    await expect(plans.empty).toBeVisible();
    await editor.select();
    for (const [value, explanation] of [['   ', /Enter a goal/], ['🌱'.repeat(201), /Shorten your goal to 200/]]) {
      await editor.enter(value);
      await editor.save();
      await expect(editor.goal).toBeFocused();
      await expect(editor.goal).toHaveAccessibleDescription(explanation);
      await expect(editor.goal).toHaveValue(value);
      await expect(editor.exercise).toBeChecked();
      await expect(editor.exercise).toHaveAccessibleDescription('');
      await expect(plans.empty).toBeVisible();
    }
    await plans.reload();
    await expect(plans.empty).toBeVisible();
    await expect(plans.rows).toHaveCount(0);
  });

  for (const draft of ['', '🌱'.repeat(201)]) {
    test('L2-010.3 corrects ' + (draft ? 'long' : 'blank') + ' goal and inserts once', async ({ page, origin }) => {
      const editor = new PlanEditor(page, origin);
      const plans = new PersonalPlanPage(page, origin);
      await editor.open();
      await editor.save();
      await editor.enter(draft);
      await editor.select();
      await editor.save();
      await expect.soft(editor.goal).toBeFocused();
      await editor.enter('Pause');
      await editor.reselect();
      await editor.twice();
      await expect(plans.rows).toHaveCount(1);
      await plans.reload();
      await expect(plans.goals).toHaveText(['Pause']);
      await expect(plans.rows).toHaveCount(1);
      await expect(plans.items).toHaveText(['Body scan']);
    });
  }

  test('L2-010.1 keeps two distinct published exercises', async ({ page, origin }) => {
    const editor = new PlanEditor(page, origin);
    const plans = new PersonalPlanPage(page, origin);
    await editor.open();
    await editor.enter('Compare');
    await editor.select();
    await editor.selectAnother();
    await editor.save();
    await expect(plans.rows).toHaveCount(1);
    await plans.reload();
    await expect(plans.items).toHaveText(['Body scan', 'Switch seats']);
    await expect(plans.rows).toContainText('0 of 2 complete · 0%');
  });

  for (const fault of ['abortOnce', 'denyTransaction']) {
    test('L2-010.1 ' + fault + ' keeps the earlier plan and retries once', async ({ page, origin }) => {
      const editor = new PlanEditor(page, origin);
      const plans = new PersonalPlanPage(page, origin);
      await editor.open();
      await editor.enter('Pause');
      await editor.select();
      await editor.save();
      await expect(plans.goals).toHaveText(['Pause']);
      await editor.enter('Notice');
      await editor.select();
      await editor[fault]();
      await editor.save();
      await expect(editor.recovery.message).toContainText('Plan not saved');
      await expect(editor.goal).toHaveValue('Notice');
      await expect(editor.exercise).toBeChecked();
      await expect(editor.exercise).toHaveAccessibleDescription('');
      await expect(plans.goals).toHaveText(['Pause']);
      await editor.recovery.restore();
      await expect(plans.rows).toHaveCount(2);
      await plans.reload();
      await expect(plans.rows).toHaveCount(2);
      expect((await plans.goals.allTextContents()).sort()).toEqual(['Notice', 'Pause']);
      await expect(plans.items).toHaveText(['Body scan', 'Body scan']);
    });
  }
});
