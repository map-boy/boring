# boring

Truth or Dare that gets people talking. Made in Rwanda. Offline first.

One phone is passed around. A spinner picks who asks and who answers. The answerer chooses Truth, Dare or a two-player Challenge. A card drops. Everyone talks.

- **Targets:** Android APK (Capacitor) and a PWA for iPhone and the web. One codebase.
- **Languages:** Kinyarwanda (default), English, French.
- **Rooms:** shy people, elders, children, boys, girls, couples, spicy 18+ (opt-in), mixed room.
- **Safety:** contract + Safe Stop + hard content limits checked in CI.
- **Privacy:** no accounts, no ads, no tracking, no network calls.

## Quick start (Windows, PowerShell)

```powershell
npm install
npm run dev          # http://localhost:5173
npm test             # engine + content unit tests
npm run ci           # everything CI runs
```

## Get the app

- **Android APK and web build:** download from [Releases](https://github.com/map-boy/boring/releases). Each release is built automatically by GitHub Actions.
- **New release:** push a tag (`git tag v0.1.1; git push origin v0.1.1`) or use Actions > release > Run workflow.
- **Build on your PC, install with adb, signing, hosting:** [docs/HOSTING_GUIDE.md](docs/HOSTING_GUIDE.md).

## Folder map

| Path | Purpose |
|---|---|
| `src/engine/` | Pure TypeScript game rules (spinner, turns, deck, filters). No UI. |
| `src/ui/` | React screens and components. |
| `src/platform/` | Browser and phone APIs: storage, sound, vibration, wake lock, PWA. |
| `src/i18n/` | All user-facing text: `rw.json`, `en.json`, `fr.json`. |
| `src/data/` | Generated card data (do not edit; built from `content/packs`). |
| `content/packs/` | Card source files, one per mode. Edit cards here. |
| `content/challenges/` | Two-player challenges (laugh, balance, move, skills, connect, closer). |
| `content/dist/` | Open dataset (JSON + CSV) built from the packs. |
| `scripts/` | Content build/check, size report, PowerShell helpers. |
| `tests/` | Unit tests (node:test). |
| `e2e/` | Playwright end-to-end tests. |
| `public/` | Static files: manifest, service worker, icons. |
| `assets/` | Source artwork for icons and splash. |
| `docs/` | Product, design, ADRs, guides, policies. |

Start with [docs/PRD.md](docs/PRD.md), then [docs/DESIGN.md](docs/DESIGN.md) and [progress.md](progress.md).
The original build brief is [docs/OPUS_BRIEF.md](docs/OPUS_BRIEF.md).

## License

Code: MIT. Card content: CC BY 4.0. See [LICENSE](LICENSE) and [content/README.md](content/README.md).
