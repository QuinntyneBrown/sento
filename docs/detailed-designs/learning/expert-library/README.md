# Expert library

## Overview

The personal edition teaches from public videos, talks and writing by named experts. Sento summarizes each one in its own words, credits the person and links to the source. YouTube serves the videos. Sento stores only their IDs.

## Description

**Content.** `content/catalog.json` lists release `v2`. Each card points to `content/v2/<id>.json`. Video cards add `youtube`, `speaker`, `channel` and, where known, `published`. Every body carries `sources`, each with a title, an author, a role and an HTTPS link. A video is always its own first source. Synthetic lessons under `tests/candidate` stay as test fixtures.

**Serving.** `candidate({ library: true })` serves `content/` in place of the fixtures. `npm run deploy:local` and the local service use it. Home adds six featured videos and gives each starting card its real minutes. The Learn card uses the first plan’s.

**Check.** `npm run library:check` reports a missing source, a broken reference, a duplicate video, a moment past the end of its video or an invalid guided plan.

**Player.** `watch.js` shows a thumbnail with a play button. Choosing it, or a key idea, replaces the thumbnail with YouTube’s privacy-enhanced player at that second. Sento sends its address as the referrer because YouTube refuses to play without one. Offline, the lesson explains the problem and keeps its key ideas.

**Library.** Format buttons and an expert list appear only when the catalogue names speakers. Dated videos lead, newest first. Filters live in the history entry, like the topic and search.

**Third parties.** The content policy allows frames from `www.youtube-nocookie.com` and pictures from `i.ytimg.com`, and nothing else from outside. Pictures load without a referrer. YouTube learns that a picture or video was requested. Goals, plans and progress never leave the browser.

## Editorial rules

- Write from the video’s own captions or the publisher’s own page. Skip a video when neither is available.
- Attribute each idea to the person who said it. Quote at most fifteen words, word for word.
- State qualifications exactly. Jefferson Fisher is a trial lawyer and Emma McAdam a licensed therapist. Neither is a doctor.
- Say when evidence is limited or disputed. Leave out medical promises.
- Remind readers that lessons don’t replace professional care.

## Requirements

| L2 ID | Refines (L1) | Tests |
| --- | --- | --- |
| `L2-026` | `L1-002`, `L1-003` | `tests/acceptance/expert-library.spec.mjs` |
