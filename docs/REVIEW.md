# Kinyarwanda review

**All Kinyarwanda text in this app was machine-drafted. None of it is verified.** Every card has `needs_review: true` until a native speaker approves it. The app tells players this in Settings.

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

1. Save the reviewer's sheet as CSV (comma or semicolon both work).
2. Preview: `npm run review:apply -- path\to\reviewed.csv --reviewer "Name" --dry-run`
3. Apply: the same command without `--dry-run`. It:
   - replaces the `rw` text of every row with `rw_fixed` filled in, in `content/packs/<mode>/*.txt`;
   - approves those rows and every row whose `reviewer_note` starts with `ok` (also `yes`, `yego`, `nibyo`, `byiza`);
   - appends approvals to `content/review/reviewed.txt` as `card_id|reviewer|date`.
4. Run `npm run check:content` and `npm run content`. Approved cards now ship with `needs_review: false`.
5. Add a line to the review log below, commit, push.

Rows whose `id` no longer exists (the English text changed after the export) are listed and skipped: export again and re-review those.

## Review log

| Pack | Reviewer | Date | Cards |
|---|---|---|---|
| (none yet) | | | |

## Known weak spots (please check first)

- Animal names (for example "penguin" in children dares).
- Idioms such as winking, "red carpet", "TED-style talk".
- Words for "dare" (Igikorwa) and "Safe Stop" (Hagarara): are these the best words?
