// One game session. Phases per round:
// ready -> (spin) -> eyes (2 s) -> choose truth/dare -> card -> ready ...
// Safe Stop is reachable from every phase.
import { useEffect, useMemo, useRef, useState } from 'react';
import { useApp } from '../context';
import { Spinner } from '../components/Spinner';
import { Modal } from '../components/Modal';
import {
  cardPool,
  cryptoSource,
  drawCard,
  levelForRound,
  newDeckState,
  newTurnState,
  nextTurn,
  spinDuration,
  type Card,
  type CardType,
  type Player,
  type RoomOptions,
  type Turn,
  type TurnState,
} from '../../engine';
import { fx } from '../../platform/feedback';
import { keepAwake } from '../../platform/wakeLock';

type Phase = 'ready' | 'spin' | 'eyes' | 'choose' | 'card';
const EYES_MS = 2000;

interface Props {
  players: Player[];
  room: RoomOptions;
  cards: Card[];
  onEnd: (rounds: number) => void;
}

export function Game({ players, room, cards, onEnd }: Props) {
  const { t, settings } = useApp();
  const rng = useMemo(() => cryptoSource(), []);
  const pool = useMemo(() => cardPool(cards, room), [cards, room]);
  const byId = useMemo(() => new Map(players.map((p) => [p.id, p])), [players]);

  const turnOpts = { twoPlayerAutoReverse: settings.twoPlayerAutoReverse };
  // Turn state is pure React state: safe under StrictMode double-invocation.
  const [turns, setTurns] = useState<{ state: TurnState; turn: Turn }>(() =>
    nextTurn(newTurnState(players.map((p) => p.id)), rng, turnOpts),
  );
  const turn = turns.turn;
  const deck = useRef(newDeckState());
  const [round, setRound] = useState(0);
  const [phase, setPhase] = useState<Phase>('ready');
  const [spin, setSpin] = useState({ ms: 5000, turns: 5 });
  const [card, setCard] = useState<Card | null>(null);
  const [emptyType, setEmptyType] = useState<CardType | null>(null);
  const [safe, setSafe] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);
  const [left, setLeft] = useState(0);

  const asker = byId.get(turn.askerId)!;
  const answerer = byId.get(turn.answererId)!;
  const level = levelForRound(round, settings.roundsPerLevel);
  const names = { asker: asker.name, answerer: answerer.name };

  useEffect(() => {
    keepAwake(settings.keepAwake);
    return () => keepAwake(false);
  }, [settings.keepAwake]);

  // Eye-contact pause: nothing else appears for 2 seconds.
  useEffect(() => {
    if (phase !== 'eyes') return;
    const id = setTimeout(() => setPhase('choose'), EYES_MS);
    return () => clearTimeout(id);
  }, [phase]);

  // Optional card timer. It never forces anything; it only signals.
  useEffect(() => {
    if (phase !== 'card' || !settings.timerSeconds) return;
    setLeft(settings.timerSeconds);
    const id = setInterval(() => {
      setLeft((s) => {
        if (s <= 1) {
          clearInterval(id);
          fx.timeUp(settings);
          return 0;
        }
        return s - 1;
      });
    }, 1000);
    return () => clearInterval(id);
  }, [phase, card, settings]);

  const startTurn = () => {
    setNotice(null);
    if (turn.spin) {
      setSpin({ ms: spinDuration(rng), turns: 4 + rng.int(3) });
      setPhase('spin');
    } else {
      fx.stop(settings);
      setPhase('eyes');
    }
  };

  const choose = (type: CardType) => {
    const r = drawCard(pool, type, level, deck.current, rng);
    if (!r.card) {
      setEmptyType(type);
      return;
    }
    deck.current = r.deck;
    setCard(r.card);
    setEmptyType(null);
    fx.card(settings);
    setPhase('card');
  };

  const nextRound = (msg: string | null = null) => {
    setRound((n) => n + 1);
    setCard(null);
    setTurns((prev) => nextTurn(prev.state, rng, turnOpts));
    setNotice(msg);
    setPhase('ready');
  };

  const cardText = card ? (card.text[settings.lang] ?? card.text.en) : '';
  const autoNote = !turn.spin
    ? players.length === 2
      ? t('game.auto.reverse')
      : t('game.auto.last', { name: answerer.name })
    : null;

  return (
    <main className="screen game">
      <header className="bar">
        <span className="round">
          {t('game.round', { n: round + 1 })} · <span className={`lvl ${level}`}>{t(`game.level.${level}`)}</span>
        </span>
        <button type="button" className="btn safe small" onClick={() => setSafe(true)}>
          🛑 {t('safe.button')}
        </button>
      </header>

      {phase === 'ready' && (
        <section className="center">
          {notice && (
            <p className="notice" role="status">
              {notice}
            </p>
          )}
          {autoNote && <p className="muted">{autoNote}</p>}
          {!turn.spin && <p className="pair">{t('game.asks', names)}</p>}
          <button type="button" className="btn primary huge" onClick={startTurn} autoFocus>
            {turn.spin ? `🎯 ${t('game.spin')}` : `${t('game.next')} →`}
          </button>
        </section>
      )}

      {phase === 'spin' && (
        <section className="center">
          <p className="muted" aria-live="polite">
            {t('game.spinning')}
          </p>
          <Spinner
            players={players}
            targetIndex={players.findIndex((p) => p.id === turn.answererId)}
            durationMs={spin.ms}
            turns={spin.turns}
            onStop={() => setPhase('eyes')}
          />
        </section>
      )}

      {phase === 'eyes' && (
        <section className="center eyes" aria-live="assertive">
          <p className="pair">{t('game.asks', names)}</p>
          <p className="look-eyes" aria-hidden="true">
            👀
          </p>
          <p className="look">{t('game.look')}</p>
        </section>
      )}

      {phase === 'choose' && (
        <section className="center">
          <p className="pair small">{t('game.asks', names)}</p>
          <h1 className="choose-title">{t('game.choose', { name: answerer.name })}</h1>
          <div className="choice">
            <button type="button" className="btn truth huge" disabled={emptyType === 'truth'} onClick={() => choose('truth')}>
              {t('game.truth')}
            </button>
            <button type="button" className="btn dare huge" disabled={emptyType === 'dare'} onClick={() => choose('dare')}>
              {t('game.dare')}
            </button>
          </div>
          {emptyType && (
            <p className="notice" role="status">
              {t('game.no_cards')}
            </p>
          )}
        </section>
      )}

      {phase === 'card' && card && (
        <section className="center">
          <p className="muted small">{t('game.read', names)}</p>
          <article className={`card ${card.type}${settings.reduceMotion ? ' still' : ''}`} aria-live="polite">
            <div className="card-head">
              <span>{t(`game.${card.type}`)}</span>
              {settings.timerSeconds > 0 && (
                <span className="timer" aria-live="off">
                  {left > 0 ? t('game.timer', { s: left }) : t('game.timer.up')}
                </span>
              )}
            </div>
            <p className="card-text" lang={card.text[settings.lang] ? settings.lang : 'en'}>
              {cardText}
            </p>
          </article>
          <div className="row">
            <button type="button" className="btn safe" onClick={() => setSafe(true)}>
              🛑 {t('safe.button')}
            </button>
            <button type="button" className="btn primary big" onClick={() => nextRound()}>
              ✓ {t('game.done')}
            </button>
          </div>
        </section>
      )}

      {safe && (
        <Modal title={t('safe.title')} onClose={() => setSafe(false)}>
          <p>{t('safe.body')}</p>
          <div className="stack">
            {phase === 'card' && (
              <button
                type="button"
                className="btn primary"
                onClick={() => {
                  setSafe(false);
                  nextRound(t('safe.skipped'));
                }}
              >
                {t('safe.skip')}
              </button>
            )}
            <button
              type="button"
              className="btn"
              onClick={() => {
                setSafe(false);
                onEnd(round);
              }}
            >
              {t('safe.end')}
            </button>
            <button type="button" className="btn ghost" onClick={() => setSafe(false)}>
              {t('safe.keep')}
            </button>
          </div>
        </Modal>
      )}
    </main>
  );
}
