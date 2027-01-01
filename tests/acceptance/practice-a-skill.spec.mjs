// Acceptance Test — Read five examples and finish private practice
// Traces to: L2-004.1, L2-004.2, L2-004.3, L2-005.1, L2-005.2, L2-005.3
// Description: Check reviewed examples and linked actions. Recover from mismatched releases and missing actions. Cancel and retry practice drafts. Return from a standalone exercise without finishing.
import { PlanEditor, PersonalPlanPage } from './plan-editor.mjs';
import { readFileSync } from 'node:fs';
import { expect } from '@playwright/test';
import { bodyScan, matrix, test } from './practice-fixture.mjs';
import { PlayerPanel } from './player-panel.mjs';
import { LessonPage } from './release-pages.mjs';
import { ExercisePage } from './exercise-page.mjs';
import { DiscoveryPage } from './discovery-page.mjs';

matrix(() => {
  test('L2-005.1 direct practice and recovery', async ({ page, origin }) => {
    const exercise = new ExercisePage(page, origin);
    await exercise.open();
    await expect(exercise.title).toHaveText(bodyScan.title);
    await expect(exercise.text(bodyScan.finish)).toBeVisible();
    for (const value of [bodyScan.skill, bodyScan.purpose, 'Practice · 3 min', 'Optional · Only for you', bodyScan.prompt]) {
      await expect(exercise.text(value)).toBeVisible();
    }
    await expect(exercise.steps).toHaveText(bodyScan.actions);
    for (const step of await exercise.steps.all()) {
      await expect(step).toBeVisible();
      await expect(step).toHaveCSS('list-style-type', 'decimal');
    }
    await exercise.complete();
    await expect(exercise.status).toHaveText('Practice finished. Choose what comes next.');
    await exercise.interruptOnce();
    await exercise.open();
    await expect(exercise.recovery.message).toHaveText('Lesson unavailable. Your progress hasn’t changed. Return to your plan or find a different lesson.');
    await expect(exercise.recovery.retry).toBeFocused();
    await expect(exercise.finish).toHaveCount(0);
    await exercise.recovery.restore();
    await expect(exercise.title).toBeFocused();
    await expect(exercise.steps).toHaveText(bodyScan.actions);
    await expect(exercise.text(bodyScan.finish)).toBeVisible();
    await exercise.complete();
    await expect(exercise.status).toBeVisible();
    await expect(exercise.status).toHaveText('Practice finished. Choose what comes next.');
  });

  test('L2-005.1 align the skill row and keep onward actions beside practice', async ({ page, origin }) => {
    const exercise = new ExercisePage(page, origin);
    await exercise.open();
    await expect(exercise.title).toBeFocused();
    await expect(exercise.title).toHaveCSS('outline-style', 'none');
    const back = await exercise.backToExplore.boundingBox();
    const skill = await exercise.skill.boundingBox();
    const main = await exercise.main.boundingBox();
    expect(Math.abs(back.y + back.height / 2 - skill.y - skill.height / 2)).toBeLessThan(1);
    expect(Math.abs(skill.x + skill.width - main.x - main.width)).toBeLessThan(1);
    await expect(exercise.icons).toHaveCount(1);
    await expect(exercise.explore).toBeVisible();
    await expect(exercise.explore).toHaveCSS('text-decoration-line', 'none');
    await expect(exercise.add).toHaveCount(0);
    await exercise.complete();
    await expect(exercise.status).toBeFocused();
    await expect(exercise.finish).toHaveCount(0);
    await expect(exercise.add).toBeVisible();
    await expect(exercise.explore).toHaveCount(1);
  });

  test('L2-004.3 reads the direct article in order and opens the named exercise', async ({ page, origin, hasTouch }) => {
    const lesson = new LessonPage(page, origin);
    expect((await lesson.openArticle('body-cues')).ok()).toBe(true);
    await expect(lesson.title).toHaveText('What is this feeling?');
    await expect(lesson.activity).toBeVisible();
    await expect(lesson.reading).toHaveText([
      'What is this feeling?',
      'Connect a sensation to a feeling so you can respond with more care.',
      'Before a meeting',
      'Your shoulders lift as you wait to speak. Is it fear of getting it wrong, or excitement about sharing your idea? Try each word and notice which fits.',
      'Try this',
      'Settle your feet. Notice one sensation in your shoulders or hands. Try two feeling words and choose the closer one.',
      'Try Body scan'
    ]);
    for (const part of await lesson.reading.all()) await expect(part).toBeVisible();
    const exercise = await lesson.follow(hasTouch);
    await expect(page).toHaveURL(origin + '/exercise/body-scan?release=v1');
    await expect(exercise.title).toHaveText('Body scan');
    await expect(exercise.finish).toBeVisible();
    await expect(exercise.controls).toHaveCount(0);
    await expect(exercise.text(bodyScan.prompt)).toBeVisible();
    await expect(exercise.steps).toHaveText([
      'Settle your feet.', 'Notice one sensation in your shoulders or hands.',
      'Try two feeling words and choose the closer one.'
    ]);
  });

  test('L2-004.3 refuses a release change during navigation', async ({ page, origin, hasTouch }) => {
    const lesson = new LessonPage(page, origin);
    await lesson.openArticle('body-cues');
    await expect(lesson.activity).toBeVisible();
    await page.route('**/catalog.json', async route => {
      const response = await route.fetch();
      const catalog = await response.json();
      catalog.release = 'other';
      for (const card of catalog.cards) card.path = card.path.replace('/v1/', '/other/');
      await route.fulfill({ response, json: catalog });
    }, { times: 1 });
    await page.route('**/content/other/body-scan.json', async route => {
      const response = await route.fetch({ url: origin + '/content/v1/body-scan.json' });
      await route.fulfill({ response, json: { ...await response.json(), release: 'other' } });
    });
    const exercise = await lesson.follow(hasTouch);
    await expect(exercise.recovery.message).toContainText('Lesson unavailable');
    await expect(exercise.steps).toHaveCount(0);
    await exercise.recovery.restore();
    await expect(exercise.title).toHaveText('Body scan');
  });

  for (const field of ['id', 'release']) {
    test('L2-004.3 rejects a mismatched exercise ' + field + ' and retries', async ({ page, origin, hasTouch }) => {
      const lesson = new LessonPage(page, origin);
      await page.route('**/content/v1/body-scan.json', async route => {
        const response = await route.fetch();
        await route.fulfill({ response, json: { ...await response.json(), [field]: 'other' } });
      }, { times: 1 });
      await lesson.openArticle('body-cues');
      await expect(lesson.recovery.message).toContainText('Lesson unavailable');
      await expect(lesson.activity).toHaveCount(0);
      await expect(lesson.recovery.retry).toBeFocused();
      await lesson.recovery.restore();
      await expect(lesson.activity).toBeVisible();
      const exercise = await lesson.follow(hasTouch);
      await expect(exercise.title).toHaveText('Body scan');
    });
  }
});

// 2026-12-31 rubric review in issue 011. Keep these anchors independent of the catalogue.
const examples = [
  ['body-cues', 'Name emotions', 'What is this feeling?', 'body-scan', 'Body scan',
    ['Your shoulders lift', 'fear of getting it wrong', 'excitement about sharing your idea']],
  ['patterns', 'Notice patterns', 'When a pattern repeats', 'compare-two-moments', 'Compare two moments',
    ['A call during lunch', 'a question mid-sentence', 'both left you tense', 'switch attention suddenly']],
  ['empathy', 'Practice empathy', 'Another point of view', 'switch-seats', 'Switch seats',
    ['It sounds distant', 'they might be hurrying for the bus', 'Ask how their day is going']],
  ['pause-before-replying', 'Self-regulation', 'A pause before replying', 'take-one-breath', 'Take one breath',
    ['hover over Send', 'Take a breath and replace “You never listen” with “Could we talk after lunch?”']],
  ['reflection', 'Reflection', 'Looking back with care', 'one-small-discovery', 'One small discovery',
    ['a short walk before a difficult call', 'What helped?', 'a change of surroundings']]
];

function authored(id) {
  return JSON.parse(readFileSync(new URL('../candidate/content/v1/' + id + '.json', import.meta.url)));
}

matrix(() => {
  for (const [id, topic, title, activityId, name, excerpts] of examples) {
    test('L2-004.2 ' + topic + ' from example to private practice', async ({ page, origin, hasTouch }) => {
      const lesson = new LessonPage(page, origin, name);
      await lesson.openArticle(id);
      await expect(lesson.title).toHaveText(title);
      await expect(lesson.topic).toHaveText(topic);
      await expect(lesson.format).toHaveText('Article · 4 min');
      const example = lesson.example;
      await expect(example).toBeVisible();
      const text = await example.innerText();
      for (const excerpt of excerpts) expect(text).toContain(excerpt);

      const article = authored(id);
      const activity = authored(activityId);
      await expect(lesson.reading).toHaveText([
        title, activity.purpose, article.exampleTitle, article.example,
        'Try this', activity.actions.join(' '), 'Try ' + name
      ]);
      for (const part of await lesson.reading.all()) await expect(part).toBeVisible();
      expect(await lesson.fits()).toBe(true);
      const exercise = await lesson.follow(hasTouch);
      await expect(exercise.title).toHaveText(name);
      await expect(exercise.steps).toHaveText(activity.actions);
      await exercise.complete();
      await expect(exercise.status).toHaveText('Practice finished. Choose what comes next.');

      const library = new DiscoveryPage(page, origin);
      await library.open();
      await library.select(topic);
      const video = { 'body-cues': 'Feelings in focus', 'pause-before-replying': 'A moment to pause' };
      const signals = 'Know your signals', care = 'Listen with care';
      const plans = {
        'body-cues': [signals, care], patterns: [signals], empathy: [care],
        'pause-before-replying': [signals, care], reflection: [care],
      };
      await expect(library.titles).toHaveText([title, name, video[id], ...plans[id]].filter(Boolean).sort((a, b) => a.localeCompare(b, 'en')));
      await library.card(title).open();
      await expect(lesson.title).toHaveText(title);
      await expect(lesson.activity).toBeVisible();
      await exercise.interruptOnce(activityId);
      await lesson.follow(hasTouch);
      await expect(page).toHaveURL(origin + '/exercise/' + activityId + '?release=v1');
      await expect(exercise.recovery.message).toContainText('Lesson unavailable');
      await expect(exercise.finish).toHaveCount(0);
      await expect(exercise.recovery.retry).toBeFocused();
      await exercise.recovery.restore();
      await expect(exercise.title).toBeFocused();
      await expect(exercise.title).toHaveText(name);
      for (const text of [topic, activity.purpose, 'Practice · 3 min', activity.finish, 'Optional · Only for you', activity.prompt,
        'Keep the answer in your thoughts. Nothing is recorded.']) {
        await expect(exercise.text(text)).toBeVisible();
      }
      await expect(exercise.steps).toHaveText(activity.actions);
      for (const step of await exercise.steps.all()) await expect(step).toBeVisible();
      await expect(exercise.controls).toHaveCount(0);
      await expect(exercise.capture).toHaveCount(0);
      expect(await exercise.fits()).toBe(true);
      await exercise.complete();
      await expect(exercise.status).toHaveText('Practice finished. Choose what comes next.');
      await exercise.returnToDiscovery();
      await expect(library.title).toHaveText(topic);
      await expect(library.card(title).link).toBeFocused();
    });
  }
});

matrix(() => {
  for (const [, , , id, name] of examples) {
    test('L2-005.2 skip reflection and carry ' + name + ' into a draft', async ({ page, origin }) => {
      const exercise = new ExercisePage(page, origin);
      const editor = new PlanEditor(page, origin);
      const plans = new PersonalPlanPage(page, origin);
      await exercise.open(id);
      await expect(exercise.title).toHaveText(name);
      await expect(exercise.controls).toHaveCount(0);
      await exercise.complete();
      await expect(exercise.status).toHaveText('Practice finished. Choose what comes next.');
      await expect(exercise.add).toBeVisible();
      await expect(exercise.explore).toHaveAttribute('href', '/explore');
      await expect(exercise.controls).toHaveCount(0);
      await exercise.addToPlan();
      await expect(editor.choice(name)).toBeChecked();
      await expect(editor.selected).toHaveCount(1);
      await expect(editor.goal).toHaveValue('');
      await editor.enter('Discard this draft');
      await editor.cancel();
      await expect(exercise.title).toHaveText(name);
      expect(await editor.plans()).toEqual([]);

      for (const [goal, fault] of [['First practice'], ['Second practice', 'denied'], ['Third practice', 'abort']]) {
        await exercise.complete();
        if (fault === 'abort') await exercise.interruptOnce(id);
        await exercise.addToPlan();
        if (fault === 'abort') {
          await expect(editor.recovery.message).toContainText('Exercises unavailable');
          await expect(editor.form).toHaveCount(0);
          await editor.recovery.restore();
        }
        await expect(editor.goal).toHaveValue('');
        await expect(editor.choice(name)).toBeChecked();
        await expect(editor.notice).toContainText('Anyone sharing this profile');
        expect(await editor.fits()).toBe(true);
        await editor.enter(goal);
        const before = await editor.plans();
        if (fault === 'denied') await editor.denyTransaction();
        if (fault === 'abort') await editor.abortOnce();
        await editor.save();
        if (fault) {
          await expect(editor.recovery.message).toContainText('Couldn’t save');
          await expect(editor.recovery.retry).toBeFocused();
          await expect(editor.goal).toHaveValue(goal);
          await expect(editor.choice(name)).toBeChecked();
          expect(await editor.plans()).toEqual(before);
          await editor.recovery.restore();
        }
        await expect(editor.result).toHaveText('Plan saved in this browser.');
        await expect(plans.goalNamed(goal)).toBeVisible();
        await expect(plans.items).toHaveText([name]);
        await plans.reload();
        await expect(plans.items).toHaveText([name]);
        await plans.list();
        await expect(plans.rows).toContainText(Array(before.length + 1).fill('0 of 1 complete · 0%'));
        await expect(plans.rows).toHaveCount(before.length + 1);
        await expect(editor.selected).toHaveCount(0);
        const after = await editor.plans();
        expect(after).toHaveLength(before.length + 1);
        expect(after).toEqual(expect.arrayContaining([...before, expect.objectContaining({
          goal, items: [{ id, done: false }]
        })]));
        await exercise.open(id);
      }
      await exercise.complete();
      await exercise.browseTopics();
      await expect(new DiscoveryPage(page, origin).title).toHaveText('Find a lesson');
      expect(await editor.plans()).toHaveLength(3);
    });
  }
});

async function checkHandoff(lesson, id, name, touch) {
  const { page, origin } = lesson;
  await expect(lesson.activity).toBeVisible();
  await expect(lesson.activity).toHaveAttribute('href', '/exercise/' + id + '?release=v1');
  const activity = await lesson.follow(touch);
  await expect(activity.title).toHaveText(name);
  await expect(activity.finish).toBeVisible();
  await expect(activity.backToExplore).toBeVisible();
  await activity.returnToDiscovery();
  const discovery = new DiscoveryPage(page, origin);
  await expect(discovery.title).toHaveText('Find a lesson');
  await expect(discovery.titles.first()).toBeVisible();
}

matrix(() => {
  test('L2-005.3 standalone articles lead to practice and back without a finish', async ({ page, origin, hasTouch }) => {
    for (const [id, , , exerciseId, name] of examples) {
      const lesson = new LessonPage(page, origin, name);
      await lesson.openArticle(id);
      await checkHandoff(lesson, exerciseId, name, hasTouch);
      await lesson.openArticle(id);
      await expect(lesson.activity).toBeVisible();
      await new ExercisePage(page, origin).interruptOnce(exerciseId);
      const activity = await lesson.follow(hasTouch);
      await expect(activity.recovery.message).toContainText('Lesson unavailable');
      await activity.recovery.restore();
      await expect(activity.title).toHaveText(name);
      await activity.returnToDiscovery();
      await expect(new DiscoveryPage(page, origin).title).toHaveText('Find a lesson');
    }
  });
});

matrix(() => {
  for (const [id, exerciseId, name] of [
    ['focus', 'body-scan', 'Body scan'], ['pause', 'take-one-breath', 'Take one breath']
  ]) {
    test('L2-005.3 standalone video to practice and discovery ' + id, async ({ page, origin, hasTouch }) => {
      const lesson = new LessonPage(page, origin, name);
      const player = new PlayerPanel(lesson);
      await lesson.open(origin + '/lesson/' + id);
      await player.activate(player.play);
      await player.finishPlayback();
      await expect(player.video).toHaveJSProperty('ended', true);
      await checkHandoff(lesson, exerciseId, name, hasTouch);
    });
  }
});

import { packet } from './curriculum.mjs';
import { PublisherPage } from './publisher-page.mjs';
import { GuidesPage } from './guides-page.mjs';

matrix(() => {
  test.use({ ignoreHTTPSErrors: true });
  test('L2-004.1 reconcile rendered lessons and guides with signed minimums', async ({ page, origin }, info) => {
    const { catalog, prepare, server, url, maintainer } = await packet(info);
    const review = new PublisherPage(page);
    try {
      await review.authenticate(url, maintainer);
      async function blocked(data, licensed) {
        prepare(data, licensed);
        await review.open(url);
        await expect(review.approve).toBeDisabled();
        await expect(review.recovery.message).toContainText('curriculum');
      }
      for (const guide of catalog.guides) {
        await blocked({ ...catalog, guides: [guide] });
      }
      for (const card of catalog.cards) {
        await blocked({ ...catalog, cards: catalog.cards.filter(c => c !== card) });
        await blocked(catalog, card.id);
      }
      await blocked({ ...catalog, guides: [catalog.guides[0], catalog.guides[0]] });
      await blocked({ ...catalog, cards: [...catalog.cards, catalog.cards[0]] });
      const overlap = structuredClone(catalog);
      overlap.cards[0].topics.push('patterns');
      overlap.cards[1].topics.push('patterns');
      overlap.cards[2].topics = ['reflect'];
      await blocked(overlap);
      prepare();
      await review.recovery.restore();
      await expect(review.approve).toBeEnabled();
      await expect(review.status).toContainText('Evidence complete');
      await review.publish();
      await expect(review.recovery.message).toContainText('Missing or invalid acceptance evidence', { timeout: 1500 });
      await expect(review.approve).toBeDisabled();
      const library = new DiscoveryPage(page, origin);
      await library.open();
      await expect(library.titles).toHaveCount(catalog.cards.length + catalog.guides.length);
      for (const card of [...catalog.cards, ...catalog.guides]) await expect(library.card(card.title).link).toBeVisible();
      const guides = new GuidesPage(page, origin);
      for (const guide of catalog.guides) {
        await guides.browse();
        await guides.choose(guide.title);
        await expect(guides.title).toHaveText(guide.title);
      }
    } finally {
      server.closeAllConnections();
      await server[Symbol.asyncDispose]();
    }
  });
});
