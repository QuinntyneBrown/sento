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
  cues.push({ text, start: i * 2.5, speaker: i === 0 ? 'Guide' : 'Coach' });
}
console.log(cues, 'Estimated speech seconds', cues.map(c => c.text.split(' ').length * 60 / 155));
if (!process.argv.includes('--dry-run')) {
  mkdirSync(cache, { recursive: true });
  const audio = cues.map(({ text, speaker }) => {
    const voice = speaker === 'Guide' ? 'en-us+f2' : 'en-us';
    const wav = run('espeak-ng', ['-v', voice, '-s', '155', '--stdout', text]);
    const pcm = run('ffmpeg', ['-loglevel', 'error', '-i', '-', '-ar', '24000', '-ac', '1', '-f', 's16le', '-'], { input: wav });
    const beat = Buffer.alloc(5 * 24000 * 2);
    if (!pcm.length || pcm.length > beat.length) throw Error('Check duration of ' + text);
    pcm.copy(beat);
    if (speaker === 'Guide') {
      // A single fading chime marks the transition from scenario to instruction.
      if (pcm.length > 4 * 24000 * 2) throw Error('No room for the transition chime');
      const chime = run('ffmpeg', ['-loglevel', 'error', '-f', 'lavfi', '-i',
        'sine=f=740:d=0.4:r=24000,afade=t=out:d=0.4', '-f', 's16le', '-']);
      chime.copy(beat, 4 * 24000 * 2);
    }
    return beat;
  });
  run('ffmpeg', ['-y', '-loglevel', 'error', '-f', 's16le', '-ar', '24000', '-ac', '1', '-i', '-', cache + '/voice.mp3'],
    { input: Buffer.concat(audio) });
  writeFileSync(cache + '/timing.json', JSON.stringify(cues));
}
