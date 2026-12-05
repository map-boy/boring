// Which cards a room may use. Safety filters live here so the UI cannot skip them.
import type { Card, ContentMode, RoomOptions } from './types';

/** Modes that must never appear when children or elders are present. */
export const ADULT_ONLY_MODES: ContentMode[] = ['couples', 'spicy_18_plus'];

export class RoomNotAllowedError extends Error {}

/** Returns why a room cannot start, or null if it can. */
export function roomBlockReason(opts: RoomOptions): string | null {
  const adultMode = (ADULT_ONLY_MODES as string[]).includes(opts.mode);
  if (adultMode && (opts.kidsPresent || opts.eldersPresent)) return 'adult_mode_with_kids_or_elders';
  if (opts.mode === 'spicy_18_plus' && !opts.adultsConfirmed) return 'age_gate_required';
  return null;
}

export function cardPool(cards: readonly Card[], opts: RoomOptions): Card[] {
  const reason = roomBlockReason(opts);
  if (reason) throw new RoomNotAllowedError(reason);

  let pool: Card[];
  if (opts.mode === 'mixed_room') {
    pool = cards.filter((c) => c.audience === 'all' && !ADULT_ONLY_MODES.includes(c.mode));
  } else {
    pool = cards.filter((c) => c.mode === opts.mode);
  }

  // Defence in depth: whatever the mode, kids present means all-ages cards only,
  // and adult cards never show unless the age gate was accepted.
  if (opts.kidsPresent) pool = pool.filter((c) => c.audience === 'all');
  if (opts.kidsPresent || opts.eldersPresent) pool = pool.filter((c) => !ADULT_ONLY_MODES.includes(c.mode));
  if (!opts.adultsConfirmed) pool = pool.filter((c) => c.audience !== 'adult' && c.mode !== 'spicy_18_plus');
  return pool;
}
