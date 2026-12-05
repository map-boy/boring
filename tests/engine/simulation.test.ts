// Long-play simulation: 400 rounds in every room with level progression.
// Proves: no repeated card in the first 200 rounds, and never an empty pool.
// Runs against the real deck (src/data/cards.json). Enabled once CONTENT_COMPLETE is true.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import cardsData from '../../src/data/cards.json';
import {
  CONTENT_COMPLETE,
  ROOM_MODES,
  cardPool,
  drawCard,
  levelForRound,
  newDeckState,
  seededSource,
  type Card,
  type RoomMode,
  type RoomOptions,
} from '../../src/engine';

const CARDS = cardsData as unknown as Card[];
const ROUNDS = 400;
const NO_REPEAT_ROUNDS = 200;

function play(opts: RoomOptions, seed: number, chooser: (round: number) => 'truth' | 'dare') {
  const rng = seededSource(seed);
  const pool = cardPool(CARDS, opts);
  let deck = newDeckState();
  const seen = new Set<string>();
  for (let round = 0; round < ROUNDS; round++) {
    const type = chooser(round);
    const r = drawCard(pool, type, levelForRound(round, 5), deck, rng);
    assert.ok(r.card, `${opts.mode}: empty ${type} pool at round ${round}`);
    if (round < NO_REPEAT_ROUNDS) {
      assert.ok(!seen.has(r.card!.id), `${opts.mode}: repeat at round ${round}`);
    }
    seen.add(r.card!.id);
    deck = r.deck;
  }
}

const room = (mode: RoomMode): RoomOptions => ({
  mode,
  kidsPresent: mode === 'children',
  eldersPresent: false,
  adultsConfirmed: mode === 'spicy_18_plus' || mode === 'couples',
  // Couples are usually played by 2: group-only cards are hidden then.
  playerCount: mode === 'couples' ? 2 : 4,
});

for (const mode of ROOM_MODES) {
  test(`${mode}: 400 rounds, random truth/dare, no repeat in 200, never empty`, { skip: !CONTENT_COMPLETE }, () => {
    for (const seed of [1, 2, 3]) {
      const rng = seededSource(seed * 97);
      play(room(mode), seed, () => (rng.int(2) === 0 ? 'truth' : 'dare'));
    }
  });
  test(`${mode}: worst case, 200 truths in a row then 200 dares`, { skip: !CONTENT_COMPLETE }, () => {
    play(room(mode), 7, (round) => (round < 200 ? 'truth' : 'dare'));
  });
}

test('couples sweet tier (no 18+ gate) also lasts 200 rounds', { skip: !CONTENT_COMPLETE }, () => {
  const rng = seededSource(5);
  play({ mode: 'couples', kidsPresent: false, eldersPresent: false, adultsConfirmed: false, playerCount: 2 }, 5, () =>
    rng.int(2) === 0 ? 'truth' : 'dare',
  );
});
