// Which cards a room may use. Safety filters live here so the UI cannot skip them.
// Touch levels (docs/CONTENT_GUIDELINES.md):
//   0 words and acting, 1 light friendly contact, 2 playful touch, 3 romantic (adults only).
import type { Audience, Card, ContentMode, RoomOptions, TouchLevel } from './types';

/** Modes that must never appear when children or elders are present. */
export const ADULT_ONLY_MODES: ContentMode[] = ['couples', 'spicy_18_plus'];

export interface ModeRule {
  audiences: Audience[];
  maxTouch: TouchLevel;
  /** Who the touch cards involve: the asker, or the answerer's partner (couples). */
  partner: 'asker' | 'partner';
  /** Languages every card must have. */
  langs: ('rw' | 'en' | 'fr')[];
}

/** The single source of truth for per-mode limits. Used by the engine and the content checker. */
export const MODE_RULES: Record<ContentMode, ModeRule> = {
  children: { audiences: ['all'], maxTouch: 1, partner: 'asker', langs: ['rw', 'en', 'fr'] },
  elders: { audiences: ['all', 'teen'], maxTouch: 1, partner: 'asker', langs: ['rw', 'en', 'fr'] },
  shy_people: { audiences: ['all', 'teen'], maxTouch: 1, partner: 'asker', langs: ['rw', 'en', 'fr'] },
  friends_boys: { audiences: ['all', 'teen'], maxTouch: 2, partner: 'asker', langs: ['rw', 'en', 'fr'] },
  friends_girls: { audiences: ['all', 'teen'], maxTouch: 2, partner: 'asker', langs: ['rw', 'en', 'fr'] },
  // Couples: sweet tier (teen, touch 0-2) for any couple; close tier (adult, adds touch 3) after the 18+ gate.
  couples: { audiences: ['teen', 'adult'], maxTouch: 3, partner: 'partner', langs: ['rw', 'en'] },
  spicy_18_plus: { audiences: ['adult'], maxTouch: 3, partner: 'asker', langs: ['rw', 'en'] },
};

/** Mixed room: all-ages cards from non-romantic modes, light touch at most. */
export const MIXED_ROOM_MAX_TOUCH: TouchLevel = 1;

export class RoomNotAllowedError extends Error {}

/** Returns why a room cannot start, or null if it can. */
export function roomBlockReason(opts: RoomOptions): string | null {
  const adultMode = (ADULT_ONLY_MODES as string[]).includes(opts.mode);
  if (adultMode && (opts.kidsPresent || opts.eldersPresent)) return 'adult_mode_with_kids_or_elders';
  if (opts.mode === 'spicy_18_plus' && !opts.adultsConfirmed) return 'age_gate_required';
  return null;
}

/** Highest touch level this room may ever show. */
export function roomMaxTouch(opts: RoomOptions): TouchLevel {
  let max: TouchLevel = opts.mode === 'mixed_room' ? MIXED_ROOM_MAX_TOUCH : MODE_RULES[opts.mode].maxTouch;
  if (opts.kidsPresent || opts.eldersPresent) max = Math.min(max, 1) as TouchLevel;
  if (!opts.adultsConfirmed) max = Math.min(max, 2) as TouchLevel;
  return max;
}

/** Cards eligible for the mixed room (used by the checker to count them too). */
export function isMixedRoomCard(c: Card): boolean {
  return c.audience === 'all' && c.touch <= MIXED_ROOM_MAX_TOUCH && !ADULT_ONLY_MODES.includes(c.mode);
}

export function cardPool(cards: readonly Card[], opts: RoomOptions): Card[] {
  const reason = roomBlockReason(opts);
  if (reason) throw new RoomNotAllowedError(reason);

  let pool: Card[] =
    opts.mode === 'mixed_room' ? cards.filter(isMixedRoomCard) : cards.filter((c) => c.mode === opts.mode);

  // Defence in depth: these hold whatever the mode and whatever the card data says.
  const maxTouch = roomMaxTouch(opts);
  pool = pool.filter((c) => c.touch <= maxTouch);
  if (opts.kidsPresent) pool = pool.filter((c) => c.audience === 'all');
  if (opts.kidsPresent || opts.eldersPresent) pool = pool.filter((c) => !ADULT_ONLY_MODES.includes(c.mode));
  if (!opts.adultsConfirmed) pool = pool.filter((c) => c.audience !== 'adult' && c.mode !== 'spicy_18_plus');
  // Two players: no cards that need a group.
  if (opts.playerCount === 2) pool = pool.filter((c) => !c.crew);
  // Level 3 is adult-only by definition, even if a card were mis-tagged.
  pool = pool.filter((c) => c.touch < 3 || (c.audience === 'adult' && opts.adultsConfirmed));
  return pool;
}
