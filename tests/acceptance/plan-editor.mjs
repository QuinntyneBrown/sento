import { ConfirmDialog } from './deletion-peer.mjs';
import { AppShell } from './app-shell.mjs';

export class PlanEditor extends AppShell {
  noticeTexts() {
    return this.notice.locator('strong').evaluate(title =>
      [...title.childNodes].filter(part => part.nodeType === Node.TEXT_NODE).map(part => part.data));
  }
  followError() { return this.goalError.click(); }
  constructor(page, origin, guided = false) {
    super(page, origin, /^(?:Retry save|Try again)$/);
    this.path = guided ? '/guides/signals' : '/plans#goal';
    this.start = this.main.getByRole('link', { name: 'Create personal plan' });
    this.goal = this.main.getByRole('textbox', { name: /Your goal/ });
    this.exercise = this.main.locator('form').getByRole('checkbox', { name: /Body scan/ });
    this.submit = this.main.getByRole('button', { name: guided ? /^Start/ : /^(?:Save plan|Retry save)$/ });
    this.exit = this.main.getByRole('article').getByRole('link', { name: 'My plans' });
    this.notice = this.main.locator('.notice:has(~ * button, ~ button)');
    this.selected = this.main.locator('form').getByRole('checkbox', { checked: true });
    this.result = this.main.locator('#result');
    this.form = this.main.locator('form');
    this.formAlert = this.form.getByRole('alert');
    this.formStatus = this.form.getByRole('status');
    this.cancelButton = this.form.getByRole('button', { name: 'Cancel' });
    this.goalError = this.form.getByRole('link', { name: 'Enter a goal.' });
  }
  // Leave the current plan before opening another draft.
  async open() {
    await super.open('about:blank');
    return super.open(this.origin + this.path);
  }
  async begin() {
    await this.goal.or(this.start).or(this.exit).filter({ visible: true }).first().waitFor();
    if (await this.exit.isVisible()) await this.exit.click();
    await this.goal.or(this.start).filter({ visible: true }).first().waitFor();
    if (await this.start.isVisible()) await this.start.click();
    await this.goal.waitFor();
  }
  async enter(value) {
    await this.begin();
    await this.goal.fill(value);
  }
  // The text's start relative to its checkbox.
  labelOffset(name) {
    return this.choice(name).evaluate(box => {
      const text = document.createRange();
      text.selectNodeContents(box.labels[0]);
      text.setStartAfter(box);
      const [line] = text.getClientRects(), mark = box.getBoundingClientRect();
      return { below: line.top - mark.bottom, lines: text.getClientRects().length };
    });
  }
  choice(name) { return this.form.getByRole('checkbox', { name }); }
  remove(name) { return this.choice(name).uncheck(); }
  add(name) { return this.choice(name).check(); }
  cancel() { return this.form.getByRole('button', { name: 'Cancel' }).click(); }
  saveChanges() { return this.form.getByRole('button', { name: 'Save changes' }).click(); }
  select() { return this.exercise.check(); }
  selectAnother() { return this.main.locator('form').getByRole('checkbox', { name: /Switch seats/ }).check(); }
  async create(goal) {
    await this.enter(goal);
    await this.select();
    await this.form.getByRole('checkbox', { name: /Compare two moments/ }).check();
    await this.form.getByRole('checkbox', { name: /Take one breath/ }).check();
    await this.save();
    await this.main.getByRole('article').getByRole('heading', { name: goal, exact: true }).waitFor();
  }
  async reselect() { await this.exercise.uncheck(); await this.select(); }
  save() { return this.submit.click(); }
  twice() {
    return this.form.evaluate(form => {
      form.requestSubmit();
      form.requestSubmit();
    });
  }
  plans() {
    return this.page.evaluate(async () => {
      if (!(await indexedDB.databases()).some(db => db.name === 'sento')) return [];
      return new Promise((resolve, reject) => {
        const request = indexedDB.open('sento');
        request.onerror = () => reject(request.error);
        request.onsuccess = () => {
          const db = request.result;
          const read = db.transaction('personal').objectStore('personal').getAll();
          read.onsuccess = () => resolve(read.result);
          read.onerror = () => reject(read.error);
          db.close();
        };
      });
    });
  }
  denyTransaction() {
    return this.page.evaluate(() => {
      const original = IDBDatabase.prototype.transaction;
      IDBDatabase.prototype.transaction = function (store, mode, ...args) {
        if ((store === 'personal' || Array.isArray(store) && store.includes('personal')) && mode === 'readwrite') {
          IDBDatabase.prototype.transaction = original;
          throw new DOMException('Denied', 'SecurityError');
        }
        return original.call(this, store, mode, ...args);
      };
    });
  }
  abortOnce(operation = 'add') {
    return this.page.evaluate(method => {
      const original = IDBObjectStore.prototype[method];
      IDBObjectStore.prototype[method] = function (...args) {
        if (this.name !== 'personal') return original.apply(this, args);
        IDBObjectStore.prototype[method] = original;
        const request = original.apply(this, args);
        request.onsuccess = () => this.transaction.abort();
        return request;
      };
    }, operation);
  }
}

export class PersonalPlanPage extends AppShell {
  constructor(page, origin, retryLabel = 'Retry update') {
    super(page, origin, retryLabel);
    this.rows = this.main.getByRole('article');
    this.exit = this.rows.getByRole('link', { name: 'My plans' });
    this.goals = this.rows.locator('h3, [id^="plan-"]');
    this.items = this.rows.locator('[role=listitem] label');
    this.completed = this.rows.getByText('Plan complete. Review your practice or start another plan.');
    this.form = this.main.locator('form');
    this.progress = this.rows.getByRole('progressbar');
    this.empty = this.main.getByRole('heading', { name: 'Start with one small step.' });
    this.create = this.main.getByRole('link', { name: 'Create personal plan' });
    this.badge = this.rows.locator('[data-state]');
    this.stateLabel = this.badge.locator('span');
    this.kicker = this.main.locator('.tag').first();
    this.loading = this.main.getByRole('status');
  }
  // Reload while the catalogue never answers.
  async reloadHeld() {
    await this.page.route('**/catalog.json', () => {});
    await this.page.reload({ waitUntil: 'commit' });
  }
  // Return to the list from an open or unavailable plan.
  async list() {
    const leave = this.exit.or(this.recovery.returnLink);
    await leave.or(this.create).or(this.form).filter({ visible: true }).first().waitFor();
    if (await this.form.isVisible()) await this.myPlans();
    else if (await leave.isVisible()) {
      // A removal in another tab can close the plan first.
      await leave.click({ timeout: 2000 }).catch(() => {});
    }
    await this.create.waitFor();
  }
  goalNamed(value) { return this.goals.filter({ hasText: value }); }
  plan(goal) {
    const row = this.rows.filter({ has: this.page.getByRole('heading', { name: goal, exact: true }) });
    return {
      row,
      open: async () => {
        await this.list();
        await row.getByRole('button', { name: /^Open plan / }).click();
      },
      mark(name) { return this.box(name).check(); },
      reverse(name) { return this.box(name).uncheck(); },
      toggle(name, touch = false) { return touch ? this.box(name).tap() : this.box(name).click(); },
      refreshPlan() { return this.refresh.click(); },
      createAnother() { return this.another.click(); },
      reviewExercise() { return this.review.click(); },
      startPractice(name) { return this.practice(name).click(); },
      notice: new StatusNotice(row, true),
      badge: row.locator('[data-state]'),
      refresh: row.getByRole('button', { name: 'Refresh' }),
      another: row.getByRole('button', { name: 'Create another plan' }),
      practice: name => row.getByRole('link', { name: 'Review ' + name, exact: true }),
      review: row.getByRole('link', { name: 'Review Body scan' }),
      box: name => row.getByRole('checkbox', { name }),
      progress: row.getByRole('progressbar'),
    };
  }
  async otherView() {
    const view = new PersonalPlanPage(await this.page.context().newPage(), this.origin);
    await view.open(this.origin + '/plans');
    return view;
  }
  reloadPlans() { return this.open(this.origin + '/plans'); }
  reload() { return this.page.reload(); }
}

export class PlansPage extends PersonalPlanPage {
  nextPlans = this.main.getByRole('button', { name: 'Next plans' });
  previousPlans = this.main.getByRole('button', { name: 'Previous plans' });
  sharing = this.main.getByRole('status').filter({ hasText: 'Shared profile' });
  openNumbered(number) {
    return this.main.getByRole('button', { name: 'Open plan ' + number, exact: true }).press('Enter');
  }
  turnNext() { return this.nextPlans.click(); }
  turnPrevious() { return this.previousPlans.click(); }
  goBack() { return this.page.goBack(); }
  warning = this.main.getByRole('heading', { name: 'One plan couldn’t be read' });
  discard = this.main.getByRole('button', { name: 'Discard unreadable plan' });
  requestDiscard(index = 0) { return this.discard.nth(index).click(); }
  opener(index) { return this.rows.nth(index).getByRole('button', { name: 'Open plan ' + (index + 1), exact: true }); }
  editButton() { return this.rows.getByRole('button', { name: 'Edit plan' }); }
  async openPlan(index) {
    await this.list();
    await this.opener(index).click();
    await this.exit.waitFor();
  }
  mark(index, name) { return this.checkState(index, name).check(); }
  enterPlan(index) { return this.opener(index).press('Enter'); }
  toggle(index, name) { return this.checkState(index, name).click(); }
  // An open plan replaces the list, so its index only selects it.
  checkState(index, name) {
    return this.rows.getByRole('checkbox', { name });
  }
  edit(index) {
    return this.editButton(index).click();
  }

}

export class StatusNotice {
  constructor(container, progress = false) {
    this.message = progress ? container.locator('strong[role=status]') : container.locator('#result');
  }
}

export class RemovalPage extends PlansPage {
  clearAll() { return this.clear.click(); }
  resumeGuide = this.main.getByRole('link', { name: /^Resume learning ·/ });
  resumeGuided() { return this.resumeGuide.click(); }
  createPlan() { return this.createPersonal.click(); }
  browsePlans() { return this.browseGuides.click(); }
  progressBars = this.main.getByRole('progressbar');
  browseGuides = this.main.getByRole('link', { name: 'Browse guided plans' });
  createPersonal = this.main.getByRole('link', { name: 'Create personal plan' });
  clear = this.main.getByRole("button", { name: "Clear all data" });
  constructor(page, origin) {
    super(page, origin, 'Retry deletion');
    this.confirmation = new ConfirmDialog(page, origin);
    this.status = new StatusNotice(page);
    this.p = this.rows.filter({ hasText: '1 of 1 complete' });
    this.q = this.rows.filter({ hasText: '0 of 1 complete' });
    this.remove = this.rows.getByRole('button', { name: 'Delete plan' });
  }
  visit() { return this.open(this.origin + '/plans'); }
  completeP() { return this.checkState(0, 'Body scan').check(); }
  enterDelete() { return this.remove.press('Enter'); }
  request() { return this.remove.click(); }
  requestQ() { return this.remove.click(); }
  holdConnection() {
    return this.page.evaluate(() => {
      const open = IDBFactory.prototype.open;
      IDBFactory.prototype.open = function (...args) {
        IDBFactory.prototype.open = open;
        const request = open.apply(this, args);
        window.connectionReady = new Promise(resolve => {
          request.addEventListener('success', event => {
            event.stopImmediatePropagation();
            resolve(() => request.onsuccess(event));
          }, { once: true });
        });
        return request;
      };
    });
  }
  releaseConnection() {
    return this.page.evaluate(async () => (await window.connectionReady)());
  }
  back() { return this.page.goBack(); }
}
