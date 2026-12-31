// Acceptance Test — Watch a lesson
// Traces to: L2-006.1, L2-006.2, L2-006.3
// Description: Verify shaped playback, interrupted seeking, replay and the exercise handoff.
import { ExercisePage } from './exercise-page.mjs';
import { DiscoveryPage } from './discovery-page.mjs';
import { expect } from '@playwright/test';
import { matrix, test } from './practice-fixture.mjs';
import { LessonPage } from './release-pages.mjs';
import { PlayerPanel } from './player-panel.mjs';

matrix(() => {
  for (const [id, title] of [['focus', 'Feelings in focus'], ['pause', 'A moment to pause']]) {
    test('L2-006.1 paused ' + id, async ({ page, origin }) => {
      const lesson = new LessonPage(page, origin);
      const player = new PlayerPanel(lesson);
      await lesson.open(origin + '/lesson/' + id + '?release=v1');
      await expect(player.state).toHaveText('Paused');
      await expect(player.state).toBeVisible();
      await expect(lesson.title).toHaveText(title);
      await expect(lesson.title).toBeVisible();
      await expect(lesson.topic).toContainText('Video · 1 min');
      await expect(player.clock).toHaveText('0:00 / 0:20');
      await expect(player.clock).toBeVisible();
      await expect(player.video).toBeVisible();
      await expect(player.video).toHaveJSProperty('paused', true);
      await expect(player.video).toHaveJSProperty('currentTime', 0);
      await expect(player.play).toBeVisible();
      await expect(player.play).toBeEnabled();
      expect(await lesson.fits()).toBe(true);
    });

    for (const repair of [false, true]) {
      test('L2-006.2 ' + id + (repair ? ' retry invalid bytes' : ' cold start'), async ({ page, origin }) => {
        const lesson = new LessonPage(page, origin);
        const player = new PlayerPanel(lesson);
        await player.shape();
        if (repair) await player.corruptOnce();
        await lesson.open(origin + '/lesson/' + id);
        await expect(player.play).toBeVisible();
        if (repair) {
          await player.activate(player.play);
          await expect(lesson.recovery.message).toContainText('Video unavailable');
          await expect(player.video).toHaveJSProperty('paused', true);
          await expect(player.retry).toBeFocused();
          await expect(lesson.title).toHaveText(title);
        }
        await player.measure(repair ? player.retry : player.play);
        await expect.poll(() => player.sample(), { intervals: [100, 250] }).toBeTruthy();
        expect(player.response.url()).toBe(origin + '/content/v1/' + id + '.mp4');
        expect(player.response.headers()['content-range']).toMatch(/^bytes 0-\d+\/\d+$/);
        const sample = await player.sample();
        await test.info().attach('Playback measurement', {
          body: JSON.stringify(sample), contentType: 'application/json',
        });
        expect(sample.frames).toBeGreaterThan(1);
        expect(sample.delta).toBeGreaterThanOrEqual(2);
        expect(sample.elapsed).toBeLessThanOrEqual(5000);
        await expect(player.video).toBeInViewport();
        await expect(player.video).toHaveJSProperty('duration', 20);
        await expect(player.clock).toHaveText(/^0:0[2-9] \/ 0:20$/);
        await expect(player.clock).toBeVisible();
        await expect(player.state).toHaveText('Playing');
        await expect(lesson.recovery.message).toBeHidden();
        await player.activate(player.captions);
        await expect(player.captions).toHaveAttribute('aria-pressed', 'true');
        await expect.poll(() => player.captionState()).toEqual(['showing', 1]);
        await player.activate(player.captions);
        await expect(player.captions).toHaveAttribute('aria-pressed', 'false');
        await expect.poll(() => player.captionState()).toEqual(['disabled', 0]);
        await player.activate(player.pause);
        await expect(player.state).toHaveText('Paused');
      });
    }
  }
});

for (const id of ['focus', 'pause']) {
  test('L2-006.2 byte ranges for ' + id, async ({ request, origin }) => {
    const url = origin + '/content/v1/' + id + '.mp4';
    const full = await request.get(url);
    expect(full.status()).toBe(200);
    const bytes = await full.body();
    expect(full.headers()['accept-ranges']).toBe('bytes');
    for (const [range, start, end] of [['1-9', 1, 9], ['-8', bytes.length - 8, bytes.length - 1],
      [bytes.length - 5 + '-', bytes.length - 5, bytes.length - 1]]) {
      const part = await request.get(url, { headers: { Range: 'bytes=' + range } });
      expect(part.status()).toBe(206);
      expect(part.headers()['content-range']).toBe('bytes ' + start + '-' + end + '/' + bytes.length);
      expect(await part.body()).toEqual(bytes.subarray(start, end + 1));
    }
    const bad = await request.get(url, { headers: { Range: 'bytes=' + bytes.length + '-' } });
    expect(bad.status()).toBe(416);
    expect(bad.headers()['content-range']).toBe('bytes */' + bytes.length);
  });
}

matrix(() => {
  for (const [id, exerciseId, name] of [
    ['focus', 'body-scan', 'Body scan'], ['pause', 'take-one-breath', 'Take one breath']
  ]) {
    test('L2-006.3 pause, recover an interrupted seek, replay and practice ' + id, async ({ page, origin, hasTouch }) => {
      const lesson = new LessonPage(page, origin, name);
      const player = new PlayerPanel(lesson);
      await lesson.open(origin + '/lesson/' + id);
      await player.activate(player.play);
      await expect.poll(() => player.time()).toBeGreaterThan(0.1);
      const frame = await player.nextFrame();
      await player.activate(player.pause);
      const [before, after] = await player.pausedTimes();
      expect(Math.abs(before - frame)).toBeLessThan(0.5);
      expect(after).toBe(before);
      await expect(player.state).toHaveText('Paused');
      const midpoint = await player.duration() / 2;
      expect(before).toBeLessThan(midpoint);
      await expect(lesson.activity).toBeHidden();
      await expect(player.seek).toBeVisible();
      await player.moveForward(hasTouch);
      await expect(player.video).toHaveJSProperty('seeking', false);
      await expect.poll(() => player.time()).toBeGreaterThan(before);
      const seek = await player.interruptSeek();
      expect(seek.interrupted).toBe(true);
      await expect(player.clock).toHaveText('0:10 / 0:20');
      expect(seek.paused).toBe(true);
      expect(Math.abs(seek.time - midpoint)).toBeLessThan(0.1);
      await player.activate(player.play);
      await expect.poll(() => player.time()).toBeGreaterThan(seek.time);
      expect(await player.time()).toBeLessThan(midpoint + 1);
      await player.finishPlayback();
      await expect(player.video).toHaveJSProperty('ended', true);
      await expect(player.state).toHaveText('End of lesson. Replay or try the exercise.');
      await expect(lesson.activity).toBeVisible();
      await expect(player.replay).toBeVisible();
      expect(await lesson.fits()).toBe(true);
      await player.activate(player.replay);
      await expect(player.pause).toBeVisible();
      await expect(lesson.activity).toBeHidden();
      await expect(player.state).toHaveText('Playing');
      await expect.poll(() => player.time()).toBeGreaterThan(0);
      expect(await player.time()).toBeLessThan(1);
      await player.finishPlayback();
      await expect(player.video).toHaveJSProperty('ended', true);
      await new ExercisePage(page, origin).interruptOnce(exerciseId);
      const exercise = await lesson.follow(hasTouch);
      await expect(exercise.recovery.message).toContainText('Lesson unavailable');
      await expect(exercise.recovery.retry).toBeFocused();
      await exercise.recovery.restore();
      await expect(exercise.title).toBeFocused();
      await expect(exercise.title).toHaveText(name);
      await exercise.returnToDiscovery();
      const discovery = new DiscoveryPage(page, origin);
      await expect(discovery.title).toHaveText('Find a lesson');
      await expect(discovery.titles.first()).toBeVisible();
    });
  }
});
