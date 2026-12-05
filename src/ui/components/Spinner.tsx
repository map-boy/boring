// The spinner: names around a circle, a pointer that slows down and stops on
// the answerer. Duration comes from the engine (4-7 s, never instant).
// Ticks (sound/vibration) fire each time the pointer passes a name.
// Reduced motion: no rotation, only the highlighted name moves.
import { useEffect, useRef, useState } from 'react';
import { useApp } from '../context';
import { fx } from '../../platform/feedback';
import type { Player } from '../../engine';

interface Props {
  players: Player[];
  targetIndex: number;
  durationMs: number;
  /** Extra full turns, chosen by the caller (keeps randomness in the engine). */
  turns: number;
  onStop: () => void;
}

const easeOut = (x: number) => 1 - Math.pow(1 - x, 3);

export function Spinner({ players, targetIndex, durationMs, turns, onStop }: Props) {
  const { t, settings } = useApp();
  const n = players.length;
  const sector = 360 / n;
  const end = turns * 360 + targetIndex * sector;
  const [angle, setAngle] = useState(0);
  const lastSector = useRef(0);
  const done = useRef(false);

  useEffect(() => {
    const t0 = performance.now();
    let raf = 0;
    const step = (now: number) => {
      const p = Math.min(1, (now - t0) / durationMs);
      const a = end * easeOut(p);
      setAngle(a);
      const s = Math.floor((a + sector / 2) / sector);
      if (s !== lastSector.current) {
        lastSector.current = s;
        if (p < 1) fx.tick(settings);
      }
      if (p < 1) raf = requestAnimationFrame(step);
      else if (!done.current) {
        done.current = true;
        fx.stop(settings);
        onStop();
      }
    };
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const current = ((Math.floor((angle + sector / 2) / sector) % n) + n) % n;
  const motion = !settings.reduceMotion;

  return (
    <div className="spinner" role="img" aria-label={t('a11y.spinner')}>
      {players.map((p, i) => {
        const a = (i * sector - 90) * (Math.PI / 180);
        return (
          <div
            key={p.id}
            className={`spin-name${i === current ? ' on' : ''}`}
            style={{ left: `${50 + 40 * Math.cos(a)}%`, top: `${50 + 40 * Math.sin(a)}%` }}
          >
            {p.name}
          </div>
        );
      })}
      {motion && (
        <div className="pointer" style={{ transform: `rotate(${angle}deg)` }} aria-hidden="true">
          <div className="pointer-arm" />
        </div>
      )}
      <div className="hub" aria-hidden="true" />
    </div>
  );
}
