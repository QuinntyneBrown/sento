// Acceptance Test — Watch a lesson
// Traces to: L2-006.1, L2-006.2, L2-006.3, L2-006.4, L2-007.1, L2-007.2, L2-007.3, L2-025
// Description: Verify shaped playback, interrupted seeking, replay and the exercise handoff, captions, independent text and audible actions.
import { ExercisePage } from './exercise-page.mjs';
import { DiscoveryPage } from './discovery-page.mjs';
import { expect } from '@playwright/test';
import { matrix, test } from './practice-fixture.mjs';
import { LessonPage } from './release-pages.mjs';
import { PlayerPanel } from './player-panel.mjs';

matrix(() => {
  test('L2-006.1 lesson controls group captions and mute on the right', async ({ page, origin }) => {
    const lesson = new LessonPage(page, origin);
    const player = new PlayerPanel(lesson);
    await lesson.open(origin + '/lesson/pause?release=v1');
    await expect(player.playIcon).toBeVisible();
    await expect(player.captionIndicator).toHaveText('Off');
    await expect(player.captionsIcon).toBeVisible();
    await expect(player.muteIcon).toBeVisible();
    expect(await player.muteInset()).toBe(16);
    const geometry = await player.readyGeometry();
    expect(geometry.videoHeight).toBe(page.viewportSize().width === 390 ? 130 : 265);
    expect(geometry.seekHeight).toBeGreaterThanOrEqual(44);
    expect(geometry.controlsAligned).toBe(true);
    await player.toggleMute();
    await expect(player.mute).toHaveAttribute('aria-pressed', 'true');
    await expect(player.video).toHaveJSProperty('muted', true);
    await player.toggleMute();
    await expect(player.mute).toHaveAttribute('aria-pressed', 'false');
    await expect(player.video).toHaveJSProperty('muted', false);
    expect(await lesson.fits()).toBe(true);
  });

  test('L2-006.1 a standalone video ends with practice and the outline side by side', async ({ page, origin }) => {
    const lesson = new LessonPage(page, origin);
    for (const id of ['pause', 'focus']) {
      await lesson.open(origin + '/lesson/' + id + '?release=v1');
      await expect(lesson.outline).toBeVisible();
      const [practice, back] = [await lesson.anyActivity.boundingBox(), await lesson.outline.boundingBox()];
      expect(practice.height).toBeGreaterThanOrEqual(44);
      if (page.viewportSize().width > 390) {
        expect(Math.abs(back.y - practice.y)).toBeLessThanOrEqual(1);
        expect(back.x).toBeGreaterThan(practice.x + practice.width);
      }
      const video = await new PlayerPanel(lesson).video.boundingBox();
      expect(practice.y).toBeGreaterThanOrEqual(video.y + video.height);
    }
  });

  test('L2-006.3 choose a starting point before the first play', async ({ page, origin }) => {
    const lesson = new LessonPage(page, origin);
    const player = new PlayerPanel(lesson);
    await lesson.open(origin + '/lesson/pause?release=v1');
    await expect(player.seek).toBeEnabled({ timeout: 2000 });
    await player.chooseStartingPosition();
    const position = await player.time();
    expect(position).toBeGreaterThan(9);
    expect(position).toBeLessThan(11);
    await expect(player.clock).toHaveText(/^0:(09|10) \/ 0:20$/);
    await expect(player.state).toHaveText('Paused');
    await expect(player.video).toHaveJSProperty('readyState', 0);
    await player.activate(player.play);
    await expect(player.state).toHaveText('Playing');
    const frame = await player.nextFrame();
    expect(frame).toBeGreaterThanOrEqual(position - 0.25);
    expect(frame).toBeLessThan(position + 1);
  });
});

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
      await expect(lesson.topic).toHaveText('Video lesson · 1 min');
      expect(await lesson.videoMetadataAligned()).toBe(true);
      expect(await player.transcriptGap()).toBe(page.viewportSize().width === 390 ? 16 : 24);
      await lesson.tabFromEntry();
      await expect(lesson.skip).toBeFocused();
      await expect(player.clock).toHaveText('0:00 / 0:20');
      await expect(player.clock).toBeVisible();
      await expect(player.clock).toHaveCSS('font-variant-numeric', 'normal');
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
          await expect(lesson.recovery.message).toContainText('This video couldn’t load.');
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
    test('L2-007.2 practice from transcript without video ' + id, async ({ page, origin, hasTouch }) => {
      const lesson = new LessonPage(page, origin, name);
      const player = new PlayerPanel(lesson);
      await player.block('mp4');
      await lesson.open(origin + '/lesson/' + id);
      await expect(lesson.activity).toBeVisible();
      await player.activate(player.transcript);
      await expect(player.paragraphs).toHaveCount(5);
      await expect(lesson.activity).toBeVisible();
      await expect(player.video).toHaveJSProperty('currentTime', 0);
      await player.activate(player.transcript);
      await expect(lesson.activity).toBeVisible();
      await player.activate(player.play);
      await expect(lesson.recovery.message).toContainText('This video couldn’t load.');
      await player.activate(player.transcript);
      await expect(lesson.activity).toHaveAttribute('href', '/exercise/' + exerciseId + '?release=v1');
      expect(await lesson.fits()).toBe(true);
      const exercise = await lesson.follow(hasTouch);
      await expect(exercise.title).toHaveText(name);
      await exercise.returnToDiscovery();
      await expect(new DiscoveryPage(page, origin).title).toHaveText('Find a lesson');
    });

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
      await expect(lesson.activity).toBeVisible();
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
      await expect(player.replayStrokes).toHaveCount(2);
      expect(await lesson.fits()).toBe(true);
      await player.activate(player.replay);
      await expect(player.pause).toBeVisible();
      await expect(lesson.activity).toBeVisible();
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

// Storyboard and independently measured audio onsets, separate from the generated tracks.
const sheets = {
  focus: {
    visuals: ['Before a talk', 'Worried?', 'Excited?', 'Which fits?'],
    speech: ['Guide: Before a talk, your heart beats faster.',
      'Coach: Is it worry about losing your place?',
      'Coach: Or excitement about sharing your idea?',
      'Coach: Try both words. Which one fits right now?'],
    times: [0.075, 4, 5.047, 10.039, 15.043],
    hash: '4bf1ba7b00dc0fe608123c9150dc074ffd2df3ac899785d4fe58eaf7d7e9a3f7'
  },
  pause: {
    visuals: ['Plans change', 'One breath', 'Disappointed', 'A new invitation'],
    speech: ['Guide: A friend cancels. You start typing, again?',
      'Coach: Before you send it, take one slow breath.',
      'Coach: Name the feeling. I feel disappointed.',
      'Coach: Try a question. Could we meet tomorrow?'],
    times: [0.021, 4, 5.096, 10.046, 15.043],
    hash: '8ed6b2d1efb1863d4ae1f8fb11094c14ef79b5d7bac08a60e4c7e6b0701f23ef'
  }
};

matrix(() => {
  for (const [id, sheet] of Object.entries(sheets)) {
    const sounds = [sheet.speech[0], '[Soft chime]', ...sheet.speech.slice(1)];
    const script = sheet.visuals.map((title, i) => title + ' · ' + sheet.speech[i]);
    script.splice(1, 0, '[Soft chime]');
    const { times } = sheet;

    test('L2-007.1 synchronized captions ' + id, async ({ page, origin }) => {
      const lesson = new LessonPage(page, origin);
      const player = new PlayerPanel(lesson);
      await lesson.open(origin + '/lesson/' + id);
      await player.activate(player.play);
      await expect(player.state).toHaveText('Playing');
      await player.activate(player.captions);
      await expect.poll(() => player.cues()).not.toHaveLength(0);
      const cues = await player.cues();
      expect(cues.map(([, text]) => text)).toContain(sheet.speech[1]);
      expect(cues.map(([, text]) => text)).toEqual(sounds);
      await expect(player.video).toBeInViewport();
      for (const [i, text] of sounds.entries()) {
        expect(Math.abs(cues[i][0] - times[i])).toBeLessThanOrEqual(1);
        await expect.poll(async () => (await player.active())?.text,
          { timeout: 6500, intervals: [100] }).toBe(text);
        expect(Math.abs((await player.active()).time - times[i])).toBeLessThanOrEqual(1);
      }
      await player.activate(player.captions);
      expect(await player.captionState()).toEqual(['disabled', 0]);
      await player.activate(player.captions);
      await expect.poll(async () => (await player.active())?.text).toBe(sounds.at(-1));
      await player.activate(player.captions);
      await expect(player.captions).toHaveAttribute('aria-pressed', 'false');
    });

    test('L2-007.2 read without playback ' + id, async ({ page, origin }) => {
      const lesson = new LessonPage(page, origin);
      const player = new PlayerPanel(lesson);
      await player.block('mp4');
      await lesson.open(origin + '/lesson/' + id);
      await player.activate(player.play);
      await expect(lesson.recovery.message).toContainText('This video couldn’t load.');
      await expect(player.transcript).toBeVisible();
      await player.activate(player.transcript);
      await expect(player.paragraphs).toHaveText(script);
      for (const line of await player.paragraphs.all()) await expect(line).toBeVisible();
      expect(await player.select()).toEqual(script);
      expect(await lesson.fits()).toBe(true);
      await player.restore('mp4');
      await player.activate(player.retry);
      await expect(player.state).toHaveText('Playing');
      await expect(player.paragraphs).toHaveText(script);
    });

    test('L2-007.3 audio-only actions L2-006.4 Heart narration ' + id, async ({ page, origin }) => {
      const lesson = new LessonPage(page, origin);
      const player = new PlayerPanel(lesson);
      await lesson.open(origin + '/lesson/' + id);
      await expect(player.video).toBeVisible();
      const { levels, hash } = await player.listen();
      for (const [i, text] of sounds.entries()) expect(levels[i], text).toBeGreaterThan(0.01);
      expect(hash).toBe(sheet.hash);
    });

    for (const [criterion, extension, label] of [
      ['L2-007.1', 'vtt', 'captions'], ['L2-007.2', 'transcript.json', 'transcript']
    ]) {
      test(criterion + ' retry ' + label + ' ' + id, async ({ page, origin }) => {
        const lesson = new LessonPage(page, origin, undefined, 'Retry ' + label);
        const player = new PlayerPanel(lesson);
        await player.block(extension);
        await lesson.open(origin + '/lesson/' + id);
        await player.activate(player.captions);
        if (label === 'transcript') {
          await expect(player.transcript).toBeVisible();
          await player.activate(player.transcript);
        }
        await expect(lesson.recovery.message).toContainText(new RegExp(label + ' unavailable', 'i'));
        if (label === 'captions') {
          await player.activate(player.transcript);
          await expect(player.paragraphs).toHaveText(script);
        } else {
          await expect.poll(() => player.cues()).toHaveLength(sounds.length);
        }
        await player.restore(extension);
        await lesson.recovery.restore();
        await expect(lesson.recovery.message).toBeHidden();
        await expect(player.paragraphs).toHaveText(script);
        await expect.poll(() => player.cues()).toHaveLength(sounds.length);
        await expect(player.captions).toHaveAttribute('aria-pressed', 'true');
      });
    }
  }
});

matrix(() => {
  test('L2-007.1 captions sit below the picture', async ({ page, origin }) => {
    const lesson = new LessonPage(page, origin);
    const player = new PlayerPanel(lesson);
    await lesson.open(origin + '/lesson/focus?release=v1');
    await expect(player.caption).toBeHidden();
    await player.activate(player.captions);
    await expect(player.caption).toHaveText('Guide: Before a talk, your heart beats faster.');
    const place = await player.captionPlace();
    expect(place.below).toBeGreaterThan(0);
    expect(place.above).toBeGreaterThan(0);
    await player.seek.fill('11');
    await expect(player.caption).toHaveText('Coach: Or excitement about sharing your idea?');
    await player.activate(player.captions);
    await expect(player.caption).toBeHidden();
    expect(await lesson.fits()).toBe(true);
  });

  test('L2-006.2 first loading shows only the message until the player is used', async ({ page, origin }) => {
    const lesson = new LessonPage(page, origin);
    const player = new PlayerPanel(lesson);
    const release = await player.holdVideo();
    try {
      await lesson.open(origin + '/lesson/focus?release=v1');
      await player.play.press('Enter');
      await expect(player.state).toHaveText('Buffering… Your place is saved.');
      expect(await player.clipped(player.seek)).toBe('none');
      await player.idle();
      expect(await player.clipped(player.seek)).not.toBe('none');
      await player.enter();
      expect(await player.clipped(player.seek)).toBe('none');
      await expect(player.pause).toBeFocused();
    } finally { release(); }
    await expect(player.state).toHaveText('Playing');
    await player.idle();
    expect(await player.clipped(player.seek)).toBe('none');
  });
});
