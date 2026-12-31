// Acceptance Test — Shared deletion and discard controls
// Traces to: L2-014.1, L2-014.2, L2-021.1, L2-021.2, L2-021.3
// Description: Operate the candidate dialog for a selected saved or damaged plan.
import { AppShell } from './app-shell.mjs';

export class ConfirmDialog extends AppShell {
  confirmClear() { return this.clear.click(); }
  clear = this.main.getByRole("dialog").getByRole("button", { name: "Clear all", exact: true });
  clearTwice() {
    return this.clear.evaluate(button => {
      button.click();
      button.click();
    });
  }
  dialog = this.main.getByRole('dialog');
  confirmButton = this.dialog.getByRole('button', { name: 'Delete plan' });
  busy = this.dialog.getByRole('button', { name: 'Deleting…' });
  enterConfirm() { return this.confirmButton.press('Enter'); }
  confirm() { return this.confirmButton.click(); }

  cancelButton = this.dialog.getByRole('button', { name: 'Cancel' });
  cancel() { return this.cancelButton.click(); }
  discard() { return this.dialog.getByRole('button', { name: 'Discard', exact: true }).click(); }
  escape() { return this.page.keyboard.press('Escape'); }
}
