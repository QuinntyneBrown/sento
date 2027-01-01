// Build the RGB clips that the example-data preview plays. Run build.mjs first. Each takes its sound from that clip.
//
// RGB video keeps every colour in the drawing, so flat areas match at any size. A clip
// shown at its own size matches everywhere. The file name ends with the picture's height.
import { linkSync, mkdirSync, renameSync, writeFileSync } from 'node:fs';
import { execFileSync as run } from 'node:child_process';
import { basename } from 'node:path';
import { breath, draw, fps, seconds } from './draw.mjs';

const folder = process.argv[2], id = basename(folder).slice(3);
const out = 'tests/candidate/content/v1/' + id;
const desktop = { width: 472, height: 265, viewport: { width: 1440, height: 900 } };
const phone = { width: 236, height: 130, viewport: { width: 390, height: 844 } };
const ffmpeg = (...args) => run('ffmpeg', ['-y', '-loglevel', 'error', ...args], { maxBuffer: 1e8 });
const rgb = (...input) => ffmpeg(...input, '-frames:v', '1', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-');
const colour = 'format=gbrp,setparams=range=pc:colorspace=gbr:color_primaries=bt709:color_trc=iec61966-2-1';

async function build(height, page, scale) {
  const cache = `.cache/${basename(folder)}-${height}`, frames = cache + '/frames';
  await draw(id, page, { art: scale }, frames);
  const still = index => `${frames}/art/${String(index).padStart(3, '0')}.png`;
  // The swell falls the way it rose.
  mkdirSync(frames + '/swell');
  for (let i = 1; i < breath; i++) linkSync(still(Math.min(i, breath - i)), `${frames}/swell/${String(i).padStart(3, '0')}.png`);
  const encode = (input, target, ...detail) => ffmpeg('-framerate', String(fps), ...input, '-vf', colour,
    '-c:v', 'libvpx-vp9', '-g', String(breath), '-row-mt', '1', ...detail, target);
  // Each breath opens with a lossless picture at rest. The swell needs far less detail.
  encode(['-i', still(0)], cache + '/rest.mp4', '-lossless', '1');
  encode(['-start_number', '1', '-i', frames + '/swell/%03d.png'], cache + '/swell.mp4', '-crf', '24', '-b:v', '0', '-auto-alt-ref', '0');
  writeFileSync(cache + '/breaths.txt', "file 'rest.mp4'\nfile 'swell.mp4'\n".repeat(seconds * fps / breath));
  const next = cache + '/clip.mp4';
  ffmpeg('-f', 'concat', '-i', cache + '/breaths.txt', '-i', out + '.mp4', '-map', '0:v', '-map', '1:a',
    '-c', 'copy', '-map_metadata', '-1', '-movflags', '+faststart', next);
  const drawn = rgb('-i', still(0));
  for (const at of [0, 90, 170]) if (!rgb('-ss', String(at), '-i', next).equals(drawn)) throw Error(`The picture at ${at} seconds misses the drawing`);
  renameSync(next, `${out}-${height}.mp4`);
}

await Promise.all([build(130, phone, 1), build(265, desktop, 1), build(530, desktop, 2)]);
