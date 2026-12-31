import { chromium } from 'playwright';
import { readFileSync, writeFileSync, copyFileSync } from 'node:fs';
import { execFileSync as run } from 'node:child_process';
import { basename } from 'node:path';
import { pathToFileURL } from 'node:url';

const folder = process.argv[2];
const cache = '.cache/' + basename(folder);
const out = 'tests/candidate/content/v1/' + basename(folder).slice(3);
const cues = JSON.parse(readFileSync(cache + '/timing.json'));
const browser = await chromium.launch();
try {
  const page = await browser.newPage({ viewport: { width: 1920, height: 1080 } });
  await page.goto(pathToFileURL(folder + '/slides.html').href);
  const slides = page.locator('section');
  if (await slides.count() !== cues.length) throw Error('Slide count mismatch');
  for (const [i, { text, start }] of cues.entries()) {
    const slide = slides.nth(i);
    if (await slide.getAttribute('data-cue') !== text) throw Error('Missing cue ' + text);
    console.log(start, text);
    if (process.argv.includes('--check')) continue;
    await page.evaluate(index => location.hash = index, i + 1);
    await slide.waitFor();
    await page.screenshot({ path: cache + '/' + i + '.png' });
  }
} finally {
  await browser.close();
}
if (!process.argv.includes('--check') && !process.argv.includes('--slides-only')) {
  const stamp = seconds => '00:00:' + String(seconds).padStart(2, '0') + '.000';
  writeFileSync(out + '.vtt', 'WEBVTT\n\n' + cues.map(({ text, start }) =>
    stamp(start) + ' --> ' + stamp(start + 5) + '\n' + text + '\n').join('\n'));
  copyFileSync(cache + '/0.png', out + '.png');
  run('ffmpeg', ['-y', '-loglevel', 'error', '-framerate', '1/5', '-i', cache + '/%d.png',
    '-i', cache + '/voice.mp3', '-vf',
    "zoompan=z='1+0.0007*mod(on,120)':x='iw/2-iw/zoom/2':y='ih/2-ih/zoom/2':d=120:s=1920x1080:fps=24",
    '-c:v', 'libx264', '-pix_fmt', 'yuv420p', '-g', '48', '-c:a', 'aac', '-t', '20',
    '-movflags', '+faststart', out + '.mp4']);
}
