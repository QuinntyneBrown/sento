// Acceptance Test — Profile privacy probes
// Traces to: L2-013.3, L2-013.4
// Description: Check persisted fields and detect disclosure without printing goals.
import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { isDeepStrictEqual } from 'node:util';
import { PlansPage } from './plan-editor.mjs';

export class ProfilePlans extends PlansPage {
  constructor(page, origin) {
    super(page, origin);
    this.view = this.goals.getByRole('link');
  }
  openPrivatePlan() { return this.view.click(); }
  privateRoute() { return this.view.evaluate(link => link.href); }
  route(id) { return this.origin + '/plans#plan-' + id; }
  shows(goal) {
    return this.goals.evaluateAll((nodes, value) =>
      nodes.length === 1 && nodes[0].textContent === value && nodes[0].checkVisibility(), goal);
  }
  privateDetailsAbsent(values) {
    return this.page.evaluate(markers =>
      markers.every(value => !document.documentElement.outerHTML.includes(value)), values);
  }
}

function worktreeMatch(matches, dir = '.') {
  return readdirSync(dir, { withFileTypes: true }).some(entry => {
    if (['.git', 'node_modules'].includes(entry.name)) return false;
    const path = join(dir, entry.name);
    if (entry.isDirectory()) return worktreeMatch(matches, path);
    return matches(path) || (entry.isFile() && matches(readFileSync(path)));
  });
}

export async function monitor(page, markers) {
  const matches = value => markers.some(marker => value.includes(marker));
  let leaked = false;
  const inspect = value => { leaked ||= matches(String(value)); };
  const context = page.context();
  context.on('request', request => {
    inspect(request.url());
    inspect(JSON.stringify(request.headers()));
    inspect(request.postData() ?? '');
  });
  context.on('console', message => inspect(message.text()));
  context.on('weberror', event => inspect(event.error()));
  page.on('framenavigated', frame => inspect(frame.url()));
  page.on('websocket', socket => {
    inspect(socket.url());
    socket.on('framesent', event => inspect(event.payload));
  });
  await page.exposeFunction('reportDisclosure', () => { leaked = true; });
  await page.addInitScript(values => {
    const inspect = data => {
      if (values.some(value => JSON.stringify(data)?.includes(value))) {
        window.markerLeak = true;
        window.reportDisclosure();
      }
    };
    for (const method of ['pushState', 'replaceState']) {
      const original = history[method];
      history[method] = function (...args) {
        inspect(args);
        return original.apply(this, args);
      };
    }
    const beacon = navigator.sendBeacon.bind(navigator);
    navigator.sendBeacon = (...args) => {
      inspect(args);
      return beacon(...args);
    };
    window.dataLayer = [];
    window.dataLayer.push = function (...args) {
      inspect(args);
      return Array.prototype.push.apply(this, args);
    };
  }, markers);
  return async expected => {
    const state = await context.storageState({ indexedDB: true });
    const [site] = state.origins;
    const databases = site?.indexedDB ?? [];
    const stores = databases.flatMap(db => db.stores);
    const records = stores.find(store => store.name === 'personal')?.records ?? [];
    const metadata = stores.map(({ records, ...rest }) => rest);
    const browser = await page.evaluate(() => ({
      url: location.href, state: history.state, resources: performance.getEntries().map(entry => entry.name),
      analytics: window.dataLayer, session: Object.entries(sessionStorage), leaked: window.markerLeak,
    }));
    return {
      onlyPlan: isDeepStrictEqual(records.map(record => record.value), expected ? [expected] : []),
      onlyStores: databases.length === 1 && databases[0].name === 'sento' &&
        stores.map(store => store.name).sort().join() === 'guided,personal' &&
        stores.find(store => store.name === 'guided').records.length === 0 &&
        stores.find(store => store.name === 'personal').keyPath === 'id',
      noOtherState: state.cookies.length === 0 && state.origins.length === 1 &&
        site.localStorage.length === 0 && browser.session.length === 0,
      private: !leaked && !browser.leaked && !matches(JSON.stringify([browser, metadata,
        records.map(record => record.key)])) && !worktreeMatch(matches),
    };
  };
}
