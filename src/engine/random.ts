// Fair random numbers. Production uses crypto.getRandomValues.
// Tests can pass a seeded source so results are repeatable.

export interface RandomSource {
  /** Uniform integer in [0, max). max must be 1..2^32. */
  int(max: number): number;
}

const RANGE = 0x1_0000_0000; // 2^32

/** Unbiased integer from 32-bit words using rejection sampling. */
export function intFromWords(next: () => number, max: number): number {
  if (!Number.isInteger(max) || max < 1 || max > RANGE) {
    throw new RangeError(`max must be an integer in 1..2^32, got ${max}`);
  }
  // Largest multiple of max that fits in 2^32. Values at or above it are rejected
  // so every result has exactly the same probability (no modulo bias).
  const limit = RANGE - (RANGE % max);
  for (;;) {
    const x = next() >>> 0;
    if (x < limit) return x % max;
  }
}

export function cryptoSource(c: Pick<Crypto, 'getRandomValues'> = globalThis.crypto): RandomSource {
  if (!c || typeof c.getRandomValues !== 'function') {
    throw new Error('crypto.getRandomValues is not available');
  }
  const buf = new Uint32Array(64);
  let i = buf.length;
  const next = () => {
    if (i >= buf.length) {
      c.getRandomValues(buf);
      i = 0;
    }
    return buf[i++];
  };
  return { int: (max) => intFromWords(next, max) };
}

/** Deterministic source for tests only (mulberry32). Not for gameplay. */
export function seededSource(seed: number): RandomSource {
  let s = seed >>> 0;
  const next = () => {
    s = (s + 0x6d2b79f5) >>> 0;
    let t = s;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return (t ^ (t >>> 14)) >>> 0;
  };
  return { int: (max) => intFromWords(next, max) };
}

export function pick<T>(items: readonly T[], rng: RandomSource): T {
  if (items.length === 0) throw new Error('pick() from empty list');
  return items[rng.int(items.length)];
}

/** Fisher-Yates shuffle. Returns a new array. */
export function shuffle<T>(items: readonly T[], rng: RandomSource): T[] {
  const a = items.slice();
  for (let i = a.length - 1; i > 0; i--) {
    const j = rng.int(i + 1);
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

/** Spin length in ms: random in [minMs, maxMs]. Never instant. */
export function spinDuration(rng: RandomSource, minMs = 4000, maxMs = 7000): number {
  if (minMs < 1 || maxMs < minMs) throw new RangeError('bad spin range');
  return minMs + rng.int(maxMs - minMs + 1);
}
