// Acceptance Test — Integrated view inventory
// Traces to: L2-017, L2-018, L2-019
// Description: Visit actual learner, recovery, confirmation and isolated operator views.
import { DiscoveryPage } from './discovery-page.mjs';
import { PlanEditor, RemovalPage } from './plan-editor.mjs';
import { ExercisePage } from './exercise-page.mjs';
import { OutlinePage } from './guides-page.mjs';
import { PlayerPanel } from './player-panel.mjs';
import { records, AddDialog } from './lesson-plans.mjs';
import { rehearsal } from './health-fixture.mjs';
import { packet } from './curriculum.mjs';
import { PublisherPage } from './publisher-page.mjs';
import { preview } from './release-preview.mjs';

export async function views(page, origin, info, inspect) {
  const guide = new OutlinePage(page, origin);
  const library = new DiscoveryPage(page, origin);
  const editor = new PlanEditor(page, origin);
  const plans = new RemovalPage(page, origin);
  const exercise = new ExercisePage(page, origin);
  const player = new PlayerPanel(guide);
  async function visit(path, ready = guide.title) {
    await guide.open(origin + path);
    await ready.waitFor();
    await inspect(path);
  }
  await visit('/');
  await visit('/plans', plans.empty);
  await library.interrupt();
  await visit('/explore', library.recovery.retry);
  await library.recovery.restore();
  await library.links.first().waitFor();
  await inspect('results');
  await library.search('absent');
  await library.empty.waitFor();
  await inspect('empty search');
  await visit('/guides');
  await visit('/guides/signals', guide.start);
  await guide.start.click();
  await guide.complete.waitFor();
  await inspect('guided article');
  await guide.complete.click();
  await guide.next.waitFor();
  await inspect('guided progress');
  await visit('/lesson/missing');
  await visit('/lesson/focus', player.play);
  await player.block('transcript.json');
  await player.transcript.click();
  const retryText = guide.main.getByRole('button', { name: 'Retry transcript' });
  await retryText.waitFor();
  await inspect('transcript error');
  await player.restore('transcript.json');
  await retryText.click();
  await player.paragraphs.first().waitFor();
  await inspect('transcript');
  await player.block('mp4');
  await player.play.click();
  await player.retry.waitFor();
  await inspect('player error');
  await player.restore('mp4');
  await player.retry.click();
  await page.waitForFunction(() => document.querySelector('video').readyState >= 2);
  await player.pause.click();
  await player.play.waitFor();
  await inspect('recovered playback');
  await player.block('vtt');
  await guide.open(origin + '/lesson/pause');
  await player.captions.click();
  const retryCaptions = guide.main.getByRole('button', { name: 'Retry captions' });
  await retryCaptions.waitFor();
  await inspect('caption error');
  await player.restore('vtt');
  await retryCaptions.click();
  await player.restored.waitFor();
  await inspect('restored captions');
  await visit('/plans#goal', editor.goal);
  await editor.save();
  await inspect('invalid');
  await editor.abortOnce();
  await editor.enter('Observe'.repeat(28));
  await editor.select();
  await editor.save();
  await editor.recovery.retry.waitFor();
  await inspect('save failed');
  await editor.recovery.restore();
  await plans.toggle(0, /Body scan/);
  await plans.completed.waitFor();
  await inspect('complete');
  await plans.request();
  await inspect('delete');
  await plans.confirmation.escape();
  await plans.list();
  await plans.clear.click();
  await inspect('clear');
  await plans.confirmation.escape();
  await plans.openPlan(0);
  await plans.edit(0);
  await inspect('edit');
  await editor.cancel();
  const [record] = await editor.plans();
  await visit('/plans#plan-' + record.id, plans.exit);
  await visit('/', page.locator('#resume'));
  await visit('/exercise/body-scan?release=v1', exercise.finish);
  await exercise.complete();
  await inspect('practice complete');
  await exercise.addToPlan();
  await new AddDialog(page, origin).destination(/Already added/).waitFor();
  await inspect('add');
  await plans.confirmation.escape();
  await records(page, [{ id: crypto.randomUUID(), items: [null] }]);
  await plans.visit();
  await plans.requestDiscard();
  await inspect('discard');
  const health = await rehearsal(page);
  try {
    await guide.open(health.url);
    await inspect('health');
    for (let i = 0; i < 3; i++) await health.minute(['/catalog.json']);
    await page.reload();
    await inspect('incident');
    await health.minute();
    await health.minute();
    await page.reload();
    await inspect('resolved');
    health.interrupt(true);
    await page.reload();
    await inspect('health error');
  } finally { health.close(); }
  const job = await packet(info);
  try {
    job.prepare();
    const publisher = new PublisherPage(page);
    await publisher.authenticate(job.url, job.reader);
    await publisher.open(job.url);
    await inspect('restricted');
    await publisher.authenticate(job.url, job.maintainer);
    await publisher.open(job.url);
    await publisher.approve.waitFor();
    await inspect('publisher');
  } finally { job.server.close(); }
  const article = await preview();
  try {
    await guide.open(article.origin);
    await inspect('illustration');
    await guide.open(article.origin + '/credits');
    await inspect('credits');
  } finally { article.server.close(); }
}

export class AccessView {
  constructor(page) {
    this.page = page;
    this.navigation = page.getByRole('navigation', { name: 'Primary' });
    this.missingAlternatives = page.locator('img:not([alt]), svg:not([aria-hidden=true]):not([aria-label])');
    this.namedControls = page.locator('a[href]:visible, button:visible, textarea:visible, input:visible, progress:visible');
    this.wideActions = page.getByRole('main').locator('a.primary:visible, a.outline:visible');
    this.refresh = page.locator('meta[http-equiv=refresh]');
    this.alert = page.getByRole('alert');
    this.badge = page.locator('[data-state]');
    this.controls = page.locator('dialog[open] button:enabled, body:not(:has(dialog[open])) :is(button:enabled,a[href],textarea,input:enabled,summary):not(.skip)');
    this.video = page.locator('video');
    this.seek = page.getByRole('slider', { name: 'Seek' });
    this.seekSlot = this.seek.locator('..');
    this.linkButtons = page.getByRole('main').locator('a:is(.primary, .outline, .quiet, .lesson-credits):visible');
    this.guideCard = page.locator('.guide-card').first();
    this.guideLink = this.guideCard.getByRole('link', { name: /^View outline/ });
    this.lessonCard = page.locator('.grid a.card').first();
    this.lessonCardTitle = this.lessonCard.getByRole('heading');
  }
  // Read the painted edge of a native box against the surface beside it.
  async edgeContrast(target) {
    const { x, y, width, height } = await target.boundingBox();
    const shot = await this.page.screenshot({ clip: { x: x - 4, y: y + height / 2, width: width / 2, height: 1 } });
    return this.page.evaluate(async bytes => {
      const picture = await createImageBitmap(new Blob([Uint8Array.fromBase64(bytes)], { type: 'image/png' }));
      const context = new OffscreenCanvas(picture.width, 1).getContext('2d');
      context.drawImage(picture, 0, 0);
      const { data } = context.getImageData(0, 0, picture.width, 1);
      const levels = Array.from({ length: picture.width }, (_, i) => [0.2126, 0.7152, 0.0722].reduce((sum, weight, c) => {
        const s = data[i * 4 + c] / 255;
        return sum + weight * (s <= .04045 ? s / 12.92 : ((s + .055) / 1.055) ** 2.4);
      }, .05));
      return Math.max(...levels.map(level => Math.max(level / levels[0], levels[0] / level)));
    }, shot.toString('base64'));
  }
  focusControl(target) { return target.focus(); }
  hoverControl(target) { return target.hover(); }
  // Hold the pointer down, read the painted shadow, then let go elsewhere so nothing opens.
  // Read the resting colors of the first match.
  async paint(selector) {
    return this.page.locator(selector).first().evaluate(el => {
      const { backgroundColor: background, color } = getComputedStyle(el);
      return { background, color };
    });
  }
  async artFills() {
    return this.page.locator('main .art').first().evaluate(art =>
      [...new Set([...art.querySelectorAll('[fill]')].map(el => getComputedStyle(el).fill))]);
  }
  async pressedShadow(target) {
    await target.scrollIntoViewIfNeeded();
    await target.hover();
    await this.page.mouse.down();
    const shadow = await target.evaluate(el => getComputedStyle(el).boxShadow);
    await target.evaluate(() => addEventListener('click', event => event.preventDefault(), { once: true, capture: true }));
    await this.page.mouse.up();
    return shadow;
  }
  // Drag along the seek slider and read its place at every stop.
  async dragSeek(stops = 7) {
    await this.seek.scrollIntoViewIfNeeded();
    const box = await this.seek.boundingBox();
    const places = [];
    await this.page.mouse.move(box.x + 30, box.y + box.height / 2);
    await this.page.mouse.down();
    for (let stop = 0; stop < stops; stop++) {
      await this.page.mouse.move(box.x + 30 + stop * 7, box.y + box.height / 2);
      places.push(await this.seek.evaluate(input => input.valueAsNumber));
    }
    await this.page.mouse.up();
    return places;
  }
  // The width of the focus ring an element draws, or 0 when it draws none.
  ring(target) {
    return target.evaluate(el => {
      const { outlineStyle, outlineWidth } = getComputedStyle(el);
      return outlineStyle === 'none' ? 0 : parseFloat(outlineWidth);
    });
  }
  async activate(target, action, touch) {
    if (touch) await target.tap();
    else await target.click();
    if (action === 'type') await target.fill('Observe a pause');
  }
  press(key) { return this.page.keyboard.press(key); }
  type(text) { return this.page.keyboard.type(text); }
  visit(url) { return this.page.goto(url); }
}
