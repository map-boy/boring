// Shared helpers for content scripts: parse packs, banned terms, card rules, CSV.
// Source of truth: content/packs/<mode>/*.txt (one card per line, pipe-separated):
//   type|level|age|touch|en|fr|rw
import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { createHash } from 'node:crypto';
import { MODES, type Audience, type Card, type CardType, type ContentMode, type Level, type TouchLevel } from '../src/engine/types';

export const ROOT = join(import.meta.dirname, '..');
export const PACKS_DIR = join(ROOT, 'content', 'packs');
export const REVIEWED_FILE = join(ROOT, 'content', 'review', 'reviewed.txt');

const TYPE: Record<string, CardType> = { t: 'truth', d: 'dare' };
const LEVEL: Record<string, Level> = { e: 'easy', m: 'medium', d: 'deep' };
const AUD: Record<string, Audience> = { a: 'all', t: 'teen', x: 'adult' };

/** Audience when the age column is blank. */
export const MODE_DEFAULT_AUDIENCE: Record<ContentMode, Audience> = {
  shy_people: 'all',
  elders: 'all',
  children: 'all',
  friends_boys: 'teen',
  friends_girls: 'teen',
  couples: 'teen',
  spicy_18_plus: 'adult',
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

/** Cards that only work with a group (3+ players). */
export const CREW_WORDS = /\b(everyone|everybody|the group|each player|every player|all players|someone (here|in the room)|anyone here|in (this|the) room|the person (on|to) your (left|right)|the others|each person|other players)\b/i;

/** Seconds named in a dare ("for 60 seconds", "for 1 minute", "one minute"). */
export function timerFromText(en: string): number | undefined {
  const t = en.toLowerCase();
  const m = t.match(/(\d+)\s*(seconds?|secs?|minutes?|mins?)\b/);
  if (m) return Number(m[1]) * (m[2].startsWith('m') ? 60 : 1);
  const words: Record<string, number> = { one: 1, two: 2, three: 3, five: 5, ten: 10, thirty: 30 };
  const w = t.match(/\b(one|two|three|five|ten|thirty|a)\s+(seconds?|minutes?)\b/);
  if (w) return (w[1] === 'a' ? 1 : words[w[1]]) * (w[2].startsWith('m') ? 60 : 1);
  return undefined;
}

export function loadReviewed(file = REVIEWED_FILE): Set<string> {
  if (!existsSync(file)) return new Set();
  return new Set(
    readFileSync(file, 'utf8')
      .split(/\r?\n/)
      .map((l) => l.split('|')[0].trim())
      .filter((l) => l && !l.startsWith('#')),
  );
}

function packFiles(dir: string): { mode: string; file: string; path: string }[] {
  const out: { mode: string; file: string; path: string }[] = [];
  for (const entry of readdirSync(dir).sort()) {
    const p = join(dir, entry);
    if (!statSync(p).isDirectory()) continue;
    for (const f of readdirSync(p).sort()) {
      if (f.endsWith('.txt')) out.push({ mode: entry, file: `${entry}/${f}`, path: join(p, f) });
    }
  }
  return out;
}

export function parsePacks(dir = PACKS_DIR): { cards: ParsedCard[]; issues: ParseIssue[] } {
  const cards: ParsedCard[] = [];
  const issues: ParseIssue[] = [];
  const reviewed = loadReviewed();
  for (const { mode: m, file, path } of packFiles(dir)) {
    const mode = m as ContentMode;
    if (!(MODES as readonly string[]).includes(mode)) {
      issues.push({ file, line: 0, msg: `unknown mode folder "${m}"` });
      continue;
    }
    readFileSync(path, 'utf8')
      .split(/\r?\n/)
      .forEach((raw, i) => {
        const line = raw.trim();
        if (!line || line.startsWith('#')) return;
        const parts = line.split('|').map((p) => p.trim());
        const at = { file, line: i + 1 };
        if (parts.length !== 7) {
          issues.push({ ...at, msg: `expected 7 fields (type|level|age|touch|en|fr|rw), got ${parts.length}` });
          return;
        }
        const [t, l, a, k, en, fr, rw] = parts;
        const type = TYPE[t];
        const level = LEVEL[l];
        const audience = a ? AUD[a] : MODE_DEFAULT_AUDIENCE[mode];
        const touch = Number(k) as TouchLevel;
        if (!type) issues.push({ ...at, msg: `bad type "${t}" (use t or d)` });
        if (!level) issues.push({ ...at, msg: `bad level "${l}" (use e, m or d)` });
        if (!audience) issues.push({ ...at, msg: `bad age "${a}" (use a, t, x or blank)` });
        if (!/^[0-3]$/.test(k)) issues.push({ ...at, msg: `bad touch "${k}" (use 0, 1, 2 or 3)` });
        if (!type || !level || !audience || !/^[0-3]$/.test(k)) return;
        const text: Card['text'] = { en };
        if (fr) text.fr = fr;
        if (rw) text.rw = rw;
        const id = cardId(mode, type, en);
        const card: ParsedCard = { ...at, id, mode, type, level, audience, touch, text, needs_review: !reviewed.has(id) };
        if (CREW_WORDS.test(en)) card.crew = true;
        const timer = type === 'dare' ? timerFromText(en) : undefined;
        if (timer) card.timer = timer;
        cards.push(card);
      });
  }
  return { cards, issues };
}

/** Strip file/line before shipping. */
export function toShipped(c: ParsedCard): Card {
  const { file: _f, line: _l, ...card } = c;
  return card;
}

// ---------- Banned terms (hard limits that stay forever) ----------
// Regex fragments matched as whole words (case-insensitive, Unicode).
// Touching, hugging and kissing are allowed now, controlled by touch levels (see TOUCH_HINTS).
const W = '\\p{L}*';
export const BANNED: Record<'en' | 'fr' | 'rw', string[]> = {
  en: [
    `lick${W}`, 'lap', `undress${W}`, `strip${W}`, 'naked', `nud${W}`, 'underwear', 'bra', 'shirtless', 'topless',
    `sex${W}`, 'bed', 'thighs?', 'butt', 'buttocks?', 'breasts?', 'crotch', 'groin', 'private parts?',
    'alcohol', 'beers?', 'wine', 'vodka', `whisk(e)?y`, 'liquor', 'drunk', 'shots?', `drugs?`, 'weed', `smok${W}`,
    `cigarett${W}`, `vap${W}`, 'money', 'cash', 'pay', 'paid', 'bets?', 'betting', `gambl${W}`, `knives|knife`,
    `burn${W}`, `slap${W}`, `punch${W}`, `chok${W}`, `bit(e|ing)`, 'post it', `upload${W}`, 'social media',
    'instagram', 'tiktok', 'facebook', 'status update', 'their phone', "someone else's phone",
    `president${W}`, `minister${W}`, `tribe${W}`, `ethnic${W}`, 'fat', 'ugly',
  ],
  fr: [
    'baiser', `caress${W}`, `déshabill${W}`, 'nue?s?', `sous-vêtement${W}`, 'sexe', `sexuel${W}`, 'lit',
    'cuisses?', 'fesses?', 'seins?', 'alcool', 'bières?', 'vins?', 'ivre', `drogu${W}`, `fum${W}`, `cigarett${W}`,
    'argent', 'pay(er|é|ée|ez|ons|e)', 'paris?', 'couteaux?', `brûl${W}`, `gifl${W}`, `frapp${W}`, `publi(e|er)`,
    'réseaux sociaux', `président${W}`, `ministre${W}`, `ethni${W}`,
  ],
  // "~" = verb stem, matched anywhere inside a word (Kinyarwanda adds prefixes and suffixes).
  // Others are nouns, matched as whole words (so "itabi" does not hit "witabira").
  rw: [
    '~korakor', '~kubit(?!\\p{L}* ibiganza)', '~sambany', '~(?<!r)ambur', 'ubwambure', 'imibonano', 'inzoga', 'urumogi', 'itabi',
    'ibiyobyabwenge', 'amafaranga', 'icyuma', 'perezida', 'minisitiri', 'ubwoko',
  ],
};

/** Dares may not involve people outside the game (truths about them are fine). */
export const OUTSIDERS_IN_DARE = /\b(neighbou?rs?|strangers?|passers?-?by|go outside|outside the (house|room)|call (someone|a friend|your)|text (someone|a friend|your ex)|message (someone|your ex))\b/i;

export function bannedHits(text: string, lang: 'en' | 'fr' | 'rw'): string[] {
  const hay = text.toLocaleLowerCase();
  return BANNED[lang].filter((term) => {
    const src = term.startsWith('~') ? term.slice(1) : `(?<![\\p{L}\\p{N}])(?:${term})(?![\\p{L}\\p{N}])`;
    return new RegExp(src, 'u').test(hay);
  });
}

// ---------- Touch hints: words that need at least a given touch level ----------
export const TOUCH_HINTS: { re: RegExp; min: TouchLevel; label: string }[] = [
  { re: /\bkiss\w*/i, min: 3, label: 'kiss' },
  { re: /\bwhisper\w* (something |a \w+ )?(in|into) (the asker's|your partner's|their) ear/i, min: 3, label: 'whisper in ear' },
  { re: /\bforeheads? (touch|together)/i, min: 3, label: 'forehead touch' },
  { re: /\btickl\w*|\barm[- ]wrestl\w*|\bfeed (the asker|your partner)|\bslow dance|\bmake-?up\b|\blipstick|\bmarker|\bface paint|\bpalm and (let|have)|\bon (the asker's|your partner's) (palm|back|cheek|arm|hand)|\bmassage/i, min: 2, label: 'playful touch' },
  { re: /\bhugs?\b|\bhugging|\bhold (hands|the asker's hand|your partner's hand)|\bhigh[- ]fives?|\bhandshake|\bshake hands|\bpalm to palm|\bback to back|\bthumb war|\bfist bump|\bpiggyback|\blink arms/i, min: 1, label: 'light touch' },
];

export function touchHint(en: string): { min: TouchLevel; label: string } | null {
  for (const h of TOUCH_HINTS) if (h.re.test(en)) return { min: h.min, label: h.label };
  return null;
}

/** Dares are things you DO. A dare that starts with a talking verb is really a truth. */
export const TALK_DARE = /^(say|tell|describe|share|explain|name|admit|confess|answer|read|recite|list|reveal|ask|thank|compliment|talk|give\b[^.]{0,30}\b(speech|compliments?|toast|pep talk|advice|blessing)|make up (a|an) (story|poem|proverb|joke|riddle)|invent (a|an) (story|poem|proverb|joke))\b/i;

/** Marker, makeup and face paint dares must say "washable". */
export const NEEDS_WASHABLE = /\b(marker|make-?up|lipstick|face paint|eyeliner)\b/i;

// ---------- Near-duplicate detection ----------
const STOP = new Set(
  'a an the to of in on at for and or with your you yourself is are be it this that as by from one two three who what when how do does did have has ever would most more than their them they me my i we our us if about into out up down for next'.split(
    ' ',
  ),
);

export function tokens(en: string): Set<string> {
  return new Set(
    en
      .toLowerCase()
      .replace(/[^a-z0-9' ]+/g, ' ')
      .split(/\s+/)
      .filter((w) => w && !STOP.has(w))
      .map((w) => w.replace(/(ing|ed|es|s)$/, '')),
  );
}

export function jaccard(a: Set<string>, b: Set<string>): number {
  let inter = 0;
  for (const x of a) if (b.has(x)) inter++;
  return inter / (a.size + b.size - inter || 1);
}

export function csvCell(v: string | boolean | number | undefined): string {
  const s = v === undefined ? '' : String(v);
  return /[",\n\r]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
}
