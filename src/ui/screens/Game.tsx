// One game session. Phases per round:
// ready -> (spin) -> eyes (2 s) -> choose truth/dare -> [consent if touch] -> card -> ready ...
// Third choice: challenge (ChallengePlay handles its own consent, clock and result).
// Safe Stop is reachable from every phase. Touch cards first ask the other person
// "Is this okay?"; Skip swaps the card for a no-touch one with no comment.
import { useEffect, useMemo, useRef, useState } from 'react';
import { loadSeen, saveSeen } from '../../platform/storage';
import { useApp } from '../context';
import { Spinner } from '../components/Spinner';
import { Modal } from '../components/Modal';
import { ChallengePlay } from '../components/ChallengePlay';
import challengesData from '../../../content/challenges/challenges.json';
import {
  MODE_RULES,
  cardPool,
  challengePool,
  cryptoSource,
  drawCard,
  drawChallenge,
  levelForRound,
  newDeckState,
  newTurnState,
  nextTurn,
  spinDuration,
  type Card,
  type CardType,
  type Challenge,
  type Player,
  type Prop,
  type RoomOptions,
  type Turn,
  type TurnState,
} from '../../engine';
import { fx } from '../../platform/feedback';
import { keepAwake } from '../../platform/wakeLock';

type Phase = 'ready' | 'spin' | 'eyes' | 'choose' | 'consent' | 'card' | 'challenge';
const CHALLENGES = challengesData as unknown as Challenge[];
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
  const pool = useMemo(() => cardPool(cards, { ...room, playerCount: players.length }), [cards, room, players.length]);
  const challenges = useMemo(() => challengePool(CHALLENGES, room), [room]);
  const byId = useMemo(() => new Map(players.map((p) => [p.id, p])), [players]);

  const turnOpts = { twoPlayerAutoReverse: settings.twoPlayerAutoReverse };
  // Turn state is pure React state: safe under StrictMode double-invocation.
  const [turns, setTurns] = useState<{ state: TurnState; turn: Turn }>(() =>
    nextTurn(newTurnState(players.map((p) => p.id)), rng, turnOpts),
  );
  const turn = turns.turn;
  // Remember cards across sessions on this phone: repeats only once a pool is used up.
  const deck = useRef({ ...newDeckState(), used: loadSeen() });
  const [round, setRound] = useState(0);
  const [phase, setPhase] = useState<Phase>('ready');
  const [spin, setSpin] = useState({ ms: 5000, turns: 5 });
  const [card, setCard] = useState<Card | null>(null);
  const [emptyType, setEmptyType] = useState<CardType | null>(null);
  const [challenge, setChallenge] = useState<Challenge | null>(null);
  const [noChallenge, setNoChallenge] = useState(false);
  /** Things this group said they do not have. Kept for the whole game. */
  const missingProps = useRef(new Set<Prop>());
  const [safe, setSafe] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);
  const [left, setLeft] = useState(0);
  const [timerOn, setTimerOn] = useState(false);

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

  // Timer button for dares that name a duration. Gentle chime at the end; never forces anything.
  useEffect(() => {
    if (!timerOn) return;
    const id = setInterval(() => {
      setLeft((v) => {
        if (v <= 1) {
          clearInterval(id);
          setTimerOn(false);
          fx.chime(settings);
          return 0;
        }
        return v - 1;
      });
    }, 1000);
    return () => clearInterval(id);
  }, [timerOn, settings]);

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
    saveSeen(r.deck.used);
    showCard(r.card);
  };

  const chooseChallenge = (from: readonly Challenge[] = challenges) => {
    const r = drawChallenge(from, missingProps.current, deck.current, rng);
    if (!r.challenge) {
      setChallenge(null);
      setNoChallenge(true);
      setPhase('choose');
      return;
    }
    deck.current = r.deck;
    saveSeen(r.deck.used);
    setEmptyType(null);
    setChallenge(r.challenge);
    fx.card(settings);
    setPhase('challenge');
  };

  const surprise = () => {
    const options = (['truth', 'dare', 'challenge'] as const).filter((o) =>
      o === 'challenge' ? !noChallenge : o !== emptyType,
    );
    const pickOne = options[rng.int(options.length)];
    if (pickOne === 'challenge') chooseChallenge();
    else choose(pickOne);
  };

  const showCard = (c: Card) => {
    setCard(c);
    setEmptyType(null);
    setTimerOn(false);
    setLeft(c.timer ?? 0);
    fx.card(settings);
    setPhase(c.touch > 0 ? 'consent' : 'card');
  };

  /** The other person said Skip: swap silently for a no-touch card of the same type. */
  const swapCard = () => {
    if (!card) return;
    const r = drawCard(
      pool.filter((c) => c.touch === 0),
      card.type,
      level,
      deck.current,
      rng,
    );
    if (!r.card) {
      nextRound();
      return;
    }
    deck.current = r.deck;
    saveSeen(r.deck.used);
    showCard(r.card);
  };

  const nextRound = (msg: string | null = null) => {
    setRound((n) => n + 1);
    setCard(null);
    setChallenge(null);
    setTimerOn(false);
    setTurns((prev) => nextTurn(prev.state, rng, turnOpts));
    setNotice(msg);
    setPhase('ready');
  };

  const cardText = card ? (card.text[settings.lang] ?? card.text.en) : '';
  // Who is asked "Is this okay?": the asker, or in couples the answerer's partner.
  const okName =
    room.mode !== 'mixed_room' && MODE_RULES[room.mode].partner === 'partner' && players.length > 2
      ? t('consent.partnerOf', { name: answerer.name })
      : asker.name;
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
          <div className="choice-more">
            <p className="muted small">{t('challenge.or')}</p>
            <button type="button" className="btn challenge big" disabled={noChallenge} onClick={() => chooseChallenge()}>
              🤸 {t('challenge.button')}
            </button>
            <button type="button" className="btn ghost" onClick={surprise}>
              🎲 {t('challenge.surprise')}
            </button>
          </div>
          {noChallenge && (
            <p className="notice" role="status">
              {t('challenge.none')}
            </p>
          )}
          {emptyType && (
            <p className="notice" role="status">
              {t('game.no_cards')}
            </p>
          )}
        </section>
      )}

      {phase === 'challenge' && challenge && (
        <ChallengePlay
          key={challenge.id}
          challenge={challenge}
          names={[answerer.name, okName]}
          paused={safe}
          randomInt={(max) => rng.int(max)}
          onSkip={() => chooseChallenge(challenges.filter((c) => c.touch === 0 && c.id !== challenge.id))}
          onMissing={() => {
            challenge.props.forEach((p) => missingProps.current.add(p));
            chooseChallenge();
          }}
          onDone={() => nextRound()}
        />
      )}

      {(phase === 'consent' || phase === 'card') && card && (
        <section className="center">
          {phase === 'card' && <p className="muted small">{t('game.read', names)}</p>}
          <article className={`card ${card.type}${settings.reduceMotion ? ' still' : ''}`} aria-live="polite">
            <div className="card-head">
              <span>{t(`game.${card.type}`)}</span>
              {card.touch > 0 && <span aria-label={t('consent.touch')}>🤝</span>}
            </div>
            <p className="card-text" lang={card.text[settings.lang] ? settings.lang : 'en'}>
              {cardText}
            </p>
          </article>

          {phase === 'consent' && (
            <div className="consent" role="group" aria-labelledby="consent-q">
              <h2 id="consent-q">{t('consent.title', { name: okName })}</h2>
              <button type="button" className="btn primary huge" onClick={() => setPhase('card')} autoFocus>
                {t('consent.yes')}
              </button>
              <button type="button" className="btn ghost small quiet" onClick={swapCard}>
                {t('consent.skip')}
              </button>
            </div>
          )}

          {phase === 'card' && (
            <>
              {card.timer && (
                <button
                  type="button"
                  className="btn timer-btn"
                  disabled={timerOn}
                  onClick={() => {
                    setLeft(card.timer!);
                    setTimerOn(true);
                  }}
                  aria-live="polite"
                >
                  ⏱ {timerOn ? t('timer.left', { s: left }) : left === 0 ? t('timer.done') : t('timer.start', { s: card.timer })}
                </button>
              )}
              <div className="row">
                <button type="button" className="btn safe" onClick={() => setSafe(true)}>
                  🛑 {t('safe.button')}
                </button>
                <button type="button" className="btn primary big" onClick={() => nextRound()}>
                  ✓ {t('game.done')}
                </button>
              </div>
            </>
          )}
        </section>
      )}

      {safe && (
        <Modal title={t('safe.title')} onClose={() => setSafe(false)}>
          <p>{t('safe.body')}</p>
          <div className="stack">
            {(phase === 'card' || phase === 'consent') && (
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
