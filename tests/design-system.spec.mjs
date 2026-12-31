// Acceptance Test — design-system
// Traces to: L2-017.1, L2-018.1, L2-019.1
// Description: Exercise responsive components, focus and both themes.
import { test, expect } from '@playwright/test';
import { readFileSync, readdirSync } from 'node:fs';
import { spawn } from 'node:child_process';
import { once } from 'node:events';
import { DesignPage, PatternPage, StatePage, FeedbackPage } from './design-page.mjs';

let server, origin, view;
test.beforeAll(async () => {
  server = spawn('python3', ['-u', '-m', 'http.server', '0', '--directory', 'docs', '--bind', '127.0.0.1'], {stdio:['ignore','pipe','ignore']});
  const [line] = await once(server.stdout, 'data');
  origin = 'http://127.0.0.1:' + line.toString().match(/port (\d+)/)[1];
});
test.afterAll(() => server.kill());
test.beforeEach(({page}) => { view = new DesignPage(page, origin); });

test('Catalog includes every core family, all patterns and one foundation entry per token', () => {
  const root = 'docs/design-system/';
  const read = name => readFileSync(root + name, 'utf8');
  const pages = readdirSync(root);
  expect(pages).toContain('index.html');
  const files = dir => readdirSync(root+dir).filter(x=>x.endsWith('.html'));
  expect(files('patterns')).toHaveLength(8);
  expect(files('foundations')).toHaveLength(12);
  const foundations = files('foundations').map(f=>read('foundations/'+f)).join('');
  const names = new Set([...read('tokens/tokens.css').matchAll(/(--[\w-]+):/g)].map(m=>m[1]));
  const cells = [...foundations.matchAll(/data-token="([^"]+)"/g)].map(m=>m[1]);
  expect(cells.sort()).toEqual([...names].sort());
  for (const name of 'button link menu text-field textarea select checkbox radio-group switch form-field form-layout top-bar sidebar tabs breadcrumb pagination skip-link card dialog tooltip divider container table list description-list avatar badge chip toast alert inline-message progress-bar spinner skeleton empty-state error-page player accordion slider stepper hero'.split(' ')) {
    expect(files('components')).toContain(name+'.html');
    const html = read('components/'+name+'.html');
    for (const marker of ['data-theme="light"','data-theme="dark"','data-contrast=', '../../mocks/', 'Review pending']) expect(html).toContain(marker);
  }
});

for (const width of [360,1280]) {
  test('L2-017–019 catalog, themes, invalid goal recovery and dialog focus at '+width, async ({page})=>{
    await page.setViewportSize({width,height:800});
    expect((await view.open('index')).status()).toBe(200);
    await view.follow('Button');
    await expect(view.title).toHaveText('Button');
    await view.theme.click();
    await expect(view.theme).toHaveAttribute('aria-pressed','true');
    await view.open('patterns/forms');
    await view.submit();
    await expect(view.goal).toBeFocused();
    await expect(view.feedback).toContainText('Enter a goal');
    await view.goal.fill('Pause before replying');
    await view.submit();
    await expect(view.feedback).toHaveText('Plan saved for this preview.');
    await view.open('patterns/dialogs');
    await view.opener.press('Enter');
    await expect(view.cancel).toBeFocused();
    await view.key('Escape');
    await expect(view.opener).toBeFocused();
    await expect(view.dialog).toBeHidden();
    expect(view.errors).toEqual([]);
  });
}

test('Every page reflows with live tokens and passing ratios in both themes', async () => {
  test.setTimeout(180000);
  const files = readdirSync('docs/design-system',{recursive:true}).filter(f=>f.endsWith('.html'));
  expect(files.length).toBeGreaterThan(60);
  for (const path of files) for (const width of [360,768,1280]) for (const theme of ['light','dark']) {
    const result = await view.inspect(path.slice(0,-5), width, theme);
    expect(result, path+' '+width+' '+theme).toEqual({theme,overflow:false,unset:0,duplicates:0});
    await expect(view.failures).toHaveCount(0);
    expect(view.errors).toEqual([]);
  }
});

test('Focus clearance and keyboard access to menu, tabs and release order', async ({page}) => {
  const patterns = new PatternPage(page,origin);
  await patterns.open('components/text-field');
  expect.soft(await patterns.spacing()).toBeGreaterThanOrEqual(7);
  await patterns.open('components/menu');
  await patterns.trigger.press('Enter');
  await patterns.key('p');
  await expect(patterns.pin).toBeFocused();
  await patterns.key('Escape');
  await expect(patterns.trigger).toBeFocused();
  await patterns.open('components/tabs');
  await patterns.tab.press('ArrowRight');
  await expect(patterns.panel).toHaveText('Body scan');
  await patterns.open('patterns/tables');
  await patterns.sort.press('Enter');
  await expect(patterns.header).toHaveAttribute('aria-sort','descending');
  await expect(patterns.rows.nth(1)).toContainText('12');
  await patterns.sort.press('Enter');
  await expect(patterns.rows.nth(1)).toContainText('11');
});

test('Expanded state matrices preserve target sizes, label references and reflow', async ({page})=>{
  test.setTimeout(120000);
  const states = new StatePage(page,origin);
  await page.setViewportSize({width:320,height:800});
  for (const name of readdirSync('docs/design-system/components')) {
    await states.open('components/'+name.slice(0,-5));
    expect.soft(await states.explore(),name).toEqual({missing:0,narrow:[],overflow:false});
  }
  expect(await states.preferences()).toEqual({focus:'Highlight',duration:'0ms'});
});

test('Feedback changes once and offers recovery, reversal and confirmation', async ({page})=>{
  const flow = new FeedbackPage(page,origin);
  await flow.open('patterns/feedback');
  await flow.exercise.check();
  await expect(flow.announcement).toHaveText('1 of 1 complete');
  await flow.exercise.uncheck();
  await expect(flow.announcement).toHaveText('0 of 1 complete');
  await flow.open('patterns/empty-error');
  await flow.clear.press('Enter');
  await expect(flow.search).toBeFocused();
  await expect(flow.announcement).toHaveText('14 results');
  await flow.open('patterns/notifications');
  await flow.retry.press('Enter');
  await expect(flow.announcement).toHaveText('Changes saved.');
  await flow.open('patterns/dialogs');
  await flow.opener.press('Enter');
  await flow.remove.press('Enter');
  await expect(flow.announcement).toHaveText('Preview plan deleted.');
  await expect(flow.opener).toBeFocused();
  await flow.open('patterns/navigation');
  await flow.filter.press('Space');
  await expect(flow.filter).toHaveAttribute('aria-pressed','false');
  await expect.soft(flow.filter).toHaveText('Empathy');
  await flow.open('components/slider');
  await flow.range.press('ArrowRight');
  await expect(flow.time).toHaveText('21 / 90 s');
});
