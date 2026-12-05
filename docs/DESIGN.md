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
    packs/       card sources, one file per mode (edit here)
    dist/        open dataset: cards.json, cards.csv (generated)
  scripts/       build-content, check-content, content-lib, size-report, *.ps1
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
