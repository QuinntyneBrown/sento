import { AppShell } from './app-shell.mjs';

export class PlanEditor extends AppShell {
  constructor(page, origin, guided = false) {
    super(page, origin);
    this.path = guided ? '/guided-preview' : '/plans';
    this.goal = this.main.getByRole('textbox', { name: /Your goal/ });
    this.exercise = this.main.getByRole('checkbox', { name: /Body scan/ });
    this.submit = this.main.getByRole('button', { name: guided ? /^Start/ : 'Save plan' });
    this.notice = this.main.locator('.notice:has(~ * button, ~ button)');
    this.form = this.main.locator('form');
  }
  open() { return super.open(this.origin + this.path); }
  enter(value) { return this.goal.fill(value); }
  select() { return this.exercise.check(); }
  selectAnother() { return this.main.getByRole('checkbox', { name: /Switch seats/ }).check(); }
  async reselect() { await this.exercise.uncheck(); await this.select(); }
  save() { return this.submit.click(); }
  twice() {
    return this.form.evaluate(form => {
      form.requestSubmit();
      form.requestSubmit();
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
  reload() { return this.page.reload(); }
}
