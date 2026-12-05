// Who asks and who answers. Rules (docs/PRD.md, game rules 3-5):
// - 2 players: random direction with a spin, then the reverse direction with
//   NO spin (configurable, default on).
// - 3+ players: nobody answers twice before everyone answered once.
//   When one unseen player is left, they answer with NO spin. Then the cycle resets.
//   Asker is random from the others, avoiding the same asker twice in a row.
import { pick, type RandomSource } from './random';

export interface TurnState {
  playerIds: string[];
  /** Answerers already used in the current cycle. */
  seen: string[];
  lastAsker: string | null;
  /** Two-player mode: the pre-decided reverse turn. */
  queued: { askerId: string; answererId: string } | null;
}

export interface Turn {
  askerId: string;
  answererId: string;
  /** false = picked automatically, show it without spinning. */
  spin: boolean;
}

export interface TurnOptions {
  twoPlayerAutoReverse: boolean;
}

export function newTurnState(playerIds: string[]): TurnState {
  if (playerIds.length < 2) throw new Error('need at least 2 players');
  if (new Set(playerIds).size !== playerIds.length) throw new Error('player ids must be unique');
  return { playerIds: playerIds.slice(), seen: [], lastAsker: null, queued: null };
}

export function nextTurn(
  state: TurnState,
  rng: RandomSource,
  opts: TurnOptions = { twoPlayerAutoReverse: true },
): { turn: Turn; state: TurnState } {
  const ids = state.playerIds;

  if (ids.length === 2) {
    if (opts.twoPlayerAutoReverse && state.queued) {
      const turn = { ...state.queued, spin: false };
      return { turn, state: { ...state, queued: null, lastAsker: turn.askerId } };
    }
    const answererId = pick(ids, rng);
    const askerId = ids.find((id) => id !== answererId)!;
    const queued = opts.twoPlayerAutoReverse ? { askerId: answererId, answererId: askerId } : null;
    return {
      turn: { askerId, answererId, spin: true },
      state: { ...state, queued, lastAsker: askerId },
    };
  }

  const unseen = ids.filter((id) => !state.seen.includes(id));
  const lastOne = unseen.length === 1;
  const answererId = lastOne ? unseen[0] : pick(unseen, rng);

  const others = ids.filter((id) => id !== answererId);
  const fresh = others.filter((id) => id !== state.lastAsker);
  const askerId = pick(fresh.length ? fresh : others, rng);

  const seen = [...state.seen, answererId];
  return {
    turn: { askerId, answererId, spin: !lastOne },
    state: { ...state, seen: seen.length >= ids.length ? [] : seen, lastAsker: askerId },
  };
}
