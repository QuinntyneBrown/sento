// Acceptance Test — Recover an unsaved plan change
// Traces to: L2-021.1, L2-021.2
// Description: Preserve a failed intent and verify one durable mutation after two retries.
import { expect } from '@playwright/test';
import { matrix, test } from './practice-fixture.mjs';
import { PlanEditor, PlansPage, StatusNotice } from './plan-editor.mjs';
import { AddDialog, records } from './lesson-plans.mjs';
import { LessonPage } from './release-pages.mjs';
import { ConfirmDialog } from './deletion-peer.mjs';
import { WriteFault } from './write-fault.mjs';

const p = { id: 'P', goal: 'Pause', items: [{ id: 'body-scan', done: false }] };
const q = { id: 'Q', goal: 'Listen', items: [{ id: 'switch-seats', done: true }] };
const revised = { ...p, goal: 'Notice' };
const checked = { ...p, items: [{ id: 'body-scan', done: true }] };
const added = { ...p, items: [...p.items, { id: 'compare-two-moments', done: false }] };

matrix(() => {
  test.describe.configure({ mode: 'parallel' });
  for (const name of ['SecurityError', 'QuotaExceededError']) {
    for (const action of ['create', 'edit', 'add', 'check']) {
      for (const criterion of ['L2-021.1', 'L2-021.2']) {
        test(criterion + ' ' + action + ' ' + name, async ({ page, origin, hasTouch }) => {
          const editor = new PlanEditor(page, origin);
          const plans = new PlansPage(page, origin);
          const chooser = new AddDialog(page, origin);
          const lesson = new LessonPage(page, origin, 'Compare two moments');
          const fault = new WriteFault(page);
          let status = new StatusNotice(page).message;
          const recovery = action === 'add' ? chooser.recovery : editor.recovery;
          await lesson.openArticle('patterns');
          await records(page, [p, q]);
          if (action === 'add') {
            const exercise = await lesson.follow(hasTouch);
            status = exercise.status;
            await exercise.addToPlan();
            await fault.install(name);
            await chooser.choose(p.goal);
          } else if (action === 'check') {
            await editor.open();
            await plans.openPlan(0);
            status = plans.plan(p.goal).notice.message;
            await fault.install(name);
            await plans.toggle(0, 'Body scan');
          } else {
            await editor.open();
            await expect(plans.goals).toHaveText([p.goal, q.goal]);
            if (action === 'edit') {
              await plans.openPlan(0);
              await plans.edit(0);
            } else await editor.select();
            await editor.enter(revised.goal);
            await fault.install(name);
            if (action === 'edit') await editor.saveChanges();
            else await editor.save();
          }
          await expect(recovery.retry).toBeFocused();
          const { aborted, committed } = await fault.inspect();
          expect(aborted).toHaveLength(1);
          const key = action === 'create' ? aborted[0].key : p.id;
          expect(aborted).toEqual([{ name, key }]);
          expect(committed).toEqual([]);
          expect(await records(page)).toEqual([p, q]);
          if (action === 'add') {
            await expect(chooser.dialog).toContainText('Compare two moments');
            await expect(status).toHaveCount(0);
          } else if (action === 'check') {
            await expect(status).toHaveText('0 of 1 complete · 0%');
            await expect(plans.checkState(0, 'Body scan')).not.toBeChecked();
          } else {
            await expect(editor.goal).toHaveValue(revised.goal);
            await expect(editor.exercise).toBeChecked();
            await expect(status).toBeEmpty();
          }
          expect(await editor.fits()).toBe(true);
          if (criterion === 'L2-021.1') {
            await expect(recovery.message).toContainText(/allow browser storage or free up space/i);
            return;
          }
          await fault.restore();
          expect(await recovery.retryTwice()).toEqual({ visible: true, disabled: true });
          await expect(status).toHaveText({
            create: 'Plan saved.', edit: 'Changes saved.',
            add: 'Added to plan.', check: '1 of 1 complete · 100%',
          }[action]);
          await expect(recovery.message).toBeHidden();
          expect((await fault.inspect()).committed).toEqual([{ method: action === 'create' ? 'add' : 'put', key }]);
          await plans.reload();
          if (action === 'add') await editor.open();
          const expected = action === 'create'
            ? [p, q, { ...revised, id: key }]
            : [{ add: added, edit: revised, check: checked }[action], q];
          expected.sort((a, b) => indexedOrder(a.id, b.id));
          await expect(plans.goals).toHaveText(expected.map(plan => plan.goal));
          if (action === 'check') {
            await plans.openPlan(0);
            await expect(plans.checkState(0, 'Body scan')).toBeChecked();
          }
          expect(await records(page)).toEqual(expected);
          await expect(editor.recovery.message).toBeHidden();
        });
      }
    }
  }
});

function indexedOrder(a, b) { return a < b ? -1 : a > b ? 1 : 0; }

matrix(() => {
  test.describe.configure({ mode: 'parallel' });
  for (const action of ['create', 'edit']) {
    test('L2-021.2 ' + action + ' already committed by another tab', async ({ page, origin }) => {
      const editor = new PlanEditor(page, origin);
      const plans = new PlansPage(page, origin);
      const fault = new WriteFault(page);
      await editor.open();
      await records(page, [p, q]);
      await plans.reload();
      await expect(plans.goals).toHaveText([p.goal, q.goal]);
      if (action === 'edit') {
        await plans.openPlan(0);
        await plans.edit(0);
      } else await editor.select();
      await editor.enter(revised.goal);
      await fault.install('QuotaExceededError');
      if (action === 'edit') await editor.saveChanges();
      else await editor.save();
      await expect(editor.recovery.retry).toBeFocused();
      const { key } = (await fault.inspect()).aborted[0];
      const peer = await page.context().newPage();
      await new PlanEditor(peer, origin).open();
      const expected = await records(peer, [{ ...revised, id: key }]);
      await peer.close();
      await fault.restore();
      await editor.recovery.restore();
      await expect(editor.result).toHaveText(action === 'edit' ? 'Changes saved.' : 'Plan saved.');
      await expect(editor.recovery.message).toBeHidden();
      expect((await fault.inspect()).committed).toEqual([]);
      await plans.reload();
      await expect(plans.goalNamed(revised.goal)).toHaveCount(1);
      expect(await records(page)).toEqual(expected);
    });
  }
});

matrix(() => {
  test.describe.configure({ mode: 'parallel' });
  for (const name of ['SecurityError', 'QuotaExceededError']) {
    for (const criterion of ['L2-021.1', 'L2-021.2']) {
      test(criterion + ' delete ' + name, async ({ page, origin }) => {
        const editor = new PlanEditor(page, origin);
        const plans = new PlansPage(page, origin);
        const confirmation = new ConfirmDialog(page, origin, 'Retry deletion');
        const { recovery } = confirmation;
        const fault = new WriteFault(page);
        const status = new StatusNotice(page);
        await editor.open();
        await records(page, [p, q]);
        await plans.reload();
        await expect(plans.goals).toHaveText([p.goal, q.goal]);
        await confirmation.openFor(p);
        await fault.install(name);
        await confirmation.confirm();
        await expect(recovery.retry).toBeFocused();
        await expect(confirmation.dialog).toContainText(p.goal);
        await expect(recovery.message).toContainText('Nothing was removed');
        await expect(status.message).toBeEmpty();
        expect(await records(page)).toEqual([p, q]);
        expect(await fault.inspect()).toMatchObject({ aborted: [{ name, key: p.id }], committed: [] });
        if (criterion === 'L2-021.1') {
          await expect(recovery.message).toContainText(/allow browser storage or free up space/i);
          return;
        }
        await fault.restore();
        expect(await recovery.retryTwice()).toEqual({ visible: true, disabled: true });
        await expect(confirmation.dialog).toBeHidden();
        await expect(status.message).toHaveText('Plan deleted.');
        await expect(recovery.message).toBeHidden();
        expect((await fault.inspect()).committed).toEqual([{ method: 'delete', key: p.id }]);
        await plans.reload();
        await expect(plans.goals).toHaveText([q.goal]);
        expect(await records(page)).toEqual([q]);
      });
    }
  }
});
