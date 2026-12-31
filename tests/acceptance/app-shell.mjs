export class AppShell {
  constructor(page, origin) {
    this.page = page;
    this.origin = origin;
    this.main = page.getByRole('main');
    this.title = this.main.getByRole('heading', { level: 1 });
    this.recovery = new RecoveryPanel(this.main);
  }
  open(url) { return this.page.goto(url); }
  fits() { return this.page.evaluate(() => document.documentElement.scrollWidth <= innerWidth); }
}

class RecoveryPanel {
  constructor(main) {
    this.message = main.getByRole('alert');
    this.replacement = main.getByRole('link', { name: 'Use approved resize' });
    this.retry = main.getByRole('button', { name: 'Try again' });
  }
  replace() { return this.replacement.click(); }
  restore() { return this.retry.click(); }
}
