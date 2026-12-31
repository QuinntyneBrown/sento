// Acceptance Test — local deployment
// Traces to: L2-024.4, L2-024.5
// Description: Verify npm startup and the current checkout over HTTP and HTTPS.
import { test, expect } from '@playwright/test';
import { spawn } from 'node:child_process';
import { appendFile, cp, readFile } from 'node:fs/promises';
import { once } from 'node:events';
import { join } from 'node:path';

test.use({ ignoreHTTPSErrors: true });

test('L2-024.4 deploy the latest local files', async ({ request }, info) => {
  const cwd = info.outputPath('checkout');
  for (const file of ['LICENSE', 'package.json', 'tools/candidate.mjs', 'tools/loopback.mjs',
    'tools/publication/illustration.mjs', 'tests/candidate/illustration.mjs', 'docs/mocks/pages/article/default.html',
    'app/home.html', 'app/home.js']) {
    await cp(file, join(cwd, file));
  }
  const asset = join(cwd, 'app/home.js');
  await appendFile(asset, '\n// local edit\n');

  const server = spawn('npm', ['run', 'deploy:local'], { cwd, detached: true });
  const closed = once(server, 'close');
  let output = '';
  for (const stream of [server.stdout, server.stderr]) {
    stream.on('data', chunk => { output += chunk; });
  }
  try {
    const url = 'http://127.0.0.1:4322';
    await expect.poll(() => output).toContain(url);
    const redirect = await request.get(url, { maxRedirects: 0 });
    expect(redirect.status()).toBe(308);
    expect(redirect.headers().location).toBe('https://127.0.0.1:4323/');
    const home = await request.get(url);
    expect(home.ok()).toBe(true);
    expect(await home.text()).toBe(await readFile(join(cwd, 'app/home.html'), 'utf8'));
    const script = await request.get(url + '/home.js');
    expect(await script.text()).toBe(await readFile(asset, 'utf8'));
  } finally {
    if (server.exitCode === null && server.signalCode === null) process.kill(-server.pid, 'SIGTERM');
    await closed;
  }
});
