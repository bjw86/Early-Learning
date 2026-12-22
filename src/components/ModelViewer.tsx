import { useEffect, useMemo, useRef, useState } from 'react';
import { MOVE_LABEL, type BrickModelDef, type Move } from '../data/models';
import { sfx, unlockAudio } from '../lib/sound';
import { BrickModel, modelAspect } from './BrickModel';

/** How long each move's animation lasts (see the .move-* rules in styles.css). */
export const MOVE_MS = 2600;
const LAND_MS = 1600;
const COUNT_MS = 600;

interface Props {
  model: BrickModelDef;
  rocketColourId: string;
  pilotId: string;
  onClose(): void;
}

/** Full-screen view of a finished model: blast it off again, or watch it being built. */
export function ModelViewer({ model, rocketColourId, pilotId, onClose }: Props) {
  const total = model.pieces.length;
  const [placed, setPlaced] = useState(total);
  const [moving, setMoving] = useState<Move | 'land'>();
  const [count, setCount] = useState(0);
  const [busy, setBusy] = useState(false);
  const timers = useRef<ReturnType<typeof setTimeout>[]>([]);
  const later = (fn: () => void, ms: number) => timers.current.push(setTimeout(fn, ms));
  useEffect(() => () => timers.current.forEach(clearTimeout), []);

  const [size, setSize] = useState({ w: window.innerWidth, h: window.innerHeight });
  useEffect(() => {
    const onResize = () => setSize({ w: window.innerWidth, h: window.innerHeight });
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, []);
  // Leave room for the title, the buttons and some sky.
  const width = Math.min(size.w - 48, 520, Math.max(120, size.h - 320) * modelAspect(model));

  const stars = useMemo(
    () => Array.from({ length: 50 }, () => ({ x: Math.random() * 100, y: Math.random() * 100, r: 0.8 + Math.random() * 1.6, d: -Math.random() * 3 })),
    []
  );

  const go = () => {
    if (busy) return;
    unlockAudio();
    setBusy(true);
    const { move } = model;
    if (move !== 'launch') {
      setMoving(move);
      sfx[move]();
      later(() => {
        setMoving(undefined);
        setBusy(false);
      }, MOVE_MS);
      return;
    }
    // 3, 2, 1, blast off, then fly back down and land.
    [3, 2, 1].forEach((n, i) =>
      later(() => {
        setCount(n);
        sfx.beep();
      }, i * COUNT_MS)
    );
    const lift = 3 * COUNT_MS;
    later(() => {
      setCount(0);
      setMoving('launch');
      sfx.launch();
    }, lift);
    later(() => {
      setMoving('land');
      sfx.land();
    }, lift + MOVE_MS + 500);
    later(() => {
      setMoving(undefined);
      setBusy(false);
    }, lift + MOVE_MS + 500 + LAND_MS);
  };

  const rebuild = () => {
    if (busy) return;
    unlockAudio();
    setBusy(true);
    setPlaced(0);
    const step = Math.min(200, 5000 / total);
    for (let i = 1; i <= total; i++) {
      later(() => {
        setPlaced(i);
        sfx.brick();
      }, 300 + i * step);
    }
    later(() => {
      sfx.fanfare();
      setBusy(false);
    }, 700 + total * step);
  };

  return (
    <div className="viewer" role="dialog" aria-label={model.name}>
      <svg className="viewer-stars" aria-hidden>
        {stars.map((s, i) => (
          <circle key={i} cx={`${s.x}%`} cy={`${s.y}%`} r={s.r} fill="#fff" style={{ animationDelay: `${s.d}s` }} />
        ))}
      </svg>
      <div className="viewer-top">
        <button className="btn btn-ghost" onClick={onClose} aria-label="Close">
          ✕
        </button>
        <h2>{model.name}</h2>
        <span className="viewer-space" />
      </div>
      <div className="viewer-stage">
        {count > 0 && (
          <span key={count} className="viewer-count">
            {count}
          </span>
        )}
        <button className="build-tap" onClick={go} aria-label={MOVE_LABEL[model.move]}>
          <BrickModel
            model={model}
            placed={placed}
            rocketColourId={rocketColourId}
            pilotId={pilotId}
            width={width}
            moving={moving}
            dropIndex={placed < total || busy ? placed - 1 : undefined}
          />
        </button>
      </div>
      <div className="viewer-buttons">
        <button className="btn btn-primary btn-huge" onClick={go} disabled={busy}>
          {MOVE_LABEL[model.move]}
        </button>
        <button className="btn btn-ghost btn-big" onClick={rebuild} disabled={busy}>
          🧱 Watch it build
        </button>
      </div>
    </div>
  );
}
