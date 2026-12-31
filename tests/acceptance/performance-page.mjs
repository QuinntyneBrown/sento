// Acceptance Test — Browser measurements
// Traces to: L2-022.1, L2-022.2, L2-022.4
// Description: Shape a new context and observe delivery without application telemetry.
import { writeFile } from 'node:fs/promises';
import { execFileSync } from 'node:child_process';
import { arch, cpus, platform, release } from 'node:os';
import catalog from '../candidate/catalog.json' with { type: 'json' };

const seed = 'sample42';
export const seeded = { ...catalog, cards: [...catalog.cards] };
// Both embedded guides count toward the 1,000 searchable items.
while (seeded.cards.length + seeded.guides.length < 1000) {
  const id = seed + '-' + (seeded.cards.length + seeded.guides.length);
  seeded.cards.push({ ...catalog.cards[0], id, title: 'Practice ' + id,
    path: '/content/' + catalog.release + '/' + id + '.json' });
}

export async function evidence(info, browser, samples, summary) {
  console.log(info.titlePath.join(' '), summary);
  const path = info.outputPath('measurements.json');
  await writeFile(path, JSON.stringify({
    workload: info.titlePath,
    revision: execFileSync('git', ['rev-parse', 'HEAD'], { encoding: 'utf8' }).trim(),
    host: [platform(), release(), arch(), cpus()[0].model], browser: browser?.version(),
    cache: browser ? 'disabled' : 'no-store', seed: browser ? seed : 'catalogue-order-v1', samples, summary,
  }));
  await info.attach('measurements', { contentType: 'application/json', path });
}

export async function shaped(browser, { viewport, hasTouch, colorScheme }, origin) {
  const page = await browser.newPage({ viewport, hasTouch, isMobile: hasTouch, colorScheme, serviceWorkers: 'block' });
  await page.route('**/*', route => new URL(route.request().url()).origin === origin
    ? route.continue() : route.abort());
  const session = await page.context().newCDPSession(page);
  await session.send('Emulation.setCPUThrottlingRate', { rate: 4 });
  await session.send('Network.enable');
  await session.send('Network.setCacheDisabled', { cacheDisabled: true });
  await session.send('Network.emulateNetworkConditions', {
    offline: false, latency: 100, downloadThroughput: 1250000, uploadThroughput: 250000,
  });
  const transfer = { bytes: 0, video: 0 };
  const media = new Set();
  session.on('Network.responseReceived', ({ requestId, response, type }) => {
    if (type === 'Media' || response.mimeType.startsWith('video/') || /\.mp4($|\?)/.test(response.url))
      media.add(requestId);
  });
  session.on('Network.dataReceived', ({ requestId, dataLength }) => {
    if (media.has(requestId)) transfer.video += dataLength;
  });
  session.on('Network.loadingFinished', ({ encodedDataLength }) => transfer.bytes += encodedDataLength);
  await page.addInitScript(() => {
    const metrics = window.metrics = { cls: 0, lcp: 0 };
    let start, last, sum = 0;
    new PerformanceObserver(list => {
      metrics.lcp = list.getEntries().at(-1).startTime;
    }).observe({ type: 'largest-contentful-paint', buffered: true });
    new PerformanceObserver(list => {
      for (const shift of list.getEntries()) {
        if (shift.hadRecentInput) continue;
        const t = shift.startTime;
        if (last === undefined || t - last >= 1000 || t - start >= 5000) {
          start = t;
          sum = 0;
        }
        last = t;
        sum += shift.value;
        metrics.cls = Math.max(metrics.cls, sum);
      }
    }).observe({ type: 'layout-shift', buffered: true });
  });
  return { page, transfer };
}

// Start at the initiating input, including dispatch delay. Resolve only after
// a frame with the expected rendered text has had a paint opportunity.
export async function painted(label, expected, action) {
  await label.evaluate((el, text) => {
    window.paintTime = new Promise(resolve => {
      function start(event) {
        for (const type of ['pointerdown', 'keydown']) window.removeEventListener(type, start, true);
        function frame() {
          if (el.checkVisibility() && el.innerText === text)
            requestAnimationFrame(() => resolve(performance.now() - event.timeStamp));
          else requestAnimationFrame(frame);
        }
        requestAnimationFrame(frame);
      }
      for (const type of ['pointerdown', 'keydown']) window.addEventListener(type, start, true);
    });
  }, expected);
  await action();
  return label.evaluate(() => window.paintTime);
}
