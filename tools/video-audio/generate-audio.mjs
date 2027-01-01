// Place each spoken line of a three-minute lesson on its clock. Synthesize all lines in one model session.
import { execFileSync as run } from 'node:child_process';
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { basename } from 'node:path';

const seconds = 180, rate = 24000;
const folder = process.argv[2];
const cache = '.cache/' + basename(folder);
const [title, ...parts] = readFileSync(folder + '/script.md', 'utf8').trim().split('\n\n');
if (!/^# \d+ · .+$/u.test(title) || !parts.length || parts.length % 2) throw Error('Expected a title and timed moments');
const moments = [];
for (let i = 0; i < parts.length; i += 2) {
  const [, minutes, rest] = /^## (\d\d):(\d\d)$/.exec(parts[i]) ?? [];
  // A moment can open with a sound and describe the picture before a named speaker.
  const [, sound, scene, speaker, line] = /^(?:(\[Soft chime\]) )?([\w ,.?]+ )?(Guide|Coach): ([\w ,.?]+)$/.exec(parts[i + 1]) ?? [];
  if (!minutes || !line) throw Error('Invalid moment ' + parts[i]);
  moments.push({ at: minutes * 60 + +rest, sound, text: parts[i + 1],
    lines: [scene && { text: scene.trim() }, { text: line, speaker }].filter(Boolean) });
}
const lines = moments.flatMap(moment => moment.lines);
console.log(moments, 'Estimated speech seconds', lines.map(line => line.text.split(' ').length * 60 / 155));
if (!process.argv.includes('--dry-run')) {
  mkdirSync(cache, { recursive: true });
  run('python3', ['tools/video-audio/heart.py', cache, ...lines.map(line => line.text)], { stdio: 'inherit' });
  const track = Buffer.alloc(seconds * rate * 2);
  const cues = [];
  for (const [index, { at, sound, lines: spoken }] of moments.entries()) {
    let start = at;
    if (sound) {
      // A fading chime opens the lesson a second before the first words.
      run('ffmpeg', ['-loglevel', 'error', '-f', 'lavfi', '-i', `sine=f=740:d=0.4:r=${rate},afade=t=out:d=0.4`,
        '-f', 's16le', '-']).copy(track, start * rate * 2);
      cues.push({ start, text: sound });
      start += 1;
    }
    for (const { text, speaker } of spoken) {
      const pcm = readFileSync(cache + '/' + lines.findIndex(line => line.text === text) + '.pcm');
      // Start the next line on a whole second after a short rest.
      const end = start + Math.ceil(pcm.length / rate / 2 + 0.4);
      if (!pcm.length || end > (moments[index + 1]?.at ?? seconds)) throw Error('Check duration of ' + text);
      pcm.copy(track, start * rate * 2);
      cues.push({ start, text: speaker ? speaker + ': ' + text : text });
      start = end;
    }
  }
  // Hold each caption long enough to read, up to the next one.
  for (const [i, cue] of cues.entries()) cue.end = Math.min(cue.start + 6, cues[i + 1]?.start ?? seconds);
  run('ffmpeg', ['-y', '-loglevel', 'error', '-f', 's16le', '-ar', String(rate), '-ac', '1', '-i', '-',
    '-metadata', 'artist=Kokoro af_heart', cache + '/voice.wav'], { input: track });
  writeFileSync(cache + '/timing.json', JSON.stringify({ seconds, cues,
    paragraphs: moments.map(({ at, text }) => stamp(at) + ' · ' + text) }));
}

function stamp(at) {
  return [at / 60, at % 60].map(part => String(Math.floor(part)).padStart(2, '0')).join(':');
}
