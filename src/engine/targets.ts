// Content size targets so a group can play 5+ hours without a repeat.
// One round is about 90 s, so 5 hours is about 200 rounds.
import type { ContentMode, Level } from './types';

export const MODE_TARGETS: Record<ContentMode, number> = {
  shy_people: 500,
  friends_boys: 500,
  friends_girls: 500,
  couples: 500,
  elders: 400,
  children: 400,
  spicy_18_plus: 400,
};

/** Minimum cards per type (truth, dare) and level, for each mode size. 40/35/25 split. */
export const BUCKET_MIN: Record<number, Record<Level, number>> = {
  500: { easy: 100, medium: 88, deep: 62 },
  400: { easy: 80, medium: 70, deep: 50 },
};

export const MIXED_ROOM_MIN = 300;
export const MAX_CHARS = 140;

/**
 * Turns on the size checks in the content checker and the 400-round simulation test.
 * Set to true once the full deck is written; CI then fails if any bucket is too small.
 */
export const CONTENT_COMPLETE = false;
