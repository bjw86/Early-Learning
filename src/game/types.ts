export type Subject = 'maths' | 'spelling';

/** How a spelling question is asked, from easiest to hardest. */
export type SpellMode = 'spot' | 'missing' | 'scramble' | 'listen' | 'keyboard';

/** A picture shown above a maths question. */
export type Picture =
  /** British coins, by value in pence (100 = £1). */
  | { kind: 'coins'; coins: number[] }
  | { kind: 'clock'; hour: number; minute: number }
  /** Equal groups, e.g. 3 groups of 4 stars. */
  | { kind: 'groups'; groups: number; size: number; emoji: string };

export interface NumberQuestion {
  type: 'number';
  /** Use "?" for the box the answer goes in, e.g. "7 + ? = 10". */
  text: string;
  answer: number;
  /** Longer text (word problems) shown above the sum. */
  story?: string;
  /** Show a number line from 0 to max; the frog starts at `from`. */
  line?: { from: number; max: number };
  picture?: Picture;
}

export interface ChoiceQuestion {
  type: 'choice';
  text: string;
  story?: string;
  options: string[];
  answer: string;
  picture?: Picture;
}

export interface SpellQuestion {
  type: 'spell';
  mode: SpellMode;
  word: string;
  /** Start and end index of the tricky part of the word, e.g. "ie" in friend. */
  focus: [number, number];
  sentence?: string;
  /** spot: whole-word choices. missing: choices for the tricky part. */
  options?: string[];
  /** scramble / listen: letter tiles to build the word from. */
  tiles?: string[];
}

export type Question = NumberQuestion | ChoiceQuestion | SpellQuestion;

export interface QuestionSource {
  next(tier: number): Question;
}

export interface LevelDef {
  title: string;
  /** Difficulty tiers run from 0 to maxTier. */
  maxTier: number;
  startTier: number;
  session(): QuestionSource;
}

export interface PlanetDef {
  id: string;
  name: string;
  subject: Subject;
  blurb: string;
  /** Two colours for the planet's gradient. */
  colors: [string, string];
  ring?: boolean;
  levels: LevelDef[];
  /** What must be done before the planet opens. */
  needs?: { planet?: string; spellingStars?: number; mathsStars?: number };
}

export const QUESTIONS_PER_LEVEL = 10;

export function starsFor(correct: number): number {
  if (correct >= 10) return 3;
  if (correct >= 8) return 2;
  if (correct >= 6) return 1;
  return 0;
}
