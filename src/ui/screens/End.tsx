import { useApp } from '../context';

export function End({ rounds, onAgain, onHome }: { rounds: number; onAgain: () => void; onHome: () => void }) {
  const { t } = useApp();
  return (
    <main className="screen center-all">
      <div className="logo" aria-hidden="true">
        <span className="dot truth" />
        <span className="dot dare" />
        <span className="dot safe" />
      </div>
      <h1>{t('end.title')}</h1>
      <p>{t('end.rounds', { n: rounds })}</p>
      <div className="stack">
        <button type="button" className="btn primary big" onClick={onAgain} autoFocus>
          {t('end.again')}
        </button>
        <button type="button" className="btn ghost" onClick={onHome}>
          {t('end.home')}
        </button>
      </div>
    </main>
  );
}
