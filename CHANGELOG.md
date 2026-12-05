# Changelog

Format: [Keep a Changelog](https://keepachangelog.com/en/1.1.0/). Versions: [SemVer](https://semver.org/).

## [Unreleased]

## [0.3.1] - 2026-12-05

### Added
- Android app keeps the screen on during a game (local KeepAwake plugin).
- Settings > Test vibration.
- Review import: `npm run review:apply` takes a reviewer's CSV, fixes Kinyarwanda text and marks cards reviewed.
- Engine test coverage enforced in CI; e2e for the couple question, consent, accessibility and large text.
- Docs: group testing guide, store listing draft, release signing guide.

## [0.3.0] - 2026-12-05

### Added
- Full deck: 3,234 cards. Shy, friends (boys and girls) and couples 500+ each; elders, children and 18+ 400+ each. Half truths, half dares; levels easy/medium/deep 40/35/25.
- Couples: sweet tier (touch 0-2) and close tier behind the 18+ switch (touch 3: kisses, forehead touch, whispers).
- 18+ mode: flirty, non-explicit truths and dares; all touch is with the asker and passes the "Is this okay?" step.
- Content targets and the 400-round simulation are now enforced in CI.

### Changed
- Web bundle budget raised to 700 KB gzip (D-018).

## [0.2.0] - 2026-12-05

### Added
- Touch levels 0-3 with "Is this okay?" consent step; Skip swaps the card silently.
- "Are you a couple?" question for 2 players; group-only cards hidden for 2 players.
- No repeats across sessions, timer button with a gentle chime, how-to slides, larger text, forget history.
- Talk-only dares removed; dares are actions.

## [0.1.0] - 2026-12-05

### Added
- Game engine: fair crypto spinner (4-7 s), turn rules for 2 and many players, shuffle-bag deck, level progression, room safety filters.
- Screens: home, players, room, contract (hold to accept), game (spin, eye contact, choose, card drop), Safe Stop, end, settings, install guide.
- 420 cards (7 modes x 30 truths + 30 dares) in English, French and machine-drafted Kinyarwanda.
- Content checker (schema, duplicates, banned terms, length, translations, audience rules) and CSV export for review.
- PWA: manifest, offline service worker, icons. Capacitor config for Android.
- Docs, ADRs, CI workflow, PowerShell scaffold and Android build scripts.
