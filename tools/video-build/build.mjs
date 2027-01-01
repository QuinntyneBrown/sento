// Draw the landscape over one slow breath, then loop it under the narration.
import { chromium } from 'playwright';
import { copyFileSync, readFileSync, rmSync, mkdirSync, writeFileSync } from 'node:fs';
import { execFileSync as run } from 'node:child_process';
import { basename, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';

const folder = process.argv[2];
const cache = '.cache/' + basename(folder);
const id = basename(folder).slice(3);
const out = 'tests/candidate/content/v1/' + id;
const { seconds, cues, paragraphs } = JSON.parse(readFileSync(cache + '/timing.json'));
const fps = 24, breath = 10 * fps;
const frames = cache + '/frames';
rmSync(frames, { recursive: true, force: true });
mkdirSync(frames, { recursive: true });
const browser = await chromium.launch();
try {
  const page = await browser.newPage({ viewport: { width: 1920, height: 1080 } });
  await page.goto(pathToFileURL(resolve('docs/videos/assets/scene.html')).href);
  await page.evaluate(lesson => document.body.dataset.lesson = lesson, id);
  for (let i = 0; i < breath; i++) {
    // The picture rests at its drawn size at the start, every ten seconds and at the end.
    const scale = 1 + 0.04 * Math.sin(Math.PI * i / breath) ** 2;
    await page.locator('svg').evaluate((art, scale) => art.style.transform = `scale(${scale})`, scale);
    await page.screenshot({ path: `${frames}/${String(i).padStart(3, '0')}.png` });
  }
} finally {
  await browser.close();
}
const stamp = at => [at / 3600, at / 60 % 60, at % 60].map(part => String(Math.floor(part)).padStart(2, '0')).join(':') + '.000';
writeFileSync(out + '.vtt', 'WEBVTT\n\n' + cues.map(({ start, end, text }) =>
  stamp(start) + ' --> ' + stamp(end) + '\n' + text + '\n').join('\n'));
writeFileSync(out + '.transcript.json', JSON.stringify({ id, release: 'v1', paragraphs }, null, 2) + '\n');
copyFileSync(frames + '/000.png', out + '.png');
// Full range and zscale's exact rounding keep the flat colours within one level of the drawing.
// The sun rounds one level off, so lut moves it to the stored value that decodes to #ff7544.
const picture = 'zscale=matrix=709:range=full:dither=none,format=yuv420p,' +
  "lutyuv=y='if(eq(val,143),144,val)':u='if(eq(val,88),87,val)':v='if(eq(val,199),201,val)'," +
  'setparams=range=pc:colorspace=bt709:color_primaries=bt709:color_trc=bt709';
run('ffmpeg', ['-y', '-loglevel', 'error', '-stream_loop', '-1', '-framerate', String(fps), '-i', frames + '/%03d.png',
  '-i', cache + '/voice.wav', '-vf', picture,
  '-c:v', 'libx264', '-preset', 'slow', '-tune', 'animation', '-crf', '27', '-g', '240',
  '-c:a', 'aac', '-t', String(seconds), '-map_metadata', '-1', '-movflags', '+faststart', out + '.mp4']);
