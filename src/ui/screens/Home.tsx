import { useApp } from '../context';
import { LANG_LABELS } from '../../i18n';
import { LANGS } from '../../engine';
import { isStandalone } from '../../platform/pwa';

interface Props {
  onPlay: () => void;
  onHowTo: () => void;
  onSettings: () => void;
  onInstall: () => void;
}

export function Home({ onPlay, onHowTo, onSettings, onInstall }: Props) {
  const { t, settings, setSettings } = useApp();
  return (
    <main className="screen home">
      <div className="lang-row" role="group" aria-label={t('common.lang')}>
        {LANGS.map((l) => (
          <button
            key={l}
            type="button"
            className={`chip${settings.lang === l ? ' on' : ''}`}
            aria-pressed={settings.lang === l}
            onClick={() => setSettings({ lang: l })}
          >
            {LANG_LABELS[l]}
          </button>
        ))}
      </div>
      <div className="logo" aria-hidden="true">
        <span className="dot truth" />
        <span className="dot dare" />
        <span className="dot safe" />
      </div>
      <h1 className="title">{t('app.name')}</h1>
      <p className="tagline">{t('app.tagline')}</p>
      <div className="stack">
        <button type="button" className="btn primary big" onClick={onPlay}>
          {t('home.play')}
        </button>
        <button type="button" className="btn" onClick={onHowTo}>
          {t('home.howto')}
        </button>
        <button type="button" className="btn" onClick={onSettings}>
          {t('home.settings')}
        </button>
        {!isStandalone() && (
          <button type="button" className="btn ghost" onClick={onInstall}>
            {t('home.install')}
          </button>
        )}
      </div>
      <p className="fine">{t('home.offline')}</p>
    </main>
  );
}
