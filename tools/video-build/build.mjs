// Draw the landscape over one slow breath, then loop it under the narration.
// Pass --keep-sound to redraw the picture and keep the clip's sound, captions and transcript.
// Pass --small to build the clip for narrow pages. It takes its sound from the finished clip.
import { chromium } from 'playwright';
import { closeSync, mkdirSync, openSync, readFileSync, readSync, renameSync, rmSync, writeFileSync, writeSync } from 'node:fs';
import { execFileSync as run } from 'node:child_process';
import { basename, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { misses, pack, settle } from './pack.mjs';

const folder = process.argv[2], small = process.argv.includes('--small');
const keepSound = small || process.argv.includes('--keep-sound');
const cache = '.cache/' + basename(folder) + (small ? '-small' : '');
const id = basename(folder).slice(3);
const whole = 'tests/candidate/content/v1/' + id, out = whole + (small ? '-small' : '');
const fps = 24, breath = 10 * fps, seconds = 180;
// The player's largest picture is 265 CSS pixels high, and pages up to 500 pixels wide show one 130 high.
// A clip stores four times its own size.
const { width, height, viewport } = small
  ? { width: 236, height: 130, viewport: { width: 390, height: 844 } }
  : { width: 472, height: 265, viewport: { width: 1440, height: 900 } };
const sizes = { drawn: 1, sharp: 2 };
const frames = cache + '/frames';
rmSync(frames, { recursive: true, force: true });
for (const size in sizes) mkdirSync(frames + '/' + size, { recursive: true });

// Edge smoothing depends on where the art sits, so draw it in place on the approved page.
const browser = await chromium.launch({ args: ['--disable-gpu', '--force-color-profile=srgb', '--disable-lcd-text',
  '--disable-partial-raster', '--default-tile-width=2048', '--default-tile-height=2048'] });
const mock = { focus: 'playing', pause: 'pause' }[id];
async function open(deviceScaleFactor) {
  const page = await browser.newPage({ viewport, deviceScaleFactor, reducedMotion: 'reduce' });
  await page.goto(pathToFileURL(resolve(`docs/mocks/pages/video/${mock}.html`)).href + '?chrome=0');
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
  if (!small) {
    const { page, clip } = await open(4);
    await page.screenshot({ path: out + '.png', clip, fullPage: true });
  }
} finally {
  await browser.close();
}

const pixels = size => `${frames}/${size}.rgb`;
for (const size in sizes) run('ffmpeg', ['-y', '-loglevel', 'error', '-i', `${frames}/${size}/%03d.png`,
  '-f', 'rawvideo', '-pix_fmt', 'rgb24', pixels(size)]);
const colour = 'setparams=range=pc:colorspace=bt709:color_primaries=bt709:color_trc=bt709';
// Each breath opens with a nearly lossless picture at rest. The swell needs far less detail.
const encode = (source, target, detail) => run('ffmpeg', ['-y', '-loglevel', 'error', '-f', 'rawvideo', '-pix_fmt', 'yuvj420p',
  '-video_size', `${width * 4}x${height * 4}`, '-framerate', String(fps), '-i', source, '-vf', colour,
  '-c:v', 'libx264', '-preset', 'slow', '-tune', 'animation', '-crf', '30', '-g', String(breath),
  '-x264-params', 'scenecut=0' + detail, target]);
const still = (clip, at = 0) => run('ffmpeg', ['-loglevel', 'error', '-ss', String(at), '-i', clip, '-frames:v', '1',
  '-f', 'rawvideo', '-pix_fmt', 'yuvj420p', '-'], { maxBuffer: 1e8 });

const sources = Object.entries(sizes).map(([size, scale]) => [openSync(pixels(size)), Buffer.alloc(width * height * 3 * scale ** 2)]);
const packed = cache + '/packed.yuv', target = openSync(packed, 'w');
let rest;
const half = breath / 2, size = width * height * 24;
for (let i = 0; i <= half; i++) {
  for (const [file, buffer] of sources) if (readSync(file, buffer) !== buffer.length) throw Error('Short frame ' + i);
  const pictures = sources.map(([, buffer]) => buffer);
  if (!i) {
    rest = Buffer.from(pictures[0]);
    // Keep the settled encoding. Encoding this picture beside others would move its values again.
    settle(picture => {
      writeFileSync(cache + '/rest.yuv', picture);
      encode(cache + '/rest.yuv', cache + '/rest.mp4', ':aq-mode=0:zones=0,0,q=1');
      return still(cache + '/rest.mp4');
    }, ...pictures, width, height);
    continue;
  }
  const picture = pack(...pictures, width, height);
  writeSync(target, picture, 0, size, (i - 1) * size);
  // The swell falls the way it rose.
  if (i < half) writeSync(target, picture, 0, size, (breath - i - 1) * size);
}
for (const file of [target, ...sources.map(([file]) => file)]) closeSync(file);
encode(packed, cache + '/swell.mp4', '');
writeFileSync(cache + '/breaths.txt', "file 'rest.mp4'\nfile 'swell.mp4'\n".repeat(seconds * fps / breath));

let sound = ['-i', cache + '/voice.wav', '-map', '0:v', '-map', '1:a', '-c:a', 'aac'];
if (keepSound) sound = ['-i', whole + '.mp4', '-map', '0:v', '-map', '1:a', '-c:a', 'copy'];
else {
  const { seconds: length, cues, paragraphs } = JSON.parse(readFileSync(cache + '/timing.json'));
  if (length !== seconds) throw Error('Unexpected length');
  const stamp = at => [at / 3600, at / 60 % 60, at % 60].map(part => String(Math.floor(part)).padStart(2, '0')).join(':') + '.000';
  writeFileSync(out + '.vtt', 'WEBVTT\n\n' + cues.map(({ start, end, text }) =>
    stamp(start) + ' --> ' + stamp(end) + '\n' + text + '\n').join('\n'));
  writeFileSync(out + '.transcript.json', JSON.stringify({ id, release: 'v1', paragraphs }, null, 2) + '\n');
}
const next = cache + '/' + id + '.mp4';
run('ffmpeg', ['-y', '-loglevel', 'error', '-f', 'concat', '-i', cache + '/breaths.txt', ...sound,
  '-c:v', 'copy', '-map_metadata', '-1', '-movflags', '+faststart', next]);
for (const at of [0, 90, 170]) {
  const wrong = misses(still(next, at), rest, width, height).length;
  if (wrong) throw Error(`${wrong} pixels at ${at} seconds miss the drawn colour`);
}
renameSync(next, out + '.mp4');
