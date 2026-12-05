// Player name rules: 2..12 players, trimmed, max 20 characters,
// diacritics allowed, duplicates refused (case and accent insensitive).
import type { Player } from './types';

export const MIN_PLAYERS = 2;
export const MAX_PLAYERS = 12;
export const MAX_NAME = 20;

export type NameError = 'empty' | 'too_long' | 'duplicate' | 'full';

export function cleanName(raw: string): string {
  return raw.normalize('NFC').replace(/\s+/g, ' ').trim();
}

/** Key used to detect duplicates: "Aline", "aline " and "Alíne" collide. */
export function nameKey(name: string): string {
  return cleanName(name)
    .normalize('NFD')
    .replace(/\p{M}/gu, '')
    .toLocaleLowerCase();
}

export function checkName(raw: string, players: readonly Player[]): NameError | null {
  const name = cleanName(raw);
  if (!name) return 'empty';
  if ([...name].length > MAX_NAME) return 'too_long';
  if (players.length >= MAX_PLAYERS) return 'full';
  if (players.some((p) => nameKey(p.name) === nameKey(name))) return 'duplicate';
  return null;
}

export function canStart(players: readonly Player[]): boolean {
  return players.length >= MIN_PLAYERS && players.length <= MAX_PLAYERS;
}
