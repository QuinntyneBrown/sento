// Acceptance Test — reconcile a signed release inventory
// Traces to: L2-016.1, L2-016.2 (L1-007)
// Description: Check build files before any browser view exists, then correct rejected assets. Inspect visible attribution in the lesson.
import { test, expect } from '@playwright/test';
import { createHash, generateKeyPairSync, sign } from 'node:crypto';
import { mkdirSync, writeFileSync } from 'node:fs';
import { spawnSync } from 'node:child_process';

import { preview, grant, resize, crop } from './release-preview.mjs';
import { LessonPage, CreditsPage } from './release-pages.mjs';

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

for (const [width, height] of [[390, 844], [1440, 900]]) {
  for (const colorScheme of ['light', 'dark']) {
    test.describe(`${width} × ${height} ${colorScheme}`, () => {
      test.use({ viewport: { width, height }, hasTouch: width === 390, colorScheme });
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
