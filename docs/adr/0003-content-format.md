# ADR 0003: Cards as pipe-separated text, built to JSON and CSV

Date: 2026-12-05. Status: Accepted.

## Context

About 900 cards in three languages. Native speakers who do not code must review Kinyarwanda. Contributors may add cards later. A checker must run in CI.

## Decision

- Source: `content/packs/<mode>.txt`, one card per line: `type|level|audience|en|fr|rw`.
- `npm run content` builds `src/data/cards.json` (bundled in the app) and `content/dist/cards.{json,csv}` (open dataset and review sheet).
- `npm run check:content` validates schema, duplicates, banned terms, length, missing translations, audience rules and minimum counts.
- Card id = `mode.t|d.<8 hex of sha256(mode|type|english)>`. Stable while the English text is unchanged.

## Why

- One line per card shows clean diffs in pull requests.
- Pipe never appears in normal sentences, so no quoting rules.
- CSV opens in Excel or Google Sheets for reviewers (UTF-8 with BOM so accents show).
- JSON is what the app and the HuggingFace dataset need.

## Consequences

- Changing the English text changes the id. That is fine: ids only matter within one game session.
- Reviewer fixes come back in the CSV `rw_fixed` column. A maintainer copies them into the pack. A script for this is on the roadmap.
