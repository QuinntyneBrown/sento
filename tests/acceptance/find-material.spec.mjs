// Acceptance Test — Browse and search by topic
// Traces to: L2-002.1, L2-002.2, L2-003.1, L2-003.2, L2-003.3
// Description: Check keyword filtering, clearing, published sets, resource handoff and return to the selected card.
import { expect } from '@playwright/test';
import { matrix, test } from './practice-fixture.mjs';
import { searchCards } from './catalogue.mjs';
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
    await library.recovery.clear.click();
    await expect(library.count).toHaveText('6 results');
    await expect(library.empty).toBeHidden();
    await expect(library.topic('All topics')).toHaveAttribute('aria-pressed', 'true');
    await expect(library.input).toHaveValue('');
    await expect(library.input).toBeFocused();
    expect(await library.targets()).toEqual(all);
    expect(await library.fits()).toBe(true);
  });
});
