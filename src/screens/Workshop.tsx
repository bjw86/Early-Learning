import { useEffect, useRef, useState, type ReactNode } from 'react';
import { BrickModel, PiecePreview } from '../components/BrickModel';
import { MOVE_MS, ModelViewer } from '../components/ModelViewer';
import { buildState, MOVE_LABEL, MODELS, type BrickModelDef } from '../data/models';
import { PILOTS, ROCKET_COLOURS } from '../data/shop';
import { confetti } from '../lib/confetti';
import { sfx, unlockAudio } from '../lib/sound';
import { unplacedBricks, update, useProgress } from '../lib/store';

interface Item {
  id: string;
  name: string;
  cost: number;
  kind: 'colour' | 'pilot';
}

export function Workshop({ onExit }: { onExit(): void }) {
  const p = useProgress();
  const { finished, current, placed } = buildState(p.built);
  const unplaced = unplacedBricks(p);
  const [dropIndex, setDropIndex] = useState<number>();
  const [celebrating, setCelebrating] = useState<BrickModelDef | null>(null);
  const [moving, setMoving] = useState(false);
  const [viewing, setViewing] = useState<BrickModelDef | null>(null);
  const [wobble, setWobble] = useState(false);
  const [showDone, setShowDone] = useState(false);
  const [message, setMessage] = useState('');
  const timers = useRef<ReturnType<typeof setTimeout>[]>([]);

  useEffect(() => () => timers.current.forEach(clearTimeout), []);
  const later = (fn: () => void, ms: number) => timers.current.push(setTimeout(fn, ms));

  const addBrick = () => {
    if (!current || unplaced <= 0 || celebrating) return;
    unlockAudio();
    sfx.brick();
    const index = placed;
    setDropIndex(index);
    update((d) => {
      d.built += 1;
    });
    if (index + 1 === current.pieces.length) {
      // Last piece: the model is finished, so blast it off (or whatever it does).
      const { move } = current;
      setCelebrating(current);
      later(() => {
        setMoving(true);
        sfx[move]();
      }, 900);
      later(() => {
        sfx.fanfare();
        confetti(220);
        setShowDone(true);
      }, 900 + MOVE_MS - 200);
    }
  };

  const nextModel = () => {
    setCelebrating(null);
    setMoving(false);
    setShowDone(false);
    setDropIndex(undefined);
  };

  const view = (m: BrickModelDef) => {
    unlockAudio();
    sfx.tap();
    setViewing(m);
  };

  /** Tapping the model adds the next brick, or opens it once everything is built. */
  const tapModel = () => {
    if (celebrating) return;
    if (!current) return view(shown);
    if (unplaced > 0) return addBrick();
    unlockAudio();
    sfx.tap();
    setWobble(true);
  };

  const shown = celebrating ?? current ?? finished[finished.length - 1];
  const shownPlaced = celebrating ? celebrating.pieces.length : current ? placed : shown.pieces.length;
  const nextPiece = current && !celebrating ? current.pieces[placed] : null;
  const modelNumber = MODELS.indexOf(shown) + 1;
  const following = celebrating ? MODELS[MODELS.indexOf(celebrating) + 1] : undefined;

  // ---------- Shop ----------

  const choose = (item: Item) => {
    const owned = p.owned.includes(item.id);
    if (!owned) {
      if (p.coins < item.cost) {
        sfx.wrong();
        setMessage(`You need ${item.cost - p.coins} more coins for ${item.name}. Play some levels to earn them!`);
        return;
      }
      sfx.coin();
      confetti(80);
      setMessage(`You bought ${item.name}! 🎉`);
    } else {
      sfx.tap();
      setMessage('');
    }
    update((d) => {
      if (!owned) {
        d.coins -= item.cost;
        d.owned.push(item.id);
      }
      if (item.kind === 'colour') d.rocketColor = item.id;
      else d.pilot = item.id;
    });
  };

  const card = (item: Item, swatch: ReactNode, selected: boolean) => {
    const owned = p.owned.includes(item.id);
    return (
      <button
        key={item.id}
        className={`shop-item ${selected ? 'selected' : ''} ${!owned && p.coins < item.cost ? 'too-dear' : ''}`}
        onClick={() => choose(item)}
      >
        {swatch}
        <span className="shop-name">{item.name}</span>
        <span className="shop-price">{selected ? '✓ Using' : owned ? 'Use' : `🪙 ${item.cost}`}</span>
      </button>
    );
  };

  return (
    <div className="screen workshop">
      <div className="hangar-top">
        <button className="btn btn-ghost back" onClick={onExit}>
          ← Map
        </button>
        <div className="counters">
          <span className="counter">🧱 {unplaced}</span>
          <span className="counter">🪙 {p.coins}</span>
        </div>
      </div>
      <h1>🧱 Rocket Workshop</h1>

      <section className="build-card">
        <div className="build-head">
          <div>
            <p className="eyebrow">
              Model {modelNumber} of {MODELS.length}
            </p>
            <h2>{shown.name}</h2>
          </div>
          <span className="build-count">
            {shownPlaced} / {shown.pieces.length} pieces
          </span>
        </div>
        <div className="build-progress">
          <div className="build-progress-fill" style={{ width: `${(shownPlaced / shown.pieces.length) * 100}%` }} />
        </div>

        <div className="build-stage">
          <button className={`build-tap ${wobble ? 'wobble' : ''}`} onClick={tapModel} onAnimationEnd={() => setWobble(false)} aria-label={shown.name}>
            <BrickModel
              model={shown}
              placed={shownPlaced}
              rocketColourId={p.rocketColor}
              pilotId={p.pilot}
              width={Math.min(420, window.innerWidth - 80)}
              ghost={!celebrating}
              dropIndex={dropIndex}
              moving={moving ? shown.move : undefined}
            />
          </button>
        </div>

        {nextPiece && unplaced > 0 && (
          <div className="build-actions">
            <div className="next-piece" aria-label="Next piece">
              <span className="next-piece-label">Step {placed + 1}</span>
              <PiecePreview piece={nextPiece} rocketColourId={p.rocketColor} pilotId={p.pilot} size={70} />
              <span className="next-piece-count">1x</span>
            </div>
            <button className="btn btn-primary btn-huge add-brick" onClick={addBrick}>
              🧱 Add brick
              <small>
                {unplaced} brick{unplaced === 1 ? '' : 's'} to build with
              </small>
            </button>
          </div>
        )}

        {current && !celebrating && unplaced === 0 && (
          <div className="earn-bricks">
            <strong>Earn more bricks to keep building:</strong>
            <ul>
              <li>⭐ 1 brick for every new star</li>
              <li>☀️ 1 bonus brick for your first level each day</li>
              <li>🎓 1 brick for every tricky word you master</li>
              <li>⚡ 1 brick for a new Quick Fire record</li>
            </ul>
          </div>
        )}

        {!current && !celebrating && <p className="earn-bricks">🏆 You've built every model! Tap one to play with it.</p>}
      </section>

      {finished.length > 0 && (
        <section>
          <h2>My models</h2>
          <p className="muted">Tap a model to play with it.</p>
          <div className="shelf">
            {finished.map((m) => (
              <button key={m.id} className="shelf-item" onClick={() => view(m)}>
                <BrickModel model={m} placed={m.pieces.length} rocketColourId={p.rocketColor} pilotId={p.pilot} width={120} />
                <span>{m.name}</span>
                <span className="shelf-play">{MOVE_LABEL[m.move]}</span>
              </button>
            ))}
          </div>
        </section>
      )}

      {message && <p className="shop-message">{message}</p>}
      <h2>Brick colours</h2>
      <div className="shop-grid">
        {ROCKET_COLOURS.map((c) =>
          card(
            { ...c, kind: 'colour' },
            <span className="swatch" style={{ background: `linear-gradient(135deg, ${c.body} 50%, ${c.trim} 50%)` }} />,
            p.rocketColor === c.id
          )
        )}
      </div>

      <h2>Pilots</h2>
      <div className="shop-grid">
        {PILOTS.map((pl) => card({ ...pl, kind: 'pilot' }, <span className="swatch swatch-emoji">{pl.emoji}</span>, p.pilot === pl.id))}
      </div>

      {viewing && <ModelViewer model={viewing} rocketColourId={p.rocketColor} pilotId={p.pilot} onClose={() => setViewing(null)} />}

      {showDone && celebrating && (
        <div className="modal-backdrop">
          <div className="modal">
            <h2>🎉 You built the {celebrating.name}!</h2>
            <p className="muted">It's on your shelf now. Brilliant building, Captain!</p>
            <div className="modal-buttons">
              <button className="btn btn-primary btn-big" onClick={nextModel}>
                {following ? `Start the ${following.name} ➜` : 'Hooray! ➜'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
