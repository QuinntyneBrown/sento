// Acceptance Test — Recover media and unsaved changes
// Traces to: L2-020.1, L2-020.2, L2-020.3, L2-020.4, L2-021.1, L2-021.2, L2-021.3
// Description: Retry filtered discovery and escape missing steps. Interrupt one guided resource at a time. Preserve a failed intent and verify one durable mutation after two retries. Isolate damaged plans and confirm a single discard.
import { expect } from '@playwright/test';
import { matrix, test } from './practice-fixture.mjs';
import { PlanEditor, PlansPage, RemovalPage, StatusNotice } from './plan-editor.mjs';
import { AddDialog, records } from './lesson-plans.mjs';
import { LessonPage } from './release-pages.mjs';
import { ConfirmDialog } from './deletion-peer.mjs';
import { ServicePage } from './service-page.mjs';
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
          const { recovery } = { add: chooser, check: plans }[action] ?? editor;
          await lesson.openArticle('patterns');
          await records(page, [p, q]);
          if (action === 'add') {
            const exercise = await lesson.follow(hasTouch);
            status = exercise.status;
            await exercise.addToPlan();
            await fault.install(name);
            await chooser.choose(p.goal);
          } else if (action === 'check') {
            await plans.reloadPlans();
            await plans.openPlan(0);
            status = plans.plan(p.goal).notice.message;
            await fault.install(name);
            await plans.toggle(0, 'Body scan');
          } else {
            await plans.reloadPlans();
            await expect(plans.goals).toHaveText([p.goal, q.goal]);
            if (action === 'edit') {
              await plans.openPlan(0);
              await plans.edit(0);
            } else {
              await editor.begin();
              await editor.select();
            }
            await editor.enter(revised.goal);
            await fault.install(name);
            if (action === 'edit') await editor.saveChanges();
            else await editor.save();
          }
          await expect(recovery.retry).toBeFocused();
          expect(await recovery.stacked()).toBe(false);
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
            await expect(recovery.message).toContainText(action === 'check'
              ? 'Retry the pending check when storage is available.' : /allow browser storage or free up space/i);
            return;
          }
          await fault.restore();
          if (action === 'add') status = new StatusNotice(page).message;
          expect(await recovery.retryTwice()).toEqual({ visible: true, disabled: true });
          await expect(status).toHaveText({
            create: 'Plan saved in this browser.', edit: 'Changes saved.',
            add: 'Exercise added once.', check: '1 of 1 complete · 100%',
          }[action]);
          await expect(recovery.message).toBeHidden();
          // Adding opens the plan, which leaves the instrumented page.
          if (action !== 'add') {
            expect((await fault.inspect()).committed).toEqual([{ method: action === 'create' ? 'add' : 'put', key }]);
          }
          await plans.reloadPlans();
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
      await plans.reloadPlans();
      await records(page, [p, q]);
      await plans.reload();
      await expect(plans.goals).toHaveText([p.goal, q.goal]);
      if (action === 'edit') {
        await plans.openPlan(0);
        await plans.edit(0);
      } else {
        await editor.begin();
        await editor.select();
      }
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
      await expect(editor.result).toHaveText(action === 'edit' ? 'Changes saved.' : 'Plan saved in this browser.');
      await expect(editor.recovery.message).toBeHidden();
      expect((await fault.inspect()).committed).toEqual([]);
      await plans.reloadPlans();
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
        const plans = new RemovalPage(page, origin);
        const confirmation = plans.confirmation;
        const { recovery } = plans;
        const fault = new WriteFault(page);
        const status = new StatusNotice(page);
        await plans.reloadPlans();
        await records(page, [p, q]);
        await plans.reload();
        await expect(plans.goals).toHaveText([p.goal, q.goal]);
        await plans.openPlan(0);
        await plans.request();
        await fault.install(name);
        await confirmation.confirm();
        await expect(recovery.retry).toBeEnabled();
        await expect(confirmation.cancelButton).toBeFocused();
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
        await expect(status.message).toHaveText('Plan deleted. Your other work is unchanged.');
        await expect(recovery.message).toBeHidden();
        expect((await fault.inspect()).committed).toEqual([{ method: 'delete', key: p.id }]);
        await plans.reload();
        await expect(plans.goals).toHaveText([q.goal]);
        expect(await records(page)).toEqual([q]);
      });
    }
  }
});

const intact = { id: 'Q', goal: 'Name a feeling', items: [{ id: 'body-scan', done: true }] };
const broken = { id: 'private-key', goal: 'private-goal', items: [{ id: 'body-scan', done: 'private-flag' }] };

matrix(() => {
  test('L2-021.3 keeps Q usable through cancellation, denied writes and aborted discard', async ({ page, origin }) => {
    const plans = new PlansPage(page, origin);
    const dialog = new ConfirmDialog(page, origin, /^Discard$/);
    const faults = new PlanEditor(page, origin);
    const notice = new StatusNotice(plans.main);
    await plans.reloadPlans();
    const before = await records(page, [intact, broken]);
    await plans.reload();
    await plans.plan(intact.goal).open();
    await expect(plans.plan(intact.goal).box('Body scan')).toBeChecked();
    await plans.list();
    await expect(plans.warning).toBeVisible();
    await expect(plans.main).not.toContainText('private-');
    await plans.requestDiscard();
    await expect(dialog.dialog).toHaveAccessibleName('Discard unreadable plan?');
    await expect(dialog.dialog).toHaveAccessibleDescription(/permanently removes this plan/);
    await expect(dialog.cancelButton).toBeFocused();
    await expect(dialog.dialog).not.toContainText('private-');
    await dialog.cancel();
    await expect(plans.discard).toBeFocused();
    expect(await records(page)).toEqual(before);
    await plans.requestDiscard();
    const writes = new WriteFault(page);
    for (const fault of ['deny', 'abort']) {
      if (fault === 'deny') await faults.denyTransaction();
      else await writes.install('QuotaExceededError');
      await dialog.discard();
      await expect(dialog.recovery.message).toHaveText('Storage is unavailable. Nothing changed. Allow storage and try again.');
      await expect(dialog.dialog).toBeVisible();
      await expect(dialog.recovery.retry).toBeEnabled();
      await expect(notice.message).toBeEmpty();
      expect(await records(page)).toEqual(before);
      expect(await plans.fits()).toBe(true);
    }
    expect((await writes.inspect()).aborted).toEqual([{ name: 'QuotaExceededError', key: broken.id }]);
    await writes.restore();
    expect(await dialog.recovery.retryTwice()).toEqual({ visible: true, disabled: true });
    await expect(notice.message).toHaveText('Unreadable record discarded. Your other plans are unchanged.');
    await expect(notice.message).toBeFocused();
    expect((await writes.inspect()).committed).toEqual([{ method: 'delete', key: broken.id }]);
    await expect(dialog.dialog).toBeHidden();
    await expect(plans.warning).toHaveCount(0);
    await plans.reload();
    await plans.plan(intact.goal).open();
    await expect(plans.plan(intact.goal).box('Body scan')).toBeChecked();
    expect(await records(page)).toEqual([intact]);
  });

  test('L2-021.3 preserves a repaired row when an unexpected field was undefined', async ({ page, origin }) => {
    const plans = new PlansPage(page, origin);
    const dialog = new ConfirmDialog(page, origin);
    await plans.reloadPlans();
    await records(page, [{ ...intact, unexpected: undefined }]);
    await plans.reload();
    await expect(plans.warning).toBeVisible();
    await plans.requestDiscard();
    await records(page, [intact]);
    await dialog.discard();
    await expect(dialog.recovery.message).toContainText('Plan changed');
    expect(await records(page)).toEqual([intact]);
  });

  test('L2-021.3 targets only the selected row and refuses stale confirmation', async ({ page, origin }) => {
    const plans = new PlansPage(page, origin);
    const dialog = new ConfirmDialog(page, origin);
    const other = { ...broken, id: 'A', items: [null] };
    const missing = { ...intact, id: 'B', goal: 'Older plan', items: [{ id: 'retired', done: false }] };
    await plans.reloadPlans();
    await records(page, [intact, other, broken, missing]);
    await plans.reload();
    await expect(plans.warning).toHaveCount(2);
    await plans.requestDiscard(1);
    await dialog.escape();
    await expect(plans.discard.nth(1)).toBeFocused();
    await plans.requestDiscard(1);
    const repaired = await records(page, [{ ...intact, id: broken.id }]);
    await dialog.discard();
    await expect(dialog.recovery.message).toContainText('Plan changed');
    expect(await records(page)).toEqual(repaired);
    await dialog.cancel();
    await plans.reload();
    await expect(plans.warning).toHaveCount(1);
    await plans.requestDiscard();
    await dialog.discard();
    await expect(plans.warning).toHaveCount(0);
    expect(await records(page)).toEqual(repaired.filter(row => row.id !== other.id));
  });
});

matrix(() => {
  test('L2-021.2 pending revision survives deletion of another plan', async ({ page, origin, context }) => {
    const editor = new PlanEditor(page, origin);
    const plans = new PlansPage(page, origin);
    const peer = new RemovalPage(await context.newPage(), origin);
    const fault = new WriteFault(page);
    await plans.reloadPlans();
    await records(page, [checked, q]);
    await plans.reload();
    await plans.openPlan(0);
    await plans.edit(0);
    await editor.enter(revised.goal);
    await fault.install('QuotaExceededError');
    await editor.saveChanges();
    await expect(editor.recovery.retry).toBeFocused();
    await peer.visit();
    await peer.openPlan(1);
    await peer.requestQ();
    await peer.confirmation.confirm();
    await expect(peer.status.message).toContainText('Plan deleted');
    await expect(plans.main).not.toContainText(q.goal);
    await expect(editor.recovery.retry).toBeVisible();
    await fault.restore();
    expect(await editor.recovery.retryTwice()).toEqual({ visible: true, disabled: true });
    await expect(editor.result).toHaveText('Changes saved.');
    expect((await fault.inspect()).committed).toEqual([{ method: 'put', key: p.id }]);
    await plans.reload();
    expect(await records(page)).toEqual([{ ...checked, goal: revised.goal }]);
  });

  test('L2-021.3 pending revision cannot overwrite damage and discard clears stale draft', async ({ page, origin, context }) => {
    const editor = new PlanEditor(page, origin);
    const plans = new PlansPage(page, origin);
    const peer = new RemovalPage(await context.newPage(), origin);
    await plans.reloadPlans();
    await records(page, [p, q]);
    await plans.reload();
    await plans.openPlan(0);
    await plans.edit(0);
    await editor.enter(revised.goal);
    await editor.abortOnce('put');
    await editor.saveChanges();
    await expect(editor.recovery.retry).toBeFocused();
    await records(page, [{ ...p, unexpected: undefined }]);
    await editor.recovery.restore();
    await expect(editor.recovery.message).toContainText('Plan changed');
    await peer.visit();
    await expect(peer.warning).toBeVisible();
    await expect(peer.main).not.toContainText(p.goal);
    await peer.requestDiscard();
    await peer.confirmation.discard();
    await expect(peer.status.message).toContainText('discarded');
    await expect(editor.form).toBeHidden();
    await expect(plans.goals).toHaveText([q.goal]);
    expect(await records(page)).toEqual([q]);
  });
});

import { OutlinePage } from './guides-page.mjs';
import { PlayerPanel } from './player-panel.mjs';

matrix(() => {
  for (const [id, steps, total, phrase] of [['signals', 1, 7, 'Notice where you feel the tension.'], ['empathy', 2, 6, 'Let the breath finish']]) {
    for (const [criterion, extension, label] of [
      ['L2-020.3', 'mp4', 'Video'],
      ['L2-020.4', 'vtt', 'Captions'],
      ['L2-020.4', 'transcript.json', 'Transcript'],
    ]) {
      test(criterion + ' ' + id + ' recover ' + label, async ({ page, origin }) => {
        const guide = new OutlinePage(page, origin);
        const lesson = new LessonPage(page, origin, undefined, 'Retry ' + label.toLowerCase());
        const player = new PlayerPanel(lesson);
        await guide.visit(id);
        await guide.startPlan();
        await player.block(extension);
        for (let i = 0; i < steps; i++) {
          await guide.markComplete();
          await guide.advance();
        }
        const count = steps + ' of ' + total + ' complete';
        await expect(guide.count).toContainText(count);
        const url = page.url();
        await player.activate(player.play);
        if (label !== 'Video') {
          await expect(player.state).toHaveText('Playing');
          await player.activate(player.captions);
          await player.activate(player.transcript);
        }
        await expect(lesson.recovery.message).toContainText(label === 'Video' ? 'This video couldn’t load.' : label + ' unavailable');
        if (label === 'Video') {
          await expect(player.read).toBeVisible();
          await player.activate(player.read);
        }
        if (label !== 'Transcript') await expect(player.paragraphs.first()).toBeVisible();
        if (label === 'Transcript') await expect.poll(() => player.cues()).not.toHaveLength(0);
        const requests = [];
        page.on('request', request => {
          const path = new URL(request.url()).pathname;
          if (/\.(vtt|json|mp4)$/.test(path)) requests.push(path);
        });
        const time = await player.time();
        await player.restore(extension);
        if (label === 'Video') await player.activate(player.retry);
        else await lesson.recovery.restore();
        await expect(lesson.recovery.message).toBeHidden();
        await expect.poll(() => player.time()).toBeGreaterThan(time);
        await expect(player.paragraphs.filter({ hasText: phrase }).first()).toBeVisible();
        if (label !== 'Video') {
          await expect.poll(async () => (await player.cues()).flat().join(' ')).toContain(phrase);
          await expect(player.restored).toContainText(label + ' restored');
        }
        expect(requests.length).toBeGreaterThan(0);
        expect(requests.every(path => path.endsWith('.' + extension))).toBe(true);
        await expect(page).toHaveURL(url);
        await expect(guide.count).toContainText(count);
        await guide.showOutline();
        await expect(guide.count).toContainText(count);
      });
    }
  }
});

import { DiscoveryPage } from './discovery-page.mjs';

matrix(() => {
  test('L2-020.1 show catalogue placeholders until results are ready', async ({ page, origin }) => {
    const library = new DiscoveryPage(page, origin);
    const release = await library.holdCatalogue();
    try {
      await library.open();
      await expect(library.count).toHaveText('Loading lessons…');
      await expect(library.placeholders).toHaveCount(3);
      for (const placeholder of await library.placeholders.all()) {
        await expect(placeholder).toBeVisible();
      }
      // Choices made while loading apply once the catalogue is ready.
      await library.select('Practice empathy');
      await library.search('point');
      await expect(library.topic('Practice empathy')).toHaveAttribute('aria-pressed', 'true');
      await expect(library.refresh).toBeHidden();
    } finally {
      release();
    }
    await expect(library.input).toBeEnabled();
    await expect(library.placeholders.first()).toBeHidden();
    await expect(library.refresh).toBeVisible();
    await expect(library.titles).toHaveText(['Another point of view']);
    await expect(library.title).toHaveText('Practice empathy');
    await expect(library.count).toHaveText('1 result');
  });

  test('L2-020.1 keep the topic and search while offline', async ({ page, origin, context }) => {
    const library = new DiscoveryPage(page, origin);
    await library.open();
    await library.select('Name emotions');
    await library.search('feeling');
    const found = await library.titles.allTextContents();
    await context.setOffline(true);
    await library.refreshResults();
    await expect(library.recovery.message).toHaveText('You’re offline. Your topic and search are still here.');
    await expect(library.title).toHaveText('Name emotions');
    await expect(library.input).toHaveValue('feeling');
    await expect(library.topic('Name emotions')).toHaveAttribute('aria-pressed', 'true');
    await context.setOffline(false);
    await library.retrySearch();
    await expect(library.titles).toHaveText(found);
    await expect(library.topic('Name emotions')).toHaveAttribute('aria-pressed', 'true');
  });

  test('L2-020.1 review saved plans without a connection', async ({ page, origin, context }) => {
    const service = new ServicePage(page, origin);
    const editor = new PlanEditor(page, origin);
    const plans = new RemovalPage(page, origin);
    await service.open(origin + '/');
    await expect(service.title).toBeVisible();
    expect(await service.copies()).toEqual([0, 0]);
    await editor.open();
    await editor.enter('Pause offline');
    await editor.select();
    await editor.save();
    await expect(editor.result).toHaveText('Plan saved in this browser.');
    expect(await service.copied()).toBe(true);
    expect(JSON.stringify(await service.copiedPaths())).not.toContain('Pause');

    await context.setOffline(true);
    for (const path of ['/explore', '/lesson/body-cues', '/guides/signals']) {
      await service.open(origin + path);
      await expect(service.title).toHaveText('You’re offline');
      await expect(service.main).toContainText('You can still review plans saved in this browser.');
      await expect(service.actions).toHaveText(['My plans', 'Return home']);
      await expect(service.currentSection).toHaveCount(0);
      expect(await service.fits()).toBe(true);
    }
    await service.follow('My plans');
    await plans.openPlan(0);
    await expect(plans.goals).toHaveText('Pause offline');
    await service.open(origin + '/');
    await expect(service.title).toBeVisible();

    await context.setOffline(false);
    await service.open(origin + '/explore');
    await expect(service.title).toHaveText('Find a lesson');
    await plans.visit();
    await plans.clearAll();
    await plans.confirmation.confirmClear();
    await expect(plans.empty).toBeVisible();
    await expect.poll(() => service.copies()).toEqual([0, 0]);
  });

  test('L2-020.1 retry filtered discovery in place and on Back', async ({ page, origin }) => {
    const library = new DiscoveryPage(page, origin);
    await library.open();
    await library.select('Practice empathy');
    const query = '  PoInT  ';
    const title = 'Another point of view';
    await library.search(query);
    await expect(library.titles).toHaveText([title]);
    for (const back of [false, true]) {
      if (back) {
        const lesson = await library.card(title).open();
        await expect(lesson.title).toHaveText(title);
      }
      await library.interrupt();
      if (back) await library.back();
      else {
        await expect(library.refresh).toBeVisible();
        await library.refreshResults();
      }
      await expect(library.recovery.retry).toBeFocused();
      await expect(library.recovery.message).toContainText('couldn’t load the library');
      await expect(library.count).toBeEmpty();
      await expect(library.placeholders.first()).toBeHidden();
      await expect(library.titles).toHaveCount(0);
      await library.recovery.restore();
      await expect(library.topic('Practice empathy')).toHaveAttribute('aria-pressed', 'true');
      await expect(library.titles).toHaveText([title]);
      await expect(library.count).toHaveText('1 result');
      if (back) await expect(library.card(title).link).toBeFocused();
      else await expect(library.input).toHaveValue(query);
      expect(await library.fits()).toBe(true);
    }
  });

  test('L2-020.2 retry a missing guided lesson file without advancing', async ({ page, origin }) => {
    const guide = new OutlinePage(page, origin);
    const lesson = new LessonPage(page, origin);
    await guide.visit();
    await guide.startPlan();
    await guide.markComplete();
    await page.route('**/focus.json', route => route.fulfill({ status: 404 }), { times: 1 });
    await guide.advance();
    await expect(lesson.recovery.message).toContainText('Lesson unavailable');
    await expect(lesson.discover).toBeVisible();
    await expect(guide.outline).toBeVisible();
    await lesson.recovery.restore();
    await expect(lesson.title).toHaveText('Feelings in focus');
    await expect(lesson.title).toBeFocused();
    await expect(guide.count).toContainText('1 of 7 complete');
  });

  test('L2-020.2 missing guide lesson offers discovery and the unchanged outline', async ({ page, origin }) => {
    const guide = new OutlinePage(page, origin);
    const lesson = new LessonPage(page, origin);
    const library = new DiscoveryPage(page, origin);
    await guide.visit();
    await guide.startPlan();
    await guide.markComplete();
    await expect(guide.count).toContainText('1 of 7 complete');
    for (const explore of [false, true]) {
      await guide.visit('signals/missing-step?release=v1');
      await expect(lesson.recovery.message).toContainText('Lesson unavailable');
      await expect(guide.complete).toHaveCount(0);
      await expect(guide.outline).toBeVisible();
      await expect(lesson.discover).toBeVisible();
      if (explore) {
        await lesson.discoverLessons();
        await expect(library.titles.first()).toBeVisible();
        await guide.browse();
        await guide.choose('View outline · Know your signals');
      } else await guide.showOutline();
      await expect(guide.count).toContainText('1 of 7 complete');
      await expect(guide.rows.filter({ hasText: '✓' })).toHaveCount(1);
    }
  });
});

matrix(() => {
  // Keep one response pending until the view has been checked.
  async function held(page, pattern) {
    let release;
    const gate = new Promise(resolve => { release = resolve; });
    await page.route(pattern, async route => {
      await gate;
      await route.continue();
    }, { times: 1 });
    return release;
  }

  test('L2-020.1 guided pages and lessons reserve their layout while loading', async ({ page, origin }) => {
    const guide = new OutlinePage(page, origin);
    const lesson = new LessonPage(page, origin);
    for (const [id, tag, title, label, shapes, loaded] of [
      ['', 'Guided learning', 'Learn at your pace', 'Loading guided plans…', 2, 'Learn at your pace'],
      ['signals', 'Guided plan', 'Guided plan', 'Loading guided outline…', 7, 'Know your signals'],
    ]) {
      const release = await held(page, '**/catalog.json');
      await guide.visit(id);
      await expect(guide.kicker).toHaveText(tag);
      await expect(guide.title).toHaveText(title);
      await expect(guide.loading).toHaveText(label);
      await expect(guide.placeholders).toHaveCount(shapes);
      expect(await guide.fits()).toBe(true);
      release();
      await expect(guide.placeholders).toHaveCount(0);
      await expect(guide.title).toHaveText(loaded);
    }
    await guide.startPlan();
    await expect(lesson.title).toHaveText('What is this feeling?');
    const release = await held(page, '**/body-cues.json');
    await guide.revisit();
    await expect(lesson.kicker).toHaveText('Guided learning · Step 1');
    await expect(lesson.title).toHaveText('Loading lesson…');
    await expect(lesson.loading).toHaveText('Getting your reading ready…');
    await expect(lesson.loadingShapes).toHaveCount(3);
    await expect(lesson.outline).toBeVisible();
    release();
    await expect(lesson.title).toHaveText('What is this feeling?');
  });

  test('L2-020.2 failed guides and lessons follow the approved recovery layout', async ({ page, origin }) => {
    const guide = new OutlinePage(page, origin);
    const lesson = new LessonPage(page, origin);
    for (const [id, pattern, title] of [
      ['', '**/catalog.json', 'Learn at your pace'], ['signals', '**/guides.js', 'Know your signals'],
    ]) {
      await page.route(pattern, route => route.abort(), { times: 1 });
      await guide.visit(id);
      await expect(guide.title).toHaveText(title);
      await expect(guide.recovery.message).toHaveText('The connection was interrupted. Reconnect and try again.');
      await expect(guide.recovery.retry).toHaveText('Retry');
      await expect(guide.recovery.retry).toBeFocused();
      await guide.recovery.restore();
      await expect(guide.recovery.message).toHaveCount(0);
      await expect(guide.title).toHaveText(title);
      // The title appears early. Wait for the content so the next fault meets its own page.
      await expect(id ? guide.start : guide.cards.first()).toBeVisible();
    }
    await page.route('**/content/v1/body-scan.json', route => route.abort(), { times: 1 });
    await lesson.open(origin + '/exercise/body-scan?release=v1');
    await expect(lesson.kicker).toHaveText('Lesson unavailable');
    await expect(lesson.title).toHaveText('This lesson has moved.');
    await expect(lesson.recoveryActions).toHaveText(['Try again', 'Back to outline', 'Explore']);
    await lesson.recovery.restore();
    await expect(lesson.title).toHaveText('Body scan');
    // An unknown lesson can't return, so it offers other routes only.
    await lesson.openArticle('missing');
    await expect(lesson.title).toHaveText('This lesson has moved.');
    await expect(lesson.title).toBeFocused();
    await expect(lesson.recoveryActions).toHaveText(['Explore']);
  });

  test('L2-020.2 an unknown address explains itself and leads back to lessons', async ({ page, origin }) => {
    const shell = new LessonPage(page, origin);
    const library = new DiscoveryPage(page, origin);
    const response = await shell.open(origin + '/status');
    expect(response.status()).toBe(404);
    await expect(shell.title).toHaveText('Page not found');
    await expect(shell.main).toContainText('The address may have changed. Find a lesson in the library.');
    await expect(shell.currentSection).toHaveCount(0);
    expect(await shell.fits()).toBe(true);
    await shell.leaveMissingPage();
    await expect(library.title).toHaveText('Find a lesson');
    // Data and media requests keep their empty failure.
    const missing = await page.request.get(origin + '/content/v1/missing.json');
    expect([missing.status(), await missing.text()]).toEqual([404, '']);
  });
});

matrix(() => {
  const services = [
    ['maintenance', '/explore', 503, 'Lessons are being updated', 'Try again shortly or review a saved plan.', 'My plans'],
    ['error', '/explore', 500, 'Sento couldn’t respond', 'Your browser still holds your saved plans.', 'Explore lessons'],
    ['forbidden', '/review', 403, 'Access restricted', 'Only maintainers can open this area.', 'Explore lessons'],
    ['forbidden', '/health', 403, 'Access restricted', 'Only maintainers can open this area.', 'Explore lessons'],
  ];
  for (const [name, path, status, title, message, action] of services) {
    test('L2-020.2 ' + name + ' at ' + path + ' explains itself and offers a way back', async ({ page }) => {
      const service = await ServicePage.start(page, name);
      try {
        const response = await service.open(service.origin + path);
        expect(response.status()).toBe(status);
        expect(await response.headerValue('retry-after')).toBe(name === 'maintenance' ? '300' : null);
        await expect(service.title).toHaveText(title);
        await expect(service.main).toContainText(message);
        await expect(service.actions).toHaveText([action, 'Return home']);
        await expect(service.currentSection).toHaveCount(0);
        expect(await service.fits()).toBe(true);
        // Requests for data keep an empty failure.
        const data = await page.request.get(service.origin + path, { headers: { accept: 'application/json' } });
        expect([data.status(), await data.text()]).toEqual([status, '']);
      } finally { service.stop(); }
    });
  }

  test('L2-020.2 a lesson update leaves home and saved plans open', async ({ page }) => {
    const service = await ServicePage.start(page, 'maintenance');
    try {
      await service.open(service.origin + '/lesson/body-cues');
      await expect(service.title).toHaveText('Lessons are being updated');
      await service.follow('My plans');
      await expect(service.title).toHaveText('My plans');
      await expect(service.currentSection).toHaveText('My plans');
      await service.open(service.origin + '/lesson/body-cues');
      await service.follow('Return home');
      await expect(service.title).toHaveText('Make room for what you feel.');
    } finally { service.stop(); }
  });

  test('L2-020.2 an old browser is told to update and can still continue', async ({ page }) => {
    const service = await ServicePage.start(page);
    try {
      await service.withoutDialogs();
      await service.open(service.origin + '/plans');
      await expect(service.title).toHaveText('This browser needs an update');
      await expect(service.main).toContainText('Open Sento in a current browser to use captions and local plans.');
      await service.follow('Explore lessons');
      await expect(service.title).toHaveText('Find a lesson');
    } finally { service.stop(); }
  });

  test('L2-020.1 refresh by repeating a search or from the keyboard', async ({ page, origin }) => {
    const library = new DiscoveryPage(page, origin);
    await library.open();
    await library.search('point');
    await expect(library.titles).toHaveText(['Another point of view']);
    await library.replaceOnce(data => {
      data.cards.find(card => card.id === 'empathy').title = 'A fresh point of view';
    });
    await library.search('point');
    await expect(library.titles).toHaveText(['A fresh point of view']);
    await expect(library.input).toHaveValue('point');
    expect(await library.refreshOpacity()).toBe('0');
    await library.tabToRefresh();
    await expect(library.refresh).toBeFocused();
    expect(await library.refreshOpacity()).toBe('1');
    await library.pressRefresh();
    await expect(library.titles).toHaveText(['Another point of view']);
    expect(await library.fits()).toBe(true);
  });

  test('L2-021.1 L2-021.2 carry an unsaved step to the outline and retry it once', async ({ page, origin }) => {
    const guide = new OutlinePage(page, origin);
    await guide.visit();
    await expect(guide.explanation).toBeVisible();
    await guide.startPlan();
    await guide.markComplete();
    await guide.advance();
    await expect(guide.complete).toBeVisible();
    await guide.deny();
    await guide.markComplete();
    await expect(guide.recovery.message).toHaveText('Progress wasn’t saved. Allow storage in this browser and retry.');
    await guide.showOutline();
    await expect(guide.recovery.message).toHaveText('Progress wasn’t saved. Allow storage in this browser and retry.');
    await expect(guide.count).toContainText('1 of 7 complete');
    await expect(guide.resume).toBeVisible();
    await guide.deny();
    await guide.retryStep();
    await expect(guide.recovery.retry).toBeFocused();
    await expect(guide.count).toContainText('1 of 7 complete');
    await guide.retryStep();
    await expect(guide.count).toContainText('2 of 7 complete');
    await expect(guide.recovery.message).toHaveCount(0);
    await page.reload();
    await expect(guide.count).toContainText('2 of 7 complete');
    expect(await guide.fits()).toBe(true);
    await guide.visit('empathy');
    await expect(guide.start).toBeVisible();
    await expect(guide.explanation).toHaveCount(0);
  });
});
