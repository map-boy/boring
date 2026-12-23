# src/engine

Pure TypeScript game rules. No React, no browser APIs. Every rule has a unit test in `tests/engine`.

| File | Purpose |
|---|---|
| `types.ts` | Card, mode, level, room types |
| `random.ts` | Fair crypto random ints, shuffle, spin duration |
| `turns.ts` | Who asks and who answers (2-player reverse, no-repeat cycles) |
| `deck.ts` | Shuffle-bag drawing and level progression |
| `challenges.ts` | Which challenges a room may use, and drawing them |
| `pool.ts` | Room safety filter (mixed room, kids/elders, age gate) |
| `players.ts` | Name rules: length, duplicates, 2-12 players |
