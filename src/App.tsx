import { useEffect, useMemo, useState, type ReactNode } from 'react';
import { findPlanet, REAL_WORDS } from './data/planets';
import { parseWord, SPELL_MAX_TIER, wordSource } from './game/spelling';
import { QUESTIONS_PER_LEVEL } from './game/types';
import { useProgress } from './lib/store';
import { stopSpeaking } from './lib/speech';
import { LevelPlay, type LevelSpec } from './screens/LevelPlay';
import { Parents } from './screens/Parents';
import { PlanetScreen } from './screens/PlanetScreen';
import { QuickFire } from './screens/QuickFire';
import { StarMap } from './screens/StarMap';
import { Welcome } from './screens/Welcome';
import { Workshop } from './screens/Workshop';

export type Route =
  | { name: 'map' }
  | { name: 'planet'; planetId: string }
  | { name: 'play'; planetId: string; level: number }
  | { name: 'tricky' }
  | { name: 'quickfire' }
  | { name: 'workshop' }
  | { name: 'parents' };

export function App() {
  const p = useProgress();
  const [route, setRoute] = useState<Route>({ name: 'map' });

  const go = (r: Route) => {
    stopSpeaking();
    setRoute(r);
    window.scrollTo(0, 0);
  };

  useEffect(() => {
    document.body.dataset.route = route.name;
  }, [route.name]);

  let screen: ReactNode;
  if (!p.name) screen = <Welcome />;
  else
    switch (route.name) {
      case 'map':
        screen = <StarMap go={go} />;
        break;
      case 'planet':
        screen = <PlanetScreen planetId={route.planetId} go={go} />;
        break;
      case 'play':
        screen = <PlayRoute key={`${route.planetId}:${route.level}`} planetId={route.planetId} level={route.level} go={go} />;
        break;
      case 'tricky':
        screen = <TrickyRoute go={go} />;
        break;
      case 'quickfire':
        screen = <QuickFire onExit={() => go({ name: 'map' })} onBuild={() => go({ name: 'workshop' })} />;
        break;
      case 'workshop':
        screen = <Workshop onExit={() => go({ name: 'map' })} />;
        break;
      case 'parents':
        screen = <Parents onExit={() => go({ name: 'map' })} />;
        break;
    }

  return (
    <>
      <div className="starfield" aria-hidden>
        <div className="stars-layer s1" />
        <div className="stars-layer s2" />
        <div className="stars-layer s3" />
      </div>
      <main className="app">{screen}</main>
    </>
  );
}

function PlayRoute({ planetId, level, go }: { planetId: string; level: number; go(r: Route): void }) {
  const { schoolWords } = useProgress();
  const planet = useMemo(() => findPlanet(planetId, schoolWords), [planetId, schoolWords]);
  const spec = useMemo<LevelSpec | null>(() => {
    const def = planet?.levels[level];
    if (!planet || !def) return null;
    return {
      title: def.title,
      heading: `${planet.name} · Level ${level + 1}`,
      subject: planet.subject,
      colors: planet.colors,
      ring: planet.ring,
      makeSource: () => def.session(),
      startTier: def.startTier,
      maxTier: def.maxTier,
      count: QUESTIONS_PER_LEVEL,
      levelKey: `${planet.id}:${level}`,
    };
  }, [planet, level]);

  if (!planet || !spec) return null;
  const hasNext = level + 1 < planet.levels.length;
  return (
    <LevelPlay
      spec={spec}
      onExit={() => go({ name: 'planet', planetId })}
      onNext={hasNext ? () => go({ name: 'play', planetId, level: level + 1 }) : undefined}
      onBuild={() => go({ name: 'workshop' })}
    />
  );
}

function TrickyRoute({ go }: { go(r: Route): void }) {
  const { tricky } = useProgress();
  // Fix the word list when the round starts, so mastering a word mid-round doesn't change it.
  const [spec] = useState<LevelSpec>(() => {
    const entries = Object.entries(tricky).map(([word, t]) => ({ ...parseWord(word, t.sentence), focus: t.focus }));
    return {
      title: 'Tricky Asteroid',
      heading: 'Practise your tricky words',
      subject: 'spelling',
      colors: ['#cbd5e1', '#475569'],
      makeSource: () => wordSource(entries, REAL_WORDS),
      startTier: 1,
      maxTier: SPELL_MAX_TIER,
      count: Math.max(4, Math.min(10, entries.length * 2)),
    };
  });
  return <LevelPlay spec={spec} onExit={() => go({ name: 'map' })} onBuild={() => go({ name: 'workshop' })} />;
}
