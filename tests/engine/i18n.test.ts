import { test } from 'node:test';
import assert from 'node:assert/strict';
import { makeT, missingKeys } from '../../src/i18n';

test('every English key exists in Kinyarwanda and French', () => {
  assert.deepEqual(missingKeys('rw'), []);
  assert.deepEqual(missingKeys('fr'), []);
});

test('Kinyarwanda is the default and placeholders fill in', () => {
  const t = makeT('rw');
  assert.equal(t('home.play'), 'Tangira umukino');
  assert.equal(makeT('en')('game.asks', { asker: 'Aline', answerer: 'Eric' }), 'Aline asks Eric');
});
