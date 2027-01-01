// Acceptance Test — Shared page and recovery controls
// Traces to: L2-021.1, L2-021.2
// Description: Activate a retry twice in the same turn and inspect the pending state.
export class AppShell {
  constructor(page, origin, retryLabel = 'Try again') {
    this.page = page;
    this.origin = origin;
    this.header = page.getByRole('banner');
    this.nav = this.header.getByRole('navigation', { name: 'Primary' });
    this.navLinks = this.nav.getByRole('link');
    this.currentSection = this.nav.locator('[aria-current]');
    this.skip = page.getByRole('link', { name: 'Skip to content' });
    this.main = page.getByRole('main');
    this.title = this.main.getByRole('heading', { level: 1 });
    this.recovery = new RecoveryPanel(this.main, retryLabel);
  }
  open(url) { return this.page.goto(url); }
  // A modal dialog hides the navigation from assistive technology, so include hidden links.
  section(name) { return this.page.locator('header nav a', { hasText: name }); }
  holdFormNavigation() {
    return this.page.evaluate(() => {
      document.addEventListener('submit', event => event.preventDefault(), { once: true });
    });
  }
  headerColors() {
    return this.header.evaluate(header => ({
      header: getComputedStyle(header).backgroundColor,
      page: getComputedStyle(document.body).backgroundColor,
    }));
  }
  async skipToContent() {
    await this.skip.focus();
    await this.skip.click();
  }
  enlargeText(percent = 200) { return this.page.evaluate(size => { document.documentElement.style.fontSize = size + '%'; }, percent); }
  // Where the content would sit with the page at its top.
  contentPlace() { return this.main.evaluate(main => Math.round(main.getBoundingClientRect().top + window.scrollY)); }
  async headerHeight() { return (await this.header.boundingBox()).height; }
  // Where the content sits in the window, whichever element holds the scroll position.
  contentTop() { return this.main.evaluate(main => main.getBoundingClientRect().top); }
  scrollDown(distance) { return this.page.evaluate(top => window.scrollTo(0, top), distance); }
  // Jump from the top to each place down the page and list those where the page then moves on its own.
  movedScrolls() {
    return this.page.evaluate(async () => {
      const settle = async () => { for (let i = 0; i < 4; i++) await new Promise(requestAnimationFrame); };
      const moved = [];
      for (let top = 120; top < document.documentElement.scrollHeight - innerHeight; top += 30) {
        window.scrollTo({ top: 0, behavior: 'instant' });
        await settle();
        window.scrollTo({ top, behavior: 'instant' });
        const place = window.scrollY;
        await settle();
        if (window.scrollY !== place) moved.push([place, window.scrollY]);
      }
      return moved;
    });
  }
  // An open dialog hands the scroll position to the body. Let that settle, then scroll the body alone.
  returnToTop() {
    return this.page.evaluate(async () => {
      await new Promise(done => requestAnimationFrame(() => requestAnimationFrame(done)));
      document.body.scrollTop = 0;
    });
  }
  async wheel(distance) {
    await this.page.mouse.move(5, 200);
    await this.page.mouse.wheel(0, distance);
    await this.page.evaluate(() => new Promise(done => requestAnimationFrame(() => requestAnimationFrame(done))));
  }
  // True when an open dialog looks the same after the browser lays the whole page out again.
  async settled(dialog) {
    const before = await dialog.screenshot({ animations: 'disabled' });
    await this.page.evaluate(async () => {
      // The page shows through the dialog's corners, and zooming can move it.
      const place = document.body.scrollTop;
      for (const zoom of ['1.5', '']) {
        document.documentElement.style.zoom = zoom;
        await new Promise(done => requestAnimationFrame(() => requestAnimationFrame(done)));
      }
      document.body.scrollTop = place;
    });
    return before.equals(await dialog.screenshot({ animations: 'disabled' }));
  }
  myPlans() { return this.page.getByRole('banner').getByRole('link', { name: 'My plans' }).click(); }
  fits() { return this.page.evaluate(() => document.documentElement.scrollWidth <= innerWidth); }
}

class RecoveryPanel {
  clearSearch() { return this.clear.click(); }
  constructor(main, retryLabel) {
    this.message = main.getByRole('alert');
    this.returnLink = main.getByRole('link', { name: 'Return to my plans' });
    this.replacement = main.getByRole('link', { name: 'Use approved resize' });
    this.clear = main.getByRole('button', { name: 'Clear all' });
    this.retry = main.getByRole('button', { name: retryLabel });
  }
  // True when the icon sits above its message instead of beside it. Some alerts have no icon.
  stacked() {
    return this.message.evaluate(alert => {
      const symbol = alert.querySelector(':scope > svg');
      return !!symbol && symbol.getBoundingClientRect().bottom <= alert.querySelector('strong').getBoundingClientRect().top;
    });
  }
  returnToPlans() { return this.returnLink.click(); }
  replace() { return this.replacement.click(); }
  retryTwice() {
    return this.retry.evaluate(button => {
      const alert = document.querySelector('main [role=alert]:not([hidden])');
      button.click();
      button.click();
      return { visible: alert.checkVisibility(), disabled: button.disabled };
    });
  }
  restore() { return this.retry.click(); }
}
