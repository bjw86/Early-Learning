import { numberNebulaLevels, plusMinusLevels, puzzleLevels, timesTableLevels } from '../game/maths';
import { parseWord, spellingLevel, type WordEntry } from '../game/spelling';
import type { LevelDef, PlanetDef } from '../game/types';
import { EXTRA_REAL_WORDS, NEVER_SHOW, SOUND_SWAMP, TRICKY_TOWERS, VOWEL_VOLCANO, WORD_BUILDER, type WordLevel } from './words';

const allLists = [...SOUND_SWAMP, ...TRICKY_TOWERS, ...VOWEL_VOLCANO, ...WORD_BUILDER];

/** Every real word we know of: fake spellings must never be one of these. */
export const REAL_WORDS = new Set<string>([
  ...EXTRA_REAL_WORDS,
  ...NEVER_SHOW,
  ...allLists.flatMap((l) => l.words.map(([w]) => w.replace(/[[\]]/g, ''))),
]);

function entries(level: WordLevel): WordEntry[] {
  return level.words.map(([w, s]) => parseWord(w, s));
}

function wordLevels(levels: WordLevel[], reviewTitle: string): LevelDef[] {
  const out = levels.map((l, i) => spellingLevel(l.title, entries(l), REAL_WORDS, l.startTier ?? (i < 3 ? 0 : 1)));
  if (out.length < 10) {
    // The last level revisits a mix of everything on the planet.
    const all = new Map<string, WordEntry>();
    for (const l of levels) for (const e of entries(l)) all.set(e.word, e);
    out.push(spellingLevel(reviewTitle, [...all.values()], REAL_WORDS, 2));
  }
  return out;
}

export const PLANETS: PlanetDef[] = [
  {
    id: 'number-nebula',
    name: 'Number Nebula',
    subject: 'maths',
    blurb: 'Number bonds, counting, doubles and halves',
    colors: ['#ffc46b', '#ff5e62'],
    levels: numberNebulaLevels,
  },
  {
    id: 'sound-swamp',
    name: 'Sound Swamp',
    subject: 'spelling',
    blurb: 'Sounds like sh, ch, th, ai, ee and igh',
    colors: ['#7af0c0', '#0b8f6a'],
    levels: wordLevels(SOUND_SWAMP, 'Swamp challenge'),
  },
  {
    id: 'tricky-towers',
    name: 'Tricky Word Towers',
    subject: 'spelling',
    blurb: 'Tricky words like said, was and friend',
    colors: ['#d4c2ff', '#7c3aed'],
    ring: true,
    levels: wordLevels(TRICKY_TOWERS, 'Tower challenge'),
  },
  {
    id: 'plus-minus',
    name: 'Plus-Minus Planet',
    subject: 'maths',
    blurb: 'Adding and taking away, all the way to 100',
    colors: ['#8fd8ff', '#2154e8'],
    ring: true,
    levels: plusMinusLevels,
    needs: { planet: 'number-nebula', spellingStars: 12 },
  },
  {
    id: 'vowel-volcano',
    name: 'Vowel Volcano',
    subject: 'spelling',
    blurb: 'Magic e, and different ways to spell the same sound',
    colors: ['#ffd08a', '#c2410c'],
    levels: wordLevels(VOWEL_VOLCANO, 'Volcano challenge'),
    needs: { planet: 'sound-swamp' },
  },
  {
    id: 'puzzle-planet',
    name: 'Puzzle Planet',
    subject: 'maths',
    blurb: 'Coins, clocks, shapes and number mysteries',
    colors: ['#a7f3d0', '#0e7490'],
    ring: true,
    levels: puzzleLevels,
    needs: { mathsStars: 20, spellingStars: 20 },
  },
  {
    id: 'word-builder',
    name: 'Word Builder Base',
    subject: 'spelling',
    blurb: 'Snap word parts together, like jumping and football',
    colors: ['#fde047', '#dc2626'],
    levels: wordLevels(WORD_BUILDER, 'Builder challenge'),
    needs: { planet: 'tricky-towers' },
  },
  {
    id: 'times-table',
    name: 'Times Table Galaxy',
    subject: 'maths',
    blurb: 'Times tables, equal groups and sharing',
    colors: ['#f9a8d4', '#be185d'],
    ring: true,
    levels: timesTableLevels,
    needs: { planet: 'plus-minus', spellingStars: 35 },
  },
];

export interface ComingSoon {
  name: string;
  colors: [string, string];
}

export const COMING_SOON: ComingSoon[] = [
  { name: 'Silent Letter Cave', colors: ['#a5b4fc', '#3730a3'] },
  { name: 'Fraction Falls', colors: ['#7dd3fc', '#0369a1'] },
];

export const SCHOOL_PLANET_ID = 'school-words';
export const TRICKY_ASTEROID_ID = 'tricky-asteroid';

/** Turns the parent's list of school words into levels of up to 6 words each. */
export function schoolWordLevels(words: string[]): LevelDef[] {
  const realWords = new Set([...REAL_WORDS, ...words.map((w) => w.replace(/[[\]]/g, ""))]);
  const levels: LevelDef[] = [];
  for (let i = 0; i < words.length; i += 6) {
    const chunk = words.slice(i, i + 6).map((w) => parseWord(w));
    levels.push(spellingLevel(`School words ${levels.length + 1}`, chunk, realWords, 1));
  }
  return levels;
}

export function schoolPlanet(words: string[]): PlanetDef {
  return {
    id: SCHOOL_PLANET_ID,
    name: 'My School Words',
    subject: 'spelling',
    blurb: 'Your spelling words from school',
    colors: ['#fff27a', '#f59e0b'],
    levels: schoolWordLevels(words),
  };
}

export function findPlanet(id: string, schoolWords: string[]): PlanetDef | undefined {
  if (id === SCHOOL_PLANET_ID) return schoolPlanet(schoolWords);
  return PLANETS.find((p) => p.id === id);
}
