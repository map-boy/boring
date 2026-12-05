// Local-only settings. Nothing ever leaves the phone.
// localStorage can be missing, full, or cleared by iOS: always fail soft.
import type { Lang } from '../engine/types';
import { DEFAULT_LANG } from '../i18n';

export interface Settings {
  lang: Lang;
  sound: boolean;
  vibration: boolean;
  twoPlayerAutoReverse: boolean;
  largeText: boolean;
  roundsPerLevel: number;
  reduceMotion: boolean;
  keepAwake: boolean;
}

const KEY = 'boring.settings.v1';
const NAMES_KEY = 'boring.players.v1';
const SEEN_KEY = 'boring.seen.v1';
const HOWTO_KEY = 'boring.howto.v1';
/** Enough for the whole deck; oldest ids drop first. */
export const SEEN_CAP = 6000;

export function defaultSettings(): Settings {
  const prefersReduced =
    typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches;
  return {
    lang: DEFAULT_LANG,
    sound: false, // public places: silent by default
    vibration: true,
    twoPlayerAutoReverse: true,
    largeText: false,
    roundsPerLevel: 5,
    reduceMotion: prefersReduced,
    keepAwake: true,
  };
}

export function loadSettings(): Settings {
  const base = defaultSettings();
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return base;
    const saved = JSON.parse(raw) as Partial<Settings>;
    return { ...base, ...saved };
  } catch {
    return base;
  }
}

export function saveSettings(s: Settings): void {
  try {
    localStorage.setItem(KEY, JSON.stringify(s));
  } catch {
    /* storage full or blocked: settings live for this session only */
  }
}

export function loadNames(): string[] {
  try {
    const v = JSON.parse(localStorage.getItem(NAMES_KEY) ?? '[]');
    return Array.isArray(v) ? v.filter((x) => typeof x === 'string').slice(0, 12) : [];
  } catch {
    return [];
  }
}

export function saveNames(names: string[]): void {
  try {
    localStorage.setItem(NAMES_KEY, JSON.stringify(names));
  } catch {
    /* ignore */
  }
}

/** Card ids already shown on this phone, oldest first. Lets long play avoid repeats across sessions. */
export function loadSeen(): string[] {
  try {
    const v = JSON.parse(localStorage.getItem(SEEN_KEY) ?? '[]');
    return Array.isArray(v) ? v.filter((x) => typeof x === 'string') : [];
  } catch {
    return [];
  }
}

export function saveSeen(ids: readonly string[]): void {
  try {
    localStorage.setItem(SEEN_KEY, JSON.stringify(ids.slice(-SEEN_CAP)));
  } catch {
    /* ignore */
  }
}

export function clearSeen(): void {
  try {
    localStorage.removeItem(SEEN_KEY);
  } catch {
    /* ignore */
  }
}

export function howToSeen(): boolean {
  try {
    return localStorage.getItem(HOWTO_KEY) === '1';
  } catch {
    return true;
  }
}

export function markHowToSeen(): void {
  try {
    localStorage.setItem(HOWTO_KEY, '1');
  } catch {
    /* ignore */
  }
}
