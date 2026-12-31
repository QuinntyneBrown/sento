# Sento

Sento is a planned educational web app for building emotional intelligence and
self-awareness. The aim is to help learners recognize an emotion, notice what
triggered it and choose a response they can practice.

**Current status** — The repository contains the [project brief](docs/project-brief.md)
and contributor tools from [Bozza](https://github.com/QuinntyneBrown/bozza).
The home page, library, guides and personal plans run locally with isolated candidate content. Release admission depends on issue 004.

## Planned learning experience

- Search or browse by topic to find articles and videos with captions and transcripts.
- Follow a structured learning plan to practice naming emotions, spotting patterns,
  building empathy, managing reactions and reflecting on progress.
- Create a personal plan, set a goal, choose exercises and return to track progress.

For example, a learner who notices frustration during disagreements could explore
common triggers, choose a pause-and-reflect exercise and review how it went after
their next conversation.

## Quick start

**Prerequisites** — Install Git and use a terminal with a POSIX shell and a text
editor. Use Node.js 22 or newer to run the reader and Playwright.

From a directory where you can create a new `sento` folder, run

```sh
git clone https://github.com/QuinntyneBrown/sento.git
cd sento
cat docs/project-brief.md
git status --short --branch
```

You should see the Sento brief followed by `## main...origin/main` with no
changed files. If you already have a checkout, open it and run the last two
commands from its root.

## Local development

Run `npm run deploy:local` from the repository root and open [the local example](http://127.0.0.1:4322/).
This serves the current checkout, including saved edits. Refresh to see static file changes.
Stop with Ctrl+C before restarting or using `npm run preview`, which starts the same server.
The local rehearsal uses OpenSSL 3 to generate a temporary self-signed certificate. HTTP redirects to HTTPS on port 4323. Browser storage is separate from older HTTP previews.

Choose **Browse guided plans** to preview either outline or **Build a personal plan** to choose a goal and exercises. After saving, select the Sento logo and **Resume my plans**. Home checks only whether this browser has saved work.

From home, open **What is this feeling?**, open **Media credits** under the illustration
and choose **Back to article**. The preview uses local example data and cannot publish.
Follow **Try Body scan** to open its exercise.

Choose **Explore lessons** from the reader or open [the library](http://127.0.0.1:4322/explore).
Try **Name emotions**, search for **meeting**, then open **What is this feeling?**.
Finish Body scan without writing and choose **Explore more** to return to the matching card
in browsers with the Navigation API. Elsewhere use browser Back twice for the same result.
**Clear all** shows all five topics again. Stop the server with Ctrl+C.
Open [Explore](http://127.0.0.1:4322/explore), choose **Name emotions**,
open a card and use browser Back to return to it. The local candidate has five article and exercise pairs and two [original video lessons](docs/videos/README.md).
Open [Feelings in focus](http://127.0.0.1:4322/lesson/focus) or
[A moment to pause](http://127.0.0.1:4322/lesson/pause). Select Play to start or Captions for English text.
Use the slider or arrow keys to seek. At the end, replay the lesson or open its named exercise.
Choose Back to explore to leave practice without finishing.
For the five-topic fixture run `node tests/acceptance/practice-server.mjs`
and open `/explore` on its printed origin. Only that fixture substitutes test headings for video and plan destinations.
The server binds to loopback and serves static files directly. There is no build step.
The isolated [candidate](tests/candidate/) uses the original
[article](docs/mocks/pages/article/default.html) and [exercise](docs/mocks/pages/exercise/default.html)
mock text. It carries no release approval.

### Prepare the first pair for review

Run `npm run review:lesson -- ../lesson-review` with a fresh directory outside
Git. Compare the three files in `assets` with `manifest.json` and the preview.
The draft `unsigned.json` leaves unverified authorship and rights fields empty.
The illustration credit demonstrates placement under synthetic terms.
Confirm authorship, source, actual permissions, credit and editorial suitability
with independent reviewers. Keep the completed ledger, proofs, signatures and
trust material outside Git and the served directory. Follow the
[release checks](docs/issues/readiness.md#restricted-release-evidence)
on the complete distribution before release.

## Testing

Before committing, run these commands from the repository root.

```sh
git diff --check HEAD
git diff HEAD
git status --short
```

The first command reports whitespace errors and is silent on success. The second
shows staged and unstaged edits to tracked files. Check the status output for
new files and stage any intended additions before repeating the diff checks.

Install dependencies and Chromium with `npm ci` and `npx playwright install chromium`.
Run `npm test` for the viewer and `npx playwright test` for the full suite,
including the reader on touch mobile and desktop in both themes.
The tests start their own servers.

## Documentation

- The [project brief](docs/project-brief.md) defines the learning goals,
  accessibility expectations and privacy requirements.
- [AGENTS.md](AGENTS.md) is the shared instruction file. [CLAUDE.md](CLAUDE.md)
  and [GEMINI.md](GEMINI.md) reference it.
- [Agent skills](.agents/skills/) and [Claude Code skills](.claude/skills/)
  contain task guides inherited from Bozza. Their examples may refer to tools
  or project files that Sento does not yet use.

## Contributing

1. Start from the latest `main`. Describe the learner need or documentation gap
   and how you'll verify the change.
2. Keep personal reflections private and out of the repository. Use fictional
   examples and only original or appropriately licensed media.
3. Make one focused change, run the checks above and review the staged files.
   Include the checks and results with your contribution.
4. If you have write access, commit and push to `main` after integrating any
   upstream changes and rechecking. Otherwise, propose the change in a GitHub issue.

## License

Sento is distributed under the [MIT License](LICENSE). The bundled skills
originated in Tutti and were included through Bozza.

### Rehearse delivery health locally

Set a temporary SENTO_OPERATOR_PASSWORD privately in the job environment and run
`node tools/health.mjs` with OpenSSL 3 available. Use the printed HTTPS health
URL with username `operator` and that password. The certificate is self-signed
for loopback only. A separate HTTP probe target serves local examples. Check
the first readings after one minute. The dashboard refreshes every minute.

Only the local terminal receives transition notices. Stop with Ctrl+C and
remove the temporary password from the environment. History, metrics and
pending notices last for this process only. Run
`npx playwright test tests/acceptance/monitor-delivery.spec.mjs` to reproduce
the fault and recovery sequence with a controlled clock.
