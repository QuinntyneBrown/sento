export class MockPage {
  constructor(page, origin) {
    this.page = page;
    this.errors = [];
    page.on('pageerror', error => this.errors.push(error.message));
    this.next = page.locator('main button.primary').first();
    this.origin = origin;
    this.dialog = page.getByRole('dialog');
    this.alert = page.getByRole('alert');
    this.status = page.getByRole('status');
    this.goal = page.getByLabel('Your goal');
    this.search = page.getByRole('searchbox');
    this.title = page.getByRole('heading', { level: 1 });
  }
  open(path) { return this.page.goto(this.origin + '/mocks/' + path + '.html?chrome=0'); }
  button(name) { return this.page.getByRole('button', { name, exact: true }); }
  activate(name, index = 0) { return this.button(name).nth(index).press('Enter'); }
  continueGuide() { return this.next.press('Enter'); }
  resize(width, height) { return this.page.setViewportSize({width,height}); }
  focusRing() {
    return this.page.evaluate(() => getComputedStyle(document.activeElement).outlineStyle);
  }
  key(key) { return this.page.keyboard.press(key); }
  async find(query) {
    await this.search.fill(query);
    await this.search.press('Enter');
  }
  async correct() {
    await this.goal.fill('Pause before replying');
    await this.page.getByLabel(/Body scan/).check();
    await this.activate('Save plan');
  }
  async inspect(path, width, height, theme) {
    await this.resize(width,height);
    await this.page.goto(this.origin + '/mocks/' + path + '?chrome=0&theme=' + theme);
    await this.page.evaluate(() => document.fonts.ready);
    return this.layout();
  }
  async layout() {
    return this.page.evaluate(() => ({
      small: [...document.querySelectorAll('.sento :is(input,button,summary)')].filter(el => {
        const box = el.getBoundingClientRect();
        return box.width && (box.width < 24 || box.height < 24);
      }).map(el => el.outerHTML.slice(0,100)),
      fits: document.documentElement.scrollWidth <= innerWidth,
      theme: document.documentElement.dataset.theme,
      focus: document.activeElement.closest('dialog') !== null
    }));
  }
}
