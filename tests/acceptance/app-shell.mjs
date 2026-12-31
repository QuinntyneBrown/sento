export class AppShell {
  constructor(page, origin, retryLabel = 'Try again') {
    this.page = page;
    this.origin = origin;
    this.main = page.getByRole('main');
    this.title = this.main.getByRole('heading', { level: 1 });
    this.recovery = new RecoveryPanel(this.main, retryLabel);
  }
  open(url) { return this.page.goto(url); }
  fits() { return this.page.evaluate(() => document.documentElement.scrollWidth <= innerWidth); }
}

class RecoveryPanel {
  constructor(main, retryLabel) {
    this.message = main.getByRole('alert');
    this.replacement = main.getByRole('link', { name: 'Use approved resize' });
    this.clear = main.getByRole('button', { name: 'Clear all' });
    this.retry = main.getByRole('button', { name: retryLabel });
  }
  replace() { return this.replacement.click(); }
  restore() { return this.retry.click(); }
}
