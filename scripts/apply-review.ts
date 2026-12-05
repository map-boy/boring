// Import a reviewer's Kinyarwanda fixes from the review CSV.
//
//   npx tsx scripts/apply-review.ts <reviewed.csv> --reviewer "Name" [--date YYYY-MM-DD] [--dry-run]
//
// The CSV is content/dist/cards.csv after a reviewer has filled it in (Excel or Google Sheets,
// saved as CSV). For each row:
//   - rw_fixed filled in  -> the card's rw text in content/packs is replaced, and the card is approved
//   - reviewer_note "ok"  -> the card is approved as it is
//   - anything else       -> left alone
// Approved cards are added to content/review/reviewed.txt (needs_review becomes false on the next build).
// Afterwards run: npm run check:content && npm run content
import { appendFileSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { loadReviewed, parsePacks, PACKS_DIR, REVIEWED_FILE } from './content-lib';

export function parseCsv(text: string): string[][] {
  const src = text.replace(/^\uFEFF/, '');
  // Excel in French or Kinyarwanda locales saves with ";" instead of ",".
  const firstLine = src.split(/\r?\n/, 1)[0];
  const sep = firstLine.includes(';') && !firstLine.includes(',') ? ';' : ',';
  const rows: string[][] = [];
  let row: string[] = [];
  let cell = '';
  let quoted = false;
  for (let i = 0; i < src.length; i++) {
    const ch = src[i];
    if (quoted) {
      if (ch === '"' && src[i + 1] === '"') {
        cell += '"';
        i++;
      } else if (ch === '"') quoted = false;
      else cell += ch;
    } else if (ch === '"') quoted = true;
    else if (ch === sep) {
      row.push(cell);
      cell = '';
    } else if (ch === '\n' || ch === '\r') {
      if (ch === '\r' && src[i + 1] === '\n') i++;
      row.push(cell);
      if (row.some((c) => c !== '')) rows.push(row);
      row = [];
      cell = '';
    } else cell += ch;
  }
  row.push(cell);
  if (row.some((c) => c !== '')) rows.push(row);
  return rows;
}

function arg(name: string): string | undefined {
  const i = process.argv.indexOf(name);
  return i > 0 ? process.argv[i + 1] : undefined;
}

function main(): void {
  const csvPath = process.argv[2];
  const reviewer = arg('--reviewer');
  const date = arg('--date') ?? new Date().toISOString().slice(0, 10);
  const dry = process.argv.includes('--dry-run');
  if (!csvPath || csvPath.startsWith('--') || !reviewer) {
    console.error('Usage: tsx scripts/apply-review.ts <reviewed.csv> --reviewer "Name" [--date YYYY-MM-DD] [--dry-run]');
    process.exit(2);
  }
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) {
    console.error('--date must be YYYY-MM-DD');
    process.exit(2);
  }
  const cleanReviewer = reviewer.replace(/[|\r\n]/g, ' ').trim();

  const rows = parseCsv(readFileSync(csvPath, 'utf8'));
  const header = rows.shift()?.map((h) => h.trim().toLowerCase()) ?? [];
  const col = (n: string) => header.indexOf(n);
  const [iId, iFix, iNote] = [col('id'), col('rw_fixed'), col('reviewer_note')];
  if (iId < 0 || iFix < 0 || iNote < 0) {
    console.error('CSV must have the columns id, rw_fixed and reviewer_note (export it with npm run content).');
    process.exit(2);
  }

  const { cards } = parsePacks();
  const byId = new Map(cards.map((c) => [c.id, c]));
  const already = loadReviewed();
  const fileLines = new Map<string, string[]>();
  const approve: string[] = [];
  const unknown: string[] = [];
  let fixed = 0;

  for (const r of rows) {
    const id = (r[iId] ?? '').trim();
    const fix = (r[iFix] ?? '').replace(/[|\r\n]+/g, ' ').trim();
    const note = (r[iNote] ?? '').trim().toLowerCase();
    if (!id) continue;
    const card = byId.get(id);
    if (!card) {
      if (fix || note) unknown.push(id);
      continue;
    }
    if (fix) {
      const path = join(PACKS_DIR, card.file);
      const lines = fileLines.get(path) ?? readFileSync(path, 'utf8').split('\n');
      fileLines.set(path, lines);
      const parts = lines[card.line - 1].split('|');
      while (parts.length < 7) parts.push('');
      if (parts[6].trim() !== fix) {
        parts[6] = fix;
        lines[card.line - 1] = parts.join('|');
        fixed++;
      }
      approve.push(id);
    } else if (/^(ok|yes|yego|byiza|nibyo|good)\b/.test(note)) {
      approve.push(id);
    }
  }

  const newApprovals = [...new Set(approve)].filter((id) => !already.has(id));
  console.log(`rows: ${rows.length}, rw fixes: ${fixed}, newly approved: ${newApprovals.length}, unknown ids: ${unknown.length}`);
  for (const id of unknown.slice(0, 20)) console.log(`  unknown id (card text changed since export?): ${id}`);
  if (dry) {
    console.log('dry run: nothing written');
    return;
  }
  for (const [path, lines] of fileLines) writeFileSync(path, lines.join('\n'));
  if (newApprovals.length) {
    appendFileSync(REVIEWED_FILE, newApprovals.map((id) => `${id}|${cleanReviewer}|${date}\n`).join(''));
  }
  console.log('Done. Now run: npm run check:content && npm run content');
}

if (process.argv[1]?.endsWith('apply-review.ts')) main();
