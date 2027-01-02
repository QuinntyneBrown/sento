// Acceptance Test — Sourced expert library
// Traces to: L2-026.1, L2-026.2, L2-026.3, L2-026.4, L2-026.5, L2-026.6
// Description: Audit the personal library, then watch, browse and follow it with YouTube stubbed at the network.
import { test as base, expect } from '@playwright/test';
import { once } from 'node:events';
import { candidate } from '../../tools/candidate.mjs';
import { auditLibrary, readLibrary } from '../../tools/library-check.mjs';
import { ExpertPage } from './expert-page.mjs';

const test = base.extend({
  origin: async ({}, use) => {
    const server = candidate({ library: true });
    server.listen(0, '127.0.0.1');
    await once(server, 'listening');
    await use('http://127.0.0.1:' + server.address().port);
    server.closeAllConnections();
    await server[Symbol.asyncDispose]();
  },
});

for (const [width, colorScheme] of [[390, 'light'], [390, 'dark'], [1440, 'light'], [1440, 'dark']]) {
  test.describe(`${width} ${colorScheme}`, () => {
    test.use({ viewport: { width, height: 844 }, colorScheme });

    test('L2-026.1 every lesson, video and exercise names a real source', () => {
      const library = readLibrary();
      expect(auditLibrary(library)).toEqual([]);
      const [first] = library.catalog.cards.filter(card => card.format === 'article');
      const unsourced = structuredClone(library);
      unsourced.bodies[first.id].sources = [];
      expect(auditLibrary(unsourced)).toEqual([first.id + ': no source']);
    });

    test('L2-026.2 the library is broad and features the requested experts', () => {
      const { catalog } = readLibrary();
      const videos = catalog.cards.filter(card => card.format === 'video');
      const by = name => videos.filter(card => card.speaker.includes(name)).length;
      expect(videos.length).toBeGreaterThanOrEqual(80);
      expect(new Set(videos.map(card => card.speaker)).size).toBeGreaterThanOrEqual(20);
      expect(by('Jefferson Fisher')).toBeGreaterThanOrEqual(15);
      expect(by('Marc Brackett')).toBeGreaterThanOrEqual(8);
      expect(videos.filter(card => card.channel === 'Andrew Huberman').length).toBeGreaterThanOrEqual(6);
      const recent = videos.filter(card => card.published >= '2025-01-01');
      expect(recent.length).toBeGreaterThan(videos.length / 2);
      expect(catalog.guides.length).toBeGreaterThanOrEqual(6);
    });

    test('L2-026.3 watch in Sento and jump to a key moment', async ({ page, origin }) => {
      const view = new ExpertPage(page, origin);
      await view.stub();
      const { catalog, bodies } = readLibrary();
      const card = catalog.cards.find(card => card.format === 'video' && card.speaker === 'Jefferson Fisher');
      const body = bodies[card.id];
      await view.openLesson(card.id);
      await expect(view.title).toHaveText(card.title);
      await expect(view.main).toContainText(body.credentials);
      await expect(view.frame).toHaveCount(0);
      expect(view.requests).toEqual([]);
      await view.play();
      await expect(view.frame).toHaveAttribute('src',
        new RegExp('^https://www\\.youtube-nocookie\\.com/embed/' + body.youtube + '\\?'));
      await expect(view.frame).toBeFocused();
      await view.jumpTo(body.ideas[1].heading);
      await expect(view.frame).toHaveAttribute('src', new RegExp('[?&]start=' + body.ideas[1].at + '(&|$)'));
      await expect(view.youtube).toHaveAttribute('href', 'https://www.youtube.com/watch?v=' + body.youtube);
      await expect(view.practice).toHaveAttribute('href', '/exercise/' + body.exerciseId + '?release=' + catalog.release);
      expect(await view.fits()).toBe(true);
    });

    test('L2-026.3 ring the player for the keyboard, not the pointer', async ({ page, origin }) => {
      const view = new ExpertPage(page, origin);
      await view.stub();
      const card = readLibrary().catalog.cards.find(card => card.format === 'video');
      await view.openLesson(card.id);
      await view.play();
      await expect(view.frame).toBeFocused();
      expect(await view.ring()).toBe('none');
      await view.returnToPlayer();
      await expect(view.frame).toBeFocused();
      expect(await view.ring()).toBe('solid');
      await view.openLesson(card.id);
      await view.playByKeyboard();
      await expect(view.frame).toBeFocused();
      expect(await view.ring()).toBe('solid');
    });

    test('L2-026.3 ring the player in Safari and Firefox too', async ({ page, origin }) => {
      const view = new ExpertPage(page, origin);
      await view.stub();
      const card = readLibrary().catalog.cards.find(card => card.format === 'video');
      await view.openLesson(card.id);
      await view.playByKeyboard();
      await expect(view.frame).toBeFocused();
      expect(await view.ringWithoutFocusWithin()).toBe('solid');
      await view.leavePlayer();
      await expect(view.youtube).toBeFocused();
      expect(await view.ring()).toBe('none');
      await view.openLesson(card.id);
      await view.play();
      await expect(view.frame).toBeFocused();
      expect(await view.ringWithoutFocusWithin()).toBe('none');
    });

    test('L2-026.4 find videos by format, expert and search', async ({ page, origin }) => {
      const view = new ExpertPage(page, origin);
      await view.stub();
      await view.openLibrary('?format=video');
      const { catalog } = readLibrary();
      const videos = catalog.cards.filter(card => card.format === 'video');
      await expect(view.count).toContainText('of ' + videos.length + ' results');
      await view.chooseExpert('Marc Brackett');
      const brackett = videos.filter(card => card.speaker.includes('Marc Brackett'));
      await expect(view.count).toContainText(String(brackett.length));
      await expect(view.firstCard).toContainText('Marc Brackett');
      const name = await view.firstTitle();
      await view.openFirst();
      await expect(view.title).toHaveText(name);
      await view.goBack();
      await expect(view.expert).toHaveValue('Marc Brackett');
      await expect(view.firstCard).toBeFocused();
      await view.clearAll();
      await expect(view.expert).toHaveValue('');
      await expect(view.format('All formats')).toHaveAttribute('aria-pressed', 'true');
      await view.search('fisher');
      await expect(view.firstCard).toContainText('Jefferson Fisher');
      expect(await view.fits()).toBe(true);
    });

    test('L2-026.4 keep the filters in place and in use when a refresh fails', async ({ page, origin }) => {
      const view = new ExpertPage(page, origin);
      await view.stub();
      await view.openLibrary();
      await expect(view.firstCard).toBeVisible();
      await view.chooseExpert('Marc Brackett');
      const fail = await view.holdCatalog();
      await view.refreshResults();
      await expect(view.count).toHaveText('Loading lessons…');
      await view.chooseFormat('Videos');
      await expect(view.format('Videos')).toHaveAttribute('aria-pressed', 'true');
      await expect(view.cards).toHaveCount(0);
      await expect(view.count).toHaveText('Loading lessons…');
      fail();
      await expect(view.alert).toContainText('We couldn’t load the library');
      await expect(view.expert).toHaveValue('Marc Brackett');
      const places = await view.places();
      for (const [index, place] of places.entries()) {
        expect(place.left, place.selector).toBeGreaterThanOrEqual(0);
        expect(place.right, place.selector).toBeLessThanOrEqual(width);
        // The formats and the expert menu may share a row.
        if (index && place.selector !== 'select') {
          const above = places.slice(0, index);
          expect(place.top, place.selector).toBeGreaterThanOrEqual(Math.max(...above.map(other => other.bottom)));
        }
      }
      expect(places[4].top).toBeGreaterThanOrEqual(places[2].bottom);
      expect(await view.fits()).toBe(true);
      await view.chooseExpert('Jefferson Fisher');
      await expect(view.cards).toHaveCount(0);
      await expect(view.alert).toBeVisible();
      await view.releaseCatalog();
      await view.tryAgain();
      await expect(view.firstCard).toContainText('Jefferson Fisher');
      await expect(view.expert).toHaveValue('Jefferson Fisher');
      await expect(view.format('Videos')).toHaveAttribute('aria-pressed', 'true');
    });

    test('L2-026.5 read a sourced article, practice and follow its plan', async ({ page, origin }) => {
      const view = new ExpertPage(page, origin);
      await view.stub();
      const { catalog, bodies } = readLibrary();
      const article = catalog.cards.find(card => card.format === 'article');
      await view.openLesson(article.id);
      await expect(view.sourceLinks).toHaveCount(bodies[article.id].sources.length);
      for (const [index, source] of bodies[article.id].sources.entries()) {
        await expect(view.sourceLink(index)).toHaveAttribute('href', source.url);
      }
      for (const idea of bodies[article.id].ideas) await expect(view.main).toContainText(idea.heading);
      await view.tryPractice();
      await expect(view.sourceLink(0)).toBeVisible();
      await view.openGuides();
      await expect(view.outlines).toHaveCount(catalog.guides.length);
      for (const guide of catalog.guides) {
        await view.openGuides(guide.id);
        await expect(view.title).toHaveText(guide.title);
        await expect(view.steps).toHaveCount(guide.steps.length);
      }
      expect(await view.fits()).toBe(true);
    });

    test('L2-026.5 give each starting card its format and minutes', async ({ page, origin }) => {
      const view = new ExpertPage(page, origin);
      await view.stub();
      const { catalog } = readLibrary();
      const minutes = id => catalog.cards.find(card => card.id === id).minutes;
      const plan = catalog.guides[0].steps.reduce((sum, step) => sum + minutes(step.resource), 0);
      await view.openHome();
      await expect(view.startingLabels).toHaveText([
        `Read · ${minutes('body-cues')} min`, `Learn · ${plan} min`, `Practice · ${minutes('body-scan')} min`]);
      // Each card still says how long its destination takes.
      await view.openLearnCard();
      await expect(view.firstGuide).toContainText(`${plan} min`);
    });

    test('L2-026.5 keep each step and saved exercise on one line with its end', async ({ page, origin }) => {
      const view = new ExpertPage(page, origin);
      await view.stub();
      const { catalog } = readLibrary();
      const expectLines = async () => {
        for (const { name, ...line } of await view.lines()) {
          expect(line, name).toEqual({ beside: true, atEnd: true, inside: true, align: 'start' });
        }
        expect(await view.fits()).toBe(true);
      };
      for (const guide of catalog.guides) {
        await view.openGuides(guide.id);
        await expect(view.steps).toHaveCount(guide.steps.length);
        await expectLines();
      }
      // A finished step is a link, beside a check mark.
      await view.openGuides(catalog.guides[0].id);
      await view.startPlan();
      await expectLines();
      const longest = catalog.cards.filter(card => card.format === 'exercise')
        .sort((a, b) => b.title.length - a.title.length)[0];
      await view.savePlan(longest.id, catalog.release);
      expect(await view.lines()).toHaveLength(1);
      await expectLines();
      await view.openEditor();
      await expect(view.choices).toHaveCount(catalog.cards.filter(card => card.format === 'exercise').length);
      expect(await view.droppedChoices()).toEqual([]);
      expect(await view.fits()).toBe(true);
    });

    test('L2-026.5 line up guided plans that share a row', async ({ page, origin }) => {
      const view = new ExpertPage(page, origin);
      await view.openGuides();
      await expect(view.outlines).toHaveCount(readLibrary().catalog.guides.length);
      const places = await view.cardPlaces();
      const columns = width > 850 ? 2 : 1;
      for (let index = 0; index + columns <= places.length; index += columns) {
        const [first, second = first] = places.slice(index, index + columns);
        expect(Math.abs(first.top - second.top)).toBeLessThan(0.1);
        expect(Math.abs(first.bottom - second.bottom)).toBeLessThan(0.1);
        expect(Math.abs(first.link - second.link)).toBeLessThan(0.1);
      }
    });

    test('L2-026.6 keep the key ideas when YouTube is unreachable', async ({ page, origin, context }) => {
      const view = new ExpertPage(page, origin);
      await view.stub();
      const { catalog, bodies } = readLibrary();
      const card = catalog.cards.find(card => card.format === 'video');
      await view.openLesson(card.id);
      await expect(view.title).toHaveText(card.title);
      await context.setOffline(true);
      await view.play();
      await expect(view.alert).toContainText('You’re offline');
      await expect(view.frame).toHaveCount(0);
      await expect(view.main).toContainText(bodies[card.id].ideas[0].text);
      await context.setOffline(false);
      await view.tryAgain();
      await expect(view.frame).toHaveCount(1);
      await expect(view.alert).toHaveCount(0);
    });
  });
}
