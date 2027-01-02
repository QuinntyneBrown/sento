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
| focus.mp4 | 81456da87940b5b26dffee721911abefdfd60f6ed56304001371d9a607a42c2b |
| pause.mp4 | bb1e99395b208c82a7d8d12433cf5813e9ef9333cb49ccfa8c717bc9ea9f247e |
| focus-130.mp4 | 12283ae8c7fa746753d29ba886040b9cf7f4440d7fced2ce4a03bb7427785f88 |
| focus-265.mp4 | 4e4de25f8f8c6ef5a468f3f53b03abef3eb63fe43173a3375e833ba5f75c0630 |
| focus-530.mp4 | a7a040a6605d8353f22a38d5668e61568aa517deadc463dd859f006c9ed37e4f |
| pause-130.mp4 | 727578d0d4d9ca867574d296675a4163cfcff20ccea628402309bebac7d4bf4c |
| pause-265.mp4 | d519ca29a7c799b6447746cf9063552e065bcc9ef28dc7dc6406d1c98b885114 |
| pause-530.mp4 | 2c08793c173ca1a703ef93d4592d18af25b6b9253dc43b1142bbd2e59f7e1f65 |
| focus.vtt | 3a0b30ec219160c93f6dbfd78d0facee472e5e21c8611a1633ed8f1810a820b7 |
| pause.vtt | 69bff128b69e928a8755a9e5d374889fc7f9af85b54fb5c765e1bf675388cd16 |
| focus.transcript.json | 9e8e916d79e29f014d14fa2d129de9084baf10ecfb25160b52d55eb761ccb1d3 |
| pause.transcript.json | 19b24aae6dd1a73f7145f9068089a9c7c4c566603655ce050e771144101d41e7 |
