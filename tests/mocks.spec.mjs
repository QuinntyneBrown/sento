// Acceptance Test — Mock catalogue
// Traces to: L2-017.1, L2-018.2, L2-019.2
// Description: Check manifest states and mock transitions separately from the running app.
import { test, expect } from '@playwright/test';
import { readFileSync, existsSync } from 'node:fs';
import { spawn } from 'node:child_process';
import { resolve, dirname } from 'node:path';
import { once } from 'node:events';
import { MockPage } from './mock-page.mjs';

let server, origin, view;
test.beforeAll(async () => {
  server = spawn('python3', ['-u', '-m', 'http.server', '0', '--directory', 'docs', '--bind', '127.0.0.1'], {stdio:['ignore','pipe','ignore']});
  const [line] = await once(server.stdout, 'data');
  origin = 'http://127.0.0.1:' + line.toString().match(/port (\d+)/)[1];
});
test.afterAll(() => server.kill());
test.beforeEach(({page}) => { view = new MockPage(page, origin); });

test('Inventory links every Magic Patterns frame and state', () => {
  expect(existsSync('docs/mocks/manifest.json')).toBe(true);
  const manifest = JSON.parse(readFileSync('docs/mocks/manifest.json'));
  const links = new Set([...readFileSync('docs/designs.md','utf8').matchAll(/\?file=(\w+)/g)].map(m => m[1]));
  for (const id of links) expect(JSON.stringify(manifest)).toContain(id);
  for (const screen of manifest.screens) {
    expect(screen.requirements.length).toBeGreaterThan(0);
    for (const state of screen.states) {
      const path = `docs/mocks/${screen.kind}s/${screen.id}/${state}.html`;
      expect(existsSync(path)).toBe(true);
      const html = readFileSync(path, 'utf8');
      for (const [,href] of html.matchAll(/data-href="([^"?]+)/g))
        expect(existsSync(resolve(dirname(path),href)), path + ' to ' + href).toBe(true);
    }
  }
});

for (const width of [390,1440]) test.describe(width + 'px', () => {
  test.use({viewport:{width,height:844}});
  test('L2-003.3, 020.3 search recovery and interrupted media', async () => {
    await view.open('pages/library/default');
    await expect(view.search).toBeVisible();
    await view.find('weather');
    await expect(view.status).toHaveText('0 results');
    await view.activate('Clear all');
    await expect(view.search).toBeFocused();
    await expect(view.status).toHaveText('14 results');
    await view.open('pages/video/error');
    await expect(view.alert).toContainText('couldn’t load');
    await view.activate('Retry playback');
    await expect(view.button('Pause')).toBeVisible();
  });
  test('L2-010.1–2, 021.1–2 validation, success and retry', async () => {
    await view.open('pages/editor/default');
    await expect(view.goal).toBeVisible();
    await view.activate('Save plan');
    await expect(view.goal).toBeFocused();
    await expect(view.alert.first()).toContainText('Enter a goal');
    await view.correct();
    await expect(view.status.first()).toContainText('Plan saved');
    await view.open('notifications/progress/danger');
    await expect(view.alert).toContainText('Update failed');
    await view.activate('Retry update');
    await expect(view.status.first()).toContainText('Changes saved');
  });
  test('L2-014.1–2, 018.1–2 safe focus, escape and deletion', async () => {
    await view.open('pages/plan/default');
    await expect(view.title).toHaveText('Pause before replying');
    await view.activate('Delete plan');
    await expect(view.button('Cancel')).toBeFocused();
    await view.key('Tab');
    expect((await view.layout()).focus).toBe(true);
    await view.key('Escape');
    await expect(view.button('Delete plan')).toBeFocused();
    await view.key('Enter');
    await expect(view.dialog).toBeVisible();
    await view.key('Tab');
    await view.key('Enter');
    await expect(view.status.first()).toContainText('Plan deleted');
  });
});

test('L2-008.3–4, 009.2 follow each named step to review', async () => {
  await view.open('pages/outline/default');
  for (const name of ['What is this feeling?', 'Feelings in focus', 'Body scan',
    'When a pattern repeats', 'Compare two moments', 'A pause before replying', 'Take one breath']) {
    await expect(view.next).toContainText(name);
    await view.continueGuide();
    await expect(view.title).toHaveText(name);
    await view.activate('Mark complete');
  }
  await expect(view.status.first()).toContainText('Plan complete');
});

test('L2-017.1, 018.2, 019.2 all states fit in both themes with usable targets', async () => {
  test.setTimeout(180000);
  const {screens} = JSON.parse(readFileSync('docs/mocks/manifest.json'));
  for (const {id,kind,states} of screens) for (const state of states) {
    const path = kind + 's/' + id + '/' + state + '.html';
    for (const [width,height] of [[320,568],[360,800],[575,844],[576,844],[767,844],[768,1024],
      [991,900],[992,900],[1199,900],[1200,900],[1280,800],[1440,900]]) for (const theme of ['light','dark']) {
      const layout = await view.inspect(path,width,height,theme);
      expect(layout, path + ' ' + width).toEqual({theme, fits:true, small:[], focus:kind==='dialog'});
      expect(view.errors,path).toEqual([]);
    }
  }
});

test('L2-018.2 keyboard return and responsive dialog bounds', async () => {
  for (const width of [768,1280,360]) {
    await view.resize(width,800);
    for (const [dialog,opener] of Object.entries({add:'Add to plan',clear:'Clear all data',discard:'Discard unreadable plan',delete:'Delete plan'})) {
      await view.open('dialogs/' + dialog + '/default');
      await expect(view.button('Cancel')).toBeFocused();
      const bounds = await view.dialog.boundingBox();
      expect(bounds.width).toBe(width === 360 ? 360 : 500);
      if (width === 360) expect(bounds.y + bounds.height).toBeCloseTo(800);
      await view.key('Shift+Tab');
      expect((await view.layout()).focus).toBe(true);
      expect(await view.focusRing()).toBe('solid');
      await view.key('Escape');
      await expect(view.button(opener)).toBeFocused();
    }
  }
});

test('L2-002.3, 020.1 recover the filter and originating result', async () => {
  await view.open('pages/library/error');
  await view.activate('Retry search');
  await expect(view.title).toHaveText('Name emotions');
  await expect(view.search).toHaveValue('feeling');
  await view.activate(/What is this feeling/);
  await expect(view.title).toHaveText('What is this feeling?');
  await view.activate('Back to explore');
  await expect(view.button(/What is this feeling/)).toBeFocused();
  await expect(view.title).toHaveText('Name emotions');
  await expect(view.search).toHaveValue('feeling');
});

test('L2-012.2 review the selected exercise', async () => {
  await view.open('pages/plan/default');
  await view.activate('Review', 1);
  await expect(view.title).toHaveText('Compare two moments');
});

test('L2-013.4 loading a private plan reveals no sample goal', async () => {
  await view.open('pages/plan/loading');
  await expect(view.title).toHaveText('Personal plan');
  await expect(view.status).toContainText('Loading');
});

test('L2-008.2 alternate outline opens each lesson in order', async () => {
  await view.open('pages/outline/empathy');
  for (const name of ['Another point of view','Switch seats','A moment to pause',
    'Take one breath','Looking back with care','One small discovery']) {
    await expect(view.next).toContainText(name);
    await view.continueGuide();
    await expect(view.title).toHaveText(name);
    await view.activate('Mark complete');
  }
  await expect(view.status.first()).toContainText('Plan complete');
});
