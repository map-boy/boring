# content/challenges

`challenges.json`: 45 mini-challenges for two people, the third choice beside Truth and Dare. The app imports this file directly; there is no build step. `npm test` checks it against the same limits as the cards.

| Field | Meaning |
|---|---|
| category | laugh, balance, move, skills, connect, closer |
| kind | `versus` (one winner, the other gets a small forfeit) or `together` |
| energy | calm, active, wild (spinning, jumping, grabbing). Wild is hidden when elders are present |
| audience, touch | same meaning as for cards. Touch above 0 asks "Is this okay?" first |
| props | things needed. "We don't have this" stops the app asking for them again in that game |
| safety | short warning shown on the challenge |
| romantic | only in couples and 18+ rooms |
| needs_review | true until a native speaker approves the Kinyarwanda |

All texts are original wording. The ideas are common party games and social-video challenges. Spins are kept to 5, with a step and never a jump afterwards.

**Never add:** dry spices, stuffing the mouth with food, breath-holding or choking, tripping people, jumping while dizzy, or alcohol.

License: CC BY 4.0, like the cards. Kinyarwanda is machine-drafted.
