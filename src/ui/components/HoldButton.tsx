// Press-and-hold button for the contract. Works with touch, mouse and keyboard
// (hold Space or Enter). Releasing early cancels.
import { useEffect, useRef, useState } from 'react';

interface Props {
  label: string;
  hint: string;
  holdMs?: number;
  disabled?: boolean;
  onDone: () => void;
}

export function HoldButton({ label, hint, holdMs = 1200, disabled, onDone }: Props) {
  const [progress, setProgress] = useState(0);
  const start = useRef<number | null>(null);
  const raf = useRef(0);

  const stop = () => {
    cancelAnimationFrame(raf.current);
    start.current = null;
    setProgress(0);
  };

  const begin = () => {
    if (disabled || start.current !== null) return;
    start.current = performance.now();
    const step = (now: number) => {
      if (start.current === null) return;
      const p = Math.min(1, (now - start.current) / holdMs);
      setProgress(p);
      if (p >= 1) {
        start.current = null;
        onDone();
        return;
      }
      raf.current = requestAnimationFrame(step);
    };
    raf.current = requestAnimationFrame(step);
  };

  useEffect(() => () => cancelAnimationFrame(raf.current), []);

  return (
    <button
      type="button"
      className="hold"
      disabled={disabled}
      aria-describedby={undefined}
      aria-label={`${label}. ${hint}`}
      onPointerDown={(e) => {
        (e.target as HTMLElement).setPointerCapture?.(e.pointerId);
        begin();
      }}
      onPointerUp={stop}
      onPointerCancel={stop}
      onPointerLeave={stop}
      onContextMenu={(e) => e.preventDefault()}
      onKeyDown={(e) => {
        if (e.key === ' ' || e.key === 'Enter') {
          e.preventDefault();
          begin();
        }
      }}
      onKeyUp={(e) => {
        if (e.key === ' ' || e.key === 'Enter') stop();
      }}
    >
      <span className="hold-fill" style={{ transform: `scaleX(${progress})` }} aria-hidden="true" />
      <span className="hold-label">{label}</span>
    </button>
  );
}
