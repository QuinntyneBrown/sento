"""Acceptance test for L2-006.4. Compare each decoded cue with Kokoro Heart."""
from pathlib import Path
import json
import subprocess

import numpy as np


def decode(path):
    raw = subprocess.check_output(['ffmpeg', '-v', 'error', '-i', path,
                                   '-ar', '24000', '-ac', '1', '-f', 'f32le', '-'])
    return np.frombuffer(raw, dtype='<f4')


folders = sorted(Path('docs/videos').glob('[0-9][0-9]-*'))
clips = sorted(Path('tests/candidate/content/v1').glob('*.mp4'))
assert clips and sorted(folder.name[3:] for folder in folders) == [clip.stem for clip in clips if '-' not in clip.stem]
for folder in folders:
    lesson = folder.name[3:]
    clip = Path('tests/candidate/content/v1') / (lesson + '.mp4')
    actual = decode(clip)
    # The RGB clips carry the same sound.
    for height in (130, 265, 530):
        assert np.array_equal(actual, decode(clip.with_stem(f'{lesson}-{height}'))), (lesson, height)
    subprocess.run(['node', 'tools/video-audio/generate-audio.mjs', folder], check=True)
    reference = Path('.cache') / folder.name / 'voice.wav'
    voice = subprocess.check_output(['ffprobe', '-v', 'error', '-show_entries',
                                     'format_tags=artist', '-of', 'csv=p=0', reference], text=True)
    assert voice.strip() == 'Kokoro af_heart', (lesson, voice)
    expected = decode(reference)
    cues = json.loads((Path('.cache') / folder.name / 'timing.json').read_text())['cues']
    spoken = [cue for cue in cues if not cue['text'].startswith('[')]
    assert [cue['start'] for cue in spoken] == [1, 4, 90, 165], (lesson, spoken)
    for start, end in ((cue['start'], cue['end']) for cue in spoken):
        cue = slice(start * 24000, end * 24000)
        similarity = np.corrcoef(actual[cue], expected[cue])[0, 1]
        print(lesson, start, similarity)
        assert similarity > .95, (lesson, start, similarity)
