import { LessonPage } from './release-pages.mjs';
import { AppShell } from './app-shell.mjs';

export class DiscoveryPage extends AppShell {
  constructor(page, origin) {
    super(page, origin);
    this.titles = this.main.getByRole('heading', { level: 3 });
    this.count = this.main.getByRole('status');
  }
  card(title) { return new Card(this, title); }
  open() { return this.page.goto(this.origin + '/explore'); }
  select(name) { return this.main.getByRole('button', { name, exact: true }).click(); }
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
    this.details = this.link.locator('small');
  }

  async open() {
    const { page, origin } = this.library;
    if (page.viewportSize().width === 390) await this.link.tap();
    else await this.link.press('Enter');
    return new LessonPage(page, origin);
  }
}
