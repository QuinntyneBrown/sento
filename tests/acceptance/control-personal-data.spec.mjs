// Acceptance Test — Private reflection
// Traces to: L2-013.1, L2-013.2, L2-013.3, L2-013.4
// Description: Inspect direct, video follow-up and recovered prompts through finish and disclosures, local goals and foreign route recovery.
import { expect } from '@playwright/test';
import { bodyScan, matrix, test } from './practice-fixture.mjs';
import { ProfilePlans, monitor } from './profile-audit.mjs';
import { DiscoveryPage } from './discovery-page.mjs';
import { ExercisePage } from './exercise-page.mjs';
import { PlanEditor } from './plan-editor.mjs';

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
  await expect.poll(async () => (await editor.recovery.message.textContent()).includes('Plan not saved')).toBe(true);
  expect((await editor.plans()).length === 0).toBe(true);
  await editor.recovery.restore();
  await expect.poll(async () => await editor.result.textContent() === 'Plan saved.').toBe(true);
  const [{ id }] = await editor.plans();
  return { id, goal, items: [{ id: bodyScan.id, done: false }] };
}

async function revise(plans, record, goal, audit) {
  const editor = new PlanEditor(plans.page, plans.origin);
  await plans.openPlan(0);
  await plans.checkState(0, bodyScan.title).check();
  await expect.poll(async () => await plans.progress.getAttribute('aria-label') === '1 of 1 complete · 100%').toBe(true);
  const completed = { ...record, items: [{ id: bodyScan.id, done: true }] };
  expect(await audit(completed)).toEqual(clean);
  await plans.edit(0);
  await editor.enter(goal);
  await editor.denyTransaction();
  await editor.saveChanges();
  await expect.poll(async () => (await editor.recovery.message.textContent()).includes('Plan not saved')).toBe(true);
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
    await expect.poll(() => plans.view.isVisible()).toBe(true);
    await plans.openPrivatePlan();
    await expect.poll(() => plans.recovery.returnLink.isVisible()).toBe(true);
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
    await expect.poll(() => owner.recovery.returnLink.isVisible()).toBe(true);
    await expect.poll(() => owner.shows(markers[1])).toBe(true);
    expect(await owner.checkState(0, bodyScan.title).isChecked()).toBe(true);
    expect(await audit(edited)).toEqual(clean);
  });
});
