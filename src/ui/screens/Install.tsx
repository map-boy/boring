import { useEffect, useState } from 'react';
import { useApp } from '../context';
import { canPromptInstall, isIos, isStandalone, onInstallAvailable, promptInstall } from '../../platform/pwa';

export function Install({ onBack }: { onBack: () => void }) {
  const { t } = useApp();
  const [canPrompt, setCanPrompt] = useState(canPromptInstall());
  useEffect(() => onInstallAvailable(() => setCanPrompt(true)), []);
  const ios = isIos();

  return (
    <main className="screen">
      <header className="bar">
        <button type="button" className="btn ghost small" onClick={onBack}>
          ← {t('common.back')}
        </button>
      </header>
      <h1>{t('install.title')}</h1>
      {isStandalone() ? (
        <p>{t('install.done')}</p>
      ) : (
        <>
          <section className={`howto${ios ? '' : ' first'}`}>
            <h2>🤖 {t('install.android')}</h2>
            <p>{t('install.android.steps')}</p>
            {canPrompt && (
              <button type="button" className="btn primary" onClick={() => void promptInstall().then(() => setCanPrompt(false))}>
                {t('install.android.button')}
              </button>
            )}
          </section>
          <section className={`howto${ios ? ' first' : ''}`}>
            <h2>🍎 {t('install.ios')}</h2>
            <p>{t('install.ios.steps')}</p>
            <p className="muted small">{t('install.ios.note')}</p>
          </section>
        </>
      )}
    </main>
  );
}
