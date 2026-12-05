# Content guidelines

Cards are words, acting, singing, memories and small funny tasks. Never harm.

Truths are questions. Dares are actions: something you do, not something you say (CI refuses dares that start with say, tell, describe, share, explain, name, admit, read, list, ask, thank, compliment, talk). A talk-only dare becomes a truth.

## Hard limits (CI blocks these)

No card, in any mode, may ask for:

- Touch above the mode's touch level (table below), or touching private body parts
- Removing any clothes, undressing, or nudity
- Alcohol, tobacco or drugs
- Anything dangerous (heights, fire, knives, food dares that can choke, running outside at night)
- Money, bets or payments
- Public humiliation (posting online, calling someone, messaging an ex, going outside to embarrass yourself)
- Hate or insults about any group, ethnicity, region or body
- Attacks on politics or religion; no real names of public figures
- Sex acts or explicit sexual content, in any mode, including spicy
- People outside the game (neighbours, strangers, calling or texting someone)
- Filming or sharing anything without everyone's agreement
- Private data, except in harmless forms (a favourite song, a photo you choose to show)

Marker, makeup, lipstick and face paint must say "washable" on the card (CI checks).

## Touch levels

Every card has a touch level. Any card with touch 1 or more asks "Is this okay?" before it is shown, with a big Yes and a quiet Skip. Skip swaps in a card without touch, silently.

| Level | Meaning | Examples |
|---|---|---|
| 0 | No contact | Questions, acting, singing, drawing |
| 1 | Light, friendly | High five, handshake, fist bump, hug, holding hands, back to back, piggyback |
| 2 | Playful | Tickle, arm wrestle, feeding, slow dance, washable makeup or marker, hand or shoulder massage |
| 3 | Close (adults only) | Kiss (cheek, hand, forehead, neck, lips), forehead touch, whisper in the ear |

CI reads the English text for these words and refuses a card whose level is lower than its words (`TOUCH_HINTS` in `scripts/content-lib.ts`). Truths always have touch 0.

| Mode | Max touch | Who is asked "is this okay?" |
|---|---|---|
| children | 1, and only high fives or hugs | the asker |
| elders, shy_people | 1 | the asker |
| friends_boys, friends_girls | 2 | the asker |
| couples | 2 (sweet tier); 3 with the Close (18+) switch | the partner |
| spicy_18_plus | 3 | the asker |
| mixed room, or kids or elders present | 1 | the asker |

The banned-term list is in `scripts/content-lib.ts`. It catches obvious words, not meaning: reviewers still read every card.

## Per mode

| Mode | Audience | Notes |
|---|---|---|
| children | all ages only | Under-13 safe. No crushes, no secrets from parents, no body talk. |
| elders | all ages | Respect first. Memories, proverbs, blessings. |
| shy_people | all or 13+ | Gentle. Easy cards really easy. |
| friends_boys / friends_girls | all or 13+ | Banter, never mocking looks, weight, poverty or family. |
| couples | 13+ (sweet tier), 18+ (close tier) | Two people who love each other: hugs, slow dances, feeding, washable makeup, push-ups with the partner on your back. Close tier adds kisses and whispers. Uses "your partner". |
| spicy_18_plus | 18+ | Flirty and suggestive about attraction and dating. Never explicit. Touch is with "the asker", who can say no. |
| mixed_room | — | Not a file. Uses all-ages cards from other modes (not couples or spicy). |

## Style

- Short: under 140 characters in English. One clear action or question.
- Rwanda first: imigani (proverbs), family, school, church, umuganda, music, food, kubaha (respect). Avoid slang that ages badly.
- "Read your last message" type cards must offer the Safe Stop in the text.
- Deep cards invite sharing; they never demand trauma.
- Original text only. Never copy lists from other apps or websites.

## Levels

Split per mode: 40% easy, 35% medium, 25% deep; half truths, half dares (minimums enforced in CI, `src/engine/targets.ts`).

Two-player games hide cards meant for a group ("everyone", "the person on your left"); the builder tags these `crew`.

- easy: anyone can answer in 10 seconds.
- medium: a small story or a small brave act.
- deep: real feelings, values, gratitude. Still optional via Safe Stop.
