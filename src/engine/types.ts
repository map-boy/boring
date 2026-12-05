// Shared types for the game engine. Pure data, no UI, no browser APIs.

export const LANGS = ['rw', 'en', 'fr'] as const;
export type Lang = (typeof LANGS)[number];

export const MODES = [
  'shy_people',
  'elders',
  'children',
  'friends_boys',
  'friends_girls',
  'couples',
  'spicy_18_plus',
] as const;
export type ContentMode = (typeof MODES)[number];

/** Room modes = content modes + mixed_room (a filter over all-ages cards). */
export type RoomMode = ContentMode | 'mixed_room';
export const ROOM_MODES: RoomMode[] = [...MODES, 'mixed_room'];

export type CardType = 'truth' | 'dare';
export const LEVELS = ['easy', 'medium', 'deep'] as const;
export type Level = (typeof LEVELS)[number];

/** Who a card is safe for. all = any age, teen = 13+, adult = 18+. */
export type Audience = 'all' | 'teen' | 'adult';

export interface Card {
  id: string;
  mode: ContentMode;
  type: CardType;
  level: Level;
  audience: Audience;
  /** 0 words/acting only, 1 light friendly contact, 2 playful touch, 3 romantic (adults only). */
  touch: TouchLevel;
  /** Needs a group (3+ players), e.g. "everyone", "the person on your left". Hidden in 2-player games. */
  crew?: boolean;
  /** Seconds, for dares that name a duration. Shows a timer button. */
  timer?: number;
  text: Partial<Record<Lang, string>> & { en: string };
  needs_review: boolean;
}

export type TouchLevel = 0 | 1 | 2 | 3;

export interface Player {
  id: string;
  name: string;
}

export interface RoomOptions {
  mode: RoomMode;
  kidsPresent: boolean;
  eldersPresent: boolean;
  /** Set only after the 18+ age gate was accepted. */
  adultsConfirmed: boolean;
  /** Number of players. With 2, group-only cards are hidden. */
  playerCount?: number;
}
