import { Planet } from '../components/Planet';
import { BrickModel } from '../components/BrickModel';
import { buildState } from '../data/models';
import { COMING_SOON, PLANETS, SCHOOL_PLANET_ID, schoolPlanet } from '../data/planets';
import { pilot } from '../data/shop';
import { sfx } from '../lib/sound';
import { planetComplete, planetLock, planetStars, streak, subjectStars, unplacedBricks, useProgress } from '../lib/store';
import type { Route } from '../App';

export function StarMap({ go }: { go(r: Route): void }) {
  const p = useProgress();
  const trickyCount = Object.keys(p.tricky).length;
  const totalStars = subjectStars(p, 'maths') + subjectStars(p, 'spelling');
  const days = streak(p);
  const school = schoolPlanet(p.schoolWords);
  const bricks = unplacedBricks(p);
  const build = buildState(p.built);
  // Show the model he's building, or his last finished one once everything is built.
  const myModel = build.current ?? build.finished[build.finished.length - 1];
  const myModelPlaced = build.current ? build.placed : myModel.pieces.length;

  // The rocket sits next to the first open planet that isn't finished yet.
  const current = PLANETS.find((pl) => !planetLock(p, pl) && !planetComplete(p, pl))?.id ?? PLANETS[0].id;

  const tap = (r: Route) => () => {
    sfx.tap();
    go(r);
  };

  return (
    <div className="screen map">
      <header className="topbar">
        <div className="explorer">
          <span className="avatar">{pilot(p.pilot).emoji}</span>
          <span className="explorer-name">{p.name || 'Explorer'}</span>
        </div>
        <div className="counters">
          <span className="counter" title="Stars">
            ⭐ {totalStars}
          </span>
          <span className="counter" title="Coins">
            🪙 {p.coins}
          </span>
          <span className={`counter ${days > 0 ? 'hot' : ''}`} title="Days in a row">
            🔥 {days}
          </span>
        </div>
      </header>

      <div className="specials">
        {trickyCount > 0 && (
          <button className="special-card tricky" onClick={tap({ name: 'tricky' })}>
            <span className="special-icon asteroid">☄️</span>
            <span>
              <strong>Tricky Asteroid</strong>
              <small>
                {trickyCount} word{trickyCount === 1 ? '' : 's'} to practise
              </small>
            </span>
          </button>
        )}
        {school.levels.length > 0 ? (
          <button className="special-card school" onClick={tap({ name: 'planet', planetId: SCHOOL_PLANET_ID })}>
            <Planet colors={school.colors} size={54} />
            <span>
              <strong>My School Words</strong>
              <small>
                {planetStars(p, school)} / {school.levels.length * 3} ⭐
              </small>
            </span>
          </button>
        ) : (
          <div className="special-card hint-card">
            <span className="special-icon">🏫</span>
            <span>
              <strong>My School Words</strong>
              <small>Ask a grown-up to add your spellings from school</small>
            </span>
          </div>
        )}
      </div>

      <div className="journey">
        {PLANETS.map((pl, i) => {
          const lock = planetLock(p, pl);
          const stars = planetStars(p, pl);
          return (
            <div key={pl.id} className={`stop ${i % 2 ? 'right' : 'left'}`}>
              <button className="stop-button" onClick={lock ? undefined : tap({ name: 'planet', planetId: pl.id })} disabled={!!lock}>
                <Planet colors={pl.colors} ring={pl.ring} size={130} locked={!!lock} />
                <span className="stop-info">
                  <span className={`badge badge-${pl.subject}`}>{pl.subject === 'maths' ? '🔢 Maths' : '🔤 Spelling'}</span>
                  <strong>{pl.name}</strong>
                  {lock ? <small className="lock-reason">🔒 {lock}</small> : <small>{stars} / {pl.levels.length * 3} ⭐</small>}
                </span>
              </button>
              {pl.id === current && (
                <button className="rocket-here" onClick={tap({ name: 'workshop' })} aria-label="Your rocket">
                  <BrickModel model={myModel} placed={myModelPlaced} rocketColourId={p.rocketColor} pilotId={p.pilot} width={96} ghost />
                </button>
              )}
            </div>
          );
        })}
        {COMING_SOON.map((c, i) => (
          <div key={c.name} className={`stop ${(PLANETS.length + i) % 2 ? 'right' : 'left'} coming-soon`}>
            <div className="stop-button">
              <Planet colors={c.colors} size={110} locked />
              <span className="stop-info">
                <strong>{c.name}</strong>
                <small>Coming soon…</small>
              </span>
            </div>
          </div>
        ))}
      </div>

      <nav className="dock">
        <button className="dock-button quick" onClick={tap({ name: 'quickfire' })}>
          <span>⚡</span>Quick Fire
        </button>
        <button className="dock-button workshop" onClick={tap({ name: 'workshop' })}>
          <span>🧱</span>Workshop
          {bricks > 0 && <em className="dock-badge">{bricks}</em>}
        </button>
        <button className="dock-button parents" onClick={tap({ name: 'parents' })}>
          <span>🔐</span>Grown-ups
        </button>
      </nav>
    </div>
  );
}
