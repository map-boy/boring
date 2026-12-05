// Shuffle-bag deck: no card repeats in a session until the pool for that
// type is used up. Level goes easy -> medium -> deep every few rounds.
import { shuffle, type RandomSource } from './random';
import { LEVELS, type Card, type CardType, type Level } from './types';

export interface DeckState {
  /** Card ids already drawn this session. */
  used: string[];
  /** How many times the pool ran out and was reset. */
  resets: number;
}

export function newDeckState(): DeckState {
  return { used: [], resets: 0 };
}

/** Level for a round (0-based). roundsPerLevel <= 0 keeps everything easy. */
export function levelForRound(round: number, roundsPerLevel: number): Level {
  if (roundsPerLevel <= 0) return 'easy';
  const idx = Math.min(LEVELS.length - 1, Math.floor(round / roundsPerLevel));
  return LEVELS[idx];
}

/**
 * Draw one card. Preference order: target level, then lower levels
 * (never jumps deeper than asked), then higher levels. If every card of this
 * type was used, the used list for this type is cleared (resets++).
 */
export function drawCard(
  pool: readonly Card[],
  type: CardType,
  level: Level,
  deck: DeckState,
  rng: RandomSource,
): { card: Card | null; deck: DeckState } {
  const ofType = pool.filter((c) => c.type === type);
  if (ofType.length === 0) return { card: null, deck };

  let used = deck.used;
  let resets = deck.resets;
  let fresh = ofType.filter((c) => !used.includes(c.id));
  if (fresh.length === 0) {
    const typeIds = new Set(ofType.map((c) => c.id));
    used = used.filter((id) => !typeIds.has(id));
    resets += 1;
    fresh = ofType;
  }

  const target = LEVELS.indexOf(level);
  const order = [target, ...range(target - 1, -1), ...range(target + 1, LEVELS.length)];
  for (const li of order) {
    const candidates = fresh.filter((c) => c.level === LEVELS[li]);
    if (candidates.length) {
      const card = shuffle(candidates, rng)[0];
      return { card, deck: { used: [...used, card.id], resets } };
    }
  }
  return { card: null, deck: { used, resets } };
}

function range(from: number, toExclusive: number): number[] {
  const out: number[] = [];
  if (from <= toExclusive) for (let i = from; i < toExclusive; i++) out.push(i);
  else for (let i = from; i > toExclusive; i--) out.push(i);
  return out;
}
