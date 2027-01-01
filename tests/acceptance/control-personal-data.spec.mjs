// Acceptance Test — Private reflection and control of saved plans
// Traces to: L2-013.1, L2-013.2, L2-013.3, L2-013.4, L2-014.1, L2-014.2, L2-014.3, L2-015.1, L2-015.2, L2-015.3, L2-015.4, L2-015.5
// Description: Inspect private prompts, disclosures, local goals, foreign links and deletion among matching goals.
import { expect } from '@playwright/test';
import { bodyScan, matrix, test } from './practice-fixture.mjs';
import { ProfilePlans, monitor } from './profile-audit.mjs';
import { DiscoveryPage } from './discovery-page.mjs';
import { ExercisePage } from './exercise-page.mjs';
import { records } from './lesson-plans.mjs';
import { PlanEditor, RemovalPage } from './plan-editor.mjs';
import { AccessView } from './access-views.mjs';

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
      await expect(exercise.status).toHaveText('Practice finished. Choose what comes next.');
      await expect(exercise.controls).toHaveCount(0);
      await expect(exercise.capture).toHaveCount(0);
    }
  });
});

matrix(() => {
  for (const guided of [false, true]) {
    test('L2-013.2 disclosure before ' + (guided ? 'guided start' : 'personal save'), async ({ page, origin }) => {
      const editor = new PlanEditor(page, origin, guided);
      await editor.open();
      await expect(editor.submit).toBeVisible();
      await expect(editor.notice).toBeVisible();
      await expect(editor.notice).toContainText('Saved in this browser only');
      await expect(editor.notice).toContainText('Anyone sharing this profile can see your plans.');
      await expect(editor.notice).toContainText('Clearing site data removes them.');
      await expect(editor.notice).toContainText('Leave out sensitive details.');
      expect(await editor.fits()).toBe(true);
    });
  }
});

const clean = { onlyPlan: true, onlyStores: true, noOtherState: true, private: true };

async function saveGoal(page, origin, goal) {
  const editor = new PlanEditor(page, origin);
  await editor.open();
  await editor.enter(goal);
  await editor.select();
  await editor.denyTransaction();
  await editor.save();
  await expect.poll(async () => (await editor.recovery.message.textContent()).includes('Couldn’t save')).toBe(true);
  expect((await editor.plans()).length === 0).toBe(true);
  await editor.recovery.restore();
  await expect.poll(async () => await editor.result.textContent() === 'Plan saved in this browser.').toBe(true);
  const [{ id }] = await editor.plans();
  return { id, goal, items: [{ id: bodyScan.id, done: false }] };
}

async function revise(plans, record, goal, audit) {
  const editor = new PlanEditor(plans.page, plans.origin);
  await plans.openPlan(0);
  await plans.mark(0, bodyScan.title);
  await expect.poll(async () => await plans.progress.getAttribute('aria-label') === '1 of 1 complete · 100%').toBe(true);
  const completed = { ...record, items: [{ id: bodyScan.id, done: true }] };
  expect(await audit(completed)).toEqual(clean);
  await plans.edit(0);
  await editor.enter(goal);
  await editor.denyTransaction();
  await editor.saveChanges();
  await expect.poll(async () => (await editor.recovery.message.textContent()).includes('Couldn’t save')).toBe(true);
  expect(await audit(completed)).toEqual(clean);
  await editor.recovery.restore();
  await expect.poll(async () => await editor.result.textContent() === 'Changes saved.').toBe(true);
  await expect.poll(() => plans.shows(goal)).toBe(true);
  return { ...completed, goal };
}

matrix(() => {
  // Keep Playwright's automatic failure snapshots free of synthetic goals.
  const previous = process.env.PLAYWRIGHT_NO_COPY_PROMPT;
  test.beforeAll(() => { process.env.PLAYWRIGHT_NO_COPY_PROMPT = '1'; });
  test.afterAll(() => {
    if (previous === undefined) delete process.env.PLAYWRIGHT_NO_COPY_PROMPT;
    else process.env.PLAYWRIGHT_NO_COPY_PROMPT = previous;
  });

  test('L2-013.3 keeps both versions of a goal local', async ({ page, origin }) => {
    const markers = [crypto.randomUUID(), crypto.randomUUID()];
    const audit = await monitor(page, markers);
    const plans = new ProfilePlans(page, origin);
    const record = await saveGoal(page, origin, markers[0]);
    expect(await audit(record)).toEqual(clean);
    const edited = await revise(plans, record, markers[1], audit);
    expect(await audit(edited)).toEqual(clean);
    await plans.reload();
    await expect.poll(() => plans.shows(edited.goal)).toBe(true);
    await plans.openPrivatePlan();
    await expect.poll(() => plans.exit.isVisible()).toBe(true);
    await expect.poll(() => page.url() === plans.route(record.id)).toBe(true);
    await expect.poll(() => plans.shows(edited.goal)).toBe(true);
    expect(await audit(edited)).toEqual(clean);
    const library = new DiscoveryPage(page, origin);
    await library.open();
    await library.search(bodyScan.title);
    await expect.poll(() => library.card(bodyScan.title).link.isVisible()).toBe(true);
    await library.back();
    await expect.poll(() => plans.shows(edited.goal)).toBe(true);
    expect(await audit(edited)).toEqual(clean);
  });

  test('L2-013.4 a foreign link returns to the current profile’s empty plans', async ({ page, browser, origin }) => {
    const markers = [crypto.randomUUID(), crypto.randomUUID()];
    const audit = await monitor(page, markers);
    const owner = new ProfilePlans(page, origin);
    const record = await saveGoal(page, origin, markers[0]);
    const edited = await revise(owner, record, markers[1], audit);
    const route = await owner.privateRoute();
    expect(route === owner.route(record.id)).toBe(true);
    const other = await browser.newContext();
    try {
      const guest = new ProfilePlans(await other.newPage(), origin);
      const guestAudit = await monitor(guest.page, markers);
      await guest.open(route);
      expect(guest.page.viewportSize()).toEqual(page.viewportSize());
      await expect.poll(() => guest.recovery.returnLink.isVisible()).toBe(true);
      await expect(guest.recovery.returnLink).toHaveCSS('text-decoration-line', 'none');
      expect(await new AccessView(guest.page).pressedShadow(guest.recovery.returnLink)).toContain('inset');
      expect(await guest.recovery.message.isVisible()).toBe(true);
      expect(await guest.recovery.message.textContent() === 'Plan unavailable in this browser profile.').toBe(true);
      expect(await guest.rows.count()).toBe(0);
      expect(await guest.privateDetailsAbsent([...markers, record.id, bodyScan.title])).toBe(true);
      expect(await guest.fits()).toBe(true);
      await guest.recovery.returnToPlans();
      await expect.poll(() => guest.empty.isVisible()).toBe(true);
      expect(guest.page.url() === origin + '/plans').toBe(true);
      expect(await guest.privateDetailsAbsent(markers)).toBe(true);
      expect(await guestAudit()).toEqual(clean);
    } finally {
      await other.close();
    }
    await owner.open(route);
    await expect.poll(() => owner.exit.isVisible()).toBe(true);
    await expect.poll(() => owner.shows(markers[1])).toBe(true);
    expect(await owner.checkState(0, bodyScan.title).isChecked()).toBe(true);
    expect(await audit(edited)).toEqual(clean);
  });
});

const p = { id: '00000000-0000-4000-8000-000000000001', goal: 'Notice a pause', items: [{ id: 'body-scan', done: true }] };
const q = { id: 'Q', goal: p.goal, items: [{ id: 'switch-seats', done: false }] };

async function expectBoth(view) {
  await view.list();
  await expect(view.goals).toHaveText([p.goal, q.goal]);
  await expect(view.p).toContainText('1 of 1 complete · 100%');
  await expect(view.q).toContainText('0 of 1 complete · 0%');
  expect(await records(view.page)).toEqual([p, q]);
}

async function setup(page, origin) {
  const view = new RemovalPage(page, origin);
  await view.visit();
  await records(page, [{ ...p, items: [{ id: 'body-scan', done: false }] }, q]);
  await view.reload();
  await view.openPlan(0);
  await view.completeP();
  await expect(view.progress).toHaveAccessibleName('1 of 1 complete · 100%');
  await expectBoth(view);
  await view.reload();
  await expectBoth(view);
  return view;
}

matrix(() => {
  test('L2-014.1 Cancel and Escape preserve both plans', async ({ page, origin }) => {
    const view = await setup(page, origin);
    const confirm = view.confirmation;
    for (const action of ['cancel', 'escape']) {
      await view.openPlan(0);
      await expect(view.remove).toBeVisible();
      await view.request();
      await expect(confirm.cancelButton).toBeFocused();
      await confirm[action]();
      await expect(confirm.dialog).toBeHidden();
      await expect(view.remove).toBeFocused();
      await expectBoth(view);
      await view.reload();
      await view.openPlan(0);
      await expect(view.checkState(0, 'Body scan')).toBeChecked();
      await view.openPlan(1);
      await expect(view.checkState(1, 'Switch seats')).not.toBeChecked();
      await expectBoth(view);
      await view.reload();
    }
  });
});

async function requestDeletion(view) {
  await view.openPlan(0);
  await view.request();
  const confirm = view.confirmation;
  await expect(confirm.dialog).toHaveAccessibleName('Delete “Notice a pause”?');
  await expect(confirm.dialog).toContainText('Body scan');
  await expect(confirm.dialog).toContainText('This permanently removes this plan and its progress. Other plans stay saved.');
  await expect(confirm.confirmButton).toBeEnabled();
  await expect(confirm.cancelButton).toBeFocused();
  expect(await view.fits()).toBe(true);
  return confirm;
}

async function expectOnlyQ(view) {
  await view.list();
  await expect(view.rows).toHaveCount(1);
  await expect(view.p).toHaveCount(0);
  await expect(view.q).toContainText('0 of 1 complete · 0%');
  await view.openPlan(0);
  await expect(view.checkState(0, 'Switch seats')).not.toBeChecked();
  expect(await records(view.page)).toEqual([q]);
}

matrix(() => {
  test('L2-014.2 Delete only P across Back, reload and a stale editor', async ({ page, origin, context }) => {
    const view = await setup(page, origin);
    await view.openPlan(0);
    await view.open(origin + '/plans?from=list');
    const stale = new RemovalPage(await context.newPage(), origin);
    const editor = new PlanEditor(stale.page, origin);
    await stale.visit();
    await stale.openPlan(0);
    await stale.edit(0);
    await expect(editor.goal).toHaveValue(p.goal);
    const confirm = await requestDeletion(view);
    await confirm.escape();
    await expectBoth(view);
    await view.openPlan(0);
    await view.request();
    await confirm.confirm();
    await expect(view.status.message).toHaveText('Plan deleted. Your other work is unchanged.');
    await expect(view.status.message).toBeFocused();
    await expectOnlyQ(view);
    await expect(editor.form).toBeHidden();
    await expectOnlyQ(stale);
    await stale.reload();
    await expectOnlyQ(stale);
    await view.back();
    await expect(page).toHaveURL(origin + '/plans');
    await expectOnlyQ(view);
    await view.reload();
    await expectOnlyQ(view);
  });

  test('L2-014.2 Denial and abort preserve both records until retry commits', async ({ page, origin }) => {
    const view = await setup(page, origin);
    const confirm = await requestDeletion(view);
    await new PlanEditor(page, origin).denyTransaction();
    await confirm.confirm();
    for (const fault of ['denied', 'aborted']) {
      await expect(view.recovery.message).toHaveText('Deletion failed. Nothing was removed. Allow browser storage or free up space, then try again.');
      await expect(confirm.cancelButton).toBeFocused();
      await expect(view.status.message).toBeEmpty();
      expect(await records(page)).toEqual([p, q]);
      if (fault === 'denied') await new PlanEditor(page, origin).abortOnce('delete');
      await view.recovery.restore();
    }
    await expect(view.status.message).toHaveText('Plan deleted. Your other work is unchanged.');
    await expectOnlyQ(view);
  });

  test('L2-014.2 Escape cancels while the storage connection is pending', async ({ page, origin }) => {
    const view = await setup(page, origin);
    const confirm = await requestDeletion(view);
    await view.holdConnection();
    await confirm.confirm();
    await expect(confirm.busy).toBeDisabled();
    await expect(confirm.busy).toHaveAttribute('aria-busy', 'true');
    await confirm.escape();
    await view.releaseConnection();
    await expect(view.remove).toBeFocused();
    await expectBoth(view);
    await expect(view.status.message).toBeEmpty();
  });

  test('L2-014.2 A changed plan needs a fresh selection', async ({ page, origin }) => {
    const view = await setup(page, origin);
    const confirm = await requestDeletion(view);
    const changed = { ...p, goal: 'Revised pause' };
    await records(page, [changed]);
    await confirm.confirm();
    await expect(view.recovery.message).toContainText('Plan changed');
    await expect(confirm.confirmButton).toBeHidden();
    await confirm.cancel();
    await view.list();
    await expect(view.goals).toHaveText([changed.goal, q.goal]);
    expect(await records(page)).toEqual([changed, q]);
    await view.openPlan(0);
    await view.request();
    await expect(confirm.dialog).toHaveAccessibleName('Delete “Revised pause”?');
    await confirm.confirm();
    await expectOnlyQ(view);
  });
});

matrix(() => {
  test('L2-014.2 Removing P keeps a Q draft and deleting the last plan empties the list', async ({ page, origin, context }) => {
    const view = await setup(page, origin);
    const peer = new RemovalPage(await context.newPage(), origin);
    const editor = new PlanEditor(peer.page, origin);
    await peer.visit();
    await peer.openPlan(1);
    await peer.edit(1);
    await editor.enter('Keep this draft');
    const confirm = await requestDeletion(view);
    await confirm.confirm();
    await expectOnlyQ(view);
    await expect(editor.goal).toHaveValue('Keep this draft');
    await editor.saveChanges();
    await expect(peer.status.message).toHaveText('Changes saved.');
    expect(await records(page)).toEqual([{ ...q, goal: 'Keep this draft' }]);
    await view.reload();
    await view.openPlan(0);
    await view.requestQ();
    await expect(confirm.dialog).toHaveAccessibleName('Delete “Keep this draft”?');
    await confirm.confirm();
    await expect(view.empty).toBeVisible();
    await view.reload();
    await expect(view.empty).toBeVisible();
    await expect(view.rows).toHaveCount(0);
    expect(await records(page)).toEqual([]);
  });
});

matrix(() => {
  test('L2-014.2 Dismiss a stale confirmation when another tab removes P', async ({ page, origin, context }) => {
    const view = await setup(page, origin);
    const peer = new RemovalPage(await context.newPage(), origin);
    await peer.visit();
    const stale = await requestDeletion(peer);
    const confirm = await requestDeletion(view);
    await confirm.confirm();
    await expectOnlyQ(view);
    await expect(stale.dialog).toBeHidden();
    await expectOnlyQ(peer);
  });
});

matrix(() => {
  test('L2-014.2 Private links forget a removed plan in another tab and on Back', async ({ page, origin, context }) => {
    const view = await setup(page, origin);
    const peer = new ProfilePlans(await context.newPage(), origin);
    await peer.open(peer.route(p.id));
    await expect(peer.goals).toHaveText(p.goal);
    await view.open(peer.route(p.id));
    await expect(view.goals).toHaveText(p.goal);
    await view.list();
    const confirm = await requestDeletion(view);
    await confirm.confirm();
    await expectOnlyQ(view);
    await view.back();
    await expect(page).toHaveURL(origin + '/plans');
    await view.back();
    await expect(page).toHaveURL(peer.route(p.id));
    for (const current of [view, peer]) {
      await expect(current.recovery.message).toHaveText('Plan unavailable in this browser profile.');
      await expect(current.rows).toHaveCount(0);
      // The plan view's mock underlines this link. An address that never opened a plan leaves it plain.
      await expect(current.recovery.returnLink).toHaveCSS('text-decoration-line', 'underline');
      // Its enlarged label wraps from the left. Other wrapped actions are centred.
      await expect(current.recovery.returnLink).toHaveCSS('text-align', 'start');
      // This one is drawn as a plain link, so it has no button ring when pressed.
      expect(await new AccessView(current.page).pressedShadow(current.recovery.returnLink)).toBe('none');
      await current.reload();
      await expect(current.recovery.message).toBeVisible();
      await current.recovery.returnToPlans();
      await expect(current.rows).toHaveCount(1);
      await expect(current.rows).toContainText('0 of 1 complete · 0%');
    }
  });
});

matrix(() => {
  test('L2-014.2 Private link forgets a damaged plan after confirmed discard', async ({ page, origin, context }) => {
    const view = await setup(page, origin);
    const peer = new ProfilePlans(await context.newPage(), origin);
    await peer.open(peer.route(p.id));
    await expect(peer.goals).toHaveText(p.goal);
    await records(page, [{ ...p, items: [null] }]);
    await view.reload();
    await view.requestDiscard();
    await view.confirmation.cancel();
    await expect(peer.goals).toHaveText(p.goal);
    await view.requestDiscard();
    await view.confirmation.discard();
    await expect(view.status.message).toContainText('discarded');
    await expect(peer.recovery.message).toHaveText('Plan unavailable in this browser profile.');
    await expect(peer.rows).toHaveCount(0);
    await peer.recovery.returnToPlans();
    await expect(peer.rows).toHaveCount(1);
    await expect(peer.rows).toContainText('0 of 1 complete · 0%');
    expect(await records(page)).toEqual([q]);
  });
});

import { OutlinePage } from './guides-page.mjs';
import { HomePage } from './home-page.mjs';

matrix(() => {
  test('L2-014.3 clear both stores atomically and invalidate open views', async ({ page, origin }) => {
    const editor = new PlanEditor(page, origin);
    const plans = new RemovalPage(page, origin);
    const guide = new OutlinePage(await page.context().newPage(), origin);
    await guide.visit();
    await guide.startPlan();
    await guide.markComplete();
    await expect(guide.count).toContainText('1 of 7 complete');
    await editor.open();
    await editor.create('Notice a signal');
    await plans.openPlan(0);
    await plans.completeP();
    await expect.poll(async () => (await editor.plans())[0].items[0].done).toBe(true);
    await page.evaluate(() => localStorage.setItem('unrelated', 'keep'));
    const home = new HomePage(await page.context().newPage(), origin);
    await home.visit();
    await expect(home.resume).toBeVisible();
    await plans.list();
    await expect(plans.clear).toBeVisible();
    await plans.clearAll();
    await expect(plans.confirmation.dialog).toContainText(/personal plans and guided progress.*permanently removed/i);
    await plans.confirmation.cancel();
    await expect(plans.clear).toBeFocused();
    await plans.clearAll();
    await editor.denyTransaction();
    await plans.confirmation.confirmClear();
    await expect(plans.recovery.message).toContainText('Your records are intact');
    expect(await plans.settled(plans.confirmation.dialog)).toBe(true);
    await editor.abortOnce('clear');
    await plans.confirmation.confirmClear();
    await expect(plans.confirmation.clear).toBeEnabled();
    await expect(plans.confirmation.cancelButton).toBeFocused();
    await guide.visit();
    await expect(guide.count).toContainText('1 of 7 complete');
    expect((await editor.plans())[0].items[0].done).toBe(true);
    await expect(home.resume).toBeVisible();
    await plans.confirmation.clearTwice();
    await expect(plans.status.message).toContainText('plans and progress cleared');
    await expect(plans.empty).toBeVisible();
    await expect(home.resume).toBeHidden();
    await home.visit();
    await expect(home.main).toHaveAttribute('aria-busy', 'false');
    await expect(home.resume).toBeHidden();
    await expect(guide.start).toBeVisible();
    await expect(guide.count).toContainText('0 of 7 complete');
    await page.reload();
    await expect(plans.empty).toBeVisible();
    expect(await editor.plans()).toEqual([]);
    await guide.browse();
    await expect(guide.count).toHaveCount(0);
    expect(await page.evaluate(() => localStorage.getItem('unrelated'))).toBe('keep');
  });
});

import { candidate } from '../../tools/candidate.mjs';
import { redirectTo } from '../../tools/loopback.mjs';
import { packet } from './curriculum.mjs';
import { PublisherPage } from './publisher-page.mjs';
import { readFileSync, writeFileSync, readdirSync } from 'node:fs';

matrix(() => {
  test.use({ ignoreHTTPSErrors: true, origin: async ({}, use) => {
    const server = candidate({ secure: true });
    try { await use(await redirectTo(server)); } finally { server.close(); }
  } });
  test('L2-015.1 reject anonymous and reader writes without changing live version', async ({ page }, info) => {
    const job = await packet(info);
    try {
      job.prepare();
      const live = job.store + '/live';
      writeFileSync(live, 'previous');
      const ui = new PublisherPage(page);
      const origin = new URL(job.url).origin;
      for (const [authorization, status] of [['', 401], [job.reader, 403]]) {
        const headers = { origin, authorization };
        const preview = await page.request.get(job.url, { headers: { authorization: job.maintainer ?? '' } });
        const action = (await preview.text()).match(/action="([^"]+\?approve=[a-f0-9]+)"/)[1];
        expect((await page.request.post(origin + action, { headers })).status()).toBe(status);
        expect(readFileSync(live, 'utf8')).toBe('previous');
      }
      await ui.authenticate(job.url, job.reader);
      expect((await ui.open(job.url)).status()).toBe(403);
      await expect(ui.recovery.message).toContainText('Maintainer access required');
      await expect(ui.approve).toHaveCount(0);
    } finally { job.server.close(); }
  });

  test('L2-015.2 only the maintainer promotes a reviewed snapshot over TLS', async ({ page }, info) => {
    const job = await packet(info);
    try {
      job.prepare();
      for (const root of ['app', info.outputPath('public')]) {
        for (const entry of readdirSync(root, { recursive: true, withFileTypes: true })) {
          if (!entry.isFile()) continue;
          const bytes = readFileSync(entry.parentPath + '/' + entry.name, 'utf8');
          expect(bytes.includes(job.maintainer) || /BEGIN .*PRIVATE KEY|Bearer [\w.-]{20,}|gh[pousr]_[\w]{30,}/i.test(bytes)).toBe(false);
        }
      }
      expect(job.url).toMatch(/^https:/);
      const ui = new PublisherPage(page);
      await ui.authenticate(job.url, job.maintainer);
      await ui.open(job.url);
      expect((await page.content()).includes(job.maintainer)).toBe(false);
      job.attachReviews();
      await ui.publish();
      await expect(ui.status).toContainText('Release approved');
      expect(readFileSync(job.store + '/live', 'utf8')).toMatch(/^[a-f0-9]{64}$/);
    } finally { job.server.close(); }
  });

  test('L2-015.4 upgrade before input and block foreign scripts', async ({ page, origin }) => {
    const library = new DiscoveryPage(page, origin);
    const response = await library.open();
    expect(response.url()).toMatch(/^https:/);
    expect((await response.request().redirectedFrom().response()).status()).toBe(308);
    expect(response.headers()['strict-transport-security']).toContain('max-age=');
    await expect(library.titles.first()).toBeVisible();
    const violation = await page.evaluate(() => new Promise(resolve => {
      document.addEventListener('securitypolicyviolation', e => resolve(e.blockedURI), { once: true });
      const script = document.createElement('script');
      script.src = 'https://127.0.0.1:1/foreign.js';
      document.head.append(script);
    }));
    expect(violation).toContain('https://127.0.0.1:1');
  });
});

matrix(() => {
  test.use({ ignoreHTTPSErrors: true });
  test('L2-015.3 search and saved goals stay literal across restoration and correction', async ({ page, origin }) => {
    const marker = '<img src="/sentinel" onerror="window.signal()"> & <b>test</b>';
    let signals = 0;
    await page.exposeFunction('signal', () => signals++);
    await page.route('**/*', route => {
      const url = new URL(route.request().url());
      if (url.origin !== origin || url.pathname === '/sentinel') {
        signals++;
        return route.abort();
      }
      return route.continue();
    });
    const library = new DiscoveryPage(page, origin);
    await library.open();
    await library.search(marker);
    await expect(library.input).toHaveValue(marker);
    await expect(library.empty).toBeVisible();
    await library.search('Body scan');
    await expect(library.titles.first()).toHaveText('Body scan');
    const editor = new PlanEditor(page, origin);
    const plans = new ProfilePlans(page, origin);
    await editor.open();
    await editor.create(marker);
    await expect(plans.goals).toHaveText(marker);
    await plans.reload();
    await expect(plans.goals).toHaveText(marker);
    await plans.openPlan(0);
    await plans.edit(0);
    await expect(editor.goal).toHaveValue(marker);
    await editor.enter('Notice a cue');
    await editor.saveChanges();
    await expect(plans.goals).toHaveText('Notice a cue');
    expect(signals).toBe(0);
    expect(readFileSync('app/plans/chooser.js', 'utf8')).not.toContain('.innerHTML');
  });

  test('L2-015.5 block unsafe reports and recheck the reviewed build on approval', async ({ page }, info) => {
    const job = await packet(info);
    try {
      job.prepare();
      const ui = new PublisherPage(page);
      await ui.authenticate(job.url, job.maintainer);
      const report = info.outputPath('security.json');
      const live = job.store + '/live';
      writeFileSync(live, 'previous');
      const unsafe = (type, severity) => {
        const data = JSON.parse(readFileSync(report));
        data[type].push({ id: 'demo', severity, resolved: false });
        writeFileSync(report, JSON.stringify(data));
      };
      await ui.open(job.url);
      await expect(ui.approve).toBeEnabled();
      writeFileSync(report, '{}');
      job.attachReviews();
      await ui.publish();
      expect(readFileSync(live, "utf8")).toBe("previous");
      await expect(ui.approve).toBeDisabled();
      for (const invalidate of [
        data => delete data.risks.A09,
        data => data.date = '2020-01-01T00:00:00.000Z',
        data => data.manifest = 'unrelated'
      ]) {
        job.prepare();
        const data = JSON.parse(readFileSync(report));
        invalidate(data);
        writeFileSync(report, JSON.stringify(data));
        await ui.recovery.restore();
        await expect(ui.approve).toBeDisabled();
      }
      for (const [type, severity] of [['dependencies', 'high'], ['bundle', 'critical']]) {
        job.prepare();
        unsafe(type, severity);
        await ui.recovery.restore();
        await expect(ui.recovery.message).toContainText(type);
        await expect(ui.approve).toBeDisabled();
        expect(readFileSync(live, 'utf8')).toBe('previous');
      }
      job.prepare();
      await ui.recovery.restore();
      job.attachReviews();
      await ui.publish();
      await expect(ui.status).toContainText('Release approved');
    } finally { job.server.close(); }
  });
});
