# Design doc

## 1. Shape

A static web app wrapped in two shells:

```
            content/packs/*.txt --(build-content)--> src/data/cards.json
                                                        |
 src/engine (pure TS) <---- src/ui (React screens) -----+
        ^                         |
        |                    src/platform (storage, sound, vibration, wake lock, PWA)
   tests/ (node:test)             |
                     +------------+-------------+
                     |                          |
              PWA (static host,          Android APK
              service worker, iOS)       (Capacitor 8 WebView)
```

Modular monolith. One codebase, one build (`dist/`). No server.

## 2. Folder tree

```
boring/
  src/
    engine/      pure game rules: random, turns, deck, pool (safety filter), players
    ui/          React app: App.tsx router, screens/, components/
    platform/    browser and device APIs, all fail-soft
    i18n/        rw.json (default), en.json, fr.json, index.ts
    data/        cards.json (generated, do not edit)
    main.tsx     entry
    styles.css   all styles
  content/
    packs/       card sources, one folder per mode, batch files NN-*.txt (edit here)
    review/      reviewed.txt: card ids approved by a Kinyarwanda reviewer
    dist/        open dataset: cards.json, cards.csv (generated)
  native/        Android code copied into the generated android/ project (KeepAwake plugin)
  scripts/       build-content, check-content, content-lib, apply-review, size-report, *.ps1
  tests/         unit tests: engine/, content/
  e2e/           Playwright tests
  public/        manifest, sw.js, icons/
  assets/        source SVG icons
  docs/          this folder
  .github/       CI workflow, dependabot
```

## 3. Key decisions

| Decision | Why | ADR |
|---|---|---|
| React + Vite + TypeScript, no UI library | Familiar, small (~60 KB gz React), fast builds | [0001](adr/0001-stack.md) |
| Hand-written service worker, no vite-plugin-pwa | 60 lines, no extra dependency, easy to audit | [0002](adr/0002-offline-service-worker.md) |
| Content as pipe-separated text, built to JSON | Easy for non-coders and reviewers; CSV export | [0003](adr/0003-content-format.md) |
| Safety filters in the engine, not the UI | UI bugs cannot leak adult cards | in code: `src/engine/pool.ts` |
| Sounds synthesised with Web Audio | No audio files, smaller app | — |
| Hash-based card ids (mode + type + English text) | Stable while text is unchanged; no manual ids | — |

## 4. Data and state

- No user data leaves the phone. `localStorage` holds settings and last player names only.
- Session state (turn state, deck, round) lives in memory. Closing the app ends the game. This is intended.
- Deck: shuffle bag per type. No repeat in a session until that type runs out.

## 5. Safety model

1. Content: hard limits checked by `check-content` (banned terms, audience rules per mode). CI blocks merges.
2. Room filter (`cardPool`): mixed room = all-ages only; kids present = all-ages only; kids or elders present = no couples or spicy; spicy needs the age gate.
3. People: contract plus Safe Stop on every game screen.
4. Honesty: the age gate says it cannot verify age.

## 5b. Touch and consent (v0.2+)

- Every card carries `touch` 0-3 (see CONTENT_GUIDELINES). `cardPool` caps touch per mode and room: kids or elders present → 1; adults not confirmed → 2; level 3 needs an adult card and the 18+ confirmation.
- Game phases: ready → spin → eyes (2 s) → choose → **consent** (only if touch > 0) → card. Consent asks the asker by name, or "<name>'s partner" in couples with more than two players. Yes shows the card; Skip draws a touch-0 card of the same type with no message.
- Two players: the room screen asks "Are you a couple?". Cards tagged `crew` (need a group) are filtered out when `playerCount === 2`.
- Cross-session no-repeat: played card ids are saved (cap 6,000) and fed to the deck as already used; the deck falls back to unused levels, then reshuffles when a pool is exhausted.
- Cards with a time in the text get `timer` at build time; the card shows a timer button with a gentle chime at the end.

## 6. Scaling plan

| | MVP (now) | ~10,000 users | ~1,000,000 users |
|---|---|---|---|
| Structure | Modular monolith, static app | Same. Add card packs loaded as separate JSON files (lazy per mode). | Split content service from app. Optional online rooms as a separate module. |
| Database | None. Cards bundled. | None for players. Content in Git, reviewed via PRs and the CSV sheet. | Content DB (Postgres) with moderation states. Accounts for adults only, only if online rooms ship. |
| Hosting | Static host (free tier). APK sideload. | Static host + CDN. Google Play. | CDN + small API (serverless) for packs and rooms. Play + optional App Store build. |
| Team | Solo owner + native-speaker reviewers | Owner + 1 dev + content editor + reviewers per language | Small team: 2-3 devs, content lead, trust and safety person |
| Signal to move | — | Requests for more packs; reviewers bottlenecked on Git | Real demand for remote play; content changes weekly; moderation load |

Likely later: optional online rooms, regional card packs (Kiswahili, Luganda), adult-only accounts for online play, moderation tooling for contributed cards.

## 7. Performance budget

- Web bundle: under 700 KB gzip (CI `npm run size`, D-018). Measured 132 KB gzip at v0.1.0 including icons.
- APK: under 15 MB. Capacitor WebView shell adds a few MB; verify after the first build.
- No heavy animation libraries. One CSS keyframe for the card drop. `requestAnimationFrame` for the spinner.
