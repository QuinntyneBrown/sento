import { AppShell } from './app-shell.mjs';

export class PlanEditor extends AppShell {
  constructor(page, origin, guided = false) {
    super(page, origin);
    this.path = guided ? '/guided-preview' : '/plans';
    this.goal = this.main.getByRole('textbox', { name: /Your goal/ });
    this.exercise = this.main.locator('form').getByRole('checkbox', { name: /Body scan/ });
    this.submit = this.main.getByRole('button', { name: guided ? /^Start/ : 'Save plan' });
    this.notice = this.main.locator('.notice:has(~ * button, ~ button)');
    this.selected = this.main.locator('form').getByRole('checkbox', { checked: true });
    this.result = this.main.locator('#result');
    this.form = this.main.locator('form');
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
        if (store === 'personal' && mode === 'readwrite') {
          IDBDatabase.prototype.transaction = original;
          throw new DOMException('Denied', 'SecurityError');
        }
        return original.call(this, store, mode, ...args);
      };
    });
  }
  abortOnce() {
    return this.page.evaluate(() => {
      const original = IDBObjectStore.prototype.add;
      IDBObjectStore.prototype.add = function (...args) {
        if (this.name !== 'personal') return original.apply(this, args);
        IDBObjectStore.prototype.add = original;
        const request = original.apply(this, args);
        request.onsuccess = () => this.transaction.abort();
        return request;
      };
    });
  }
}

export class PersonalPlanPage extends AppShell {
  constructor(page, origin) {
    super(page, origin);
    this.rows = this.main.getByRole('article');
    this.goals = this.rows.getByRole('heading');
    this.items = this.rows.getByRole('listitem');
    this.progress = this.rows.getByRole('progressbar');
    this.empty = this.main.getByText('No plans yet.');
  }
  goalNamed(value) { return this.goals.filter({ hasText: value }); }
  reload() { return this.page.reload(); }
}

export class PlansPage extends PersonalPlanPage {
  opener(index) { return this.rows.nth(index).getByRole('button', { name: 'Open plan ' + (index + 1), exact: true }); }
  editButton(index) { return this.rows.nth(index).getByRole('button', { name: 'Edit plan' }); }
  openPlan(index) {
    return this.opener(index).click();
  }
  checkState(index, name) {
    return this.rows.nth(index).getByRole('checkbox', { name });
  }
  edit(index) {
    return this.editButton(index).click();
  }

}

export class StatusNotice {
  constructor(page) {
    this.message = page.locator('#result');
  }
}
