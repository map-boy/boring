import { test } from 'node:test';
import assert from 'node:assert/strict';
import { cryptoSource, seededSource } from '../../src/engine/random';
import { newTurnState, nextTurn, type TurnState } from '../../src/engine/turns';

const ids = (n: number) => Array.from({ length: n }, (_, i) => `p${i}`);

test('needs at least 2 unique players', () => {
  assert.throws(() => newTurnState(['a']));
  assert.throws(() => newTurnState(['a', 'a']));
});

test('two players: spin, then reverse with no spin, then spin again', () => {
  const rng = seededSource(7);
  let s = newTurnState(['a', 'b']);
  const r1 = nextTurn(s, rng);
  s = r1.state;
  const r2 = nextTurn(s, rng);
  s = r2.state;
  assert.equal(r1.turn.spin, true);
  assert.equal(r2.turn.spin, false);
  assert.equal(r2.turn.askerId, r1.turn.answererId);
  assert.equal(r2.turn.answererId, r1.turn.askerId);
  assert.equal(nextTurn(s, rng).turn.spin, true);
});

test('two players: auto reverse can be turned off', () => {
  const rng = seededSource(3);
  let s = newTurnState(['a', 'b']);
  for (let i = 0; i < 6; i++) {
    const r = nextTurn(s, rng, { twoPlayerAutoReverse: false });
    assert.equal(r.turn.spin, true);
    s = r.state;
  }
});

test('asker and answerer are always different people', () => {
  const rng = cryptoSource();
  for (const n of [2, 3, 5, 12]) {
    let s = newTurnState(ids(n));
    for (let i = 0; i < 200; i++) {
      const r = nextTurn(s, rng);
      assert.notEqual(r.turn.askerId, r.turn.answererId);
      s = r.state;
    }
  }
});

test('many players: everyone answers once per cycle, last one without spin', () => {
  const rng = cryptoSource();
  for (const n of [3, 4, 7, 12]) {
    let s: TurnState = newTurnState(ids(n));
    for (let cycle = 0; cycle < 5; cycle++) {
      const answered: string[] = [];
      for (let i = 0; i < n; i++) {
        const r = nextTurn(s, rng);
        answered.push(r.turn.answererId);
        assert.equal(r.turn.spin, i < n - 1, `n=${n} turn ${i} spin`);
        s = r.state;
      }
      assert.equal(new Set(answered).size, n, 'no repeat answerer in a cycle');
      assert.equal(s.seen.length, 0, 'cycle resets');
    }
  }
});

test('many players: same asker never twice in a row', () => {
  const rng = cryptoSource();
  let s = newTurnState(ids(3));
  let last: string | null = null;
  for (let i = 0; i < 500; i++) {
    const r = nextTurn(s, rng);
    assert.notEqual(r.turn.askerId, last);
    last = r.turn.askerId;
    s = r.state;
  }
});

test('first answerer of a cycle is fair across players', () => {
  const rng = cryptoSource();
  const n = 5;
  const counts = new Array(n).fill(0);
  for (let i = 0; i < 10000; i++) {
    const r = nextTurn(newTurnState(ids(n)), rng);
    counts[Number(r.turn.answererId.slice(1))]++;
  }
  const exp = 10000 / n;
  const chi = counts.reduce((a, c) => a + (c - exp) ** 2 / exp, 0);
  assert.ok(chi < 18.47, `chi=${chi} counts=${counts}`);
});
