// Builds the app's card data and the open dataset from content/packs.
// Outputs:
//   src/data/cards.json      bundled into the app
//   content/dist/cards.json  open dataset (same data)
//   content/dist/cards.csv   for native-speaker review in a spreadsheet
import { mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { ROOT, csvCell, parsePacks, toShipped } from './content-lib';

const { cards, issues } = parsePacks();
if (issues.length) {
  for (const i of issues) console.error(`ERROR ${i.file}:${i.line} ${i.msg}`);
  process.exit(1);
}

const shipped = cards.map(toShipped);
const json = JSON.stringify(shipped);

mkdirSync(join(ROOT, 'src', 'data'), { recursive: true });
mkdirSync(join(ROOT, 'content', 'dist'), { recursive: true });
writeFileSync(join(ROOT, 'src', 'data', 'cards.json'), json + '\n');
writeFileSync(join(ROOT, 'content', 'dist', 'cards.json'), JSON.stringify(shipped, null, 1) + '\n');

const header = ['id', 'mode', 'type', 'level', 'audience', 'touch', 'needs_review', 'en', 'fr', 'rw', 'rw_fixed', 'reviewer_note'];
const rows = shipped.map((c) =>
  [c.id, c.mode, c.type, c.level, c.audience, c.touch, c.needs_review, c.text.en, c.text.fr, c.text.rw, '', ''].map(csvCell).join(','),
);
// BOM so Excel opens UTF-8 Kinyarwanda and French accents correctly.
writeFileSync(join(ROOT, 'content', 'dist', 'cards.csv'), '﻿' + [header.join(','), ...rows].join('\r\n') + '\r\n');

console.log(`OK: built ${shipped.length} cards -> src/data/cards.json, content/dist/cards.{json,csv}`);
