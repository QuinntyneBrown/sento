// Acceptance Test — Lesson plan destinations
// Traces to: L2-010.4
// Description: Exercise the chooser and inspect synthetic personal records.
import { AppShell } from './app-shell.mjs';

export class AddDialog extends AppShell {
  dialog = this.main.getByRole('dialog', { name: 'Add to plan' });
  create = this.dialog.getByRole('button', { name: 'Create new plan' });
  destination(name) { return this.dialog.getByRole('button', { name, exact: true }); }
  choose(name) { return this.destination(name).click(); }
  draft() { return this.create.click(); }
  dismiss() { return this.page.keyboard.press('Escape'); }
}

export function records(page, plans = []) {
  return page.evaluate(rows => new Promise((resolve, reject) => {
    const open = indexedDB.open('sento');
    open.onupgradeneeded = () => {
      open.result.createObjectStore('personal', { keyPath: 'id' });
      open.result.createObjectStore('guided');
    };
    open.onerror = () => reject(open.error);
    open.onsuccess = () => {
      const db = open.result;
      const tx = db.transaction('personal', rows.length ? 'readwrite' : 'readonly');
      const store = tx.objectStore('personal');
      for (const row of rows) store.put(row);
      const result = store.getAll();
      tx.oncomplete = () => resolve(result.result);
      tx.onabort = () => reject(tx.error);
      db.close();
    };
  }), plans);
}

export function failWrite(page, fault) {
  return page.evaluate(mode => {
    const original = IDBObjectStore.prototype.put;
    IDBObjectStore.prototype.put = function (...args) {
      if (this.name !== 'personal') return original.apply(this, args);
      IDBObjectStore.prototype.put = original;
      if (mode === 'denied') throw new DOMException('Denied', 'SecurityError');
      const request = original.apply(this, args);
      request.addEventListener('success', () => this.transaction.abort());
      return request;
    };
  }, fault);
}
