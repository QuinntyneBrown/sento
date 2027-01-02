import { LessonPage } from './release-pages.mjs';
import { AppShell } from './app-shell.mjs';

export class DiscoveryPage extends AppShell {
  nextPage() { return this.next.click(); }
  previousPage() { return this.previous.click(); }
  retrySearch() { return this.main.getByRole('button', { name: 'Retry search' }).click(); }
  // The control stays out of the approved layout until it is reached.
  refreshOpacity() { return this.refresh.evaluate(button => getComputedStyle(button).opacity); }
  async tabToRefresh() {
    await this.main.getByRole('button', { name: 'Reflection', exact: true }).focus();
    await this.page.keyboard.press('Tab');
  }
  // Where Refresh sits against the page, Clear all and whatever is drawn over it.
  refreshPlace() {
    return this.refresh.evaluate(button => {
      const at = button.getBoundingClientRect();
      const clear = document.querySelector('#clear').getBoundingClientRect();
      const top = document.elementFromPoint(at.left + at.width / 2, at.top + at.height / 2);
      const words = document.createRange();
      words.selectNodeContents(document.querySelector('.results h2'));
      return {
        inside: at.left >= 0 && at.right <= innerWidth,
        clear: at.right <= clear.left || at.left >= clear.right || at.bottom <= clear.top || at.top >= clear.bottom,
        covered: !button.contains(top),
        overCount: [...words.getClientRects()].some(line =>
          line.left < at.right && line.right > at.left && line.top < at.bottom && line.bottom > at.top),
        beside: Math.abs(at.top - clear.top) < 1 && at.right < clear.left,
        overCards: at.bottom > document.querySelector('.grid a').getBoundingClientRect().top,
      };
    });
  }
  // The space above and below a card's title, between its topic and its footer.
  titleSpace(name) {
    return this.page.locator('.grid .card').filter({ hasText: name }).evaluate(card => {
      const [tag, title, footer] = ['.tag', 'h3', '.row'].map(part => card.querySelector(part).getBoundingClientRect());
      return [title.top - tag.bottom, footer.top - title.bottom];
    });
  }
  // How far Clear all sits from the start of its line.
  clearOffset() {
    return this.clear.evaluate(button => {
      const [at, line] = [button, button.closest('.results')].map(part => part.getBoundingClientRect());
      return [at.left - line.left, at.top - line.top].map(Math.round);
    });
  }
  // Where Clear all sits on the page.
  clearPlace() {
    return this.page.locator('#clear').evaluate(button => {
      const at = button.getBoundingClientRect();
      return [at.left + scrollX, at.top + scrollY].map(Math.round);
    });
  }
  async leaveResults() {
    await this.title.focus();
    await this.page.mouse.move(0, 0);
  }
  async pointAtClear() {
    await this.title.focus();
    await this.clear.hover();
  }
  pressRefresh() { return this.refresh.press('Enter'); }
  refreshResults() { return this.refresh.click(); }
  formItems = this.main.locator('form > *');
  // Space between the empty result and the end of the page's content.
  async spaceAfterEmpty() {
    return this.emptyPanel.evaluate(panel => {
      const main = panel.closest('main');
      return main.getBoundingClientRect().bottom - parseFloat(getComputedStyle(main).paddingBottom)
        - panel.getBoundingClientRect().bottom;
    });
  }
  constructor(page, origin) {
    super(page, origin);
    this.titles = this.main.getByRole('heading', { level: 3 });
    this.input = this.main.getByRole('searchbox', { name: 'Search by title or topic' });
    this.empty = this.main.getByRole('heading', { name: 'No lessons found' });
    this.emptyPanel = this.main.locator('#empty');
    this.links = this.main.getByRole('link').filter({ visible: true });
    this.count = this.main.getByRole('status');
  }
  clear = this.main.getByRole('button', { name: 'Clear all', exact: true });
  refresh = this.main.getByRole("button", { name: "Refresh results" });
  interrupt() { return this.page.route("**/catalog.json", route => route.abort(), { times: 1 }); }
  placeholders = this.main.locator('.library-loading .skeleton');
  async holdCatalogue() {
    const pending = Promise.withResolvers();
    await this.page.route('**/catalog.json', async route => {
      await pending.promise;
      await route.continue();
    }, { times: 1 });
    return pending.resolve;
  }

  back() { return this.page.goBack(); }
  forward() { return this.page.goForward(); }
  next = this.main.getByRole('button', { name: /^Next / });
  previous = this.main.getByRole('button', { name: /^Previous / });
  card(title) { return new Card(this, title); }
  open() { return this.page.goto(this.origin + '/explore'); }
  select(name) { return this.topic(name).click(); }
  targets() {
    return this.links.evaluateAll(links => links.map(link => link.getAttribute('href')));
  }
  topic(name) { return this.main.getByRole('button', { name, exact: true }); }
  async search(query) {
    await this.input.fill(query);
    if (this.page.viewportSize().width === 390) {
      await this.main.getByRole('button', { name: 'Search', exact: true }).tap();
    } else {
      await this.input.press('Enter');
    }
  }
  observeCounts() {
    return this.count.evaluate(node => {
      window.counts = [];
      new MutationObserver(records => {
        for (const record of records) window.counts.push(record.target.textContent);
      }).observe(node, { childList: true, characterData: true, subtree: true });
    });
  }
  counts() { return this.page.evaluate(() => window.counts); }
  replaceOnce(change) {
    return this.page.route('**/catalog.json', async route => {
      const response = await route.fetch();
      const data = await response.json();
      change(data);
      await route.fulfill({ response, json: data });
    }, { times: 1 });
  }
}

class Card {
  constructor(library, title) {
    this.library = library;
    this.link = library.main.getByRole('link').filter({
      has: library.page.getByRole('heading', { name: title, exact: true }),
    });
    this.topics = this.link.locator('.tag');
    this.details = this.link.locator('.between');
  }

  async open() {
    const { page, origin } = this.library;
    if (page.viewportSize().width === 390) await this.link.tap();
    else await this.link.press('Enter');
    return new LessonPage(page, origin);
  }
}
