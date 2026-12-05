import { useState } from 'react';
import { useApp } from '../context';
import { HoldButton } from '../components/HoldButton';
import { fx, unlockAudio } from '../../platform/feedback';
import type { Player } from '../../engine';

interface Props {
  players: Player[];
  onBack: () => void;
  onStart: () => void;
}

/** Every player accepts, one by one, by press-and-hold. Start unlocks when all accepted. */
export function Contract({ players, onBack, onStart }: Props) {
  const { t, settings } = useApp();
  const [accepted, setAccepted] = useState(0);
  const current = players[accepted];
  const allIn = accepted >= players.length;

  return (
    <main className="screen">
      <header className="bar">
        <button type="button" className="btn ghost small" onClick={onBack}>
          ← {t('common.back')}
        </button>
      </header>
      <h1>{t('contract.title')}</h1>
      <p className="contract-text">{t('contract.body')}</p>
      <section className="safe-box">
        <h2>🛑 {t('contract.safe.title')}</h2>
        <p>{t('contract.safe.body')}</p>
      </section>
      <ul className="accepts" aria-live="polite">
        {players.map((p, i) => (
          <li key={p.id} className={i < accepted ? 'ok' : i === accepted ? 'now' : ''}>
            {i < accepted ? `✓ ${t('contract.accepted', { name: p.name })}` : i === accepted ? p.name : t('contract.waiting', { name: p.name })}
          </li>
        ))}
      </ul>
      <div className="spacer" />
      {!allIn && current && (
        <HoldButton
          key={current.id}
          label={t('contract.hold', { name: current.name })}
          hint={t('a11y.hold')}
          onDone={() => {
            unlockAudio();
            fx.card(settings);
            setAccepted((a) => a + 1);
          }}
        />
      )}
      {allIn && (
        <button
          type="button"
          className="btn primary big"
          onClick={() => {
            unlockAudio();
            onStart();
          }}
          autoFocus
        >
          {t('contract.start')} →
        </button>
      )}
    </main>
  );
}
