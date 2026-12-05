import { test } from 'node:test';
import assert from 'node:assert/strict';
import { bannedHits } from '../../scripts/content-lib';

test('banned list catches hard-limit violations in all three languages', () => {
  const bad: [string, 'en' | 'fr' | 'rw'][] = [
    ['Kiss the person on your left', 'en'],
    ['Strip to your socks', 'en'],
    ['Drink a beer', 'en'],
    ['Bet some money', 'en'],
    ['Post it on Instagram', 'en'],
    ['Embrasse ton voisin', 'fr'],
    ["Bois de l'alcool", 'fr'],
    ['Musomane', 'rw'],
    ['Nywa inzoga', 'rw'],
    ['Mwiyambure imyenda', 'rw'],
  ];
  for (const [text, lang] of bad) assert.ok(bannedHits(text, lang).length > 0, `missed: ${text}`);
});

test('banned list does not flag innocent words', () => {
  const ok: [string, 'en' | 'fr' | 'rw'][] = [
    ['Be brave', 'en'],
    ['You are better than me', 'en'],
    ['Tell a story by the fire', 'en'],
    ['Lis ton message', 'fr'],
    ['Soma ubutumwa', 'rw'],
    ['Simbuka urambura amaboko', 'rw'],
    ['Ubukwe wigeze witabira', 'rw'],
  ];
  for (const [text, lang] of ok) assert.deepEqual(bannedHits(text, lang), [], `false hit: ${text}`);
});
