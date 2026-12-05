// Content checker. Runs in CI. Exit code 1 on any error.
// Checks: schema, duplicates, banned terms, length, missing translations,
// audience rules per mode, minimum card counts.
import { MODES, type ContentMode } from '../src/engine/types';
import { MODE_ALLOWED_AUDIENCE, bannedHits, parsePacks } from './content-lib';

const MAX_LEN = 180;
/** Brief target is 60 truths + 60 dares per mode. Below MIN_ERROR fails CI. */
const TARGET_PER_TYPE = 60;
const MIN_ERROR = 20;

const { cards, issues } = parsePacks();
const errors: string[] = issues.map((i) => `${i.file}:${i.line} ${i.msg}`);
const warnings: string[] = [];
const where = (c: { file: string; line: number }) => `${c.file}:${c.line}`;

const ids = new Map<string, string>();
const texts = new Map<string, string>();
for (const c of cards) {
  if (ids.has(c.id)) errors.push(`${where(c)} duplicate id ${c.id} (same as ${ids.get(c.id)})`);
  ids.set(c.id, where(c));

  for (const lang of ['en', 'fr', 'rw'] as const) {
    const s = c.text[lang];
    if (!s) {
      errors.push(`${where(c)} missing ${lang} text`);
      continue;
    }
    if ([...s].length > MAX_LEN) errors.push(`${where(c)} ${lang} text longer than ${MAX_LEN}`);
    if (/\s{2,}/.test(s) || s !== s.trim()) errors.push(`${where(c)} ${lang} has extra spaces`);
    const key = `${lang}:${s.toLocaleLowerCase().replace(/[^\p{L}\p{N}]+/gu, ' ').trim()}`;
    if (texts.has(key)) errors.push(`${where(c)} duplicate ${lang} text (also ${texts.get(key)})`);
    texts.set(key, where(c));
    const hits = bannedHits(s, lang);
    if (hits.length) errors.push(`${where(c)} banned term(s) in ${lang}: ${hits.join(', ')}`);
  }

  if (!MODE_ALLOWED_AUDIENCE[c.mode].includes(c.audience)) {
    errors.push(`${where(c)} audience "${c.audience}" not allowed in ${c.mode}`);
  }
  if (!c.needs_review) warnings.push(`${where(c)} needs_review=false: make sure a native speaker approved it`);
}

const table: string[] = [];
for (const mode of MODES as readonly ContentMode[]) {
  const t = cards.filter((c) => c.mode === mode && c.type === 'truth').length;
  const d = cards.filter((c) => c.mode === mode && c.type === 'dare').length;
  table.push(`  ${mode.padEnd(15)} truths ${String(t).padStart(3)}  dares ${String(d).padStart(3)}`);
  for (const [kind, n] of [['truths', t], ['dares', d]] as const) {
    if (n < MIN_ERROR) errors.push(`${mode}: only ${n} ${kind} (minimum ${MIN_ERROR})`);
    else if (n < TARGET_PER_TYPE) warnings.push(`${mode}: ${n} ${kind}, target is ${TARGET_PER_TYPE}`);
  }
  for (const level of ['easy', 'medium', 'deep'] as const) {
    if (!cards.some((c) => c.mode === mode && c.level === level)) errors.push(`${mode}: no ${level} cards`);
  }
}

console.log(`Checked ${cards.length} cards`);
console.log(table.join('\n'));
if (warnings.length) {
  console.log(`\n${warnings.length} warning(s):`);
  for (const w of warnings) console.log(`  WARN ${w}`);
}
if (errors.length) {
  console.error(`\n${errors.length} error(s):`);
  for (const e of errors) console.error(`  ERROR ${e}`);
  process.exit(1);
}
console.log('\nOK: content check passed');
