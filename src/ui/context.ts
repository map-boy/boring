import { createContext, useContext } from 'react';
import type { T } from '../i18n';
import type { Settings } from '../platform/storage';

export interface AppCtx {
  t: T;
  settings: Settings;
  setSettings: (patch: Partial<Settings>) => void;
}

export const Ctx = createContext<AppCtx | null>(null);

export function useApp(): AppCtx {
  const c = useContext(Ctx);
  if (!c) throw new Error('useApp outside provider');
  return c;
}
