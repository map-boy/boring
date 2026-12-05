# Group testing guide (5 groups)

Goal: watch real people play, find what confuses or bothers them, and fix it before a public launch. Five sessions, about 30 minutes each. You only need the app on one phone, this guide and a notebook.

## The five groups

| # | Group | Room to choose | What we most want to learn |
|---|---|---|---|
| 1 | 4-6 friends, 18-25, mixed boys and girls | Friends (boys or girls), then Shy people | Are the cards fun? Are dares real actions? Does anyone feel pushed? |
| 2 | A family: parents, one or two children (8-12), a grandparent | Children are here + Elders are here (mixed room) | Is every card fine for a child and an elder? Can the child read the cards? |
| 3 | A couple (two adults who are together) | 2 players, answer "Yes, we are"; try the Close (18+) switch | Does "Is this okay?" feel natural? Is Skip easy without feeling awkward? Do the cards bring them closer or feel silly? |
| 4 | 4-6 adults who know each other, 25-40 | Spicy 18+ | Is it flirty but never too far? Does the touch question work with "the asker"? |
| 5 | 3-5 shy or quiet people (classmates, new colleagues) | Shy people | Do easy cards really feel easy? Is the spinner fair? |

Ask everyone first: "We are testing a game. You can stop any time. We don't record anything." Do not test with children without a parent present and agreeing.

## Before each session

- Charge the phone. Install the latest APK from the GitHub Releases page.
- Settings: language they prefer (Kinyarwanda first). Sound on if the room allows.
- Settings > Forget played cards, so every group starts fresh.

## During the session

Say as little as you can. Do not explain the game: hand them the phone after "Tangira umukino" and watch. Write down:

1. Where they hesitate, ask "what now?", or tap the wrong button (time it).
2. Every card that gets a laugh, a groan, a Skip, or a Safe Stop. Write the first words of the card.
3. Any card that makes someone uncomfortable. Note the mode and the first words.
4. Any Kinyarwanda word that makes them stop, laugh at the wording, or correct it.
5. Whether the phone screen went off, whether vibration was felt, whether sound was too loud.

Stop after 25 minutes of play, or earlier if the group wants.

## Five questions at the end (2 minutes)

1. Would you play this again? With whom?
2. Which card was the best? Which was the worst?
3. Was there a moment you wanted to stop but didn't? (If yes: what happened?)
4. Was anything hard to understand on the screen?
5. Kinyarwanda: did any card sound strange or "translated"?

## After the session

Fill one row per group in the table below and add issues on GitHub for each problem. Bad cards: edit or delete in `content/packs/<mode>/`, run `npm run check:content`. Wording fixes in Kinyarwanda go through `docs/REVIEW.md`.

| # | Date | People (ages) | Mode(s) | Minutes played | Skips / Safe Stops | Top problem | Fixed in |
|---|---|---|---|---|---|---|---|
| 1 | | | | | | | |
| 2 | | | | | | | |
| 3 | | | | | | | |
| 4 | | | | | | | |
| 5 | | | | | | | |

## Pass criteria before public launch

- Every group plays 20 minutes or more without help.
- No card made anyone uncomfortable in groups 2 and 5.
- Nobody in any group says they felt pushed past their line.
- No more than 3 Kinyarwanda corrections per 50 cards read (else run a full review first).
- The screen stayed on and vibration was felt on at least two different Android phones.
