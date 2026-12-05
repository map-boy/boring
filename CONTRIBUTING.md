# Contributing

Thank you for helping. Small pull requests are best.

## Setup

```powershell
npm install
npm run dev
```

## Before you open a pull request

```powershell
npm run ci
```

This runs the content check, typecheck, lint, unit tests, build and size budget. CI runs the same.

## Adding or fixing cards

1. Edit the right file in `content/packs/` (one line per card). The format is at the top of each file.
2. Follow [docs/CONTENT_GUIDELINES.md](docs/CONTENT_GUIDELINES.md). Hard limits are not negotiable.
3. Run `npm run check:content`, then `npm run content`.
4. Write original text. Never copy lists from other apps or websites.

Fixing Kinyarwanda? See [docs/REVIEW.md](docs/REVIEW.md).

## Code rules

- Game rules go in `src/engine/` as pure functions with tests. No React or browser APIs there.
- All user-facing text goes in `src/i18n/*.json`. Add the key to all three files.
- No new dependency without a reason written in the pull request.
- No network calls. No analytics. No ads SDKs.

## Commits

Short, present tense: `Add elders cards`, `Fix spinner tick on iOS`.
