// Two-player mini-challenges: the third choice beside Truth and Dare.
// Safety filters live here, like in pool.ts, so the UI cannot skip them.
import type { DeckState } from './deck';
import { ADULT_ONLY_MODES, MODE_RULES, RoomNotAllowedError, roomBlockReason, roomMaxTouch } from './pool';
import { shuffle, type RandomSource } from './random';
import type { Audience, Lang, RoomOptions, TouchLevel } from './types';

export const CHALLENGE_CATEGORIES = ['laugh', 'balance', 'move', 'skills', 'connect', 'closer'] as const;
export type ChallengeCategory = (typeof CHALLENGE_CATEGORIES)[number];

export const PROPS = [
  'water', 'towel', 'phone', 'music', 'paper', 'pen', 'newspaper', 'cups', 'cushion', 'book', 'mattress',
  'scarf', 'balloon', 'socks', 'biscuit', 'toilet_paper', 'straw', 'headphones', 'hairbrush',
  'string', 'spoon', 'snacks', 'caps',
] as const;
export type Prop = (typeof PROPS)[number];

export const SAFETY_NOTES = ['water', 'space', 'dizzy', 'lift', 'food'] as const;
export type SafetyNote = (typeof SAFETY_NOTES)[number];

export interface Challenge {
  id: string;
  category: ChallengeCategory;
  /** versus: one winner. together: both succeed or both try again. */
  kind: 'versus' | 'together';
  /** wild = spinning, jumping, lifting or grabbing. Hidden when elders are present. */
  energy: 'calm' | 'active' | 'wild';
  audience: Audience;
  touch: TouchLevel;
  props: Prop[];
  seconds: number;
  safety?: SafetyNote;
  /** Only for couples and 18+ rooms. */
  romantic?: boolean;
  title: Record<Lang, string>;
  how: Record<Lang, string>;
  /** Full instructions: 3 to 5 short steps, the same number in every language. */
  steps?: Record<Lang, string[]>;
  needs_review: boolean;
}

/** Challenges this room may use. Throws like cardPool when the room itself is not allowed. */
export function challengePool(all: readonly Challenge[], opts: RoomOptions): Challenge[] {
  const why = roomBlockReason(opts);
  if (why) throw new RoomNotAllowedError(why);

  const children = opts.kidsPresent || opts.mode === 'children';
  const elders = opts.eldersPresent || opts.mode === 'elders';
  const adultMode = (ADULT_ONLY_MODES as string[]).includes(opts.mode);
  const audiences: Audience[] =
    children || opts.mode === 'mixed_room' ? ['all'] : ['all', ...MODE_RULES[opts.mode].audiences];
  const maxTouch = children ? 0 : roomMaxTouch(opts);

  return all.filter(
    (c) =>
      audiences.includes(c.audience) &&
      (c.audience !== 'adult' || opts.adultsConfirmed) &&
      c.touch <= maxTouch &&
      (!c.romantic || adultMode) &&
      (!elders || c.energy !== 'wild'),
  );
}

/**
 * Draw one challenge that needs none of the missing props. No repeats until every
 * playable challenge was used. Shares the card deck's used list, so "forget history"
 * and no-repeat-across-sessions work for challenges too.
 */
export function drawChallenge(
  pool: readonly Challenge[],
  missing: ReadonlySet<Prop>,
  deck: DeckState,
  rng: RandomSource,
): { challenge: Challenge | null; deck: DeckState } {
  const playable = pool.filter((c) => !c.props.some((p) => missing.has(p)));
  if (playable.length === 0) return { challenge: null, deck };

  let { used, resets } = deck;
  let fresh = playable.filter((c) => !used.includes(c.id));
  if (fresh.length === 0) {
    const ids = new Set(playable.map((c) => c.id));
    used = used.filter((id) => !ids.has(id));
    resets += 1;
    fresh = playable;
  }
  const challenge = shuffle(fresh, rng)[0];
  return { challenge, deck: { used: [...used, challenge.id], resets } };
}
