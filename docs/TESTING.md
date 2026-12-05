# Testing plan

| Level | Tool | What | Where | Run |
|---|---|---|---|---|
| Unit | node:test via tsx | Engine: random fairness, turns, deck, room filter, names. Content: banned terms. | `tests/` | `npm test` |
| Content | custom checker | Schema, duplicates, banned terms, length, translations, audience rules, counts | `scripts/check-content.ts` | `npm run check:content` |
| Integration | Playwright | Screens + engine together on the built app | `e2e/` | `npm run test:e2e` |
| End-to-end | Playwright | Full round, 2-player reverse, contract lock, Safe Stop, age gate, offline | `e2e/game.spec.ts` | `npm run test:e2e` |
| Size | script | Web bundle under 700 KB gzip (D-018); APK under 15 MB (android.ps1 warns) | `scripts/size-report.mjs` | `npm run size` |
| Real groups | people | 5 groups, one per main mode | below | manual |

## Coverage target (MVP)

- `src/engine/`: 90% lines. It is small and holds every rule.
- UI: covered by e2e flows, no line target.
- Measure with: `node --test --experimental-test-coverage --import tsx "tests/**/*.test.ts"`.

## Fairness tests

The spinner uses `crypto.getRandomValues` with rejection sampling. Tests run a chi-square check for 2-12 players (6,000 draws per outcome) at the 99.9% level, so a fair generator fails less than 1 time in 1,000 runs. Turn tests check: no repeat answerer per cycle, last one without spin, no same asker twice in a row, fair first answerer.

## Real-group tests (5 groups)

| # | Group | Mode | Watch for |
|---|---|---|---|
| 1 | 4-6 shy or new acquaintances | shy_people | Do people talk after the card? Is Safe Stop used freely? |
| 2 | Family with an elder and a teen | elders / mixed_room | Respect, Kinyarwanda quality, font size for elders |
| 3 | 4-8 friends (boys) | friends_boys | Fun vs cringe; any card that felt like mockery |
| 4 | 2 couples | couples | Romantic, never awkward; reverse turn feels right |
| 5 | Parent with 3-4 children | children | Clean, understood, kids read alone? |

For each: 20 minutes of play, then 5 questions (see OBSERVABILITY.md). Note every Safe Stop and which card caused it.
