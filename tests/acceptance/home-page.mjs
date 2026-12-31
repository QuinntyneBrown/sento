// Acceptance Test — first visit and return
// Traces to: L2-001.1, L2-001.2, L2-001.3
// Description: Enter from the public root and interrupt a local read once.
import { AppShell } from './app-shell.mjs';

export class HomePage extends AppShell {
  resumePlans() { return this.resume.click(); }
  visit() { return this.open(this.origin + '/'); }
  home() { return this.page.getByRole('banner').getByRole('link', { name: 'Sento home' }).click(); }
  choose(name) { return this.link(name).click(); }
  // Starting cards read their format and time before the title.
  link(name) { return this.main.getByRole('link', { name: new RegExp('(^| min )' + name + '$') }); }
  resume = this.link('Resume my plans');
  denyOnce() {
    return this.page.addInitScript(() => {
      if (location.pathname !== '/') return;
      const open = IDBFactory.prototype.open;
      IDBFactory.prototype.open = function () {
        IDBFactory.prototype.open = open;
        throw new DOMException('Denied', 'SecurityError');
      };
    });
  }
}
