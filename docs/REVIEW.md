# Kinyarwanda review

**All Kinyarwanda text in this app was machine-drafted. None of it is verified.** Every card has `needs_review: true`. The app tells players this in Settings.

## What we need

Native speakers to read each card and the interface text, and fix:
- Wrong meaning
- Unnatural or "translated" phrasing
- Words that are rude, too formal, or sound old
- Cultural misses (a proverb used wrongly, a custom described wrongly)

## How to review (no coding)

1. Open `content/dist/cards.csv` in Excel or Google Sheets.
2. Read `en` (and `fr` if you like), then `rw`.
3. If `rw` is fine, write `ok` in `reviewer_note`.
4. If not, write your version in `rw_fixed`, and a short reason in `reviewer_note`.
5. Send the sheet back (email or a GitHub issue).

Interface text is in `src/i18n/rw.json`. Same idea: send corrections for any line.

## How a maintainer applies fixes

1. Copy each `rw_fixed` into the matching line of `content/packs/<mode>.txt` (find it by the English text).
2. When a whole pack is reviewed, record the reviewer and date at the top of the pack file.
3. Run `npm run check:content` and `npm run content`.
4. Setting `needs_review` to false per card is on the roadmap (needs a 7th column).

## Review log

| Pack | Reviewer | Date | Cards |
|---|---|---|---|
| (none yet) | | | |

## Known weak spots (please check first)

- Animal names (for example "penguin" in children dares).
- Idioms such as winking, "red carpet", "TED-style talk".
- Words for "dare" (Igikorwa) and "Safe Stop" (Hagarara): are these the best words?
