// One challenge, start to finish: [consent if touch] -> rules + timer -> result.
// Give it a key (the challenge id) so every new challenge starts clean.
import { useEffect, useState } from 'react';
import { useApp } from '../context';
import { fx } from '../../platform/feedback';
import type { Challenge } from '../../engine';

const FORFEITS = 8;

interface Props {
  challenge: Challenge;
  /** The two people playing. */
  names: [string, string];
  /** True while Safe Stop is open: the clock waits. */
  paused: boolean;
  /** Pick a forfeit; randomness stays with the caller's fair source. */
  randomInt: (max: number) => number;
  /** Consent said Skip: swap for a no-touch challenge, no comment. */
  onSkip: () => void;
  /** We do not have these things: swap, and do not ask for them again. */
  onMissing: () => void;
  onDone: () => void;
}

export function ChallengePlay({ challenge: c, names, paused, randomInt, onSkip, onMissing, onDone }: Props) {
  const { t, settings } = useApp();
  const [stage, setStage] = useState<'consent' | 'play' | 'result'>(c.touch > 0 ? 'consent' : 'play');
  const [left, setLeft] = useState(c.seconds);
  const [running, setRunning] = useState(false);
  const [result, setResult] = useState('');
  const [forfeit, setForfeit] = useState<string | null>(null);
  const [showSteps, setShowSteps] = useState(true);

  useEffect(() => {
    if (!running || paused) return;
    const id = setTimeout(() => {
      if (left <= 1) {
        setRunning(false);
        fx.chime(settings);
      }
      setLeft(Math.max(0, left - 1));
    }, 1000);
    return () => clearTimeout(id);
  }, [running, paused, left, settings]);

  const finish = (message: string, loser: string | null) => {
    setRunning(false);
    setResult(message);
    setForfeit(loser === null ? null : t(`challenge.forfeit.${1 + randomInt(FORFEITS)}`, { name: loser }));
    fx.stop(settings);
    setStage('result');
  };

  const pair = { a: names[0], b: names[1] };

  return (
    <section className="center challenge-play">
      <p className="pair small">{t('challenge.pair', pair)}</p>

      {stage !== 'result' && (
        <article className={`card challenge${settings.reduceMotion ? ' still' : ''}`} aria-live="polite">
          <div className="card-head">
            <span>{t(`challenge.cat.${c.category}`)}</span>
            <span>{t(`challenge.kind.${c.kind}`)}</span>
          </div>
          <h1 className="challenge-title">{c.title[settings.lang]}</h1>
          <p className="card-text">{c.how[settings.lang]}</p>
          {c.steps && (
            <details className="challenge-steps" open={showSteps} onToggle={(e) => setShowSteps(e.currentTarget.open)}>
              <summary>{t('challenge.steps')}</summary>
              <ol>
                {c.steps[settings.lang].map((s) => (
                  <li key={s}>{s}</li>
                ))}
              </ol>
            </details>
          )}
          {c.props.length > 0 && (
            <p className="challenge-props">
              <strong>{t('challenge.need')}</strong> {c.props.map((p) => t(`challenge.prop.${p}`)).join(', ')}
            </p>
          )}
          {c.safety && <p className="challenge-safety">⚠️ {t(`challenge.safety.${c.safety}`)}</p>}
        </article>
      )}

      {stage === 'consent' && (
        <div className="consent" role="group" aria-labelledby="challenge-consent">
          <h2 id="challenge-consent">{t('challenge.consent', pair)}</h2>
          <button type="button" className="btn primary huge" onClick={() => setStage('play')} autoFocus>
            {t('consent.yes')}
          </button>
          <button type="button" className="btn ghost small quiet" onClick={onSkip}>
            {t('consent.skip')}
          </button>
        </div>
      )}

      {stage === 'play' && (
        <div className="stack">
          <button
            type="button"
            className="btn challenge-clock"
            onClick={() => {
              if (left === 0) setLeft(c.seconds);
              // Playing now: fold the steps so the clock and buttons stay close.
              if (!running) setShowSteps(false);
              setRunning(!running);
            }}
          >
            {running ? '⏸' : '▶'} {t(running ? 'challenge.pause' : left === 0 ? 'challenge.again' : 'challenge.start')} ·{' '}
            {t('challenge.seconds', { n: left })}
          </button>
          <p className="fine" role="status">
            {left === 0 ? t('challenge.time_up') : ''}
          </p>
          {c.kind === 'versus' ? (
            <>
              <h2>{t('challenge.who_won')}</h2>
              <div className="row">
                {names.map((name, i) => (
                  <button
                    key={i}
                    type="button"
                    className="btn"
                    onClick={() => finish(t('challenge.won', { name }), names[1 - i])}
                  >
                    {name}
                  </button>
                ))}
              </div>
              <button type="button" className="btn ghost" onClick={() => finish(t('challenge.draw_result'), null)}>
                {t('challenge.draw')}
              </button>
            </>
          ) : (
            <div className="row">
              <button type="button" className="btn primary" onClick={() => finish(t('challenge.success'), null)}>
                {t('challenge.did_it')}
              </button>
              <button type="button" className="btn" onClick={() => finish(t('challenge.tried'), null)}>
                {t('challenge.almost')}
              </button>
            </div>
          )}
          <button type="button" className="btn ghost small" onClick={c.props.length > 0 ? onMissing : onSkip}>
            {t(c.props.length > 0 ? 'challenge.missing' : 'challenge.other')}
          </button>
        </div>
      )}

      {stage === 'result' && (
        <div className="stack challenge-result" role="status">
          <p className="challenge-cheer" aria-hidden="true">
            🎉
          </p>
          <h1>{result}</h1>
          {forfeit && <p className="notice">{forfeit}</p>}
          <button type="button" className="btn primary big" onClick={onDone} autoFocus>
            {t('challenge.next')} →
          </button>
        </div>
      )}
    </section>
  );
}
