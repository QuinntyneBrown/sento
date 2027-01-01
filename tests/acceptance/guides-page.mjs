// Acceptance Test — Guided learning controls
// Traces to: L2-008, L2-009
// Description: Follow visible plan links and interrupt a local progress transaction.
import { AppShell } from './app-shell.mjs';

export class GuidesPage extends AppShell {
  constructor(page, origin, retryLabel = /^(?:Retry|Retry step|Try again)$/) { super(page, origin, retryLabel); }
  cards = this.main.locator('.guide-card');
  placeholders = this.main.getByRole('status').locator('.skeleton');
  kicker = this.main.locator('.tag').first();
  loading = this.main.getByRole('status');
  landscapes = this.cards.locator('svg.art');
  browse() { return this.open(this.origin + '/guides'); }
  choose(title) { return this.main.getByRole('link', { name: title }).click(); }
  browseLessons() { return this.choose('Explore lessons'); }
  emptyGuideIndex() {
    return this.page.route('**/catalog.json', async route => {
      const response = await route.fetch();
      const json = await response.json();
      json.guides = [];
      await route.fulfill({ response, json });
    });
  }
}

export class OutlinePage extends GuidesPage {
  startPlan() { return this.start.click(); }
  markComplete() { return this.complete.click(); }
  advance() { return this.next.click(); }
  showOutline() { return this.outline.click(); }
  resumePlan() { return this.resume.click(); }
  undoStep() { return this.uncheck.click(); }
  completedLink = this.main.getByText('View completed plan');
  completedTitle = this.main.getByRole('status').getByText('Plan complete. Revisit any step or build your own practice.', { exact: true });
  retryStep() { return this.recovery.retry.click(); }
  explanation = this.main.getByText('Saved in this browser only');
  rows = this.main.getByRole('listitem');
  stepNames = this.rows.locator('.quiet');
  uncheck = this.main.getByRole('button', { name: 'Uncheck this step' });
  reviews = this.main.getByRole('link', { name: /^Review ·/ });
  resume = this.main.getByRole('link', { name: /^Resume ·/ });
  async finish(titles) {
    await this.visit();
    await this.start.click();
    for (const title of titles.slice(1)) {
      await this.complete.click();
      await this.choose('Next · ' + title);
    }
    await this.complete.click();
    await this.choose('View completed plan');
  }
  complete = this.main.getByRole('button', { name: 'Mark complete' });
  next = this.main.getByRole('link', { name: /^Next ·/ });
  count = this.main.locator('[data-count]');
  twice(button) { return button.evaluate(el => { el.click(); el.click(); }); }
  start = this.main.getByRole('button', { name: /^Start/ });
  outline = this.main.getByRole('link', { name: 'Back to outline', exact: true });
  visit(id = 'signals') { return this.open(this.origin + '/guides/' + id); }
  revisit() { return this.page.reload({ waitUntil: 'commit' }); }
  deny() {
    return this.page.evaluate(() => {
      const transaction = IDBDatabase.prototype.transaction;
      IDBDatabase.prototype.transaction = function (store, mode, ...rest) {
        if (store === 'guided' && mode === 'readwrite') {
          IDBDatabase.prototype.transaction = transaction;
          throw new DOMException('Denied', 'SecurityError');
        }
        return transaction.call(this, store, mode, ...rest);
      };
    });
  }
  // Swap one saved step ID for another in every started plan.
  rename(from, to) {
    return this.page.evaluate(([from, to]) => new Promise((resolve, reject) => {
      const open = indexedDB.open('sento');
      open.onerror = () => reject(open.error);
      open.onsuccess = () => {
        const tx = open.result.transaction('guided', 'readwrite');
        tx.objectStore('guided').openCursor().onsuccess = ({ target: { result } }) => {
          if (!result) return;
          result.update(result.value.map(id => id === from ? to : id));
          result.continue();
        };
        tx.oncomplete = () => resolve(open.result.close());
        tx.onabort = () => reject(tx.error);
      };
    }), [from, to]);
  }
  interrupt() {
    return this.page.evaluate(() => {
      const put = IDBObjectStore.prototype.put;
      IDBObjectStore.prototype.put = function (...args) {
        const request = put.apply(this, args);
        if (this.name === 'guided') {
          IDBObjectStore.prototype.put = put;
          request.addEventListener('success', () => this.transaction.abort());
        }
        return request;
      };
    });
  }
  breakOnce(change) {
    return this.page.route('**/catalog.json', async route => {
      const response = await route.fetch();
      const json = await response.json();
      if (json.guides) change(json.guides);
      await route.fulfill({ response, json });
    }, { times: 1 });
  }
}
