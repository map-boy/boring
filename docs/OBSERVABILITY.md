# Observability

**Default: no tracking.** The app sends nothing anywhere.

## Local-only debugging

- Android: enable `webContentsDebuggingEnabled` in `capacitor.config.ts` for a debug build only, then use `chrome://inspect` on your computer.
- Web: browser devtools console. The app logs nothing by default (`no-console` lint rule).
- If a debug log is ever added, it must stay in memory or local storage, be off by default, and have a "clear" button.

## MVP success metrics (no tracking needed)

| # | Metric | Target | How to measure |
|---|---|---|---|
| 1 | Rounds per session | 10+ in 4 of 5 test groups | Watch group tests; round number shows on the end screen ("N rounds played") — ask hosts for a photo |
| 2 | Safe Stop felt safe | 80% of testers say yes | Post-game interview |
| 3 | Kinyarwanda natural | 90% of reviewed cards marked ok | Review sheet `reviewer_note` |
| 4 | Comes back within a week | 50% of hosts | Follow-up message to test hosts |
| 5 | Installs | Opt-in count | Download count on your own APK page or store console (no in-app tracking) |

## Post-game interview (5 questions)

1. What was the best moment?
2. Did any card feel wrong or embarrassing? Which?
3. Did you feel free to press Safe Stop?
4. Did the Kinyarwanda sound natural? Show us one that didn't.
5. Would you play again? With whom?
