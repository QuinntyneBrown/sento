// Acceptance Test — Confirmation controls and isolated deletion while 019 is pending
// Traces to: L2-021.1, L2-021.2, L2-021.3
// Description: Supply the confirmed target and a real IndexedDB deletion to the candidate recovery control.
import { AppShell } from './app-shell.mjs';

export class ConfirmDialog extends AppShell {
  dialog = this.main.getByRole('dialog');
  confirm() { return this.dialog.getByRole('button', { name: 'Delete plan' }).click(); }

  cancelButton = this.dialog.getByRole('button', { name: 'Cancel' });
  cancel() { return this.cancelButton.click(); }
  discard() { return this.dialog.getByRole('button', { name: 'Discard', exact: true }).click(); }
  escape() { return this.page.keyboard.press('Escape'); }

  openFor(plan) {
    return this.page.evaluate(async target => {
      const { showWriteFailure } = await import('/plans/editor.js');
      const db = await new Promise((resolve, reject) => {
        const request = indexedDB.open('sento');
        request.onsuccess = () => resolve(request.result);
        request.onerror = () => reject(request.error);
      });
      const dialog = document.createElement('dialog');
      dialog.innerHTML = '<h2></h2><div role="alert" hidden></div><button>Delete plan</button>';
      dialog.querySelector('h2').textContent = 'Delete “' + target.goal + '”?';
      const submit = dialog.querySelector('button');
      const alert = dialog.querySelector('[role=alert]');
      submit.onclick = remove;
      document.querySelector('main').append(dialog);
      dialog.showModal();
      function remove() {
        submit.disabled = true;
        const tx = db.transaction('personal', 'readwrite');
        tx.objectStore('personal').delete(target.id);
        tx.onabort = () => showWriteFailure(alert, 'Deletion failed. Nothing was removed.', remove, 'Retry deletion');
        tx.oncomplete = () => {
          db.close();
          dialog.close();
          document.querySelector('#result').textContent = 'Plan deleted.';
        };
      }
    }, plan);
  }
}
