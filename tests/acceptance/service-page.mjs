// Acceptance Test — service pages
// Traces to: L2-020.2
// Description: Run an isolated candidate during an update, a failed read or in an old browser.
import { readFile } from 'node:fs/promises';
import { AppShell } from './app-shell.mjs';
import { candidate } from '../../tools/candidate.mjs';
import { listen } from '../../tools/loopback.mjs';

const conditions = {
  maintenance: { maintenance: true },
  error: { read: async file => {
    if (file.pathname.endsWith('.html')) throw Error('Synthetic read failure');
    return readFile(file);
  } },
};

export class ServicePage extends AppShell {
  actions = this.main.getByRole('link');
  static async start(page, name) {
    const server = candidate(conditions[name]);
    const service = new ServicePage(page, 'http://' + await listen(server));
    service.stop = () => { server.closeAllConnections(); server.close(); };
    return service;
  }
  plans = this.main.getByRole('article');
  // The browser keeps its copy in the background after a save.
  copied() { return this.page.evaluate(async () => !!(await navigator.serviceWorker.ready).active); }
  copies() {
    return this.page.evaluate(async () => [(await caches.keys()).length, (await navigator.serviceWorker.getRegistrations()).length]);
  }
  async copiedPaths() {
    return this.page.evaluate(async () => {
      const cache = await caches.open((await caches.keys())[0]);
      return (await cache.keys()).map(request => request.url.slice(location.origin.length));
    });
  }
  withoutDialogs() { return this.page.addInitScript(() => delete window.HTMLDialogElement); }
  follow(name) { return this.main.getByRole('link', { name }).click(); }
}
