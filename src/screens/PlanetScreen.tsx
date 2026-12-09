import { Planet } from '../components/Planet';
import { Stars } from '../components/Stars';
import { findPlanet } from '../data/planets';
import { sfx } from '../lib/sound';
import { levelKey, levelOpen, planetStars, useProgress } from '../lib/store';
import type { Route } from '../App';

export function PlanetScreen({ planetId, go }: { planetId: string; go(r: Route): void }) {
  const p = useProgress();
  const planet = findPlanet(planetId, p.schoolWords);
  if (!planet) return null;

  return (
    <div className="screen planet-screen">
      <button className="btn btn-ghost back" onClick={() => go({ name: 'map' })}>
        ← Map
      </button>
      <div className="planet-hero">
        <Planet colors={planet.colors} ring={planet.ring} size={140} />
        <div>
          <span className={`badge badge-${planet.subject}`}>{planet.subject === 'maths' ? '🔢 Maths' : '🔤 Spelling'}</span>
          <h1>{planet.name}</h1>
          <p className="muted">{planet.blurb}</p>
          <p className="planet-total">
            ⭐ {planetStars(p, planet)} / {planet.levels.length * 3}
          </p>
        </div>
      </div>

      <div className="levels">
        {planet.levels.map((level, i) => {
          const open = levelOpen(p, planet.id, i);
          const rec = p.levels[levelKey(planet.id, i)];
          return (
            <button
              key={i}
              className={`level ${open ? '' : 'locked'} ${rec?.stars ? 'done' : ''}`}
              disabled={!open}
              onClick={() => {
                sfx.tap();
                go({ name: 'play', planetId: planet.id, level: i });
              }}
            >
              <span className="level-num">{open ? i + 1 : '🔒'}</span>
              <span className="level-title">{level.title}</span>
              <Stars count={rec?.stars ?? 0} size="sm" />
            </button>
          );
        })}
      </div>
    </div>
  );
}
