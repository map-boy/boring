# PRD: boring

Status: MVP built (v0.1.0). Owner: map-boy.

## Problem

At gatherings in Rwanda, people sit together but do not talk. Shy people stay quiet. Elders and youth do not share stories. Couples run out of words. Existing Truth or Dare apps are full of ads, paywalls, repeated cards and unsafe or crude dares, and none speak Kinyarwanda.

## Goal

A free, offline, pass-the-phone game that makes people look at each other and talk, safely, in Kinyarwanda, English and French.

## Users

| User | Need |
|---|---|
| Shy people | Gentle start, never forced past their line. |
| Elders and families | Respectful cards, nothing adult with kids around. |
| Children (under 13) | Clean fun, no data collected. |
| Friends (boys, girls) | Laughs plus real talk. |
| Couples | Romance in words and gestures, nothing beyond. |
| Adults 18+ | Opt-in flirty cards, never explicit. |

## Game rules (built)

1. Setup: 2-12 names. Choose a room. Contract screen.
2. Contract: "Every truth and dare that comes to you must be done. Do you accept?" Each player presses and holds to accept, one by one. Start is locked until all accept. Safe Stop is explained on the same screen.
3. Round: spinner picks asker and answerer (4-7 s, slows down, sound and vibration toggles). Then "Look at each other" for 2 s. The answerer picks Truth or Dare. Only then is a card drawn. The card drops in. Done or Safe Stop. Next round.
4. Two players: random direction with a spin, then the reverse with no spin. Setting, default on.
5. Many players: nobody answers twice before everyone has answered. The last one is picked with no spin. Asker is random and never the same twice in a row.
6. Spinner uses `crypto.getRandomValues` with rejection sampling. Distribution test in CI.
7. Safe Stop: skip the card or end the game, any time, no cost, no shame.
8. Hard content limits enforced by `npm run check:content` in CI.
9. Rooms: shy_people, elders, children, friends_boys, friends_girls, couples, spicy_18_plus (gate, off by default), mixed_room (all-ages only). Couples and spicy are locked when children or elders are marked present.
10. Levels easy, medium, deep. Deeper every N rounds (3, 5 or 8; default 5).
11. Card fields: id, mode, type, level, audience, text {rw, en, fr}, needs_review.

## Non-goals (MVP)

Accounts, online rooms, user-written cards, ads, payments, analytics, iOS App Store build.

## Success metrics (MVP)

Measured by interviews and opt-in counts, never by tracking. See [OBSERVABILITY.md](OBSERVABILITY.md).

| Metric | Target | How |
|---|---|---|
| Groups that play 10+ rounds | 4 of 5 test groups | Watch real-group tests |
| Safe Stop felt safe to use | 80% "yes" | Interview after play |
| Kinyarwanda cards rated natural | 90% after review | Native-speaker review sheet |
| Repeat play within a week | 50% of test hosts | Follow-up message |
| APK size | under 15 MB | CI size report + build |

## Constraints

Offline, low data, low-end Android, APK under 15 MB, zero running cost, no accounts, no tracking, Kinyarwanda default.

## Content status

420 cards (30 truths + 30 dares per mode). Brief target is 60 + 60 per mode (~900). Kinyarwanda is machine-drafted and flagged `needs_review`. See [progress.md](../progress.md).
