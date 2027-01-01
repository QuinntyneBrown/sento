# Audio and visual action review

**Candidate v1 · unsigned.** The sound sheet records the audible start in seconds from decoded AAC. Each row gives the instruction a learner hears without the picture. See the complete selectable transcripts for [Feelings in focus](../../tests/candidate/content/v1/focus.transcript.json) and [A moment to pause](../../tests/candidate/content/v1/pause.transcript.json).

| Lesson | Onset | Sound or spoken action |
|---|---:|---|
| Focus | 0.000 | Soft chime opens the lesson. |
| Focus | 1.050 | The scene. A path curves through green hills. |
| Focus | 4.066 | Guide asks the learner to follow its bend. |
| Focus | 90.045 | Guide asks where the tension is. |
| Focus | 165.026 | Coach asks for a name that fits. |
| Pause | 0.000 | Soft chime opens the lesson. |
| Pause | 1.050 | The scene. A path curves through green hills. |
| Pause | 4.066 | Guide asks the learner to follow its bend. |
| Pause | 90.061 | Guide asks the learner to let the breath finish. |
| Pause | 165.061 | Coach asks for the first words of the reply. |

FFmpeg decoded each soundtrack to mono at 16 kHz. Silence detection used −40 dB and a 10 ms minimum. WebVTT starts at 0, 1, 4, 90 and 165 seconds. The largest measured difference is 66 ms. Review frames at 0, 5, 90 and 179 seconds. The landscape never changes apart from its slow swell, so no action depends on the picture.

Heart narrates every line. Check phrasing, the long quiet stretches and intelligibility during human review. The spec measures audio energy in each window and pins the reviewed MP4 bytes. Neither a waveform nor automatic speech recognition establishes editorial approval.

## Sign-off still required

Review the exact scripts, sound, visuals and text together, then listen again without the picture. Record the reviewer, date and decision against the hashes below in the independently signed inventory. If media changes, repeat the comparison before updating the spec. Do not promote these clips from candidate storage on the strength of these checks alone.

| File | SHA-256 |
|---|---|
| focus.mp4 | fcf63c3e10a5e24df4048d908356f8bf5db228167fadbe6819113cbd239b61e8 |
| pause.mp4 | ec809f44becf37a62d8c4e029390b397cb24273f8ae30e9fffb98304b049d868 |
| focus-small.mp4 | 45be88ea012abf3dc6759b0838ac358c528917e499058a6988d76b96ad3c7d7c |
| pause-small.mp4 | 84e9f33e23dbc2a20679a45e373bcebbb8fa17445af231e97f62c4348a2317a0 |
| focus.vtt | 3a0b30ec219160c93f6dbfd78d0facee472e5e21c8611a1633ed8f1810a820b7 |
| pause.vtt | 69bff128b69e928a8755a9e5d374889fc7f9af85b54fb5c765e1bf675388cd16 |
| focus.transcript.json | 9e8e916d79e29f014d14fa2d129de9084baf10ecfb25160b52d55eb761ccb1d3 |
| pause.transcript.json | 19b24aae6dd1a73f7145f9068089a9c7c4c566603655ce050e771144101d41e7 |
