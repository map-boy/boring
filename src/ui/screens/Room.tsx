import { useState } from 'react';
import { useApp } from '../context';
import { Modal } from '../components/Modal';
import { ADULT_ONLY_MODES, ROOM_MODES, roomBlockReason, type RoomMode, type RoomOptions } from '../../engine';

const ICON: Record<RoomMode, string> = {
  shy_people: '🌱',
  elders: '🌳',
  children: '🎈',
  friends_boys: '⚽',
  friends_girls: '🌻',
  couples: '💞',
  spicy_18_plus: '🌶️',
  mixed_room: '🏠',
};

interface Props {
  playerCount: number;
  room: RoomOptions;
  setRoom: (r: RoomOptions) => void;
  onBack: () => void;
  onNext: () => void;
}

export function Room({ playerCount, room, setRoom, onBack, onNext }: Props) {
  const { t } = useApp();
  /** Which mode the 18+ gate unlocks: spicy, or the couples close tier. */
  const [gate, setGate] = useState<null | 'spicy_18_plus' | 'couples'>(null);
  const [agree, setAgree] = useState(false);
  const [pairAsked, setPairAsked] = useState(false);
  const protectedRoom = room.kidsPresent || room.eldersPresent;

  const choose = (mode: RoomMode) => {
    if (mode === 'spicy_18_plus' && !room.adultsConfirmed) {
      setAgree(false);
      setGate('spicy_18_plus');
      return;
    }
    setRoom({ ...room, mode });
  };

  const toggle = (key: 'kidsPresent' | 'eldersPresent') => {
    const next = { ...room, [key]: !room[key] };
    // Leaving an adult room automatically when kids or elders arrive.
    if ((next.kidsPresent || next.eldersPresent) && (ADULT_ONLY_MODES as string[]).includes(next.mode)) {
      next.mode = 'mixed_room';
    }
    setRoom(next);
  };

  return (
    <main className="screen">
      <header className="bar">
        <button type="button" className="btn ghost small" onClick={onBack}>
          ← {t('common.back')}
        </button>
      </header>
      <h1>{t('room.title')}</h1>
      {playerCount === 2 && !pairAsked && room.mode !== 'couples' && !room.kidsPresent && !room.eldersPresent && (
        <section className="pair-ask" aria-live="polite">
          <p>{t('room.pair.q')}</p>
          <div className="row">
            <button
              type="button"
              className="btn primary"
              onClick={() => {
                setRoom({ ...room, mode: 'couples' });
                setPairAsked(true);
              }}
            >
              💞 {t('room.pair.yes')}
            </button>
            <button type="button" className="btn ghost" onClick={() => setPairAsked(true)}>
              {t('room.pair.no')}
            </button>
          </div>
        </section>
      )}
      <div className="toggles">
        <label className="switch">
          <input type="checkbox" checked={room.kidsPresent} onChange={() => toggle('kidsPresent')} />
          <span>{t('room.kids')}</span>
        </label>
        <label className="switch">
          <input type="checkbox" checked={room.eldersPresent} onChange={() => toggle('eldersPresent')} />
          <span>{t('room.elders')}</span>
        </label>
      </div>
      <div className="modes" role="radiogroup" aria-label={t('room.title')}>
        {ROOM_MODES.map((m) => {
          const locked = protectedRoom && (ADULT_ONLY_MODES as string[]).includes(m);
          return (
            <button
              key={m}
              type="button"
              role="radio"
              aria-checked={room.mode === m}
              className={`mode${room.mode === m ? ' on' : ''}`}
              disabled={locked}
              onClick={() => choose(m)}
            >
              <span className="mode-icon" aria-hidden="true">
                {ICON[m]}
              </span>
              <span className="mode-name">{t(`room.mode.${m}`)}</span>
              <span className="mode-desc">{locked ? t('room.locked') : t(`room.mode.${m}.d`)}</span>
            </button>
          );
        })}
      </div>
      {room.mode === 'couples' && (
        <label className="switch tier">
          <input
            type="checkbox"
            checked={room.adultsConfirmed}
            onChange={(e) => {
              if (e.target.checked) {
                setAgree(false);
                setGate('couples');
              } else setRoom({ ...room, adultsConfirmed: false });
            }}
          />
          <span>
            <strong>{t('room.close')}</strong>
            <small className="muted"> — {t('room.close.d')}</small>
          </span>
        </label>
      )}
      <div className="spacer" />
      <button type="button" className="btn primary big" disabled={roomBlockReason(room) !== null} onClick={onNext}>
        {t('room.continue')} →
      </button>

      {gate && (
        <Modal title={t('gate.title')} onClose={() => setGate(null)}>
          <p>{t('gate.body')}</p>
          <p className="muted small">{t('gate.honest')}</p>
          <label className="check">
            <input type="checkbox" checked={agree} onChange={(e) => setAgree(e.target.checked)} />
            <span>{t('gate.check')}</span>
          </label>
          <div className="row">
            <button type="button" className="btn ghost" onClick={() => setGate(null)}>
              {t('common.cancel')}
            </button>
            <button
              type="button"
              className="btn primary"
              disabled={!agree}
              onClick={() => {
                setRoom({ ...room, mode: gate, adultsConfirmed: true });
                setGate(null);
              }}
            >
              {gate === 'couples' ? t('gate.confirm.close') : t('gate.confirm')}
            </button>
          </div>
        </Modal>
      )}
    </main>
  );
}
