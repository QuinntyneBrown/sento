import { AppShell } from './app-shell.mjs';

export class DiscoveryPage extends AppShell {
  constructor(page, origin) {
    super(page, origin);
    this.titles = this.main.getByRole('heading', { level: 3 });
    this.count = this.main.getByRole('status');
  }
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
