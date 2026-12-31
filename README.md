# Sento

Sento is a planned educational web app for building emotional intelligence and
self-awareness. The aim is to help learners recognize an emotion, notice what
triggered it and choose a response they can practice.

**Current status** — The repository contains the [project brief](docs/project-brief.md)
and contributor tools from [Bozza](https://github.com/QuinntyneBrown/bozza).
There is no application to run yet.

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
editor. The current checkout needs no dependency installation or configuration.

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

Start with the brief. Edit the relevant Markdown file and preview it in your
editor. Check that headings are easy to scan and links open the intended files.
There is no build step or development server.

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

There is no automated application test suite yet. When the app exists, test
both learning and personal planning on mobile and desktop. Include keyboard
navigation, video playback with captions, transcript access and returning to a
saved plan to review progress.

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
