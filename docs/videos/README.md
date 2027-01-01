# Candidate video sources

These two original mini-lessons serve learners opening a video for the first time. Each takes three minutes and follows the transcript in its [approved mock](../mocks/pages/video/transcript.html). The narration describes the scene and gives every instruction. The time between prompts is quiet. The landscape swells by four percent over ten seconds, like a slow breath, and carries no required action. The player loads English WebVTT separately so learners can turn it off. Open Transcript before or during playback, including when the stream fails. See the [timed action review](alternatives.md).

- [Feelings in focus](01-focus/README.md) connects a sensation to a feeling.
- [A moment to pause](02-pause/README.md) makes room for a breath before a reply.

## Source and review

The words come from the [Feelings in focus](../mocks/pages/video/transcript.html) and [A moment to pause](../mocks/pages/video/pause.html) mocks. The pause mock names no speakers, so its lines use the same Guide and Coach roles as the other lesson. The scene is the mocks' own landscape, drawn in place from [playing](../mocks/pages/video/playing.html) and [pause](../mocks/pages/video/pause.html). Both sit under the repository [license](../../LICENSE). Earlier twenty-second clips with slide text, made for issue 023, remain in the Git history.

The Hugging Face Hub API downloads the [pinned Kokoro-82M ONNX model and Heart voice](https://huggingface.co/onnx-community/Kokoro-82M-v1.0-ONNX/tree/1939ad2a8e416c0acfeecc08a694d14ef25f2231). The scene description, Guide and Coach all use af_heart at 0.97 speed. Scripts stay local. After the first download, set `HF_HUB_OFFLINE=1` to rebuild from the cache. Playback needs no model or API access. A generated 740 Hz tone fades over 400 ms at the start. The build writes each timed moment to a separate transcript JSON file. The MP4 contains the sound and rendered pictures. It stores a 944 by 530 picture with every pixel doubled, in full-range BT.709, so each pixel keeps its own colour. The build picks stored values that average to the drawing's colours at the player's 265 px desktop height, and fails if the finished file misses one. The poster is the same picture at the clip's size. A second clip with the same sound stores the 130 px picture that pages up to 500 px wide show. The preview plays it only on standard-density screens, because a dense phone shows more detail than it holds. No font files or speech engine are redistributed.

These are candidate sources. Before distribution, record the responsible author, creator and evidence for each exported asset in the 004 inventory. Have the reviewer check the script, voice output, rights, captions and required notices against the exact bytes. Never reuse a test signature for admission.

## Rebuild from the root

Use Node 22 or later with Playwright Chromium, Python 3.12 and FFmpeg with libx264, zimg and AAC. Check the script, generate the narration, then build each clip. The same tool versions produce the same bytes.

```sh
python3.12 -m venv .cache/voice-env
. .cache/voice-env/bin/activate
python -m pip install -r tools/video-audio/requirements.txt
for folder in docs/videos/01-focus docs/videos/02-pause; do
  node tools/video-audio/generate-audio.mjs "$folder" --dry-run
  node tools/video-audio/generate-audio.mjs "$folder"
  node tools/video-build/build.mjs "$folder"
  node tools/video-build/build.mjs "$folder" --small
done
```

To redraw the picture and keep the sound, captions and transcript, skip the audio steps and pass `--keep-sound` to the build. Then rebuild the small clip, which copies its sound from the full one.

Check the frames in `.cache/01-focus/frames` and `.cache/02-pause/frames`. Regenerate and recheck all outputs together if a line or voice changes.

```sh
for clip in tests/candidate/content/v1/*.mp4; do
  ffprobe -v error -show_entries format=duration:stream=codec_name,width,height,nb_frames "$clip"
done
python tests/acceptance/narration.py
npx playwright test tests/acceptance/watch-a-lesson.spec.mjs
```
