// Draw one rise of the landscape's slow breath, in place on its approved page.
import { chromium } from 'playwright';
import { mkdirSync, rmSync } from 'node:fs';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';

export const fps = 24, breath = 10 * fps, seconds = 180;
const mock = { focus: 'playing', pause: 'pause' };

// sizes maps a folder name to the device pixels it stores for each CSS pixel.
// Edge smoothing depends on where the art sits, so the page sets its place.
export async function draw(id, { width, height, viewport }, sizes, frames, poster) {
  rmSync(frames, { recursive: true, force: true });
  for (const size in sizes) mkdirSync(frames + '/' + size, { recursive: true });
  const browser = await chromium.launch({ args: ['--disable-gpu', '--force-color-profile=srgb', '--disable-lcd-text',
    '--disable-partial-raster', '--default-tile-width=2048', '--default-tile-height=2048'] });
  async function open(deviceScaleFactor) {
    const page = await browser.newPage({ viewport, deviceScaleFactor, reducedMotion: 'reduce' });
    await page.goto(pathToFileURL(resolve(`docs/mocks/pages/video/${mock[id]}.html`)).href + '?chrome=0');
    const art = page.locator('.player .art');
    const box = await art.boundingBox();
    if (box.height !== height) throw Error('The player picture changed size');
    const clip = { x: Math.round(box.x + (box.width - width) / 2), y: Math.round(box.y), width, height };
    return { page, art, clip };
  }
  try {
    await Promise.all(Object.entries(sizes).map(async ([size, scale]) => {
      const { page, art, clip } = await open(scale);
      for (let i = 0; i <= breath / 2; i++) {
        // The picture rests at its drawn size at the start, every ten seconds and at the end.
        const swell = 1 + 0.04 * Math.sin(Math.PI * i / breath) ** 2;
        await art.evaluate((art, swell) => art.style.transform = swell === 1 ? '' : `scale(${swell})`, swell);
        await page.screenshot({ path: `${frames}/${size}/${String(i).padStart(3, '0')}.png`, clip, fullPage: true });
      }
    }));
    if (poster) {
      const { page, clip } = await open(4);
      await page.screenshot({ path: poster, clip, fullPage: true });
    }
  } finally {
    await browser.close();
  }
}
