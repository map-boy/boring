import { test } from 'node:test';
import assert from 'node:assert/strict';
import data from '../../content/challenges/challenges.json';
import {
  ROOM_MODES,
  RoomNotAllowedError,
  challengePool,
  drawChallenge,
  newDeckState,
  seededSource,
  type Challenge,
  type Prop,
  type RoomMode,
  type RoomOptions,
} from '../../src/engine';

const ALL = data as unknown as Challenge[];
const room = (mode: RoomMode, o: Partial<RoomOptions> = {}): RoomOptions => ({
  mode, kidsPresent: false, eldersPresent: false, adultsConfirmed: mode === 'spicy_18_plus', ...o,
});

test('every room has at least 8 challenges, and 4 that need nothing', () => {
  for (const mode of ROOM_MODES) {
    const pool = challengePool(ALL, room(mode));
    assert.ok(pool.length >= 8, `${mode}: ${pool.length}`);
    assert.ok(pool.filter((c) => c.props.length === 0 && c.touch === 0).length >= 4, `${mode}: too few without props`);
  }
});

test('children: all-ages and no touch, in their own room or as guests', () => {
  for (const r of [room('children'), room('friends_boys', { kidsPresent: true }), room('mixed_room', { kidsPresent: true })]) {
    for (const c of challengePool(ALL, r)) {
      assert.equal(c.audience, 'all', c.id);
      assert.equal(c.touch, 0, c.id);
    }
  }
});

test('elders: nothing wild and light touch at most', () => {
  for (const r of [room('elders'), room('mixed_room', { eldersPresent: true })]) {
    for (const c of challengePool(ALL, r)) {
      assert.notEqual(c.energy, 'wild', c.id);
      assert.ok(c.touch <= 1, c.id);
    }
  }
});

test('romantic challenges stay in couples and 18+ rooms', () => {
  for (const mode of ROOM_MODES) {
    const romantic = challengePool(ALL, room(mode)).some((c) => c.romantic);
    assert.equal(romantic, mode === 'couples' || mode === 'spicy_18_plus', mode);
  }
});

test('adult challenges need the 18+ gate', () => {
  assert.ok(!challengePool(ALL, room('couples')).some((c) => c.audience === 'adult'));
  assert.ok(challengePool(ALL, room('couples', { adultsConfirmed: true })).some((c) => c.audience === 'adult'));
  assert.throws(() => challengePool(ALL, room('spicy_18_plus', { adultsConfirmed: false })), RoomNotAllowedError);
});

test('draw: no repeat until all were used, then it resets and keeps card history', () => {
  const pool = ALL.slice(0, 5);
  const rng = seededSource(4);
  let deck = { ...newDeckState(), used: ['some.card'] };
  const seen = new Set<string>();
  for (let i = 0; i < 5; i++) {
    const r = drawChallenge(pool, new Set(), deck, rng);
    seen.add(r.challenge!.id);
    deck = r.deck;
  }
  assert.equal(seen.size, 5);
  assert.equal(deck.resets, 0);
  const again = drawChallenge(pool, new Set(), deck, rng);
  assert.ok(again.challenge);
  assert.equal(again.deck.resets, 1);
  assert.ok(again.deck.used.includes('some.card'));
});

test('draw: never asks for a missing prop; null when nothing is left', () => {
  const missing = new Set<Prop>(['water', 'paper', 'balloon']);
  const rng = seededSource(9);
  let deck = newDeckState();
  for (let i = 0; i < 100; i++) {
    const r = drawChallenge(ALL, missing, deck, rng);
    assert.ok(!r.challenge!.props.some((p) => missing.has(p)));
    deck = r.deck;
  }
  const watery = ALL.filter((c) => c.props.includes('water'));
  assert.equal(drawChallenge(watery, missing, deck, rng).challenge, null);
});
