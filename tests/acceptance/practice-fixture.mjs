import { chromium, test as base } from '@playwright/test';
import { once } from 'node:events';
import { practiceServer } from './practice-server.mjs';
export { bodyScan } from './practice-server.mjs';

export const test = base.extend({
  discovery: [false, { option: true }],
  origin: async ({ discovery }, use) => {
    const server = practiceServer(discovery);
    server.listen(0, '127.0.0.1');
    await once(server, 'listening');
    try {
      await use('http://127.0.0.1:' + server.address().port);
    } finally {
      server.closeAllConnections();
      await server[Symbol.asyncDispose]();
    }
  },
});

export function matrix(cases) {
  for (const [width, height] of [[390, 844], [1440, 900]]) {
    for (const colorScheme of ['light', 'dark']) {
      test.describe(width + ' ' + colorScheme, () => {
        test.use({ viewport: { width, height }, hasTouch: width === 390, colorScheme });
        cases();
      });
    }
  }
}

export const persistent = test.extend({
  restart: async ({ viewport, hasTouch, colorScheme }, use, info) => {
    let context;
    try {
      await use(async () => {
        await context?.close();
        context = await chromium.launchPersistentContext(info.outputPath('profile'), {
          viewport, hasTouch, colorScheme,
        });
        return context.pages()[0];
      });
    } finally {
      await context?.close();
    }
  },
});
