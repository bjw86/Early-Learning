import { useSyncExternalStore } from 'react';
import { PLANETS } from '../data/planets';
import type { PlanetDef, Subject } from '../game/types';

const KEY = 'star-explorer-progress-v1';

export interface LevelRecord {
  stars: number;
  best: number;
  plays: number;
}

export interface TrickyWord {
  misses: number;
  /** Dates (YYYY-MM-DD) the word was spelt right since the last mistake. */
  days: string[];
  focus: [number, number];
  sentence?: string;
}

export interface DayRecord {
  maths: number;
  mathsCorrect: number;
  spelling: number;
  spellingCorrect: number;
}

export interface Progress {
  version: 1;
  name: string;
  rocketColor: string;
  pilot: string;
  coins: number;
  levels: Record<string, LevelRecord>;
  quickFire: Record<string, number>;
  tricky: Record<string, TrickyWord>;
  mastered: string[];
  schoolWords: string[];
  owned: string[];
  pin: string;
  unlockAll: boolean;
  days: Record<string, DayRecord>;
  sound: boolean;
  speechRate: number;
}

export const DEFAULT_PROGRESS: Progress = {
  version: 1,
  name: '',
  rocketColor: 'red',
  pilot: 'astronaut',
  coins: 0,
  levels: {},
  quickFire: {},
  tricky: {},
  mastered: [],
  schoolWords: [],
  owned: ['red', 'astronaut'],
  pin: '',
  unlockAll: false,
  days: {},
  sound: true,
  speechRate: 0.85,
};

function load(): Progress {
  try {
    const raw = localStorage.getItem(KEY);
    if (raw) return { ...DEFAULT_PROGRESS, ...JSON.parse(raw) };
  } catch {
    // Damaged save: start fresh rather than crash.
  }
  return { ...DEFAULT_PROGRESS };
}

let state: Progress = load();
const listeners = new Set<() => void>();

function emit() {
  try {
    localStorage.setItem(KEY, JSON.stringify(state));
  } catch {
    // Storage full or blocked; keep playing with what is in memory.
  }
  listeners.forEach((l) => l());
}

export function getProgress(): Progress {
  return state;
}

export function update(change: (draft: Progress) => void): void {
  const draft = structuredClone(state);
  change(draft);
  state = draft;
  emit();
}

export function replaceProgress(next: Progress): void {
  state = { ...DEFAULT_PROGRESS, ...next };
  emit();
}

export function useProgress(): Progress {
  return useSyncExternalStore(
    (l) => {
      listeners.add(l);
      return () => listeners.delete(l);
    },
    () => state
  );
}

// ---------- Dates and streaks ----------

export function today(d = new Date()): string {
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}

/** Days in a row he has played, counting today or (if not yet played today) yesterday. */
export function streak(p: Progress): number {
  const d = new Date();
  if (!p.days[today(d)]) d.setDate(d.getDate() - 1);
  let n = 0;
  while (p.days[today(d)]) {
    n++;
    d.setDate(d.getDate() - 1);
  }
  return n;
}

// ---------- Stars and unlocking ----------

export function levelKey(planetId: string, index: number): string {
  return `${planetId}:${index}`;
}

export function planetStars(p: Progress, planet: PlanetDef): number {
  return planet.levels.reduce((sum, _l, i) => sum + (p.levels[levelKey(planet.id, i)]?.stars ?? 0), 0);
}

export function subjectStars(p: Progress, subject: Subject): number {
  let total = 0;
  for (const [key, rec] of Object.entries(p.levels)) {
    const planet = PLANETS.find((pl) => key.startsWith(pl.id + ':'));
    const s: Subject = planet ? planet.subject : 'spelling';
    if (s === subject) total += rec.stars;
  }
  return total;
}

export function planetComplete(p: Progress, planet: PlanetDef): boolean {
  return planet.levels.every((_l, i) => (p.levels[levelKey(planet.id, i)]?.stars ?? 0) > 0);
}

/** Returns null when the planet is open, or a short reason it is still locked. */
export function planetLock(p: Progress, planet: PlanetDef): string | null {
  if (p.unlockAll || !planet.needs) return null;
  const reasons: string[] = [];
  const { planet: needPlanet, spellingStars, mathsStars } = planet.needs;
  if (needPlanet) {
    const other = PLANETS.find((pl) => pl.id === needPlanet);
    if (other && !planetComplete(p, other)) reasons.push(`Finish ${other.name}`);
  }
  if (spellingStars) {
    const have = subjectStars(p, 'spelling');
    if (have < spellingStars) reasons.push(`Collect ${spellingStars - have} more spelling ⭐`);
  }
  if (mathsStars) {
    const have = subjectStars(p, 'maths');
    if (have < mathsStars) reasons.push(`Collect ${mathsStars - have} more maths ⭐`);
  }
  return reasons.length ? reasons.join(' and ') : null;
}

export function levelOpen(p: Progress, planetId: string, index: number): boolean {
  if (p.unlockAll || index === 0) return true;
  return (p.levels[levelKey(planetId, index - 1)]?.stars ?? 0) > 0;
}

// ---------- Recording results ----------

export interface LevelOutcome {
  stars: number;
  previousStars: number;
  coins: number;
}

export function recordLevel(key: string, correct: number, stars: number, coinsFromAnswers: number): LevelOutcome {
  const previousStars = state.levels[key]?.stars ?? 0;
  // Bonus coins only for stars he hasn't earned on this level before.
  const coins = coinsFromAnswers + 3 + Math.max(0, stars - previousStars) * 5;
  update((d) => {
    const rec = d.levels[key] ?? { stars: 0, best: 0, plays: 0 };
    d.levels[key] = { stars: Math.max(rec.stars, stars), best: Math.max(rec.best, correct), plays: rec.plays + 1 };
    d.coins += coins;
  });
  return { stars, previousStars, coins };
}

export function recordAnswer(subject: Subject, correct: boolean): void {
  update((d) => {
    const day = (d.days[today()] ??= { maths: 0, mathsCorrect: 0, spelling: 0, spellingCorrect: 0 });
    if (subject === 'maths') {
      day.maths++;
      if (correct) day.mathsCorrect++;
    } else {
      day.spelling++;
      if (correct) day.spellingCorrect++;
    }
  });
}

/**
 * Keeps the Tricky Words box up to date. A wrong word goes in the box; a word
 * in the box spelt right on 3 different days is mastered and leaves it.
 * Returns true when a word has just been mastered.
 */
export function recordSpelling(word: string, focus: [number, number], sentence: string | undefined, correct: boolean): boolean {
  let mastered = false;
  update((d) => {
    const entry = d.tricky[word];
    if (!correct) {
      d.tricky[word] = { misses: (entry?.misses ?? 0) + 1, days: [], focus, sentence };
      d.mastered = d.mastered.filter((w) => w !== word);
      return;
    }
    if (!entry) return;
    const t = today();
    if (!entry.days.includes(t)) entry.days.push(t);
    if (entry.days.length >= 3) {
      delete d.tricky[word];
      if (!d.mastered.includes(word)) d.mastered.push(word);
      mastered = true;
    }
  });
  return mastered;
}
