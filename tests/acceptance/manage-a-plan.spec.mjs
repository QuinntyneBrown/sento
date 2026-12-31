// Acceptance Test — Create, track, reopen and revise a personal plan
// Traces to: L2-010.1, L2-010.2, L2-010.3, L2-010.4, L2-011.1, L2-011.2, L2-011.3, L2-012.1, L2-012.2, L2-012.3
// Description: Add lesson exercises, validate drafts, reverse and complete progress, distinguish identical goals and preserve checks on save, retry or cancel.
import { chromium, expect } from '@playwright/test';
import { matrix, test } from './practice-fixture.mjs';
import { PlanEditor, PersonalPlanPage, PlansPage, StatusNotice } from './plan-editor.mjs';
import { LessonPage } from './release-pages.mjs';
import { AddDialog, records, failWrite } from './lesson-plans.mjs';

matrix(() => {
  test('L2-011.2 practice from a saved plan and reverse progress across reloads', async ({ page, origin, hasTouch }) => {
    const lesson = new LessonPage(page, origin);
    const editor = new PlanEditor(page, origin);
    const plans = new PersonalPlanPage(page, origin);
    const dialog = new AddDialog(page, origin);
    const goal = 'Pause before a meeting';
    const plan = plans.plan(goal);
    await lesson.openArticle('body-cues');
    const exercise = await lesson.follow(hasTouch);
    await exercise.complete();
    await exercise.addToPlan();
    await dialog.draft();
    await expect(editor.exercise).toBeChecked();
    await editor.enter(goal);
    await editor.add('Take one breath');
    await editor.save();
    await expect(plan.progress).toHaveAccessibleName('0 of 2 complete · 0%');
    await plans.reload();
    await plan.open();
    await plan.box('Body scan').check();
    await expect(plan.progress).toHaveAccessibleName('1 of 2 complete · 50%');
    const link = plan.practice('Take one breath');
    await expect(link).toHaveAttribute('href', '/exercise/take-one-breath');
    await link.click();
    await plans.reload();
    await expect(exercise.title).toHaveText('Take one breath');
    await exercise.complete();
    await exercise.myPlans();
    await plan.open();
    await expect(plan.box('Body scan')).toBeChecked();
    await expect(plan.box('Take one breath')).not.toBeChecked();
    await plan.box('Take one breath').check();
    await expect(plan.badge).toHaveText('Complete');
    await lesson.openArticle('body-cues');
    await lesson.myPlans();
    await plan.open();
    await expect(plan.progress).toHaveAccessibleName('2 of 2 complete · 100%');
    await plan.box('Body scan').uncheck();
    await expect(plan.badge).toHaveText('In progress');
    await plans.reload();
    await plan.open();
    await expect(plan.box('Body scan')).not.toBeChecked();
    await expect(plan.box('Take one breath')).toBeChecked();
    await expect(plan.progress).toHaveAccessibleName('1 of 2 complete · 50%');
    expect(await plans.fits()).toBe(true);
  });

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

async function prepare(editor, plans, single = false) {
  await editor.open();
  for (let n = 1; n <= (single ? 1 : 2); n++) {
    await editor.enter('Pause');
    await editor.select();
    if (!single) await editor.selectAnother();
    await editor.save();
    await expect(plans.rows).toHaveCount(n);
  }
  for (const [index, name] of (single ? ['Body scan'] : ['Body scan', 'Switch seats']).entries()) {
    await plans.openPlan(index);
    await plans.checkState(index, name).check();
    await expect(plans.progress.nth(index)).toHaveAccessibleName(single ? '1 of 1 complete · 100%' : '1 of 2 complete · 50%');
  }
}

async function verifyPair(plans, revised = false) {
  await expect(plans.goals).toHaveText([revised ? 'Listen' : 'Pause', 'Pause']);
  await expect(plans.opener(0)).toBeVisible();
  await plans.openPlan(0);
  await expect(plans.checkState(0, 'Body scan')).toBeChecked();
  const unfinished = plans.checkState(0, revised ? 'Compare two moments' : 'Switch seats');
  await expect(unfinished).toBeVisible();
  await expect(unfinished).not.toBeChecked();
  if (revised) await expect(plans.checkState(0, 'Switch seats')).toHaveCount(0);
  await plans.openPlan(1);
  await expect(plans.checkState(1, 'Body scan')).toBeVisible();
  await expect(plans.checkState(1, 'Body scan')).not.toBeChecked();
  await expect(plans.checkState(1, 'Switch seats')).toBeChecked();
  expect(await plans.fits()).toBe(true);
}

const persistent = test.extend({
  restart: async ({ viewport, hasTouch, colorScheme }, use, info) => {
    let context;
    try {
      await use(async () => {
        await context?.close();
        context = await chromium.launchPersistentContext(info.outputPath('profile'), {
          viewport, hasTouch, colorScheme,
        });
        return context.pages()[0];
      });
    } finally {
      await context?.close();
    }
  },
});

async function reopen(restart, origin) {
  const page = await restart();
  await new PlanEditor(page, origin).open();
  return new PlansPage(page, origin);
}

matrix(() => {
  persistent('L2-012.1 opens equal goals separately after restart', async ({ origin, restart }) => {
    const page = await restart();
    await prepare(new PlanEditor(page, origin), new PlansPage(page, origin));
    await verifyPair(await reopen(restart, origin));
  });

  persistent('L2-012.2 retains completed exercise after replacement and denied write', async ({ origin, restart }) => {
    const page = await restart();
    const editor = new PlanEditor(page, origin);
    const plans = new PlansPage(page, origin);
    const notice = new StatusNotice(page);
    await prepare(editor, plans);
    await plans.reload();
    await verifyPair(plans);
    await expect(plans.editButton(0)).toBeVisible();
    await plans.edit(0);
    await expect(editor.goal).toHaveValue('Pause');
    await editor.remove('Body scan');
    await editor.remove('Switch seats');
    await editor.saveChanges();
    await expect(editor.exercise).toHaveAccessibleDescription(/Choose at least one exercise/);
    await editor.cancel();
    await expect(plans.editButton(0)).toBeVisible();
    await plans.edit(0);
    await expect(editor.exercise).toBeChecked();
    await editor.enter('Listen');
    await editor.remove('Switch seats');
    await editor.add('Compare two moments');
    await editor.denyTransaction();
    await editor.saveChanges();
    await expect(editor.recovery.message).toContainText('Plan not saved');
    await expect(editor.goal).toHaveValue('Listen');
    await expect(editor.choice('Compare two moments')).toBeChecked();
    const observer = await page.context().newPage();
    const observerPlans = new PlansPage(observer, origin);
    await new PlanEditor(observer, origin).open();
    await verifyPair(observerPlans);
    for (const fault of ['denied', 'abort']) {
      await failWrite(page, fault);
      await editor.recovery.restore();
      await expect(editor.recovery.message).toContainText('Plan not saved');
      await expect(editor.goal).toHaveValue('Listen');
      await observerPlans.reload();
      await verifyPair(observerPlans);
    }
    await observer.close();
    await editor.recovery.restore();
    await expect(editor.recovery.message).toBeHidden();
    await expect(notice.message).toHaveText('Changes saved.');
    await plans.reload();
    await verifyPair(plans, true);
    await verifyPair(await reopen(restart, origin), true);
  });

  test('L2-012.3 cancels an empty selection without changing the original', async ({ page, origin }) => {
    const editor = new PlanEditor(page, origin);
    const plans = new PlansPage(page, origin);
    await prepare(editor, plans, true);
    await plans.reload();
    await plans.openPlan(0);
    await expect(plans.editButton(0)).toBeVisible();
    await plans.edit(0);
    await editor.enter('Discard this');
    await editor.remove('Body scan');
    await editor.saveChanges();
    await expect(editor.recovery.message).toContainText('Choose at least one exercise');
    await expect(editor.exercise).toBeFocused();
    await expect(editor.exercise).toHaveAccessibleDescription(/Choose at least one exercise/);
    await editor.cancel();
    await expect(editor.recovery.message).toBeHidden();
    await expect(plans.goals).toBeFocused();
    await plans.reload();
    await plans.openPlan(0);
    await expect(plans.goals).toHaveText(['Pause']);
    await expect(plans.checkState(0, 'Body scan')).toBeChecked();
    await expect(plans.progress).toHaveAccessibleName('1 of 1 complete · 100%');
  });

  test('L2-012.2 rejects a stale edit after another tab commits', async ({ page, origin }) => {
    const editor = new PlanEditor(page, origin);
    const plans = new PlansPage(page, origin);
    await prepare(editor, plans, true);
    await plans.reload();
    await plans.openPlan(0);
    await expect(plans.editButton(0)).toBeVisible();
    await plans.edit(0);
    await editor.enter('Stale');
    const peer = await page.context().newPage();
    const other = new PlanEditor(peer, origin);
    const list = new PlansPage(peer, origin);
    await other.open();
    await list.openPlan(0);
    await list.edit(0);
    await other.enter('Newer');
    await other.saveChanges();
    await expect(list.goals).toHaveText(['Newer']);
    await editor.saveChanges();
    await expect(editor.recovery.message).toContainText('Plan changed');
    await expect(editor.goal).toHaveValue('Stale');
    await plans.reload();
    await expect(plans.goals).toHaveText(['Newer']);
    await plans.openPlan(0);
    await expect(plans.checkState(0, 'Body scan')).toBeChecked();
  });
});

async function practice(page, origin) {
  const editor = new PlanEditor(page, origin);
  const plans = new PersonalPlanPage(page, origin);
  await editor.open();
  await editor.create('P');
  await editor.create('Q');
  await plans.plan('P').open();
  return { editor, plans, p: plans.plan('P'), q: plans.plan('Q') };
}

matrix(() => {
  test('L2-011.1 two views mark the same exercise done once', async ({ page, origin }) => {
    const { plans, p } = await practice(page, origin);
    const other = await plans.otherView();
    const second = other.plan('P');
    await second.open();
    await expect(second.progress).toHaveAccessibleName('0 of 3 complete · 0%');
    await expect(p.box('Body scan')).toBeVisible();
    await p.box('Body scan').check();
    await expect(p.notice.message).toHaveText('1 of 3 complete · 33%');
    await second.box('Body scan').check();
    await expect(second.notice.message).toHaveText('1 of 3 complete · 33%');
    await plans.reload();
    await p.open();
    await expect(p.progress).toHaveAccessibleName('1 of 3 complete · 33%');
    await expect(p.box('Body scan')).toBeChecked();
    await p.box('Body scan').uncheck();
    await expect(p.notice.message).toHaveText('0 of 3 complete · 0%');
    await plans.reload();
    await p.open();
    await expect(p.box('Body scan')).not.toBeChecked();
    await expect(plans.plan('Q').row).toContainText('0 of 3 complete · 0%');
  });

  test('L2-011.1 denied check preserves saved progress and retries', async ({ page, origin }) => {
    const { editor, plans, p } = await practice(page, origin);
    await editor.denyTransaction();
    await expect(p.box('Body scan')).toBeVisible();
    await p.box('Body scan').click();
    await expect(plans.recovery.message).toContainText('Progress not saved');
    await expect(p.box('Body scan')).not.toBeChecked();
    await expect(p.row).toContainText('0 of 3 complete · 0%');
    const other = await plans.otherView();
    await expect(other.plan('P').row).toContainText('0 of 3 complete · 0%');
    await plans.recovery.restore();
    await expect(p.notice.message).toHaveText('1 of 3 complete · 33%');
    await expect(plans.recovery.message).toBeHidden();
    await other.reload();
    await expect(other.plan('P').row).toContainText('1 of 3 complete · 33%');
    await expect(other.plan('Q').row).toContainText('0 of 3 complete · 0%');
  });
});

async function twoDone(p) {
  await p.box('Body scan').check();
  await expect(p.notice.message).toHaveText('1 of 3 complete · 33%');
  await p.box('Compare two moments').check();
  await expect(p.notice.message).toHaveText('2 of 3 complete · 67%');
}

matrix(() => {
  test('L2-011.2 reversing completion survives reload', async ({ page, origin }) => {
    const { plans, p } = await practice(page, origin);
    await twoDone(p);
    await p.box('Take one breath').check();
    await expect(p.notice.message).toHaveText('3 of 3 complete · 100%');
    await p.box('Take one breath').uncheck();
    await expect(p.notice.message).toHaveText('2 of 3 complete · 67%');
    await plans.reload();
    await p.open();
    await expect(p.progress).toHaveAccessibleName('2 of 3 complete · 67%');
    await expect(p.box('Take one breath')).not.toBeChecked();
    await expect(p.badge).toHaveText('In progress');
    await expect(p.another).toBeHidden();
    await expect(p.review).toBeHidden();
  });

  test('L2-011.2 reject stale change and refresh before reversing', async ({ page, origin }) => {
    const { plans, p } = await practice(page, origin);
    await twoDone(p);
    const other = await plans.otherView();
    const stale = other.plan('P');
    await stale.open();
    await expect(stale.row).toContainText('2 of 3 complete · 67%');
    await p.box('Take one breath').check();
    await expect(p.notice.message).toHaveText('3 of 3 complete · 100%');
    await stale.box('Body scan').click();
    await expect(other.recovery.message).toContainText('Plan changed');
    await stale.refresh.click();
    await expect(stale.notice.message).toHaveText('3 of 3 complete · 100%');
    await expect(stale.box('Body scan')).toBeChecked();
    await stale.box('Take one breath').uncheck();
    await expect(stale.notice.message).toHaveText('2 of 3 complete · 67%');
    await plans.reload();
    await p.open();
    await expect(p.badge).toHaveText('In progress');
    await expect(p.notice.message).toHaveText('2 of 3 complete · 67%');
    await p.box('Take one breath').check();
    await expect(p.badge).toHaveText('Complete');
    await p.another.click();
    await expect(new PlanEditor(page, origin).goal).toBeFocused();
  });

  test('L2-011.3 finish again, review and start another without changing Q', async ({ page, origin }) => {
    const { plans, p, editor } = await practice(page, origin);
    await twoDone(p);
    const other = await plans.otherView();
    const q = other.plan('Q');
    await q.open();
    const original = (await editor.plans()).find(plan => plan.goal === 'Q');
    await expect(q.row).toContainText('0 of 3 complete · 0%');
    await p.box('Take one breath').check();
    await expect(p.notice.message).toHaveText('3 of 3 complete · 100%');
    await expect(p.review).toBeVisible();
    await expect(p.another).toBeVisible();
    await p.box('Take one breath').uncheck();
    await expect(p.badge).toHaveText('In progress');
    await expect(p.another).toBeHidden();
    await expect(p.review).toBeHidden();
    await p.box('Take one breath').check();
    await expect(p.badge).toHaveText('Complete');
    await expect(p.progress).toHaveAccessibleName('3 of 3 complete · 100%');
    await expect(q.row).toContainText('0 of 3 complete · 0%');
    expect(await plans.fits()).toBe(true);
    await p.review.click();
    await expect(plans.title).toHaveText('Body scan');
    await plans.reloadPlans();
    await p.open();
    await p.another.click();
    await expect(editor.goal).toBeFocused();
    await expect(editor.goal).toHaveValue('');
    await expect(editor.exercise).not.toBeChecked();
    await editor.create('R');
    await expect(plans.rows).toHaveCount(3);
    await other.reload();
    await q.open();
    await expect(q.row).toContainText('0 of 3 complete · 0%');
    for (const name of ['Body scan', 'Compare two moments', 'Take one breath']) {
      await expect(q.box(name)).not.toBeChecked();
    }
    await expect(other.plan('P').row).toContainText('3 of 3 complete · 100%');
    expect((await editor.plans()).find(plan => plan.goal === 'Q')).toEqual(original);
    await expect(other.plan('R').row).toContainText('0 of 3 complete · 0%');
  });
});

matrix(() => {
  test('L2-011.2 abort after put keeps the completed plan until retry', async ({ page, origin }) => {
    const { plans, p, editor } = await practice(page, origin);
    await twoDone(p);
    await p.box('Take one breath').check();
    await expect(p.badge).toHaveText('Complete');
    const before = await editor.plans();
    await editor.abortOnce('put');
    await p.box('Take one breath').click();
    await expect(plans.recovery.message).toContainText('Progress not saved');
    await expect(p.box('Take one breath')).toBeChecked();
    await expect(p.notice.message).toHaveText('3 of 3 complete · 100%');
    expect(await editor.plans()).toEqual(before);
    await plans.recovery.restore();
    await expect(p.notice.message).toHaveText('2 of 3 complete · 67%');
    await plans.reload();
    await p.open();
    await expect(p.badge).toHaveText('In progress');
    await expect(p.box('Take one breath')).not.toBeChecked();
  });
});
