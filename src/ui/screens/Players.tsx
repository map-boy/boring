import { useState } from 'react';
import { useApp } from '../context';
import { MAX_PLAYERS, canStart, checkName, cleanName, type Player } from '../../engine';

interface Props {
  players: Player[];
  setPlayers: (p: Player[]) => void;
  onBack: () => void;
  onNext: () => void;
}

let nextId = 1;
export const newPlayer = (name: string): Player => ({ id: `p${Date.now().toString(36)}${nextId++}`, name: cleanName(name) });

export function Players({ players, setPlayers, onBack, onNext }: Props) {
  const { t } = useApp();
  const [name, setName] = useState('');
  const [error, setError] = useState<string | null>(null);

  const add = () => {
    const err = checkName(name, players);
    if (err) {
      setError(t(`players.err.${err}`));
      return;
    }
    setPlayers([...players, newPlayer(name)]);
    setName('');
    setError(null);
  };

  return (
    <main className="screen">
      <header className="bar">
        <button type="button" className="btn ghost small" onClick={onBack}>
          ← {t('common.back')}
        </button>
      </header>
      <h1>{t('players.title')}</h1>
      <p className="muted">{t('players.hint')}</p>
      <form
        className="add-row"
        onSubmit={(e) => {
          e.preventDefault();
          add();
        }}
      >
        <input
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder={t('players.placeholder')}
          aria-label={t('players.placeholder')}
          aria-invalid={Boolean(error)}
          aria-describedby="name-err"
          maxLength={40}
          autoComplete="off"
          autoCapitalize="words"
          enterKeyHint="done"
          disabled={players.length >= MAX_PLAYERS}
        />
        <button type="submit" className="btn primary" disabled={players.length >= MAX_PLAYERS}>
          {t('players.add')}
        </button>
      </form>
      <p id="name-err" className="error" role="alert">
        {error ?? ''}
      </p>
      <ul className="players">
        {players.map((p) => (
          <li key={p.id}>
            <span>{p.name}</span>
            <button
              type="button"
              className="x"
              aria-label={t('players.remove', { name: p.name })}
              onClick={() => setPlayers(players.filter((x) => x.id !== p.id))}
            >
              ×
            </button>
          </li>
        ))}
      </ul>
      <p className="muted small">{t('players.count', { n: players.length })}</p>
      <div className="spacer" />
      <button type="button" className="btn primary big" disabled={!canStart(players)} onClick={onNext}>
        {t('players.continue')} →
      </button>
    </main>
  );
}
