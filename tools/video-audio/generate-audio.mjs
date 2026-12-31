// Four five-second beats. Keep the candidate voice offline and reproducible.
import { execFileSync as run } from 'node:child_process';
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { basename } from 'node:path';

const folder = process.argv[2];
const cache = '.cache/' + basename(folder);
const [title, ...parts] = readFileSync(folder + '/script.md', 'utf8').trim().split('\n\n');
if (!/^# \d+ · .+$/u.test(title) || parts.length !== 8) throw Error('Expected title and four sections');
const cues = [];
for (let i = 0; i < 8; i += 2) {
  const text = parts[i + 1];
  if (!/^## \w+$/.test(parts[i]) || !/^[\w ,.?]+$/.test(text)) throw Error('Invalid beat ' + i);
  cues.push({ text, start: i * 2.5 });
}
console.log(cues, 'Estimated speech seconds', cues.map(c => c.text.split(' ').length * 60 / 155));
if (!process.argv.includes('--dry-run')) {
  mkdirSync(cache, { recursive: true });
  const audio = cues.map(({ text }) => {
    const wav = run('espeak-ng', ['-v', 'en-us', '-s', '155', '--stdout', text]);
    const pcm = run('ffmpeg', ['-loglevel', 'error', '-i', '-', '-ar', '24000', '-ac', '1', '-f', 's16le', '-'], { input: wav });
    const beat = Buffer.alloc(5 * 24000 * 2);
    if (!pcm.length || pcm.length > beat.length) throw Error('Check duration of ' + text);
    pcm.copy(beat);
    return beat;
  });
  run('ffmpeg', ['-y', '-loglevel', 'error', '-f', 's16le', '-ar', '24000', '-ac', '1', '-i', '-', cache + '/voice.mp3'],
    { input: Buffer.concat(audio) });
  writeFileSync(cache + '/timing.json', JSON.stringify(cues));
}
