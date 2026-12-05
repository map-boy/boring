import { test } from 'node:test';
import assert from 'node:assert/strict';
import { seededSource } from '../../src/engine/random';
import { drawCard, levelForRound, newDeckState } from '../../src/engine/deck';
import { cardPool, RoomNotAllowedError } from '../../src/engine/pool';
import { checkName, nameKey } from '../../src/engine/players';
import type { Card, ContentMode, Level, RoomOptions } from '../../src/engine/types';

let n = 0;
const card = (mode: ContentMode, level: Level, audience: Card['audience'] = 'all', type: Card['type'] = 'truth', touch: Card['touch'] = 0): Card => ({
  id: `c${n++}`, mode, type, level, audience, touch, text: { en: `card ${n}` }, needs_review: true,
});
const room = (o: Partial<RoomOptions>): RoomOptions => ({
  mode: 'shy_people', kidsPresent: false, eldersPresent: false, adultsConfirmed: false, ...o,
});

test('levels go easy -> medium -> deep', () => {
  assert.equal(levelForRound(0, 5), 'easy');
  assert.equal(levelForRound(4, 5), 'easy');
  assert.equal(levelForRound(5, 5), 'medium');
  assert.equal(levelForRound(10, 5), 'deep');
  assert.equal(levelForRound(999, 5), 'deep');
  assert.equal(levelForRound(999, 0), 'easy');
});

test('deck never repeats until exhausted, then resets', () => {
  const pool = [card('shy_people', 'easy'), card('shy_people', 'easy'), card('shy_people', 'medium')];
  const rng = seededSource(1);
  let deck = newDeckState();
  const seen = new Set<string>();
  for (let i = 0; i < 3; i++) {
    const r = drawCard(pool, 'truth', 'easy', deck, rng);
    assert.ok(r.card && !seen.has(r.card.id));
    seen.add(r.card!.id);
    deck = r.deck;
  }
  assert.equal(deck.resets, 0);
  const again = drawCard(pool, 'truth', 'easy', deck, rng);
  assert.ok(again.card);
  assert.equal(again.deck.resets, 1);
});

test('deck prefers target level, then lower, never deeper first', () => {
  const easy = card('shy_people', 'easy');
  const deep = card('shy_people', 'deep');
  const rng = seededSource(2);
  const r = drawCard([easy, deep], 'truth', 'medium', newDeckState(), rng);
  assert.equal(r.card?.id, easy.id);
});

test('deck returns null when no card of that type', () => {
  const r = drawCard([card('shy_people', 'easy')], 'dare', 'easy', newDeckState(), seededSource(1));
  assert.equal(r.card, null);
});

const all = [
  card('children', 'easy'),
  card('shy_people', 'easy'),
  card('friends_boys', 'easy', 'teen'),
  card('couples', 'easy', 'teen'),
  card('spicy_18_plus', 'easy', 'adult'),
];

test('mixed room uses only all-ages cards and never couples or spicy', () => {
  const pool = cardPool(all, room({ mode: 'mixed_room' }));
  assert.deepEqual(pool.map((c) => c.mode).sort(), ['children', 'shy_people']);
});

test('spicy needs the age gate', () => {
  assert.throws(() => cardPool(all, room({ mode: 'spicy_18_plus' })), RoomNotAllowedError);
  assert.equal(cardPool(all, room({ mode: 'spicy_18_plus', adultsConfirmed: true })).length, 1);
});

test('couples and spicy are blocked when kids or elders are present', () => {
  for (const mode of ['couples', 'spicy_18_plus'] as const) {
    assert.throws(() => cardPool(all, room({ mode, kidsPresent: true, adultsConfirmed: true })), RoomNotAllowedError);
    assert.throws(() => cardPool(all, room({ mode, eldersPresent: true, adultsConfirmed: true })), RoomNotAllowedError);
  }
});

test('kids present filters teen cards even in a friends room', () => {
  assert.equal(cardPool(all, room({ mode: 'friends_boys', kidsPresent: true })).length, 0);
});

test('adult cards never leak without the gate', () => {
  const leaky = [card('friends_girls', 'easy', 'adult')];
  assert.equal(cardPool(leaky, room({ mode: 'friends_girls' })).length, 0);
});

test('names: trim, length, duplicates with accents and case', () => {
  const players = [{ id: '1', name: 'Aline' }];
  assert.equal(checkName('   ', players), 'empty');
  assert.equal(checkName('x'.repeat(21), players), 'too_long');
  assert.equal(checkName(' alíne ', players), 'duplicate');
  assert.equal(checkName('Uwase Néza', players), null);
  assert.equal(nameKey('  ÉRIC '), 'eric');
  const full = Array.from({ length: 12 }, (_, i) => ({ id: `${i}`, name: `p${i}` }));
  assert.equal(checkName('new', full), 'full');
});

const touchDeck = [
  card('children', 'easy', 'all', 'dare', 1),
  card('children', 'easy', 'all', 'dare', 2), // mis-tagged on purpose: must never show
  card('shy_people', 'easy', 'all', 'dare', 1),
  card('friends_girls', 'easy', 'teen', 'dare', 2),
  card('friends_girls', 'easy', 'all', 'dare', 2),
  card('couples', 'easy', 'teen', 'dare', 2),
  card('couples', 'easy', 'adult', 'dare', 3),
  card('spicy_18_plus', 'easy', 'adult', 'dare', 3),
  card('elders', 'easy', 'all', 'dare', 3), // mis-tagged on purpose
];
const maxTouch = (o: Partial<RoomOptions>) => Math.max(-1, ...cardPool(touchDeck, room(o)).map((c) => c.touch));

test('touch level 3 never reaches mixed room, children, elders, friends or shy rooms', () => {
  for (const mode of ['mixed_room', 'children', 'elders', 'friends_boys', 'friends_girls', 'shy_people'] as const) {
    assert.ok(maxTouch({ mode, adultsConfirmed: true }) < 3, mode);
  }
});

test('mixed room and children room never exceed touch 1', () => {
  assert.ok(maxTouch({ mode: 'mixed_room', adultsConfirmed: true }) <= 1);
  assert.ok(maxTouch({ mode: 'children', kidsPresent: true }) <= 1);
  assert.ok(maxTouch({ mode: 'children' }) <= 1);
});

test('couples: sweet tier without the gate, close tier (touch 3) only after it', () => {
  assert.equal(maxTouch({ mode: 'couples' }), 2);
  assert.equal(maxTouch({ mode: 'couples', adultsConfirmed: true }), 3);
});

test('kids or elders present cap any room at touch 1', () => {
  assert.ok(maxTouch({ mode: 'friends_girls', eldersPresent: true }) <= 1);
  assert.ok(maxTouch({ mode: 'mixed_room', kidsPresent: true }) <= 1);
});
