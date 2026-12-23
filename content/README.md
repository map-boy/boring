# content

Card sources and the open dataset.

- `packs/` source files, one per mode. Edit cards here.
- `challenges/` two-player mini-challenges, imported directly by the app.
- `dist/` generated `cards.json` and `cards.csv` (open dataset and review sheet).

Rules: docs/CONTENT_GUIDELINES.md. Review: docs/REVIEW.md.

**License:** card texts are CC BY 4.0. Credit: "boring contributors, github.com/map-boy/boring".
**Kinyarwanda** texts are machine-drafted and not yet verified by native speakers.

| Field | Meaning |
|---|---|
| id | `mode.t.hash` or `mode.d.hash`, stable while the English text is unchanged |
| mode | shy_people, elders, children, friends_boys, friends_girls, couples, spicy_18_plus |
| type | truth or dare |
| level | easy, medium, deep |
| audience | all (any age), teen (13+), adult (18+) |
| needs_review | true until a native speaker approves the Kinyarwanda |
| en, fr, rw | card text |
