import { test } from 'node:test';
import assert from 'node:assert/strict';
import { cryptoSource, intFromWords, seededSource, shuffle, spinDuration } from '../../src/engine/random';

/** Chi-square statistic for observed counts vs uniform expectation. */
function chiSquare(counts: number[]): number {
  const total = counts.reduce((a, b) => a + b, 0);
  const exp = total / counts.length;
  return counts.reduce((s, c) => s + (c - exp) ** 2 / exp, 0);
}
// 99.9th percentile of chi-square for df = k-1 (k = 2..12). Test fails <0.1% by chance.
const CHI_999: Record<number, number> = {
  1: 10.83, 2: 13.82, 3: 16.27, 4: 18.47, 5: 20.52, 6: 22.46, 7: 24.32, 8: 26.12, 9: 27.88, 10: 29.59, 11: 31.26,
};

test('crypto source is uniform for every player count 2..12', () => {
  const rng = cryptoSource();
  for (let k = 2; k <= 12; k++) {
    const counts = new Array(k).fill(0);
    const n = 6000 * k;
    for (let i = 0; i < n; i++) counts[rng.int(k)]++;
    const chi = chiSquare(counts);
    assert.ok(chi < CHI_999[k - 1], `k=${k} chi=${chi.toFixed(2)} counts=${counts}`);
  }
});

test('rejection sampling removes modulo bias', () => {
  // With max = 3, the raw word 2^32-1 is in the biased tail and must be rejected.
  const words = [0xffffffff, 7];
  let i = 0;
  assert.equal(intFromWords(() => words[i++], 3), 7 % 3);
  assert.equal(i, 2);
});

test('int() rejects bad ranges', () => {
  const rng = seededSource(1);
  assert.throws(() => rng.int(0));
  assert.throws(() => rng.int(1.5));
});

test('cryptoSource refuses to run without crypto', () => {
  assert.throws(() => cryptoSource({} as never));
});

test('spin duration is always 4..7 seconds and covers the range', () => {
  const rng = cryptoSource();
  let min = Infinity;
  let max = -Infinity;
  for (let i = 0; i < 5000; i++) {
    const d = spinDuration(rng);
    assert.ok(d >= 4000 && d <= 7000);
    min = Math.min(min, d);
    max = Math.max(max, d);
  }
  assert.ok(min < 4200 && max > 6800, `range not covered: ${min}..${max}`);
});

test('shuffle keeps every item and does not mutate input', () => {
  const src = [1, 2, 3, 4, 5, 6];
  const out = shuffle(src, seededSource(42));
  assert.deepEqual([...out].sort(), src);
  assert.deepEqual(src, [1, 2, 3, 4, 5, 6]);
});

test('shuffle puts each item first equally often', () => {
  const rng = cryptoSource();
  const counts = [0, 0, 0, 0];
  for (let i = 0; i < 20000; i++) counts[shuffle([0, 1, 2, 3], rng)[0]]++;
  assert.ok(chiSquare(counts) < CHI_999[3]);
});
