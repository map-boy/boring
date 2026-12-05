import { useApp } from '../context';
import { LANG_LABELS } from '../../i18n';
import { LANGS } from '../../engine';
import { canVibrate } from '../../platform/feedback';

export const APP_VERSION = '0.1.0';

export function Settings({ onBack }: { onBack: () => void }) {
  const { t, settings: s, setSettings } = useApp();
  const vib = canVibrate();

  return (
    <main className="screen">
      <header className="bar">
        <button type="button" className="btn ghost small" onClick={onBack}>
          ← {t('common.back')}
        </button>
      </header>
      <h1>{t('settings.title')}</h1>

      <label className="field">
        <span>{t('common.lang')}</span>
        <select value={s.lang} onChange={(e) => setSettings({ lang: e.target.value as typeof s.lang })}>
          {LANGS.map((l) => (
            <option key={l} value={l}>
              {LANG_LABELS[l]}
            </option>
          ))}
        </select>
      </label>

      <label className="switch">
        <input type="checkbox" checked={s.sound} onChange={(e) => setSettings({ sound: e.target.checked })} />
        <span>{t('settings.sound')}</span>
      </label>
      <label className="switch">
        <input
          type="checkbox"
          checked={s.vibration && vib}
          disabled={!vib}
          onChange={(e) => setSettings({ vibration: e.target.checked })}
        />
        <span>
          {t('settings.vibration')}
          {!vib && <small className="muted"> — {t('settings.vibration.ios')}</small>}
        </span>
      </label>
      <label className="switch">
        <input
          type="checkbox"
          checked={s.twoPlayerAutoReverse}
          onChange={(e) => setSettings({ twoPlayerAutoReverse: e.target.checked })}
        />
        <span>{t('settings.reverse')}</span>
      </label>
      <label className="switch">
        <input type="checkbox" checked={s.reduceMotion} onChange={(e) => setSettings({ reduceMotion: e.target.checked })} />
        <span>{t('settings.motion')}</span>
      </label>
      <label className="switch">
        <input type="checkbox" checked={s.keepAwake} onChange={(e) => setSettings({ keepAwake: e.target.checked })} />
        <span>{t('settings.awake')}</span>
      </label>

      <label className="field">
        <span>{t('settings.timer')}</span>
        <select
          value={s.timerSeconds}
          onChange={(e) => setSettings({ timerSeconds: Number(e.target.value) as 0 | 30 | 60 })}
        >
          <option value={0}>{t('settings.timer.off')}</option>
          <option value={30}>30 s</option>
          <option value={60}>60 s</option>
        </select>
      </label>
      <label className="field">
        <span>{t('settings.levels')}</span>
        <select value={s.roundsPerLevel} onChange={(e) => setSettings({ roundsPerLevel: Number(e.target.value) })}>
          {[3, 5, 8].map((n) => (
            <option key={n} value={n}>
              {t('settings.levels.n', { n })}
            </option>
          ))}
        </select>
      </label>

      <section className="about">
        <h2>{t('settings.about')}</h2>
        <p>{t('settings.privacy')}</p>
        <p>{t('settings.review')}</p>
        <p className="muted small">boring v{APP_VERSION}</p>
      </section>
    </main>
  );
}
