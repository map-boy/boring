// Content checker. Runs in CI. Exit code 1 on any error.
// Checks: schema, duplicates, near-duplicates, banned terms, length, translations,
// touch levels and age tiers per mode, talk-only dares, "washable", and (once the
// deck is complete) size targets per mode, per type and level, and the mixed room.
import { MODES, type ContentMode, type Level } from '../src/engine/types';
import { MODE_RULES, isMixedRoomCard } from '../src/engine/pool';
import { BUCKET_MIN, CONTENT_COMPLETE, MAX_CHARS, MIXED_ROOM_MIN, MODE_TARGETS } from '../src/engine/targets';
import { NEEDS_WASHABLE, OUTSIDERS_IN_DARE, TALK_DARE, bannedHits, jaccard, parsePacks, tokens, touchHint } from './content-lib';

const NEAR_DUP = 0.75;
const strict = CONTENT_COMPLETE || process.argv.includes('--strict');

const { cards, issues } = parsePacks();
const errors: string[] = issues.map((i) => `${i.file}:${i.line} ${i.msg}`);
const warnings: string[] = [];
const where = (c: { file: string; line: number }) => `${c.file}:${c.line}`;

const ids = new Map<string, string>();
const texts = new Map<string, string>();
for (const c of cards) {
  if (ids.has(c.id)) errors.push(`${where(c)} duplicate id ${c.id} (same as ${ids.get(c.id)})`);
  ids.set(c.id, where(c));
  const rule = MODE_RULES[c.mode];

  for (const lang of ['en', 'fr', 'rw'] as const) {
    const s = c.text[lang];
    if (!s) {
      if (rule.langs.includes(lang)) errors.push(`${where(c)} missing ${lang} text`);
      continue;
    }
    if ([...s].length > MAX_CHARS) errors.push(`${where(c)} ${lang} text is ${[...s].length} chars (max ${MAX_CHARS})`);
    if (/\s{2,}/.test(s)) errors.push(`${where(c)} ${lang} has double spaces`);
    const key = `${lang}:${s.toLocaleLowerCase().replace(/[^\p{L}\p{N}]+/gu, ' ').trim()}`;
    if (texts.has(key)) errors.push(`${where(c)} duplicate ${lang} text (also ${texts.get(key)})`);
    texts.set(key, where(c));
    const hits = bannedHits(s, lang);
    if (hits.length) errors.push(`${where(c)} banned term(s) in ${lang}: ${hits.join(', ')}`);
  }

  // Age tier and touch level
  if (!rule.audiences.includes(c.audience)) errors.push(`${where(c)} age "${c.audience}" not allowed in ${c.mode}`);
  if (c.touch > rule.maxTouch) errors.push(`${where(c)} touch ${c.touch} above ${c.mode} max ${rule.maxTouch}`);
  if (c.touch === 3 && c.audience !== 'adult') errors.push(`${where(c)} touch 3 needs age x (adult)`);
  const hint = touchHint(c.text.en);
  if (hint && c.type === 'dare' && c.touch < hint.min) errors.push(`${where(c)} "${hint.label}" needs touch >= ${hint.min}, card says ${c.touch}`);
  if (c.mode === 'children' && c.touch === 1 && !/\b(high[- ]fives?|hugs?)\b/i.test(c.text.en)) {
    errors.push(`${where(c)} children touch 1 must be a high five or a hug only`);
  }
  if (NEEDS_WASHABLE.test(c.text.en) && !/\bwashable\b/i.test(c.text.en)) {
    errors.push(`${where(c)} marker/makeup dare must say "washable"`);
  }
  if (c.type === 'dare' && TALK_DARE.test(c.text.en)) {
    errors.push(`${where(c)} dare is only talking; make it an action or a truth: "${c.text.en.slice(0, 50)}"`);
  }
  if (c.type === 'dare' && OUTSIDERS_IN_DARE.test(c.text.en)) errors.push(`${where(c)} dare involves people outside the game`);
  if (c.touch > 0 && c.type === 'truth') errors.push(`${where(c)} truths cannot have a touch level`);
}

// Near-duplicates: same idea reworded. Only pairs that can meet in one game matter:
// same mode, or both eligible for the mixed room (which mixes modes).
const toks = cards.map((c) => tokens(c.text.en));
const mixedOk = cards.map((c) => isMixedRoomCard(c));
for (let i = 0; i < cards.length; i++) {
  const a = toks[i];
  if (a.size < 3) continue;
  for (let j = i + 1; j < cards.length; j++) {
    const b = toks[j];
    if (b.size < 3 || Math.abs(a.size - b.size) > a.size) continue;
    if (cards[i].type !== cards[j].type) continue;
    if (cards[i].mode !== cards[j].mode && !(mixedOk[i] && mixedOk[j])) continue;
    const s = jaccard(a, b);
    if (s >= NEAR_DUP) {
      errors.push(`${where(cards[i])} near-duplicate of ${where(cards[j])} (${s.toFixed(2)}): "${cards[i].text.en}" ~ "${cards[j].text.en}"`);
    }
  }
}

// Size targets
const table: string[] = [];
const sizeProblems: string[] = [];
for (const mode of MODES as readonly ContentMode[]) {
  const inMode = cards.filter((c) => c.mode === mode);
  const target = MODE_TARGETS[mode];
  const mins = BUCKET_MIN[target];
  const row: string[] = [];
  for (const type of ['truth', 'dare'] as const) {
    for (const level of ['easy', 'medium', 'deep'] as Level[]) {
      const n = inMode.filter((c) => c.type === type && c.level === level).length;
      row.push(`${type[0]}${level[0]} ${String(n).padStart(3)}/${mins[level]}`);
      if (n < mins[level]) sizeProblems.push(`${mode} ${type} ${level}: ${n} (minimum ${mins[level]})`);
    }
  }
  if (inMode.length < target) sizeProblems.push(`${mode}: ${inMode.length} cards (target ${target})`);
  const touch = [0, 1, 2, 3].map((k) => inMode.filter((c) => c.touch === k).length).join('/');
  table.push(`  ${mode.padEnd(14)} ${String(inMode.length).padStart(4)}/${target}  ${row.join('  ')}  touch0-3 ${touch}`);
}
const mixed = cards.filter(isMixedRoomCard).length;
table.push(`  mixed_room     ${String(mixed).padStart(4)}/${MIXED_ROOM_MIN} eligible`);
if (mixed < MIXED_ROOM_MIN) sizeProblems.push(`mixed room: ${mixed} eligible (minimum ${MIXED_ROOM_MIN})`);
(strict ? errors : warnings).push(...sizeProblems);

console.log(`Checked ${cards.length} cards (size targets ${strict ? 'ENFORCED' : 'reported only'})`);
console.log(table.join('\n'));
if (warnings.length) {
  console.log(`\n${warnings.length} warning(s):`);
  for (const w of warnings.slice(0, 40)) console.log(`  WARN ${w}`);
}
if (errors.length) {
  console.error(`\n${errors.length} error(s):`);
  for (const e of errors.slice(0, 200)) console.error(`  ERROR ${e}`);
  process.exit(1);
}
console.log('\nOK: content check passed');
