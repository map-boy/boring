// Shared helpers for content scripts: parse packs, banned-term rules, CSV.
// Source of truth: content/packs/<mode>.txt (one card per line, pipe-separated).
import { readFileSync, readdirSync } from 'node:fs';
import { join, basename } from 'node:path';
import { createHash } from 'node:crypto';
import { MODES, type Audience, type Card, type CardType, type ContentMode, type Level } from '../src/engine/types';

export const ROOT = join(import.meta.dirname, '..');
export const PACKS_DIR = join(ROOT, 'content', 'packs');

const TYPE: Record<string, CardType> = { t: 'truth', d: 'dare' };
const LEVEL: Record<string, Level> = { e: 'easy', m: 'medium', d: 'deep' };
const AUD: Record<string, Audience> = { a: 'all', t: 'teen', x: 'adult' };

/** Audience when the column is blank. */
export const MODE_DEFAULT_AUDIENCE: Record<ContentMode, Audience> = {
  shy_people: 'all',
  elders: 'all',
  children: 'all',
  friends_boys: 'teen',
  friends_girls: 'teen',
  couples: 'teen',
  spicy_18_plus: 'adult',
};

/** Allowed audiences per mode. Enforced by the checker. */
export const MODE_ALLOWED_AUDIENCE: Record<ContentMode, Audience[]> = {
  shy_people: ['all', 'teen'],
  elders: ['all', 'teen'],
  children: ['all'],
  friends_boys: ['all', 'teen'],
  friends_girls: ['all', 'teen'],
  couples: ['teen'],
  spicy_18_plus: ['adult'],
};

export interface ParseIssue {
  file: string;
  line: number;
  msg: string;
}

export interface ParsedCard extends Card {
  file: string;
  line: number;
}

export function cardId(mode: ContentMode, type: CardType, en: string): string {
  const h = createHash('sha256').update(`${mode}|${type}|${en.trim().toLowerCase()}`).digest('hex');
  return `${mode}.${type[0]}.${h.slice(0, 8)}`;
}

export function parsePacks(dir = PACKS_DIR): { cards: ParsedCard[]; issues: ParseIssue[] } {
  const cards: ParsedCard[] = [];
  const issues: ParseIssue[] = [];
  const files = readdirSync(dir).filter((f) => f.endsWith('.txt')).sort();
  for (const f of files) {
    const mode = basename(f, '.txt') as ContentMode;
    if (!(MODES as readonly string[]).includes(mode)) {
      issues.push({ file: f, line: 0, msg: `unknown mode file name "${mode}"` });
      continue;
    }
    const lines = readFileSync(join(dir, f), 'utf8').split(/\r?\n/);
    lines.forEach((raw, i) => {
      const line = raw.trim();
      if (!line || line.startsWith('#')) return;
      const parts = line.split('|');
      const at = { file: f, line: i + 1 };
      if (parts.length !== 6) {
        issues.push({ ...at, msg: `expected 6 fields, got ${parts.length}` });
        return;
      }
      const [t, l, a, en, fr, rw] = parts.map((p) => p.trim());
      const type = TYPE[t];
      const level = LEVEL[l];
      const audience = a ? AUD[a] : MODE_DEFAULT_AUDIENCE[mode];
      if (!type) issues.push({ ...at, msg: `bad type "${t}" (use t or d)` });
      if (!level) issues.push({ ...at, msg: `bad level "${l}" (use e, m or d)` });
      if (!audience) issues.push({ ...at, msg: `bad audience "${a}" (use a, t, x or blank)` });
      if (!type || !level || !audience) return;
      const text: Card['text'] = { en };
      if (fr) text.fr = fr;
      if (rw) text.rw = rw;
      cards.push({ ...at, id: cardId(mode, type, en), mode, type, level, audience, text, needs_review: true });
    });
  }
  return { cards, issues };
}

/** Strip file/line before shipping. */
export function toShipped(c: ParsedCard): Card {
  const { file: _f, line: _l, ...card } = c;
  return card;
}

// Banned terms as regex fragments, matched as whole words (case-insensitive, Unicode).
// Use \p{L}* to also catch longer forms, e.g. "kiss\p{L}*" hits kisses and kissing.
// Hard limits (docs/CONTENT_GUIDELINES.md): no touching or kissing, no undressing,
// no alcohol or drugs, no danger, no money, no public humiliation, no sex, no politics.
// Kinyarwanda joins prefixes to stems, so rw terms match anywhere inside a word.
const W = '\\p{L}*';
export const BANNED: Record<'en' | 'fr' | 'rw', string[]> = {
  en: [
    `kiss${W}`, `touch${W}`, 'hugs?', 'hugging', `lick${W}`, `cuddl${W}`, 'lap', `undress${W}`, `strip${W}`,
    'naked', `nud${W}`, 'underwear', 'bra', `sex${W}`, 'bed', 'alcohol', 'beers?', 'wine', 'vodka', `whisk(e)?y`,
    'liquor', 'drunk', `drugs?`, 'weed', `smok${W}`, `cigarett${W}`, `vap${W}`, 'money', 'cash', 'pay', 'paid',
    'bets?', 'betting', `gambl${W}`, `knives|knife`, `burn${W}`, `slap${W}`, `punch${W}`, `chok${W}`, `bit(e|ing)`,
    'post it', `upload${W}`, 'social media', 'instagram', 'tiktok', 'facebook', 'status update',
    `president${W}`, `minister${W}`, `tribe${W}`, `ethnic${W}`,
  ],
  fr: [
    `embrass${W}`, `bisou${W}`, 'baiser', `touch${W}`, `câlin${W}`, `caress${W}`, `déshabill${W}`, 'nue?s?',
    `sous-vêtement${W}`, 'sexe', `sexuel${W}`, 'lit', 'alcool', 'bières?', 'vins?', 'ivre', `drogu${W}`, `fum${W}`,
    `cigarett${W}`, 'argent', `pay${W}`, 'paris?', 'couteaux?', `brûl${W}`, `gifl${W}`, `frapp${W}`, `publi(e|er)`,
    'réseaux sociaux', `président${W}`, `ministre${W}`, `ethni${W}`,
  ],
  // "~" = verb stem, matched anywhere inside a word (Kinyarwanda adds prefixes and suffixes).
  // Others are nouns, matched as whole words (so "itabi" does not hit "witabira").
  rw: [
    '~soman', '~koraho', '~kozeho', '~korakor', '~kubit', '~sambany', '~(?<!r)ambur', 'ubwambure', 'imibonano',
    'inzoga', 'urumogi', 'itabi', 'ibiyobyabwenge', 'amafaranga', 'icyuma', 'perezida', 'minisitiri', 'ubwoko',
  ],
};

export function bannedHits(text: string, lang: 'en' | 'fr' | 'rw'): string[] {
  const hay = text.toLocaleLowerCase();
  return BANNED[lang].filter((term) => {
    const src = term.startsWith('~') ? term.slice(1) : `(?<![\\p{L}\\p{N}])(?:${term})(?![\\p{L}\\p{N}])`;
    return new RegExp(src, 'u').test(hay);
  });
}

export function csvCell(v: string | boolean | undefined): string {
  const s = v === undefined ? '' : String(v);
  return /[",\n\r]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
}
