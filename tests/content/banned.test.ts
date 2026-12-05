import { test } from 'node:test';
import assert from 'node:assert/strict';
import { OUTSIDERS_IN_DARE, TALK_DARE, bannedHits, timerFromText, touchHint } from '../../scripts/content-lib';

test('banned list catches hard-limit violations in all three languages', () => {
  const bad: [string, 'en' | 'fr' | 'rw'][] = [
    ['Take off your shirt and strip', 'en'],
    ['Drink a beer', 'en'],
    ['Bet some money', 'en'],
    ['Post it on Instagram', 'en'],
    ['Sit on the lap of the asker', 'en'],
    ["Bois de l'alcool", 'fr'],
    ['Déshabille-toi', 'fr'],
    ['Nywa inzoga', 'rw'],
    ['Mwiyambure imyenda', 'rw'],
  ];
  for (const [text, lang] of bad) assert.ok(bannedHits(text, lang).length > 0, `missed: ${text}`);
});

test('banned list does not flag innocent words', () => {
  const ok: [string, 'en' | 'fr' | 'rw'][] = [
    ['Be brave', 'en'],
    ['You are better than me', 'en'],
    ['Hug the asker for 10 seconds', 'en'],
    ['Kiss your partner on the hand', 'en'],
    ['Lis ton message', 'fr'],
    ['Soma ubutumwa', 'rw'],
    ['Simbuka urambura amaboko', 'rw'],
    ['Ubukwe wigeze witabira', 'rw'],
  ];
  for (const [text, lang] of ok) assert.deepEqual(bannedHits(text, lang), [], `false hit: ${text}`);
});

test('touch hints require the right minimum level', () => {
  assert.equal(touchHint('Kiss your partner on the cheek')?.min, 3);
  assert.equal(touchHint('Arm wrestle the asker')?.min, 2);
  assert.equal(touchHint('Draw a star on the asker\'s hand with a washable marker')?.min, 2);
  assert.equal(touchHint('Give the asker a high five')?.min, 1);
  assert.equal(touchHint('Hug the asker for 10 seconds')?.min, 1);
  assert.equal(touchHint('Dance with no music for 1 minute'), null);
});

test('talk-only dares are caught; action dares pass', () => {
  for (const d of ['Tell a joke', 'Say three nice things', 'Describe your morning', 'Give the asker a compliment', 'Make up a story']) {
    assert.ok(TALK_DARE.test(d), `should be a truth: ${d}`);
  }
  for (const d of ['Sing the chorus of a song', 'Dance with no music for 1 minute', 'Do 10 jumping jacks', 'Mime brushing your teeth']) {
    assert.ok(!TALK_DARE.test(d), `is an action: ${d}`);
  }
});

test('dares never involve outsiders', () => {
  assert.ok(OUTSIDERS_IN_DARE.test('Knock on the neighbour\'s door'));
  assert.ok(OUTSIDERS_IN_DARE.test('Text your ex a joke'));
  assert.ok(!OUTSIDERS_IN_DARE.test('Do a robot dance'));
});

test('timer is read from the dare text', () => {
  assert.equal(timerFromText('Dance with no music for 1 minute'), 60);
  assert.equal(timerFromText('Hold a plank for 30 seconds'), 30);
  assert.equal(timerFromText('Stare for one minute'), 60);
  assert.equal(timerFromText('Do 10 squats'), undefined);
});
