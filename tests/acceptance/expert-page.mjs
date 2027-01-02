// Acceptance Test — Expert library controls
// Traces to: L2-026.3, L2-026.4, L2-026.5, L2-026.6
// Description: Locate the watch view and library filters. YouTube is replaced at the network so runs stay offline.
import { AppShell } from './app-shell.mjs';

export class ExpertPage extends AppShell {
  requests = [];
  constructor(page, origin) {
    super(page, origin);
    this.frame = this.main.locator('iframe');
    this.youtube = this.main.getByRole('link', { name: 'Watch on YouTube' });
    this.practice = this.main.getByRole('link', { name: /^Try / });
    this.sources = this.main.getByRole('region', { name: 'Sources' });
    this.alert = this.main.getByRole('alert');
    this.retry = this.main.getByRole('button', { name: 'Try again' });
    this.cards = this.main.locator('.grid > a');
    this.count = this.main.getByRole('status');
    this.expert = this.main.getByRole('combobox', { name: 'Expert' });
    this.clear = this.main.getByRole('button', { name: 'Clear all', exact: true });
    this.outlines = this.main.getByRole('link', { name: /^View outline/ });
    this.steps = this.main.locator('.steps > li');
    this.sourceLinks = this.sources.getByRole('link');
    this.firstCard = this.cards.first();
    this.startingCards = this.main.locator(':scope > .grid > a');
    this.choices = this.main.getByRole('checkbox');
    this.startingLabels = this.startingCards.locator('.tag');
    this.firstGuide = this.main.locator('.guide-card').first();
    this.heading = this.main.getByRole('heading', { level: 1 });
    this.refresh = this.main.getByRole('button', { name: 'Refresh results' });
    this.stage = this.main.locator('.watch-stage');
    this.start = this.main.getByRole('button', { name: /^Play video/ });
  }
  async stub() {
    await this.page.route('https://www.youtube-nocookie.com/**', route => {
      this.requests.push(route.request().url());
      return route.fulfill({ contentType: 'text/html', body: '<!doctype html><title>Player</title><button>Play</button>' });
    });
    await this.page.route('https://i.ytimg.com/**', route => route.fulfill({ contentType: 'image/svg+xml',
      body: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 16 9"><path d="M0 0h16v9H0z"/></svg>' }));
  }
  openLesson(id) { return this.open(this.origin + '/lesson/' + id); }
  openLearnCard() { return this.startingCards.nth(1).click(); }
  openHome() { return this.open(this.origin + '/'); }
  openLibrary(search = '') { return this.open(this.origin + '/explore' + search); }
  // Each step or saved exercise: whether its last part sits beside the name, and where the name starts.
  lines() {
    return this.main.locator('.line.between').evaluateAll(lines => lines.map(line => {
      // A finished step starts with a hidden tick.
      const title = line.querySelector('label, .quiet');
      const [name, end] = [title, line.lastElementChild].map(part => part.getBoundingClientRect());
      const row = line.getBoundingClientRect();
      return { name: line.textContent, beside: end.left >= name.right && end.top < name.bottom && end.bottom > name.top,
        atEnd: Math.abs(end.right - row.right) < 1, inside: name.left >= row.left, align: getComputedStyle(title).textAlign };
    }));
  }
  // Exercises in the plan editor whose name falls below its checkbox.
  droppedChoices() {
    return this.main.locator('label.line').evaluateAll(labels => labels.filter(label => {
      const name = document.createRange();
      name.selectNodeContents(label);
      name.setStartAfter(label.querySelector('input'));
      return name.getBoundingClientRect().left < label.querySelector('input').getBoundingClientRect().right;
    }).map(label => label.textContent));
  }
  openEditor() { return this.open(this.origin + '/plans#goal'); }
  cardPlaces() {
    return this.main.locator('.guide-card').evaluateAll(cards => cards.map(card => {
      const { top, bottom } = card.getBoundingClientRect();
      return { top, bottom, link: card.querySelector('a').getBoundingClientRect().top };
    }));
  }
  async savePlan(exercise, release) {
    await this.open(this.origin + `/plans?release=${release}&exercise=${exercise}`);
    await this.main.getByRole('textbox').fill('Answer calmly');
    await this.main.getByRole('button', { name: 'Save plan' }).click();
    await this.main.getByText('Plan saved in this browser.').waitFor();
    if (!await this.main.locator('.line.between').count()) await this.main.getByRole('button', { name: 'Open plan 1' }).click();
    await this.main.getByRole('link', { name: /^Review / }).waitFor();
  }
  async startPlan() {
    await this.main.getByRole('button', { name: /^Start/ }).click();
    await this.main.getByRole('button', { name: 'Mark complete' }).click();
    await this.main.getByRole('link', { name: 'Back to outline' }).click();
    await this.steps.first().waitFor();
  }
  sourceLink(index) { return this.sourceLinks.nth(index); }
  firstTitle() { return this.firstCard.getByRole('heading').textContent(); }
  openFirst() { return this.firstCard.click(); }
  goBack() { return this.page.goBack(); }
  clearAll() { return this.clear.click(); }
  tryAgain() { return this.retry.click(); }
  tryPractice() { return this.practice.click(); }
  openGuides(id = '') { return this.open(this.origin + '/guides' + (id && '/' + id)); }
  play() { return this.start.click(); }
  async playByKeyboard() {
    await this.start.focus();
    await this.start.press('Enter');
  }
  async returnToPlayer() {
    await this.youtube.focus();
    await this.frame.focus();
  }
  // The ring around the player while focus is in it.
  ring() { return this.stage.evaluate(element => getComputedStyle(element).outlineStyle); }
  // The ring Safari and Firefox draw. Their :focus-within doesn't match around a focused frame, so leave those rules out.
  ringWithoutFocusWithin() {
    return this.stage.evaluate(element => {
      for (const sheet of document.styleSheets) {
        for (let index = sheet.cssRules.length - 1; index >= 0; index--) {
          if (sheet.cssRules[index].selectorText?.includes('.watch-stage') &&
            sheet.cssRules[index].selectorText.includes(':focus-within')) sheet.deleteRule(index);
        }
      }
      return getComputedStyle(element).outlineStyle;
    });
  }
  leavePlayer() { return this.youtube.focus(); }
  // Hold each catalogue request until the returned function fails it.
  async holdCatalog() {
    let fail;
    const held = new Promise(resolve => { fail = resolve; });
    await this.page.route('**/catalog.json', async route => { await held; await route.abort(); });
    return fail;
  }
  releaseCatalog() { return this.page.unroute('**/catalog.json'); }
  async refreshResults() {
    await this.refresh.focus();
    await this.refresh.press('Enter');
  }
  // The title, search, topics, formats, expert menu and message, top to bottom.
  places() {
    return this.main.evaluate(main => ['h1', 'form', '[aria-label=Topics]', '[aria-label=Formats]', 'select', '#failure .warn']
      .map(selector => {
        const { left, right, top, bottom } = main.querySelector(selector).getBoundingClientRect();
        return { selector, left, right, top, bottom };
      }));
  }
  jumpTo(heading) { return this.main.getByRole('button', { name: new RegExp('^Watch .*' + heading.replace(/[^\w ]/g, '.')) }).click(); }
  format(name) { return this.main.getByRole('group', { name: 'Formats' }).getByRole('button', { name, exact: true }); }
  chooseFormat(name) { return this.format(name).click(); }
  chooseExpert(name) { return this.expert.selectOption(name); }
  async search(text) {
    const input = this.main.getByRole('searchbox');
    await input.fill(text);
    await input.press('Enter');
  }
}
