// Acceptance Test — Complete learner journeys
// Traces to: L2-024.1, L2-024.2, L2-024.3, L2-025.1, L2-025.2, L2-025.3, L2-025.4
// Description: Follow visible links in fresh profiles and reopen the same browser data after recovery.
import { expect, test } from '@playwright/test';
import { auditEvidence } from '../../tools/publication/evidence.mjs';
import { signedEvidence } from '../../tools/publication/admission.mjs';
import { generateKeyPairSync, sign } from 'node:crypto';
import { writeFileSync } from 'node:fs';
import { matrix, persistent } from './practice-fixture.mjs';
import { HomePage } from './home-page.mjs';
import { DiscoveryPage } from './discovery-page.mjs';
import { OutlinePage } from './guides-page.mjs';
import { PlayerPanel } from './player-panel.mjs';
import { ExercisePage } from './exercise-page.mjs';
import { PlanEditor, RemovalPage } from './plan-editor.mjs';
import { WriteFault } from './write-fault.mjs';

const steps = ['What is this feeling?', 'Feelings in focus', 'Body scan', 'When a pattern repeats',
  'Compare two moments', 'A pause before replying', 'Take one breath'];

matrix(() => {
  persistent('L2-024.1 L2-024.3 finish Know your signals after a video outage', async ({ restart, origin }) => {
    const page = await restart();
    const home = new HomePage(page, origin);
    const library = new DiscoveryPage(page, origin);
    const guide = new OutlinePage(page, origin);
    await home.visit();
    await home.choose('Explore topics');
    await library.select('Name emotions');
    await expect(library.title).toHaveText('Name emotions');
    await expect(library.count).toHaveText('4 results');
    await library.search('zz404');
    await expect(library.count).toHaveText('0 results');
    await expect(library.empty).toBeVisible();
    await library.recovery.clearSearch();
    await expect(library.input).toHaveValue('');
    await expect(library.count).toHaveText('14 results');
    await library.select('Name emotions');
    const lesson = await library.card(steps[0]).open();
    await expect(lesson.title).toHaveText(steps[0]);
    await expect(lesson.example).toContainText('Your shoulders lift as you wait to speak.');
    await home.home();
    await home.choose('Follow a guided plan');
    await guide.choose('View outline · Know your signals');
    await expect(guide.count).toContainText('0 of 7 complete');
    await guide.startPlan();
    await expect(guide.title).toHaveText(steps[0]);
    await guide.markComplete();
    await expect(guide.count).toContainText('1 of 7 complete');

    const player = new PlayerPanel(lesson);
    await player.block('mp4');
    await guide.choose('Next · ' + steps[1]);
    await expect(lesson.title).toHaveText(steps[1]);
    await player.shape();
    await player.activate(player.play);
    await expect(lesson.recovery.message).toContainText('This video couldn’t load.');
    await player.activate(player.read);
    const speech = 'Guide: Follow its bend with your eyes.';
    await expect(player.paragraphs.first()).toBeVisible();
    await expect(player.paragraphs.first()).toHaveText('00:00 · [Soft chime] A path curves through green hills. ' + speech);
    await expect(guide.count).toContainText('1 of 7 complete');
    await player.restore('mp4');
    await player.measure(player.retry);
    await expect(player.state).toHaveText('Playing');
    await player.activate(player.captions);
    await expect.poll(async () => (await player.active())?.text).toBe(speech);
    await expect.poll(async () => (await player.sample())?.delta).toBeGreaterThanOrEqual(2);
    await expect(lesson.recovery.message).toBeHidden();
    await expect(player.paragraphs.first()).toBeVisible();
    await expect(guide.count).toContainText('1 of 7 complete');
    await expect(player.restored).toHaveText('Video restored. Your progress is unchanged.');
    await page.reload();
    await expect(guide.count).toContainText('1 of 7 complete');

    const fresh = await restart();
    const returning = new HomePage(fresh, origin);
    const resumed = new OutlinePage(fresh, origin);
    const exercise = new ExercisePage(fresh, origin);
    await returning.visit();
    await returning.resumePlans();
    await resumed.choose('Resume learning · Know your signals');
    for (let i = 1; i < steps.length; i++) {
      await expect(resumed.title).toHaveText(steps[i]);
      await expect(resumed.count).toContainText(i + ' of 7 complete');
      if ([2, 4, 6].includes(i)) {
        await expect(exercise.steps.first()).toBeVisible();
        await expect(exercise.finish).toHaveCount(0);
      }
      await resumed.markComplete();
      await expect(resumed.count).toContainText((i + 1) + ' of 7 complete');
      if (i < 6) await resumed.choose('Next · ' + steps[i + 1]);
    }
    await resumed.choose('View completed plan');
    await expect(resumed.title).toHaveText('Know your signals');
    await expect(resumed.main).toContainText('Plan complete');
    await expect(resumed.count).toContainText('7 of 7 complete');
    await expect(resumed.reviews).toHaveText(steps);
  });
});

matrix(() => {
  persistent('L2-024.2 recover a failed edit, restart, revise, finish and delete', async ({ restart, origin }) => {
    const page = await restart();
    const home = new HomePage(page, origin);
    const editor = new PlanEditor(page, origin);
    const plans = new RemovalPage(page, origin);
    const fault = new WriteFault(page);
    const goal = 'Name a feeling';
    const revision = 'Name a feeling before replying';
    const partial = '1 of 2 complete · 50%';
    await home.visit();
    await home.choose('Build a personal plan');
    await editor.enter('   ');
    await editor.save();
    await expect(editor.goal).toHaveAccessibleDescription(/Enter a goal/);
    await expect(editor.goalError).toHaveAttribute('href', '#goal');
    await editor.followError();
    await expect(editor.goal).toBeFocused();
    expect(await editor.plans()).toEqual([]);
    await editor.enter(goal);
    await editor.select();
    await editor.add('Compare two moments');
    await expect(editor.selected).toHaveCount(2);
    await expect(editor.recovery.message).toBeHidden();
    await editor.save();
    await expect(editor.result).toHaveText('Plan saved in this browser.');
    await expect(plans.goals).toHaveText([goal]);
    await expect(plans.items).toHaveText(['Body scan', 'Compare two moments']);
    await expect(plans.progress).toHaveAccessibleName('0 of 2 complete · 0%');
    await plans.openPlan(0);
    await plans.completeP();
    await expect(plans.plan(goal).notice.message).toHaveText(partial);

    await plans.edit(0);
    await editor.enter(revision);
    await fault.install('QuotaExceededError');
    await editor.saveChanges();
    await expect(editor.recovery.message).toContainText('Couldn’t save');
    await expect(editor.recovery.retry).toBeFocused();
    await expect(editor.goal).toHaveValue(revision);
    await expect(editor.exercise).toBeChecked();
    await expect(editor.choice('Compare two moments')).toBeChecked();
    await expect(editor.result).toBeEmpty();
    const observer = await plans.otherView();
    await expect(observer.goals).toHaveText([goal]);
    await expect(observer.progress).toHaveAccessibleName(partial);
    const { aborted, committed } = await fault.inspect();
    expect(aborted).toHaveLength(1);
    expect(committed).toEqual([]);
    await fault.restore();
    await editor.recovery.restore();
    await expect(editor.result).toHaveText('Changes saved.');
    await expect(editor.recovery.message).toBeHidden();
    expect((await fault.inspect()).committed).toEqual([{ method: 'put', key: aborted[0].key }]);
    await expect(plans.goals).toHaveText([revision]);
    await expect(plans.checkState(0, 'Body scan')).toBeChecked();
    await expect(plans.checkState(0, 'Compare two moments')).not.toBeChecked();

    const fresh = await restart();
    const returning = new HomePage(fresh, origin);
    const saved = new RemovalPage(fresh, origin);
    const edit = new PlanEditor(fresh, origin);
    await returning.visit();
    await returning.resumePlans();
    await expect(saved.goals).toHaveText([revision]);
    await expect(saved.progress).toHaveAccessibleName(partial);
    await saved.openPlan(0);
    await expect(saved.checkState(0, 'Body scan')).toBeChecked();
    await saved.edit(0);
    await edit.remove('Compare two moments');
    await edit.add('Switch seats');
    await edit.saveChanges();
    await expect(edit.result).toHaveText('Changes saved.');
    await expect(saved.items).toHaveText(['Body scan', 'Switch seats']);
    await expect(saved.checkState(0, 'Body scan')).toBeChecked();
    await expect(saved.checkState(0, 'Switch seats')).not.toBeChecked();
    await expect(saved.progress).toHaveAccessibleName(partial);
    const plan = saved.plan(revision);
    const practice = new ExercisePage(fresh, origin);
    await plan.startPractice('Switch seats');
    await expect(practice.title).toHaveText('Switch seats');
    await practice.complete();
    await practice.myPlans();
    await plan.open();
    await expect(plan.notice.message).toHaveText(partial);
    await expect(plan.box('Switch seats')).not.toBeChecked();
    await saved.toggle(0, 'Switch seats');
    await expect(plan.notice.message).toHaveText('2 of 2 complete · 100%');
    await expect(plan.badge).toHaveText(/^Personal plan · \d\d · Complete$/);
    await expect(plan.review).toBeVisible();
    await saved.request();
    await expect(saved.confirmation.dialog).toHaveAccessibleName('Delete “' + revision + '”?');
    await saved.confirmation.confirm();
    await expect(saved.status.message).toContainText('Plan deleted');
    await expect(saved.empty).toBeVisible();
    await saved.reload();
    await expect(saved.empty).toBeVisible();
    await expect(saved.rows).toHaveCount(0);
  });
});

function sample() {
  const code = 'L2-018.1';
  const file = 'access.spec.mjs';
  const revision = 'a'.repeat(40);
  const source = '// Acceptance Test — keyboard\n// Traces to: ' + code +
    '\n// Description: navigate\ntest("L2-018.1 keyboard", async () => { await expect(view.title).toBeVisible(); });';
  const plan = [{ id: '040', browser: true, deps: [], criteria: [{ code, file }] }];
  const cases = ['390 light', '390 dark', '1440 light', '1440 dark'].map(device =>
    ({ file, title: code + ' keyboard', device, passed: true }));
  const evidence = { revision, version: 'candidate', cases: structuredClone(cases),
    readiness: true, viewer: true,
    history: { [code]: { file, command: "npx playwright test access.spec.mjs -g 'L2-018.1'",
      failure: 'assertion', observed: 'Focus stayed on the previous view', rerun: true } },
    reviews: Object.fromEntries(['accessibility', 'devices', 'design', 'assertions', 'editorial', 'operations']
      .map(name => [name, { approved: true, reviewer: 'fixture', notes: name + ' notes', criteria: [code] }])) };
  return { code, file, revision, plan, cases, evidence, version: 'candidate',
    sources: { [file]: source }, minima: { [file]: 1 } };
}

test('L2-025.1 require discovery and complete trace headers', () => {
  const input = sample();
  const { code, file, sources } = input;
  expect(auditEvidence({ ...input, cases: [] })[code]).toContain('coverage');
  expect(auditEvidence({ ...input, sources: { [file]: sources[file].slice(30) } })[code]).toContain('header');
  expect(auditEvidence(input)).toEqual({});
});

test('L2-025.2 bind observed assertion, rerun and regressions to this revision', () => {
  const input = sample();
  const { evidence, code } = input;
  evidence.history[code].failure = 'setup';
  expect(auditEvidence(input)[code]).toContain('history');
  evidence.history[code].failure = 'assertion';
  evidence.revision = 'b'.repeat(40);
  expect(auditEvidence(input)[code]).toContain('regression');
  evidence.revision = input.revision;
  expect(auditEvidence(input)).toEqual({});
});

test('L2-025.3 reject misplaced browser work, skips, sleeps and removed expectations', () => {
  const input = sample();
  const { sources, file, code } = input;
  for (const fault of ['page.locator("h1")', 'page.click("a")', 'page.waitForTimeout(100)', 'test.skip()']) {
    expect(auditEvidence({ ...input, sources: { [file]: sources[file] + fault } })[code]).toContain('source');
  }
  sources['view.mjs'] = 'expect(title).toBeVisible()';
  expect(auditEvidence(input)[code]).toContain('source');
  delete sources['view.mjs'];
  expect(auditEvidence(input)).toEqual({});
  const weak = sources[file].replace('expect(view.title).toBeVisible()', 'expect(true).toBe(true)');
  expect(auditEvidence({ ...input, sources: { [file]: weak } })[code]).toContain('source');
  sources[file] = sources[file].replace('await expect(view.title).toBeVisible();', '');
  expect(auditEvidence(input)[code]).toContain('source');
});

test('L2-025.4 require attached reviews, each device and non-browser rationale', () => {
  const input = sample();
  const { evidence, code, plan } = input;
  const notes = evidence.reviews.accessibility;
  delete evidence.reviews.accessibility;
  expect(auditEvidence(input)[code]).toContain('accessibility');
  evidence.reviews.accessibility = notes;
  evidence.reviews.devices.criteria = [];
  expect(auditEvidence(input)[code]).toContain('devices');
  evidence.reviews.devices.criteria.push(code);
  const last = evidence.cases.pop();
  expect(auditEvidence(input)[code]).toContain('coverage');
  evidence.cases.push(last);
  expect(auditEvidence(input)).toEqual({});
  plan[0].browser = false;
  expect(auditEvidence(input)[code]).toContain('scope');
});

test('L2-025.4 reject changes to a signed review and missing editorial evidence', ({}, info) => {
  const input = sample();
  const { privateKey, publicKey } = generateKeyPairSync('ed25519');
  const paths = ['bundle', 'signature', 'key'].map(name => info.outputPath(name));
  const bytes = Buffer.from(JSON.stringify(input.evidence));
  writeFileSync(paths[0], bytes);
  writeFileSync(paths[1], sign(null, bytes, privateKey));
  writeFileSync(paths[2], publicKey.export({ type: 'spki', format: 'pem' }));
  expect(signedEvidence(...paths)).toEqual(input.evidence);
  writeFileSync(paths[0], Buffer.concat([bytes, Buffer.from(' ')]));
  expect(() => signedEvidence(...paths)).toThrow('Invalid acceptance signature');

  const lesson = JSON.parse(JSON.stringify(input).replaceAll(input.code, 'L2-004.1'));
  delete lesson.evidence.reviews.editorial;
  expect(auditEvidence(lesson)[lesson.code]).toEqual(['editorial']);
});
