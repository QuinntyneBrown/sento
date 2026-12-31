// Acceptance Test — Watch a lesson
// Traces to: L2-006.1, L2-006.2
// Description: Start paused and verify shaped playback from fresh and repaired sources.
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
