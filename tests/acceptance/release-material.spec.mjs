// Acceptance Test — reconcile a signed release inventory
// Traces to: L2-016.1, L2-016.2 and L2-016.3 (L1-007), L2-024.5 (L1-011)
// Description: Check build files before any browser view exists, then correct rejected assets. Inspect visible attribution and revalidate before atomic approval.
import { test, expect } from '@playwright/test';
import { createHash, generateKeyPairSync, sign } from 'node:crypto';
import { chmodSync, mkdirSync, readFileSync, unlinkSync, writeFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';
import { spawnSync } from 'node:child_process';

import { syntheticReport } from './security-report.mjs';
import { candidate as candidateServer } from '../../tools/candidate.mjs';
import { listen } from '../../tools/loopback.mjs';
import { startPublisher } from '../../tools/publisher.mjs';
import { preview, grant, resize, crop } from './release-preview.mjs';
import { PublisherPage } from './publisher-page.mjs';
import { LessonPage, CreditsPage } from './release-pages.mjs';
import { PlayerPanel } from './player-panel.mjs';

test('L2-016.1 — require complete, matching authorship and rights records', ({}, info) => {
  const { privateKey, publicKey } = generateKeyPairSync('ed25519');
  const directory = info.outputPath('candidate');
  mkdirSync(directory + '/lessons', { recursive: true });
  const manifest = [
    ['A1', 'article', 'My shoulders lifted when the meeting started. Was I nervous?'],
    ['E1', 'exercise', 'Notice one body cue. What feeling might fit it?'],
    ['C1', 'caption', 'WEBVTT\n'],
  ].map(([id, kind, text]) => {
    const path = 'lessons/' + id + (kind === 'caption' ? '.vtt' : '.json');
    const bytes = kind === 'caption' ? text : JSON.stringify({ id, kind, text });
    writeFileSync(directory + '/' + path, bytes);
    return { id, kind, path, sha256: createHash('sha256').update(bytes).digest('hex'),
      origin: kind === 'caption' ? 'licensed' : 'original' };
  });
  const ledger = manifest.map(asset => ({
    ...asset, creator: 'Fixture Studio', source: 'fixture/' + asset.id,
    rightsBasis: asset.origin === 'original' ? 'original work' : 'fixture grant',
    evidenceRef: 'review/' + asset.id, credit: 'Fixture Studio',
    ...(asset.origin === 'original' && { author: 'Example Writer' }),
  }));
  const files = ['manifest', 'ledger', 'signature', 'key'].map(name => info.outputPath(name));
  writeFileSync(files[3], publicKey.export({ type: 'spki', format: 'pem' }));
  function review(records, build = manifest, signed = records) {
    writeFileSync(files[0], JSON.stringify(build));
    writeFileSync(files[1], JSON.stringify(records));
    writeFileSync(files[2], sign(null, Buffer.from(JSON.stringify(signed)), privateKey));
    return spawnSync('npm', ['run', '--silent', 'release:check', '--', directory, ...files],
      { encoding: 'utf8' });
  }
  function blocked(result, id) {
    expect(result.status, 'inventory must block ' + id).toBe(1);
    expect(result.stderr).toContain(id);
  }
  const missing = structuredClone(ledger);
  delete missing[0].author;
  blocked(review(missing), 'A1');
  expect(review(ledger).status).toBe(0);

  for (const field of ['author', 'creator', 'source', 'rightsBasis', 'evidenceRef', 'credit', 'id']) {
    const incomplete = structuredClone(ledger);
    incomplete[1][field] = '  ';
    blocked(review(incomplete), 'E1');
  }
  const originalCaption = { ...manifest[2], origin: 'original' };
  const originals = [...manifest.slice(0, 2), originalCaption];
  const originalRecords = [...ledger.slice(0, 2), { ...ledger[2], ...originalCaption, rightsBasis: 'original work' }];
  expect(review(originalRecords, originals).status).toBe(0);
  blocked(review(ledger, originals), 'C1');
  blocked(review(ledger.slice(1)), 'A1');
  blocked(review(ledger, manifest.slice(1)), 'A1');
  blocked(review([...ledger, ledger[0]]), 'A1');
  blocked(review(ledger, [...manifest, manifest[1]]), 'E1');
  blocked(review(ledger, manifest, missing), 'signature');
  blocked(review(ledger.slice(1), manifest.slice(1)), 'lessons/A1.json');
  const swapped = structuredClone(ledger);
  swapped[0].path = ledger[1].path;
  blocked(review(swapped), 'A1');
  writeFileSync(directory + '/lessons/C1.vtt', 'changed');
  blocked(review(ledger), 'C1');
  writeFileSync(directory + '/lessons/C1.vtt', 'WEBVTT\n');
  expect(review(ledger).status).toBe(0);
});

// Draw the page in one piece without a graphics chip, so edge smoothing repeats exactly.
test.use({ launchOptions: { args: ['--disable-gpu', '--force-color-profile=srgb', '--disable-lcd-text',
  '--disable-partial-raster', '--default-tile-width=2048', '--default-tile-height=2048'] } });

for (const [width, height] of [[390, 844], [1440, 900]]) {
  for (const colorScheme of ['light', 'dark']) {
    test.describe(`${width} × ${height} ${colorScheme}`, () => {
      test.use({ viewport: { width, height }, hasTouch: width === 390, colorScheme });
      test('L2-016.2 L2-024.5 — render approved art in the secure preview', async ({ browser }) => {
        const server = candidateServer({ secure: true });
        const nonPreview = candidateServer({ secure: true, preview: false });
        const context = await browser.newContext({
          ignoreHTTPSErrors: true, viewport: { width, height }, colorScheme,
        });
        try {
          const origin = 'https://' + await listen(server);
          const closedOrigin = 'https://' + await listen(nonPreview);
          const page = await context.newPage();
          const lesson = new LessonPage(page);
          const response = await lesson.open(origin + '/lesson/body-cues?release=v1');
          await expect(lesson.candidateLabel).toHaveCount(0);
          await expect(lesson.image).toHaveJSProperty('naturalWidth', 220);
          await expect(lesson.caption).toContainText(grant.credit);
          expect(await lesson.drawnInPlace()).toBe(true);
          await expect(lesson.drawing).toHaveAttribute('aria-hidden', 'true');
          const image = new URL(await lesson.image.evaluate(element => element.currentSrc));
          expect(image.origin).toBe(origin);
          expect(response.headers()['content-security-policy']).toContain("default-src 'self'");
          expect(response.headers()['content-security-policy']).not.toContain('data:');
          const asset = await page.request.get(image.href);
          expect(createHash('sha256').update(await asset.body()).digest('hex')).toBe(grant.renditions[0].sha256);
          expect((await page.request.get(closedOrigin + image.pathname)).status()).toBe(404);
          await lesson.readCredits();
          await expect(new CreditsPage(page).title).toHaveText('Media credits');
          await lesson.open(origin + '/lesson/pause?release=v1');
          await expect(lesson.title).toHaveText('A moment to pause');
          await expect(lesson.candidateLabel).toHaveCount(0);
          expect(await lesson.videoMetadataAligned()).toBe(true);
          const inset = await lesson.previewVideoInset();
          expect(inset).toBeCloseTo(Math.min(56, Math.max(24, width * 0.04)), 1);
          const player = new PlayerPanel(lesson);
          const coverPath = '/assets/pause-cover.svg';
          expect(await player.cover()).toEqual({ url: origin + coverPath, width: 440, height: 330 });
          expect((await page.request.get(closedOrigin + coverPath)).status()).toBe(404);
          await expect(player.video).toHaveJSProperty('src', origin + '/content/v1/' + (width === 390 ? 'pause-130.mp4' : 'pause-265.mp4'));
          await expect(player.previewCover).toBeVisible();
          const ready = await player.previewCover.screenshot();
          await player.activate(player.play);
          await player.nextFrame();
          await expect(player.previewCover).toHaveCount(0);
          await player.activate(player.pause);
          // The art rests at its drawn size every ten seconds.
          await player.restAt(90);
          const paused = await player.stage.screenshot();
          expect(await player.pictureDifference(paused, ready), 'the paused frame matches the drawn picture').toBe(0);
          await player.activate(player.play);
          await player.finishPlayback();
          await expect(player.replay).toBeVisible();
          await expect(player.previewCover).toBeVisible();
          expect(await player.coverFillsPicture()).toBe(true);
          expect((await player.previewCover.screenshot()).equals(ready), 'the ending picture matches the ready picture').toBe(true);
          await player.activate(player.replay);
          await expect(player.pause).toBeVisible();
          await expect(player.previewCover).toHaveCount(0);
          await player.finishPlayback();
          await expect(player.previewCover).toBeVisible();
          await player.seek.press('ArrowLeft');
          await expect(player.play).toBeVisible();
          await expect(player.previewCover).toHaveCount(0);
          await expect(lesson.videoCredits).toBeVisible();
          expect(await lesson.videoCreditsGap()).toBe(width === 390 ? 16 : 24);
          await lesson.readVideoCredits();
          const credits = new CreditsPage(page);
          await expect(credits.title).toHaveText('Media credits');
          await expect(credits.videoDisclosure).toHaveCount(0);
          await expect(credits.lessonDetails).toBeVisible();
          await expect(credits.panels).toHaveText(['What is this feeling?', 'A moment to pause']);
          await expect(credits.nav).toBeVisible();
          await expect(credits.currentSection).toHaveText('Explore');
          await credits.skipToContent();
          await expect(credits.main).toBeFocused();
          await credits.returnToVideo();
          await expect(page).toHaveURL(origin + '/lesson/pause?release=v1');
          await lesson.open(closedOrigin + '/lesson/pause?release=v1');
          await expect(lesson.title).toHaveText('A moment to pause');
          await expect(lesson.videoCredits).toHaveCount(0);
          await expect(player.previewCover).toHaveCount(0);
          expect((await page.request.get(closedOrigin + '/credits?lesson=pause')).status()).toBe(404);
          // Only the widths that scale the picture leave softened edges. Its flat areas keep the drawn colours.
          for (const [clip, limit, options] of [['pause-530.mp4', 0, { viewport: { width: 1440, height: 900 }, deviceScaleFactor: 2 }],
            ['pause-530.mp4', 2000, { viewport: { width: 576, height } }], ['pause-130.mp4', 1700, { viewport: { width: 320, height } }],
            ['pause.mp4', Infinity, { viewport: { width, height } }]]) {
            const other = await browser.newContext({ ignoreHTTPSErrors: true, ...options });
            try {
              const full = new LessonPage(await other.newPage());
              const playback = new PlayerPanel(full);
              // Safari accepts an RGB clip it can't decode. The ordinary clip takes over without a message.
              const undecodable = clip === 'pause.mp4';
              if (undecodable) await playback.corruptExact();
              await full.open(origin + '/lesson/pause?release=v1');
              const drawn = await playback.previewCover.screenshot();
              await playback.activate(playback.play);
              await playback.nextFrame();
              await expect(playback.video).toHaveJSProperty('src', origin + '/content/v1/' + clip);
              await expect(full.recovery.message).toBeHidden();
              await expect(playback.state).toHaveText('Playing');
              await playback.activate(playback.pause);
              await playback.restAt(90);
              const moved = await playback.pictureDifference(await playback.stage.screenshot(), drawn);
              expect(moved, clip + ' keeps the drawn picture').toBeLessThanOrEqual(limit);
            } finally {
              await other.close();
            }
          }
        } finally {
          await context.close();
          await server[Symbol.asyncDispose]();
          await nonPreview[Symbol.asyncDispose]();
        }
      });

      test('L2-016.2 — review licensed art and replace a blocked adaptation', async ({ page }) => {
        const { origin, server } = await preview();
        const lesson = new LessonPage(page);
        const credits = new CreditsPage(page);
        const recovery = lesson.recovery;
        const credit = 'Landscape · Quinntyne Brown · MIT · Resized.';
        try {
          await lesson.open(origin);
          await expect(lesson.title).toHaveText('What is this feeling?');
          await expect(lesson.image).toBeVisible();
          await expect(lesson.image).toHaveJSProperty('naturalWidth', 220);
          await expect(lesson.caption).toBeVisible();
          await expect(lesson.caption).toContainText(credit);
          expect(await lesson.fits()).toBe(true);
          await lesson.readCredits();
          await expect(credits.title).toHaveText('Media credits');
          await expect(credits.details).toHaveText(['Landscape · Quinntyne Brown', 'MIT · Resized for the article']);
          await expect(credits.notice).toBeVisible();
          await expect(credits.notice).toContainText('Copyright (c) 2026 Quinntyne Brown');
          await expect(credits.notice).toContainText('Permission is hereby granted');
          await expect(credits.license).toBeVisible();
          await expect(credits.licenseTerms).toBeHidden();
          await credits.openLicense();
          await expect(credits.licenseTerms).toBeVisible();
          expect(await credits.fits()).toBe(true);
          await credits.returnToLesson();
          await expect(lesson.caption).toContainText(credit);
          for (const [path, reason] of [['crop', 'Adaptation'], ['relabeled', 'File'], ['print', 'Distribution']]) {
            await lesson.open(origin + '/' + path);
            await expect(recovery.message).toBeVisible();
            await expect(recovery.message).toContainText('LAND-01 · ' + reason + ' outside approval');
            await expect(lesson.image).toHaveCount(0);
            await recovery.replace();
            await expect(lesson.title).toHaveText('What is this feeling?');
            await expect(lesson.image).toHaveJSProperty('naturalWidth', 220);
            await expect(lesson.caption).toBeVisible();
            await expect(lesson.caption).toContainText(credit);
            await expect(recovery.message).toHaveCount(0);
          }
        } finally {
          await page.close();
          await server[Symbol.asyncDispose]();
        }
      });
    });
  }
}

// Browser rendering cannot establish whether the isolated signed build is admitted.
test('L2-016.2 — reconcile signed illustration permission against the actual build', ({}, info) => {
  const { privateKey, publicKey } = generateKeyPairSync('ed25519');
  const directory = info.outputPath('public');
  mkdirSync(directory, { recursive: true });
  const files = ['manifest', 'ledger', 'signature', 'key'].map(name => info.outputPath(name));
  writeFileSync(files[3], publicKey.export({ type: 'spki', format: 'pem' }));
  function review(svg, channel, edit, credit = grant.renditions[0].credit) {
    const asset = { id: grant.id, path: 'landscape.svg', kind: 'image', origin: 'licensed',
      sha256: createHash('sha256').update(svg).digest('hex'), channel, edit };
    const ledger = JSON.stringify([{ ...asset, ...grant, credit,
      rightsBasis: grant.license, evidenceRef: 'fixture/landscape' }]);
    writeFileSync(directory + '/' + asset.path, svg);
    writeFileSync(files[0], JSON.stringify([asset]));
    writeFileSync(files[1], ledger);
    writeFileSync(files[2], sign(null, Buffer.from(ledger), privateKey));
    return spawnSync(process.execPath, ['tools/release-material.mjs', directory, ...files], { encoding: 'utf8' });
  }
  for (const rejected of [
    review(crop, 'web', 'crop'), review(crop, 'web', 'resize'),
    review(resize, 'print', 'resize'), review(resize, 'web', 'resize', 'Wrong caption')
  ]) {
    expect(rejected.status, 'signed but outside the illustration grant').toBe(1);
    expect(rejected.stderr).toContain(grant.id);
  }
  expect(review(resize, 'web', 'resize').status).toBe(0);
});

const hash = bytes => createHash('sha256').update(bytes).digest('hex');
function candidate(info) {
  const { privateKey, publicKey } = generateKeyPairSync('ed25519');
  const [directory, manifest, ledger, signature, key, proof, store] =
    ['public', 'build', 'records', 'sig', 'public.pem', 'proof', 'store'].map(name => info.outputPath(name));
  for (const path of [directory, proof, store]) mkdirSync(path, { recursive: true });
  writeFileSync(key, publicKey.export({ type: 'spki', format: 'pem' }));
  const live = store + '/live';
  writeFileSync(live, 'previous');
  const source = `<main><article>Notice your breath.</article>
    <figure><img alt="Landscape" src="landscape.svg"><figcaption>${grant.credit}</figcaption></figure></main>`;
  const credit = '<footer>Example Studio</footer>';
  const pair = ['body-cues', 'body-scan'].map(id => {
    const path = 'content/v1/' + id + '.json';
    const bytes = readFileSync('tests/candidate/' + path);
    return [id, bytes, path, JSON.parse(bytes).format];
  });
  mkdirSync(directory + '/content/v1', { recursive: true });
  function prepare(fault) {
    const assets = [];
    const records = [];
    const caption = fault === 'hidden' ? credit.replace('<footer>', '<footer hidden>') : credit;
    for (const [id, bytes, path, kind] of [
      ['A1', source, 'A1.html', 'article'], ['C1', caption, 'C1.html', 'caption'], ...pair
    ]) {
      const licensed = id === 'C1';
      const asset = { id, path, sha256: hash(bytes), kind,
        origin: licensed ? 'licensed' : 'original' };
      writeFileSync(directory + '/' + asset.path, bytes);
      assets.push(asset);
      const document = 'Synthetic evidence for ' + id;
      const proofSha256 = hash(document);
      writeFileSync(proof + '/' + proofSha256, document);
      if (licensed && fault === 'missing') unlinkSync(proof + '/' + proofSha256);
      records.push({ ...asset, creator: 'Example Studio', source: 'fixture/' + id, proofSha256,
        evidenceRef: 'review/' + id, creditRequired: licensed, credit: licensed ? 'Example Studio' : 'None required',
        ...(licensed ? { rightsBasis: 'fixture grant', distributionAllowed: true,
          validFrom: '2020-01-01T00:00:00.000Z',
          expiresAt: fault === 'expired' ? '2021-01-01T00:00:00.000Z' : '2100-01-01T00:00:00.000Z',
          creditPlacement: 'footer', creditVisible: fault !== 'hidden' }
          : { rightsBasis: 'original', author: 'Example Writer' }) });
    }
    const art = { id: grant.id, path: 'landscape.svg', kind: 'image', origin: 'licensed',
      sha256: hash(resize), channel: 'web', edit: 'resize' };
    assets.push(art);
    writeFileSync(directory + '/' + art.path, resize);
    const proofSha256 = hash(grant.notice);
    writeFileSync(proof + '/' + proofSha256, grant.notice);
    records.push({ ...art, ...grant, proofSha256, evidenceRef: 'fixture/landscape',
      rightsBasis: grant.license, creditRequired: fault !== 'waived', creditVisible: fault !== 'waived',
      creditPlacement: fault === 'misplaced' ? 'footer' : grant.placement, distributionAllowed: true,
      validFrom: '2020-01-01T00:00:00.000Z', expiresAt: '2100-01-01T00:00:00.000Z' });
    writeFileSync(manifest, JSON.stringify(assets));
    syntheticReport(info.outputPath("security.json"), manifest);
    writeFileSync(ledger, JSON.stringify(records));
    writeFileSync(signature, sign(null, Buffer.from(JSON.stringify(records)), privateKey));
  }
  const inputs = [directory, manifest, ledger, signature, key];
  return { inputs, proof, store, security: info.outputPath("security.json"), live, prepare, source, credit,
    check: () => spawnSync(process.execPath, ['tools/release-material.mjs', ...inputs, '--release', proof],
      { encoding: 'utf8' }) };
}

for (const [width, height] of [[390, 844], [1440, 900]]) {
  for (const colorScheme of ['light', 'dark']) {
    test.describe(width + ' ' + colorScheme, () => {
      test.use({ viewport: { width, height }, hasTouch: width === 390, colorScheme });
      test.use({ ignoreHTTPSErrors: true });
      test('L2-016.3 — wait for a submission and retry an unreadable one', async ({ page }, info) => {
        const fixture = candidate(info);
        const { server, url, maintainer } = await startPublisher(fixture);
        try {
          const ui = new PublisherPage(page);
          await ui.authenticate(url, maintainer);
          await ui.open(url);
          await expect(ui.empty).toBeVisible();
          await expect(ui.approve).toHaveCount(0);
          fixture.prepare();
          chmodSync(fixture.inputs[1], 0o000);
          await ui.refresh();
          await expect(ui.interruption).toBeVisible();
          await expect(ui.approve).toHaveCount(0);
          chmodSync(fixture.inputs[1], 0o600);
          await ui.retry();
          await expect(ui.approve).toBeEnabled();
          expect(readFileSync(fixture.live, 'utf8')).toBe('previous');
        } finally { server.close(); }
      });

      for (const fault of ['expired', 'missing', 'hidden']) {
        test('L2-016.3 — ' + fault + ' blocks approval until corrected', async ({ page }, info) => {
          const fixture = candidate(info);
          fixture.prepare(fault);
          const decision = fixture.check();
          expect(decision.status, fault + ' must block C1').toBe(1);
          expect(decision.stderr).toContain('Blocked assets: C1');
          const { server, url, maintainer } = await startPublisher(fixture);
          try {
            const ui = new PublisherPage(page);
            await ui.open(pathToFileURL(fixture.inputs[0] + '/C1.html').href);
            await expect(ui.credit).toHaveText('Example Studio');
            await expect(ui.credit).toBeVisible({ visible: fault !== 'hidden' });
            await ui.authenticate(url, maintainer);
            await ui.open(url);
            await expect(ui.recovery.message).toContainText('C1');
            await expect(ui.record('C1')).toContainText('Permission · ' +
              { expired: 'Expired', missing: 'Missing evidence', hidden: 'Recorded' }[fault]);
            await expect(ui.approve).toBeDisabled();
            if (fault === 'missing') {
              await ui.holdFormNavigation();
              await ui.recovery.restore();
              await expect(ui.loading).toBeVisible();
              await expect(ui.approve).not.toBeVisible();
              await ui.open(url);
            }
            expect(await ui.fits()).toBe(true);
            expect(readFileSync(fixture.live, 'utf8')).toBe('previous');
            fixture.prepare();
            expect(fixture.check().status).toBe(0);
            await ui.recovery.restore();
            await expect(ui.status).toContainText('Evidence complete');
            await expect(ui.approve).toBeEnabled();
            fixture.prepare(fault);
            await ui.publish();
            await expect(ui.recovery.message).toContainText('C1');
            expect(readFileSync(fixture.live, 'utf8')).toBe('previous');
            fixture.prepare();
            await ui.recovery.restore();
            await ui.publish();
            await expect(ui.status).toContainText('Release approved');
            await expect(ui.approve).toBeDisabled();
            const version = readFileSync(fixture.live, 'utf8');
            expect(version).toMatch(/^[a-f0-9]{64}$/);
            expect(await ui.fits()).toBe(true);
            const root = fixture.store + '/' + version;
            expect(readFileSync(root + '/manifest.json')).toEqual(readFileSync(fixture.inputs[1]));
            expect(readFileSync(root + '/public/A1.html', 'utf8')).toBe(fixture.source);
            expect(readFileSync(root + '/public/C1.html', 'utf8')).toBe(fixture.credit);
            expect(readFileSync(root + '/public/landscape.svg', 'utf8')).toBe(resize);
            for (const id of ['body-cues', 'body-scan']) {
              const path = 'content/v1/' + id + '.json';
              expect(readFileSync(root + '/public/' + path)).toEqual(readFileSync('tests/candidate/' + path));
            }
            await ui.open(pathToFileURL(root + '/public/C1.html').href);
            await expect(ui.credit).toBeVisible();
            await expect(ui.credit).toHaveText('Example Studio');
            const lesson = new LessonPage(page);
            await lesson.open(pathToFileURL(root + '/public/A1.html').href);
            await expect(lesson.image).toHaveJSProperty('naturalWidth', 220);
            await expect(lesson.caption).toBeVisible();
            await expect(lesson.caption).toHaveText(grant.credit);
          } finally {
            await page.close();
            await server[Symbol.asyncDispose]();
          }
        });
      }
    });
  }
}

// Only the restricted job can verify consistency between signed review fields and the grant.
test('L2-016.3 — a review cannot waive or relocate the approved image credit', ({}, info) => {
  const fixture = candidate(info);
  for (const fault of ['misplaced', 'waived']) {
    fixture.prepare(fault);
    const decision = fixture.check();
    expect(decision.status, fault).toBe(1);
    expect(decision.stderr).toContain(grant.id);
    fixture.prepare();
    expect(fixture.check().status).toBe(0);
  }
});

for (const [width, height] of [[390, 844], [1440, 900]]) {
  for (const colorScheme of ['light', 'dark']) {
    test.describe(`${width} × ${height} ${colorScheme}`, () => {
      test.use({ viewport: { width, height }, hasTouch: width === 390, colorScheme });
      test('L2-016.2 L2-024.5 — follow local credits back to private practice', async ({ page }) => {
        const { candidate } = await import('../../tools/candidate.mjs');
        const { once } = await import('node:events');
        const server = candidate().listen(0, '127.0.0.1');
        await once(server, 'listening');
        const origin = 'http://127.0.0.1:' + server.address().port;
        const lesson = new LessonPage(page, origin);
        const credits = new CreditsPage(page, origin);
        const label = lesson.candidateLabel;
        try {
          expect((await lesson.open(origin)).status()).toBe(200);
          await expect(page).toHaveURL(origin + '/');
          await expect(label).toHaveCount(0);
          await lesson.readBodyCues();
          await expect(page).toHaveURL(origin + '/lesson/body-cues');
          await expect(lesson.title).toHaveText('What is this feeling?');
          await expect(label).toHaveCount(0);
          await expect(lesson.caption).toContainText(grant.credit);
          await expect(lesson.caption).toBeVisible();
          await expect(lesson.image).toHaveJSProperty('naturalWidth', 220);
          expect(await lesson.fits()).toBe(true);
          await lesson.readCredits();
          await expect(credits.title).toHaveText('Media credits');
          await expect(credits.notice).toContainText(grant.notice);
          await expect(label).toHaveCount(0);
          expect(await credits.fits()).toBe(true);
          await credits.returnToLesson();
          await expect(page).toHaveURL(origin + '/lesson/body-cues');
          await expect(lesson.caption).toBeVisible();
          const exercise = await lesson.follow(width === 390);
          await expect(exercise.title).toHaveText('Body scan');
          await expect(label).toHaveCount(0);
          await expect(exercise.controls).toHaveCount(0);
          await exercise.complete();
          await expect(exercise.status).toHaveText('Practice finished. Choose what comes next.');
          await expect(exercise.status).toBeFocused();
        } finally {
          server.close();
        }
      });
    });
  }
}

test('L2-016.3 — deny the first lesson review packet without approval', ({}, info) => {
  const root = info.outputPath('review');
  const packet = spawnSync('node', ['tools/lesson-review.mjs', root], { encoding: 'utf8' });
  expect(packet.status, packet.stderr).toBe(0);
  const inventory = root + '/unsigned.json';
  const rows = JSON.parse(readFileSync(inventory));
  expect(rows.map(row => row.id)).toEqual(['body-cues', 'body-scan', 'LAND-01']);
  for (const row of rows) {
    const bytes = readFileSync(root + '/assets/' + row.path);
    expect(createHash('sha256').update(bytes).digest('hex')).toBe(row.sha256);
    expect(bytes).toEqual(row.kind === 'image' ? Buffer.from(resize) : readFileSync(row.source));
  }
  const { privateKey, publicKey } = generateKeyPairSync('ed25519');
  const key = info.outputPath('key');
  const signature = info.outputPath('signature');
  writeFileSync(key, publicKey.export({ type: 'spki', format: 'pem' }));
  writeFileSync(signature, '');
  const check = () => spawnSync('npm', ['run', '--silent', 'release:check', '--',
    root + '/assets', root + '/manifest.json', inventory, signature, key,
    '--release', info.outputPath('proof')], { encoding: 'utf8' });
  const unsigned = check();
  expect(unsigned.status).toBe(1);
  expect(unsigned.stderr).toContain('Invalid inventory signature');
  writeFileSync(signature, sign(null, readFileSync(inventory), privateKey));
  const incomplete = check();
  expect(incomplete.status).toBe(1);
  expect(incomplete.stderr).toContain('Blocked assets: body-cues, body-scan, LAND-01');
});
