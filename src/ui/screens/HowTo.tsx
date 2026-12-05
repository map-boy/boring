// How to play: four short slides. Shown once before the first game, and from Home any time.
import { useState } from 'react';
import { useApp } from '../context';

const SLIDES = [
  { icon: '📱', key: 'howto.1' },
  { icon: '🤝', key: 'howto.2' },
  { icon: '🎯', key: 'howto.3' },
  { icon: '🃏', key: 'howto.4' },
];

export function HowTo({ onDone }: { onDone: () => void }) {
  const { t } = useApp();
  const [i, setI] = useState(0);
  const last = i === SLIDES.length - 1;
  const s = SLIDES[i];

  return (
    <main className="screen center-all howto-screen">
      <header className="bar full">
        <span className="muted small" aria-live="polite">
          {t('howto.step', { n: i + 1, of: SLIDES.length })}
        </span>
        <button type="button" className="btn ghost small" onClick={onDone}>
          {t('howto.skip')}
        </button>
      </header>
      <div className="spacer" />
      <p className="howto-icon" aria-hidden="true">
        {s.icon}
      </p>
      <h1>{t(`${s.key}.title`)}</h1>
      <p className="howto-body">{t(`${s.key}.body`)}</p>
      <div className="dots" aria-hidden="true">
        {SLIDES.map((_, k) => (
          <span key={k} className={k === i ? 'on' : ''} />
        ))}
      </div>
      <div className="spacer" />
      <div className="row">
        {i > 0 && (
          <button type="button" className="btn ghost" onClick={() => setI(i - 1)}>
            ← {t('common.back')}
          </button>
        )}
        <button type="button" className="btn primary big" onClick={() => (last ? onDone() : setI(i + 1))} autoFocus>
          {last ? t('howto.start') : `${t('common.next')} →`}
        </button>
      </div>
    </main>
  );
}
