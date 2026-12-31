// Acceptance Test — Create a personal plan
// Traces to: L2-010.1, L2-010.2, L2-010.3, L2-010.4
// Description: Save boundary goals, recover invalid drafts and retry a denied insert. Add an exercise from its lesson.
import { expect } from '@playwright/test';
import { matrix, test } from './practice-fixture.mjs';
import { PlanEditor, PersonalPlanPage } from './plan-editor.mjs';
import { LessonPage } from './release-pages.mjs';
import { AddDialog, records, failWrite } from './lesson-plans.mjs';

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

const p = { id: 'P', goal: 'Name a feeling', items: [{ id: 'body-scan', done: true }] };
const q = { id: 'Q', goal: 'Try a pause', items: [{ id: 'switch-seats', done: false }] };
const added = { ...p, items: [...p.items, { id: 'compare-two-moments', done: false }] };

matrix(() => {
  test.describe.configure({ mode: 'parallel' });
  test('L2-010.4 draft, saved plan and duplicate recovery', async ({ page, origin, hasTouch }) => {
    const lesson = new LessonPage(page, origin, 'Compare two moments');
    const chooser = new AddDialog(page, origin);
    const editor = new PlanEditor(page, origin);
    await lesson.openArticle('patterns');
    await records(page, [p, q]);
    const exercise = await lesson.follow(hasTouch);
    await expect(exercise.title).toHaveText('Compare two moments');
    await expect(exercise.add).toBeVisible();
    await exercise.addToPlan();
    await expect(chooser.destination(p.goal)).toBeEnabled();
    await chooser.draft();
    await expect(editor.selected).toHaveCount(1);
    await expect(editor.selected).toHaveAccessibleName(/Compare two moments/);
    const plans = new PersonalPlanPage(page, origin);
    await editor.enter('Draft from lesson');
    await editor.save();
    await expect(plans.rows).toHaveCount(3);
    await expect(plans.items).toHaveCount(3);
    await lesson.openArticle('patterns');
    await lesson.follow(hasTouch);

    await exercise.addToPlan();
    await chooser.choose(p.goal);
    await expect(exercise.status).toHaveText('Added to plan.');
    await page.reload();
    await exercise.complete();
    await expect(exercise.status).toHaveText('Practice finished.');
    await exercise.addToPlan();
    await expect(chooser.destination(p.goal + ' · Already added')).toBeDisabled();
    await expect(chooser.destination(q.goal)).toBeEnabled();
    expect(await chooser.fits()).toBe(true);
    await chooser.draft();
    await expect(editor.selected).toHaveCount(1);
    await expect(editor.selected).toHaveAccessibleName(/Compare two moments/);
    await plans.reload();
    await expect(plans.rows).toHaveCount(3);
    await editor.cancel();
    await expect(exercise.title).toHaveText('Compare two moments');
    await exercise.addToPlan();
    await expect(chooser.destination(p.goal + ' · Already added')).toBeDisabled();
    const rows = await records(page);
    const draft = rows.find(row => row.goal === 'Draft from lesson');
    expect(draft.items).toEqual([{ id: 'compare-two-moments', done: false }]);
    expect(rows.filter(row => row !== draft)).toEqual([added, q]);
  });

  test('L2-010.4 dismiss and retry a second destination without stale success', async ({ page, origin, hasTouch }) => {
    const lesson = new LessonPage(page, origin, 'Compare two moments');
    const chooser = new AddDialog(page, origin);
    await lesson.openArticle('patterns');
    await records(page, [p, q]);
    const exercise = await lesson.follow(hasTouch);
    await exercise.addToPlan();
    await chooser.choose(p.goal);
    await expect(exercise.status).toHaveText('Added to plan.');
    await exercise.addToPlan();
    await chooser.dismiss();
    await expect(exercise.add).toBeFocused();
    await expect(exercise.status).toHaveCount(0);
    expect(await records(page)).toEqual([added, q]);
    await exercise.addToPlan();
    await failWrite(page, 'denied');
    await chooser.choose(q.goal);
    await expect(chooser.recovery.retry).toBeFocused();
    await chooser.recovery.restore();
    await expect(exercise.status).toHaveText('Added to plan.');
    expect(await records(page)).toEqual([added, { ...q, items: [...q.items, added.items[1]] }]);
  });

  for (const fault of ['denied', 'aborted', 'concurrent add', 'changed goal']) {
    test('L2-010.4 ' + fault, async ({ page, origin, hasTouch }) => {
      const lesson = new LessonPage(page, origin, 'Compare two moments');
      const chooser = new AddDialog(page, origin);
      await lesson.openArticle('patterns');
      await records(page, [p, q]);
      const exercise = await lesson.follow(hasTouch);
      await expect(exercise.add).toBeVisible();
      await exercise.addToPlan();
      await expect(chooser.destination(p.goal)).toBeEnabled();
      const edited = { ...p, goal: 'Revised goal' };
      if (fault === 'concurrent add') await records(page, [added]);
      else if (fault === 'changed goal') await records(page, [edited]);
      else await failWrite(page, fault);
      await chooser.choose(p.goal);
      if (fault === 'changed goal') {
        await expect(chooser.recovery.message).toContainText('Plan changed');
        expect(await records(page)).toEqual([edited, q]);
        await chooser.dismiss();
        await expect(exercise.add).toBeFocused();
        await exercise.addToPlan();
        await expect(chooser.destination(edited.goal)).toBeEnabled();
        return;
      }
      if (fault !== 'concurrent add') {
        await expect(chooser.recovery.message).toContainText('Nothing changed');
        await expect(chooser.recovery.retry).toBeFocused();
        await expect(exercise.status).toHaveCount(0);
        expect(await records(page)).toEqual([p, q]);
        await chooser.recovery.restore();
      }
      await expect(exercise.status).toHaveText('Added to plan.');
      expect(await records(page)).toEqual([added, q]);
    });
  }
});
