# Audio and visual action review

**Candidate v1 · unsigned.** The sound sheet records the audible start in seconds from decoded AAC. Each row pairs the screen prompt with the instruction a learner hears without the picture. See the complete selectable transcripts for [Feelings in focus](../../tests/candidate/content/v1/focus.transcript.json) and [A moment to pause](../../tests/candidate/content/v1/pause.transcript.json).

| Lesson | Onset | Screen | Sound or spoken action |
|---|---:|---|---|
| Focus | 0.075 | Before a talk | Guide describes a faster heartbeat before speaking. |
| Focus | 4.000 | Before a talk | Soft chime introduces the coach. |
| Focus | 5.047 | Worried? | Coach asks about losing your place. |
| Focus | 10.039 | Excited? | Compare excitement about sharing an idea. |
| Focus | 15.043 | Which fits? | Try both words and choose the closer one. |
| Pause | 0.021 | Plans change | Guide describes typing “again?” after a cancellation. |
| Pause | 4.000 | Plans change | Soft chime introduces the coach. |
| Pause | 5.096 | One breath | Coach asks for one slow breath before sending. |
| Pause | 10.046 | Disappointed | Name the feeling and hear the example. |
| Pause | 15.043 | A new invitation | Ask to meet tomorrow. |

FFmpeg decoded each soundtrack to mono at 16 kHz. Silence detection used −40 dB and a 450 ms minimum (10 ms for the initial silence). WebVTT starts at 0, 4, 5, 10 and 15 seconds. The largest measured difference is 96 ms. Review frames at 1, 4.3, 6, 11 and 16 seconds. The sun, hills, progress line and slow zoom carry no required action.

Heart narrates both roles. Check phrasing and intelligibility during human review. The spec measures audio energy in each window and pins the reviewed MP4 bytes. Neither a waveform nor automatic speech recognition establishes editorial approval.

## Sign-off still required

Review the exact scripts, sound, visuals and text together, then listen again without the picture. Record the reviewer, date and decision against the hashes below in the independently signed inventory. If media changes, repeat the comparison before updating the spec. Do not promote these clips from candidate storage on the strength of these checks alone.

| File | SHA-256 |
|---|---|
| focus.mp4 | 4bf1ba7b00dc0fe608123c9150dc074ffd2df3ac899785d4fe58eaf7d7e9a3f7 |
| pause.mp4 | 8ed6b2d1efb1863d4ae1f8fb11094c14ef79b5d7bac08a60e4c7e6b0701f23ef |
| focus.vtt | c87bf8120457723e3cb499a6a017233d2ca15d7656f472567995c4f557b0600d |
| pause.vtt | abebdbc98e7c106aaabd0f6e16f798bc46b9cb5483d68d5a454bf9df714c3af7 |
| focus.transcript.json | 2416164820c99999009a87bc496f8662f6fe42de0eb24d236dac5a611230ce4d |
| pause.transcript.json | 9b7d3855c5511a7aebd9548d4582e34017b917531f4469b6409c98dd0fe9c4e6 |
