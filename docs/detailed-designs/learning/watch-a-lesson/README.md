# Watch a lesson

## Overview

A video lesson combines moving images, speech and described actions. Captions are timed text. A transcript presents the complete lesson independently of the media stream.

## Narration

For [L2-006.4](../../../specs/L2.md#l2-006-real-playback), the build retrieves a pinned Kokoro model and Heart voice through the Hugging Face Hub API. Local inference produces mono 24 kHz samples for the scene and both script roles. The script gives each prompt a time in a three-minute lesson. A chime opens it. Reject empty or overlong speech before encoding, leaving the remaining time silent. The browser receives the finished AAC track with the existing video. Verify the decoded speech against Heart for every cue and renew the unsigned sound sheet whenever the track changes.

## Description

**Components and dependencies.** `PlayerPanel` presents the interaction. `PlaybackSession.load` maps `MediaSet` to `PlayerState`. The [shared contracts](../../README.md) connect this feature to L2-004, L2-016, L2-020.

The panel creates a paused HTML video with inline playback, a reserved aspect ratio and metadata duration from the manifest. Play starts a same-origin byte-range request. Playing, pause, seeked and ended events drive labelled controls. The position display follows media time. A slider and tap controls seek after metadata loads. End offers Replay from zero and a named exercise. A later seek supersedes an unfinished seek. Read the settled position from the media element. Replay clears the end notice and starts at zero. An example-data preview shows its cover again at the end, until Replay or a seek. No player event writes progress.

The session toggles an English WebVTT track between showing and disabled. A separate text request loads selectable transcript paragraphs even after a rejected play promise. The publishing review aligns speech, speaker changes and sound cues to the audio. Narration explains each necessary visual action. Each failed resource has its own retry. Replacing the stream retains the lesson, caption preference and last playable time.

**Candidate delivery (023).** The reader checks the release and video ID against the catalogue. It derives the poster, MP4 and caption paths from that pair. The server accepts single byte ranges and reports the full size on an unsatisfiable request. Retry reloads the same source. The example-data preview first tries an RGB clip for the picture's size, and plays the ordinary MP4 if the browser can't decode it. The browser decodes frames locally. Tests measure the interval from activation to a changed frame and two seconds of media time. Release admission still requires the signed inventory.

Use one named practice link after the transcript, as in the [ready state](../../../mocks/pages/video/pause.html). A standalone lesson always offers it. A plan step leads with Mark complete and shows practice when the complete text is open or playback ends. Closing the text before the end hides it again. A stream failure cannot take away the text route. Neither route records completion.

Keep the caption and transcript controls outside the video element. The browser clocks cues against the media timeline. While playback is paused, leave out a speaker's name that repeats the previous speaker. Load the transcript on demand and render its paragraphs as plain text. Verify the lesson identifier before showing text. Compare the audio without picture against an independent action list and bind the review to the exact media bytes. A changed clip needs fresh review.

**Acceptance test design.** Each row names a proposed test in `tests/acceptance/watch-a-lesson.spec.mjs`. The [test strategy](../../README.md) defines shared fixtures, objects and evidence.

| Test | Given, when, then | Setup and verification |
| --- | --- | --- |
| `L2-006.1` | Given each published video on both journey devices, when opened, then playback is paused and the title, duration and play control are present. | PlayerPanel on every published source. Check paused indicator, title, minutes and enabled Play. |
| `L2-006.2` | Given a successful media response, when play is activated, then a decoded frame appears and playback time advances by at least two seconds within five seconds on the L2-022 connection. | PlayerPanel on shaped link. Poll decoded frame callback and clock delta against click timestamp. Check visible moving picture and elapsed label. |
| `L2-006.3` | Given playing media, when paused, sought to midpoint, resumed and played to completion, then time stops while paused, resumes within one second of midpoint and ends with replay and a related activity available. | Pause and compare media time across animation frames. Seek to half and check seeked position and resumed clock. Await actual end and open Replay then activity. |
| `L2-007.1` | Given each lesson, when captions are enabled, then synchronized text covers all speech, speaker changes and meaningful sounds with cue starts within one second of the corresponding audio and can be turned off again. | Toggle captions twice. Compare active cues with independently timed speech and sound sheet. Review visible synchronization. |
| `L2-007.2` | Given playback blocked or disabled, when the transcript opens, then selectable text includes all spoken content, relevant sounds and essential visual information in sequence. | Block stream only. Select transcript text and compare ordered paragraphs with annotated script. Restore stream. |
| `L2-007.3` | Given an instructional visual, when the audio alone is reviewed, then narration or an accessible described track conveys every action required to follow the lesson. | Listen without picture and check each action against storyboard. Reject a missing action and review corrected narration. |

## Requirements

| L2 ID | Refines (L1) | Requirement |
| --- | --- | --- |
| `L2-006` | `L1-003` | Serve working video lessons with learner-controlled playback. |
| `L2-007` | `L1-003` | Provide captions and a readable transcript for every video. |

## Diagrams

### C4 context

The learner uses Sento to watch a lesson.

![Watch a lesson — C4 context](diagrams/c4-context.png)

### C4 container

The Sento web app accesses media origin through HTTPS range and text.

![Watch a lesson — C4 container](diagrams/c4-container.png)

### C4 component

`PlayerPanel` delegates `MediaSet` processing to `PlaybackSession`.

![Watch a lesson — C4 component](diagrams/c4-component.png)

### Class structure

`MediaSet` carries the fields that `PlaybackSession` uses for this operation.

![Watch a lesson — Class structure](diagrams/class-structure.png)

### Real playback

`L2-006` — Play requests actual media bytes. A stream failure leaves the transcript within reach.

![Watch a lesson — Real playback](diagrams/sequence-l2-006.png)

### Equivalent media alternatives

`L2-007` — Captions and transcript use independent requests. Retrying one retains the other.

![Watch a lesson — Equivalent media alternatives](diagrams/sequence-l2-007.png)
