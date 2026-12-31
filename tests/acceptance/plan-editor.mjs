import { ConfirmDialog } from './deletion-peer.mjs';
import { AppShell } from './app-shell.mjs';

export class PlanEditor extends AppShell {
  followError() { return this.goalError.click(); }
  constructor(page, origin, guided = false) {
    super(page, origin);
    this.path = guided ? '/guides/signals' : '/plans';
    this.goal = this.main.getByRole('textbox', { name: /Your goal/ });
    this.exercise = this.main.locator('form').getByRole('checkbox', { name: /Body scan/ });
    this.submit = this.main.getByRole('button', { name: guided ? /^Start/ : 'Save plan' });
    this.notice = this.main.locator('.notice:has(~ * button, ~ button)');
    this.selected = this.main.locator('form').getByRole('checkbox', { checked: true });
    this.result = this.main.locator('#result');
    this.form = this.main.locator('form');
    this.formAlert = this.form.getByRole('alert');
    this.formStatus = this.form.getByRole('status');
    this.cancelButton = this.form.getByRole('button', { name: 'Cancel' });
    this.goalError = this.form.getByRole('link', { name: 'Enter a goal.' });
  }
  open() { return super.open(this.origin + this.path); }
  enter(value) { return this.goal.fill(value); }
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
    await this.main.getByRole('heading', { name: goal, exact: true }).waitFor();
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
  constructor(page, origin, retryLabel) {
    super(page, origin, retryLabel);
    this.rows = this.main.getByRole('article');
    this.goals = this.rows.getByRole('heading');
    this.items = this.rows.getByRole('listitem');
    this.progress = this.rows.getByRole('progressbar');
    this.empty = this.main.getByText('No plans yet.');
  }
  goalNamed(value) { return this.goals.filter({ hasText: value }); }
  plan(goal) {
    const row = this.rows.filter({ has: this.page.getByRole('heading', { name: goal, exact: true }) });
    return {
      row,
      open: () => row.getByRole('button', { name: /^Open plan / }).click(),
      mark(name) { return this.box(name).check(); },
      reverse(name) { return this.box(name).uncheck(); },
      toggle(name, touch = false) { return touch ? this.box(name).tap() : this.box(name).click(); },
      refreshPlan() { return this.refresh.click(); },
      createAnother() { return this.another.click(); },
      reviewExercise() { return this.review.click(); },
      startPractice(name) { return this.practice(name).click(); },
      notice: new StatusNotice(row, true),
      badge: row.locator('.tag'),
      refresh: row.getByRole('button', { name: 'Refresh' }),
      another: row.getByRole('button', { name: 'Create another plan' }),
      practice: name => row.getByRole('link', { name: 'Practice ' + name, exact: true }),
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
  warning = this.main.getByRole('heading', { name: 'One plan couldn’t be read' });
  discard = this.main.getByRole('button', { name: 'Discard unreadable plan' });
  requestDiscard(index = 0) { return this.discard.nth(index).click(); }
  opener(index) { return this.rows.nth(index).getByRole('button', { name: 'Open plan ' + (index + 1), exact: true }); }
  editButton(index) { return this.rows.nth(index).getByRole('button', { name: 'Edit plan' }); }
  openPlan(index) {
    return this.opener(index).click();
  }
  mark(index, name) { return this.checkState(index, name).check(); }
  enterPlan(index) { return this.opener(index).press('Enter'); }
  toggle(index, name) { return this.checkState(index, name).click(); }
  checkState(index, name) {
    return this.rows.nth(index).getByRole('checkbox', { name });
  }
  edit(index) {
    return this.editButton(index).click();
  }

}

export class StatusNotice {
  constructor(container, progress = false) {
    this.message = progress ? container.getByRole('status') : container.locator('#result');
  }
}

export class RemovalPage extends PlansPage {
  clearAll() { return this.clear.click(); }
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
    this.p = this.rows.filter({ hasText: 'Body scan' });
    this.q = this.rows.filter({ hasText: 'Switch seats' });
    this.remove = this.p.getByRole('button', { name: 'Delete plan' });
  }
  visit() { return this.open(this.origin + '/plans'); }
  completeP() { return this.checkState(0, 'Body scan').check(); }
  enterDelete() { return this.remove.press('Enter'); }
  request() { return this.remove.click(); }
  requestQ() { return this.q.getByRole('button', { name: 'Delete plan' }).click(); }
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
