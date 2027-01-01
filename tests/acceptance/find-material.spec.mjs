// Acceptance Test — Browse and search by topic
// Traces to: L2-001.1, L2-001.2, L2-001.3, L2-002.1, L2-002.2, L2-002.3, L2-003.1, L2-003.2, L2-003.3
// Description: Check keyword filtering, clearing, published sets, resource handoff and return to the selected card.
import { expect } from '@playwright/test';
import { matrix, test } from './practice-fixture.mjs';
import { searchCards } from './catalogue.mjs';
import { ExercisePage } from './exercise-page.mjs';
import { DiscoveryPage } from './discovery-page.mjs';

const emotions = ['Body scan', 'Feelings in focus', 'Know your signals', 'What is this feeling?'];
const expected = {
  'Notice patterns': ['Compare two moments', 'Know your signals'],
  'Name emotions': emotions,
  'Practice empathy': ['Another point of view'],
  'Self-regulation': ['A moment to pause'],
  Reflection: ['Another point of view'],
};

test.use({ discovery: true });

matrix(() => {
  test('L2-002.1 exact topic sets and recovery', async ({ page, origin }) => {
    const library = new DiscoveryPage(page, origin);
    await library.open();
    for (const [name, titles] of Object.entries(expected)) {
      await library.select(name);
      await expect(library.title).toHaveText(name);
      await expect(library.titles).toHaveText(titles);
      for (const title of await library.titles.all()) await expect(title).toBeVisible();
    }
    await library.replaceOnce(data => {
      data.cards = data.cards.filter(card => !card.topics.includes('reflect'));
    });
    await library.open();
    await library.select('Reflection');
    await expect(library.count).toHaveText('0 results');
    await expect(library.titles).toHaveCount(0);
    await library.select('Name emotions');
    await expect(library.titles).toHaveText(emotions);

    await library.replaceOnce(data => { data.cards[0].path = '//invalid.example/'; });
    await library.open();
    await expect(library.recovery.message).toBeVisible();
    await expect(library.recovery.retry).toBeFocused();
    await expect(library.titles).toHaveCount(0);
    await library.recovery.restore();
    await expect(library.title).toBeFocused();
    await library.select('Name emotions');
    await expect(library.titles).toHaveText(emotions);
  });

  test('L2-002.2 compare cards and open every format', async ({ page, origin }) => {
    const library = new DiscoveryPage(page, origin);
    for (const [title, topics, detail, path] of [
      ['Body scan', 'Name emotions', 'Exercise · 3 min', '/exercise/body-scan'],
      ['Feelings in focus', 'Name emotions', 'Video · 3 min', '/lesson/focus'],
      ['Know your signals', 'Name emotions · Notice patterns', 'Plan · 24 min', '/guides/signals'],
      ['What is this feeling?', 'Name emotions', 'Article · 4 min', '/lesson/body-cues'],
    ]) {
      await library.open();
      await library.select('Name emotions');
      await expect(library.titles).toHaveText(emotions);
      const card = library.card(title);
      await expect(card.link).toBeVisible();
      await expect(card.topics).toBeVisible();
      await expect(card.topics).toHaveText(topics);
      await expect(card.details).toBeVisible();
      await expect(card.details).toHaveText(detail);
      expect(await library.fits()).toBe(true);
      const lesson = await card.open();
      await expect(page).toHaveURL(origin + path + '?release=v1');
      await expect(lesson.title).toHaveText(title);
      await expect(lesson.title).toBeVisible();
    }
  });

  test('L2-002.3 Back restores the second match and later pages', async ({ page, origin }) => {
    const library = new DiscoveryPage(page, origin);
    const topic = 'Name emotions';
    const card = library.card('Feelings in focus');
    await library.open();
    await library.select(topic);
    await expect(library.titles).toHaveText(emotions);
    const lesson = await card.open();
    await expect(lesson.title).toHaveText('Feelings in focus');
    await library.back();
    await expect(card.link).toBeFocused();
    await expect(library.title).toHaveText(topic);
    await expect(library.topic(topic)).toHaveAttribute('aria-pressed', 'true');
    await expect(library.titles).toHaveText(emotions);

    const firstPage = Array.from({ length: 14 }, (_, i) => 'A cue ' + String(i + 1).padStart(2, '0'));
    function extend(data) {
      firstPage.forEach((title, i) => {
        const id = 'cue-' + i;
        data.cards.push({ ...data.cards[0], id, title, path: '/content/v1/' + id + '.json' });
      });
    }
    await library.replaceOnce(extend);
    await library.open();
    await library.select(topic);
    await expect(library.titles).toHaveText(firstPage);
    await library.nextPage();
    await expect(library.titles).toHaveText(emotions);
    await library.card('What is this feeling?').open();
    await expect(lesson.title).toHaveText('What is this feeling?');
    await library.replaceOnce(extend);
    await library.back();
    await expect(library.title).toHaveText(topic);
    await expect(library.count).toHaveText('15–18 of 18 results');
    await expect(library.titles).toHaveText(emotions);
    await expect(library.card('What is this feeling?').link).toBeFocused();
    await library.previousPage();
    await expect(library.titles).toHaveText(firstPage);

    await library.open();
    await library.select(topic);
    await card.open();
    await expect(lesson.title).toHaveText('Feelings in focus');
    await library.replaceOnce(data => { data.cards = data.cards.filter(item => item.id !== 'focus'); });
    await library.back();
    await expect(library.count).toHaveText('3 results');
    await expect(library.count).toBeFocused();
    await expect(library.titles).toHaveText(['Body scan', 'Know your signals', 'What is this feeling?']);
  });

  test('L2-002.3 return from practice and retry an interrupted Back', async ({ page, origin }) => {
    const library = new DiscoveryPage(page, origin);
    await library.open();
    await library.select('Name emotions');
    const article = library.card('What is this feeling?');
    const lesson = await article.open();
    await expect(lesson.title).toHaveText('What is this feeling?');
    const exercise = await lesson.follow(page.viewportSize().width === 390);
    await expect(exercise.title).toHaveText('Body scan');
    await exercise.complete();
    await expect(exercise.status).toHaveText('Practice finished. Choose what comes next.');
    await library.back();
    await expect(lesson.title).toHaveText('What is this feeling?');
    await library.replaceOnce(data => { data.cards.push(data.cards[0]); });
    await library.back();
    await expect(library.recovery.retry).toBeFocused();
    await expect(library.recovery.message).toBeVisible();
    await library.recovery.restore();
    await expect(library.title).toHaveText('Name emotions');
    await expect(library.titles).toHaveText(emotions);
    await expect(article.link).toBeFocused();
    await library.forward();
    await expect(lesson.title).toHaveText('What is this feeling?');
    await library.back();
    await expect(article.link).toBeFocused();
    await expect(library.titles).toHaveText(emotions);
  });
});

matrix(() => {
  test.use({ discovery: false });

  test('L2-002.3 L2-003.1 L2-003.3 reader links restore a summary match through practice', async ({ page, origin, hasTouch }) => {
    const library = new DiscoveryPage(page, origin);
    await library.open();
    await library.select('Name emotions');
    const practice = library.card('Body scan');
    await practice.open();
    await new ExercisePage(page, origin).returnToDiscovery();
    await expect(practice.link).toBeFocused();
    await library.search('  MeEtInG  ');
    const title = 'What is this feeling?';
    await expect(library.titles).toHaveText([title]);
    const card = library.card(title);
    const lesson = await card.open();
    await expect(lesson.title).toHaveText(title);
    await expect(lesson.explore).toBeVisible();
    await lesson.browseTopics();
    await expect(card.link).toBeFocused();
    await card.open();
    const exercise = await lesson.follow(hasTouch);
    await exercise.complete();
    await exercise.browseTopics();
    await expect(library.title).toHaveText('Name emotions');
    await expect(library.titles).toHaveText([title]);
    await expect(card.link).toBeFocused();
    await library.search('zz404');
    await expect(library.count).toHaveText('0 results');
    await library.recovery.clearSearch();
    await expect(library.count).toHaveText('14 results');
    await expect(library.input).toBeFocused();
  });

  const plans = [
    ['Know your signals', 'signals', 'Name emotions · Notice patterns · Self-regulation', 'find patterns', 7, 24],
    ['Listen with care', 'empathy', 'Practice empathy · Self-regulation · Reflection', 'reflect on the exchange', 6, 20],
  ];

  test('L2-002.1 reject broken guide references and recover the full index', async ({ page, origin }) => {
    const library = new DiscoveryPage(page, origin);
    await library.replaceOnce(data => { data.guides[0].steps[0].resource = 'missing'; });
    await library.open();
    await expect(library.recovery.retry).toBeFocused();
    await expect(library.titles).toHaveCount(0);
    await library.recovery.restore();
    await expect(library.count).toHaveText('14 results');
  });

  test('L2-003.1 L2-002.3 search embedded guides and return from each outline', async ({ page, origin }) => {
    const library = new DiscoveryPage(page, origin);
    const guide = new OutlinePage(page, origin);
    await library.open();
    for (const [title, id, topics, objective, steps, minutes] of plans) {
      const [topic] = topics.split(' · ');
      await library.select('All topics');
      await library.search(title);
      await expect(library.titles).toHaveText([title]);
      await library.select(topic);
      await library.search('  ' + title.toUpperCase() + '  ');
      await expect(library.titles).toHaveText([title]);
      const card = library.card(title);
      await card.open();
      await expect(page).toHaveURL(origin + '/guides/' + id + '?release=v1');
      await expect(guide.title).toHaveText(title);
      await expect(guide.main).toContainText(steps + ' steps · ' + minutes + ' min');
      await expect(guide.rows).toHaveCount(steps);
      await expect(guide.start).toBeVisible();
      await library.back();
      await expect(card.link).toBeFocused();
      await expect(library.title).toHaveText(topic);
      await expect(library.titles).toHaveText([title]);
      await library.search(objective);
      await expect(library.titles).toHaveText([title]);
    }
    await library.select('Practice empathy');
    await library.search('Another point of view');
    await expect(library.titles).toHaveText(['Another point of view']);
  });

  test('L2-002.1 L2-002.2 L2-002.3 browse all five integrated pairs', async ({ page, origin }) => {
    const library = new DiscoveryPage(page, origin);
    const pairs = [
      ['Name emotions', 'What is this feeling?', 'Body scan', 'Feelings in focus'],
      ['Notice patterns', 'When a pattern repeats', 'Compare two moments'],
      ['Practice empathy', 'Another point of view', 'Switch seats'],
      ['Self-regulation', 'A pause before replying', 'Take one breath', 'A moment to pause'],
      ['Reflection', 'Looking back with care', 'One small discovery'],
    ];
    await library.open();
    for (const [topic, article, exercise, video] of pairs) {
      const related = plans.filter(([, , labels]) => labels.split(' · ').includes(topic));
      const titles = [article, exercise, video, ...related.map(([title]) => title)].filter(Boolean).sort();
      await library.select(topic);
      await expect(library.title).toHaveText(topic);
      await expect(library.titles).toHaveText(titles);
      for (const title of titles) {
        const card = library.card(title);
        const plan = related.find(([name]) => name === title);
        await expect(card.topics).toHaveText(plan ? plan[2] : topic);
        await expect(card.details).toHaveText(plan ? `Plan · ${plan[5]} min` : title === video ? 'Video · 3 min' :
          title === article ? 'Article · 4 min' : 'Exercise · 3 min');
        const lesson = await card.open();
        await expect(lesson.title).toHaveText(title);
        await expect(lesson.title).toBeVisible();
        await library.back();
        await expect(library.title).toHaveText(topic);
        await expect(library.titles).toHaveText(titles);
        await expect(card.link).toBeFocused();
      }
    }
  });
});

const matches = ['/exercise/listen?release=v1', '/lesson/a?release=v1', '/lesson/b?release=v1'];
const empathy = ['/guides/ask?release=v1', ...matches];
const all = [
  '/guides/ask?release=v1', '/exercise/listen?release=v1', '/guides/outside?release=v1',
  '/lesson/a?release=v1', '/lesson/b?release=v1', '/lesson/other?release=v1',
];

matrix(() => {
  test('L2-003.1 match each field once within a topic in stable order', async ({ page, origin }) => {
    const library = new DiscoveryPage(page, origin);
    await library.replaceOnce(data => { data.cards = searchCards; });
    await library.open();
    await library.select('Practice empathy');
    await library.search(' PaUsE ');
    await expect(library.titles).toHaveText(['Listen first', 'Pause together', 'Pause together']);
    await expect.poll(() => library.targets()).toEqual(matches);
    await expect(library.card('Listen first').link).toBeVisible();
    await library.search('Practice empathy');
    await expect.poll(() => library.targets()).toEqual(empathy);
    await library.search('flect');
    await expect.poll(() => library.targets()).toEqual(['/guides/ask?release=v1']);
    expect(await library.fits()).toBe(true);
  });

  test('L2-003.2 blank input restores every item in scope', async ({ page, origin }) => {
    const library = new DiscoveryPage(page, origin);
    await library.replaceOnce(data => { data.cards = searchCards; });
    await library.open();
    for (const [topic, expected] of [['Practice empathy', empathy], ['All topics', all]]) {
      await library.select(topic);
      for (const blank of ['', '   ']) {
        await library.search('pause');
        await expect(library.count).toHaveText(topic === 'All topics' ? '4 results' : '3 results');
        await library.search(blank);
        await expect.poll(() => library.targets()).toEqual(expected);
        await expect(library.topic(topic)).toHaveAttribute('aria-pressed', 'true');
      }
    }
  });

  test('L2-003.3 announce a miss once and clear both filters', async ({ page, origin }) => {
    const library = new DiscoveryPage(page, origin);
    await library.replaceOnce(data => { data.cards = searchCards; });
    await library.open();
    await library.select('Practice empathy');
    await library.observeCounts();
    await library.search('zz404');
    await expect(library.count).toHaveText('0 results');
    await expect(library.count).toBeVisible();
    await expect(library.empty).toBeVisible();
    await expect(library.links).toHaveCount(0);
    await expect(library.recovery.clear).toBeVisible();
    expect(await library.counts()).toEqual(['0 results']);
    await library.recovery.clearSearch();
    await expect(library.count).toHaveText('6 results');
    await expect(library.empty).toBeHidden();
    await expect(library.topic('All topics')).toHaveAttribute('aria-pressed', 'true');
    await expect(library.input).toHaveValue('');
    await expect(library.input).toBeFocused();
    expect(await library.targets()).toEqual(all);
    expect(await library.fits()).toBe(true);
  });
});

matrix(() => {
  test('L2-002.3 Back keeps the topic subset after a search', async ({ page, origin }) => {
    const library = new DiscoveryPage(page, origin);
    await library.open();
    await library.select('Name emotions');
    await library.search('feeling');
    const subset = ['Feelings in focus', 'What is this feeling?'];
    await expect(library.titles).toHaveText(subset);
    const article = library.card(subset[1]);
    const lesson = await article.open();
    await expect(lesson.title).toHaveText(subset[1]);
    await library.back();
    await expect(library.title).toHaveText('Name emotions');
    await expect(library.titles).toHaveText(subset);
    await expect(article.link).toBeFocused();
    await library.recovery.clearSearch();
    await expect(library.count).toHaveText('7 results');
  });
});

import { HomePage } from './home-page.mjs';
import { PlanEditor, RemovalPage } from './plan-editor.mjs';
import { ProfilePlans } from './profile-audit.mjs';
import { OutlinePage } from './guides-page.mjs';

matrix(() => {
  test.use({ discovery: false });
  test('L2-001.1 home opens every learning path', async ({ page, origin }) => {
    const home = new HomePage(page, origin);
    const library = new DiscoveryPage(page, origin);
    const guide = new OutlinePage(page, origin);
    expect((await home.visit()).status()).toBe(200);
    await expect(home.main).toContainText('Notice what’s happening inside you, put a name to it and choose how to respond.');
    await expect(home.main).toContainText('Emotional intelligence');
    await expect(home.resume).toBeHidden();
    expect(await home.fits()).toBe(true);
    for (const [label, title] of [
      ['Explore topics', 'Find a lesson'], ['Search lessons', 'Find a lesson'],
      ['Build a personal plan', 'Build your plan'], ['Follow a guided plan', 'Learn at your pace'],
      ['Name a feeling', 'What is this feeling?'], ['Try a short exercise', 'Body scan']
    ]) {
      await home.choose(label);
      await expect(home.title).toHaveText(title);
      if (label === 'Search lessons') {
        await expect(library.input).toBeFocused();
        await library.search('meeting');
        await expect(library.card('What is this feeling?').link).toBeVisible();
      }
      if (label === 'Build a personal plan') await expect(new PlanEditor(page, origin).goal).toBeFocused();
      if (label === 'Follow a guided plan') {
        for (const [name, steps] of [['Know your signals', 7], ['Listen with care', 6]]) {
          await guide.choose(name);
          await expect(guide.title).toHaveText(name);
          await expect(guide.rows).toHaveCount(steps);
          await expect(guide.start).toBeVisible();
          await page.goBack();
        }
      }
      await home.home();
      await expect(home.title).toHaveText('Make room for what you feel.');
    }
  });

  test('L2-001.2 empty list offers two starts without progress', async ({ page, origin }) => {
    const plans = new RemovalPage(page, origin);
    const editor = new PlanEditor(page, origin);
    await plans.visit();
    await expect(plans.empty).toBeVisible();
    await expect(plans.progressBars).toHaveCount(0);
    const start = plans.browseGuides;
    await expect(start).toBeVisible();
    await plans.browsePlans();
    await expect(plans.title).toHaveText('Learn at your pace');
    await plans.myPlans();
    await plans.createPlan();
    await expect(editor.goal).toBeFocused();
  });

  for (const kind of ['personal', 'guided']) {
    test('L2-001.3 private resume and clear · ' + kind, async ({ page, origin }) => {
      const home = new HomePage(page, origin);
      const plans = new RemovalPage(page, origin);
      const guide = new OutlinePage(page, origin);
      const editor = new PlanEditor(page, origin);
      const goal = 'Synthetic ' + crypto.randomUUID();
      if (kind === 'personal') {
        await editor.open();
        await editor.create(goal);
      } else {
        await guide.visit();
        await guide.startPlan();
        await expect(guide.title).toHaveText('What is this feeling?');
      }
      await home.visit();
      await expect(home.resume).toBeVisible();
      expect(await new ProfilePlans(page, origin).privateDetailsAbsent([goal])).toBe(true);
      await home.resumePlans();
      await expect(page).toHaveURL(origin + '/plans#saved');
      if (kind === 'personal') await expect(plans.goalNamed(goal)).toBeVisible();
      else {
        await expect(plans.resumeGuide).toBeVisible();
        await expect(plans.empty).toBeHidden();
        await plans.resumeGuided();
        await expect(guide.title).toHaveText('What is this feeling?');
        await guide.myPlans();
      }
      await plans.clearAll();
      await plans.confirmation.confirmClear();
      await expect(plans.empty).toBeVisible();
      await home.home();
      await expect(home.title).toHaveText('Make room for what you feel.');
      await expect(home.main).toHaveAttribute('aria-busy', 'false');
      await expect(home.resume).toBeHidden();
    });
  }

  test('L2-001.3 retry denied storage without blocking public lessons', async ({ page, origin }) => {
    const home = new HomePage(page, origin);
    await home.denyOnce();
    await home.visit();
    await expect(home.recovery.message).toBeVisible();
    await expect(home.link('Explore topics')).toBeVisible();
    await home.recovery.restore();
    await expect(home.main).toHaveAttribute('aria-busy', 'false');
    await expect(home.recovery.message).toBeHidden();
    await expect(home.resume).toBeHidden();
  });
});
