// Acceptance Test — Complete learner journeys
// Traces to: L2-024.1, L2-024.3
// Description: Follow visible links in fresh profiles and reopen the same browser data after recovery.
import { expect } from '@playwright/test';
import { matrix, persistent } from './practice-fixture.mjs';
import { HomePage } from './home-page.mjs';
import { DiscoveryPage } from './discovery-page.mjs';
import { OutlinePage } from './guides-page.mjs';
import { PlayerPanel } from './player-panel.mjs';
import { ExercisePage } from './exercise-page.mjs';

const steps = ['What is this feeling?', 'Feelings in focus', 'Body scan', 'When a pattern repeats',
  'Compare two moments', 'A pause before replying', 'Take one breath'];

matrix(() => {
  persistent('L2-024.1 L2-024.3 finish Know your signals after a video outage', async ({ restart, origin }) => {
    const page = await restart();
    const home = new HomePage(page, origin);
    const library = new DiscoveryPage(page, origin);
    const guide = new OutlinePage(page, origin);
    await home.visit();
    await home.link('Explore topics').click();
    await library.select('Name emotions');
    await expect(library.title).toHaveText('Name emotions');
    await expect(library.count).toHaveText('3 results');
    await library.search('zz404');
    await expect(library.count).toHaveText('0 results');
    await expect(library.empty).toBeVisible();
    await library.recovery.clear.click();
    await expect(library.input).toHaveValue('');
    await expect(library.count).toHaveText('12 results');
    await library.select('Name emotions');
    const lesson = await library.card(steps[0]).open();
    await expect(lesson.title).toHaveText(steps[0]);
    await expect(lesson.example).toContainText('Your shoulders lift as you wait to speak.');
    await home.home();
    await home.link('Browse guided plans').click();
    await guide.choose('View outline · Know your signals');
    await expect(guide.count).toHaveText('0 of 7 complete');
    await guide.start.click();
    await expect(guide.title).toHaveText(steps[0]);
    await guide.complete.click();
    await expect(guide.count).toHaveText('1 of 7 complete');

    const player = new PlayerPanel(lesson);
    await player.block('mp4');
    await guide.choose('Next · ' + steps[1]);
    await expect(lesson.title).toHaveText(steps[1]);
    await player.shape();
    await player.activate(player.play);
    await expect(lesson.recovery.message).toContainText('Video unavailable');
    await player.activate(player.read);
    const speech = 'Guide: Before a talk, your heart beats faster.';
    await expect(player.paragraphs.first()).toBeVisible();
    await expect(player.paragraphs.first()).toHaveText('Before a talk · ' + speech);
    await expect(guide.count).toHaveText('1 of 7 complete');
    await player.restore('mp4');
    await player.measure(player.retry);
    await expect(player.state).toHaveText('Playing');
    await player.activate(player.captions);
    await expect.poll(async () => (await player.active())?.text).toBe(speech);
    await expect.poll(async () => (await player.sample())?.delta).toBeGreaterThanOrEqual(2);
    await expect(lesson.recovery.message).toBeHidden();
    await expect(player.paragraphs.first()).toBeVisible();
    await expect(guide.count).toHaveText('1 of 7 complete');
    await expect(player.restored).toHaveText('Video restored. Your progress is unchanged.');
    await page.reload();
    await expect(guide.count).toHaveText('1 of 7 complete');

    const fresh = await restart();
    const returning = new HomePage(fresh, origin);
    const resumed = new OutlinePage(fresh, origin);
    const exercise = new ExercisePage(fresh, origin);
    await returning.visit();
    await returning.resume.click();
    await resumed.choose('Resume · Know your signals');
    for (let i = 1; i < steps.length; i++) {
      await expect(resumed.title).toHaveText(steps[i]);
      await expect(resumed.count).toHaveText(i + ' of 7 complete');
      if ([2, 4, 6].includes(i)) {
        await exercise.complete();
        await expect(resumed.count).toHaveText(i + ' of 7 complete');
      }
      await resumed.complete.click();
      await expect(resumed.count).toHaveText((i + 1) + ' of 7 complete');
      if (i < 6) await resumed.choose('Next · ' + steps[i + 1]);
    }
    await resumed.choose('View completed plan');
    await expect(resumed.title).toHaveText('Know your signals');
    await expect(resumed.main).toContainText('Plan complete');
    await expect(resumed.count).toHaveText('7 of 7 complete');
    await expect(resumed.reviews).toHaveText(steps.map(title => 'Review · ' + title));
  });
});
