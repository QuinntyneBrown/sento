# Candidate video sources

These two original mini-lessons serve learners opening a video for the first time. Each takes 20 seconds, rounded up to one minute in discovery. The narration gives every instruction. The sun and hills are decorative. The player loads English WebVTT separately so learners can turn it off. Open Transcript before or during playback, including when the stream fails. See the [timed action review](alternatives.md).

- [Feelings in focus](01-focus/README.md) connects a sensation to two possible feelings.
- [A moment to pause](02-pause/README.md) turns an impulsive reply into a question.

## Source and review

OpenAI Codex generated the scripts, slide layouts, vector artwork and cues for Sento issue 023 under the repository [license](../../LICENSE). The illustrations use Sento’s existing palette. The Hugging Face Hub API downloads the [pinned Kokoro-82M ONNX model and Heart voice](https://huggingface.co/onnx-community/Kokoro-82M-v1.0-ONNX/tree/1939ad2a8e416c0acfeecc08a694d14ef25f2231). Both Guide and Coach use af_heart at 0.97 speed. Scripts stay local. After the first download, set `HF_HUB_OFFLINE=1` to rebuild from the cache. Playback needs no model or API access. A generated 740 Hz tone fades over 400 ms at the handoff. The build combines each slide heading with its spoken line in a separate transcript JSON file. The MP4 contains the sound and rendered pictures. The poster is the first slide. No font files or speech engine are redistributed.

These are candidate sources. Before distribution, record the responsible author, creator and evidence for each exported asset in the 004 inventory. Have the reviewer check the script, voice output, rights, captions and required notices against the exact bytes. Never reuse a test signature for admission.

## Rebuild from the root

Use Node 22 or later with Playwright Chromium, Python 3.12 and FFmpeg with libx264 and AAC. Run the audio check, generate each five-second beat with silence after speech, then check slide order and inspect the PNGs before encoding.

```sh
python3.12 -m venv .cache/voice-env
. .cache/voice-env/bin/activate
python -m pip install -r tools/video-audio/requirements.txt
for folder in docs/videos/01-focus docs/videos/02-pause; do
  node tools/video-audio/generate-audio.mjs "$folder" --dry-run
  node tools/video-audio/generate-audio.mjs "$folder"
  node tools/video-build/build.mjs "$folder" --check
  node tools/video-build/build.mjs "$folder" --slides-only
done
```

Check the images in `.cache/01-focus` and `.cache/02-pause`. Keep the generated MP3s and timing files there for the build. Regenerate and recheck all outputs together if a line or voice changes.

```sh
for folder in docs/videos/01-focus docs/videos/02-pause; do
  node tools/video-build/build.mjs "$folder"
done
for clip in tests/candidate/content/v1/*.mp4; do
  ffprobe -v error -show_entries format=duration:stream=codec_name,width,height,nb_frames "$clip"
done
python tests/acceptance/narration.py
npx playwright test tests/acceptance/watch-a-lesson.spec.mjs
```
