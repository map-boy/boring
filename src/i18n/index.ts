// Tiny i18n: flat JSON per language, {var} placeholders, fallback to English.
// Kinyarwanda is the default language.
import en from './en.json';
import fr from './fr.json';
import rw from './rw.json';
import type { Lang } from '../engine/types';

export type Dict = Record<string, string>;
const DICTS: Record<Lang, Dict> = { rw, en, fr };
export const DEFAULT_LANG: Lang = 'rw';
export const LANG_LABELS: Record<Lang, string> = { rw: 'Ikinyarwanda', en: 'English', fr: 'Français' };

export type T = (key: string, vars?: Record<string, string | number>) => string;

export function makeT(lang: Lang): T {
  const dict = DICTS[lang] ?? DICTS[DEFAULT_LANG];
  return (key, vars) => {
    const raw = dict[key] ?? DICTS.en[key] ?? key;
    if (!vars) return raw;
    return raw.replace(/\{(\w+)\}/g, (m, name: string) => (name in vars ? String(vars[name]) : m));
  };
}

/** Keys present in English but missing in another language. Used by tests. */
export function missingKeys(lang: Lang): string[] {
  return Object.keys(DICTS.en).filter((k) => !(k in DICTS[lang]));
}
