import { chance, pick, shuffle } from '../lib/rng';
import type { LevelDef, QuestionSource, SpellMode, SpellQuestion } from './types';

/**
 * A word written with its tricky part in square brackets, e.g. "fr[ie]nd",
 * plus a sentence that is read aloud to put the word in context.
 */
export interface WordEntry {
  word: string;
  focus: [number, number];
  sentence?: string;
}

export function parseWord(marked: string, sentence?: string): WordEntry {
  const open = marked.indexOf('[');
  const close = marked.indexOf(']');
  const word = marked.replace(/[[\]]/g, '');
  if (open < 0 || close < 0) return { word, focus: autoFocus(word), sentence };
  // The closing bracket sits one place further right because of the opening bracket.
  return { word, focus: [open, close - 2], sentence };
}

/** Other ways a child might spell each sound. Used for "missing letters" and fake spellings. */
const ALTERNATIVES: Record<string, string[]> = {
  sh: ['s', 'ch', 'sch'],
  ch: ['sh', 'tch', 'c'],
  tch: ['ch', 'sh', 'tsh'],
  th: ['f', 'v', 'd'],
  ng: ['n', 'nk', 'g'],
  nk: ['ng', 'nc', 'k'],
  ck: ['k', 'c', 'kk'],
  ll: ['l', 'w', 'le'],
  ss: ['s', 'z', 'c'],
  ff: ['f', 'ph', 'v'],
  ai: ['ay', 'a', 'ae'],
  ay: ['ai', 'a', 'ey'],
  ee: ['ea', 'e', 'ie'],
  ea: ['ee', 'e', 'ai'],
  igh: ['i', 'ie', 'y'],
  oa: ['o', 'ow', 'oe'],
  oo: ['u', 'ew', 'ue'],
  ar: ['a', 'ah', 'or'],
  or: ['aw', 'au', 'ore'],
  ur: ['er', 'ir', 'or'],
  ir: ['ur', 'er', 'or'],
  er: ['a', 'ur', 'ir'],
  ow: ['ou', 'o', 'oa'],
  ey: ['ay', 'a', 'ai'],
  are: ['ar', 'a', 'or'],
  s: ['z', 'ss', 'zz'],
  f: ['v', 'ff', 'ph'],
  ou: ['ow', 'o', 'oo'],
  oi: ['oy', 'o', 'oe'],
  oy: ['oi', 'o', 'ie'],
  ie: ['ei', 'e', 'ee'],
  ue: ['oo', 'u', 'ew'],
  ew: ['oo', 'u', 'ue'],
  ere: ['air', 'are', 'er'],
  ear: ['eer', 'er', 'ere'],
  air: ['are', 'ere', 'er'],
  our: ['ow', 'or', 'are'],
  wh: ['w', 'h', 'wr'],
  ace: ['ase', 'aise', 'ais'],
  es: ['s', 'is', 'ez'],
  ing: ['in', 'ign', 'eng'],
  ed: ['d', 'id', 't'],
  est: ['ist', 'ust', 'esst'],
  un: ['on', 'an', 'um'],
  ednes: ['ens', 'endes', 'edens'],
  eigh: ['ai', 'ay', 'aigh'],
  a: ['u', 'o', 'e'],
  e: ['a', 'i', 'u'],
  i: ['e', 'y', 'ee'],
  o: ['u', 'a', 'oa'],
  u: ['o', 'oo', 'a'],
  y: ['i', 'ie', 'ee'],
};

/** Long vowels split by a consonant, like the a-e in "cake". */
const SPLIT: Record<string, string[]> = {
  a: ['ai', 'ay', 'ae'],
  i: ['igh', 'ie', 'y'],
  o: ['oa', 'ow', 'oe'],
  u: ['oo', 'ew', 'ue'],
};

/** Word endings and beginnings are only guessed when a word marks them. */
const MARKED_ONLY = ['ace', 'es', 'ing', 'ed', 'est', 'un', 'ednes', 'eigh'];

const GRAPHEMES = Object.keys(ALTERNATIVES)
  .filter((g) => !MARKED_ONLY.includes(g))
  .sort((a, b) => b.length - a.length);

/** Guess the tricky part of a word we have no marking for (e.g. school words). */
export function autoFocus(word: string): [number, number] {
  for (const g of GRAPHEMES) {
    if (g.length < 2) continue;
    const i = word.indexOf(g, 1);
    if (i > 0) return [i, i + g.length - 1];
  }
  const m = /[aeiouy]+/.exec(word.slice(1));
  if (m) return [m.index + 1, m.index + m[0].length];
  return [0, Math.min(1, word.length - 1)];
}

function alternativesFor(chunk: string): string[] {
  if (ALTERNATIVES[chunk]) return ALTERNATIVES[chunk];
  const split = /^([aiou])([^aeiou])e$/.exec(chunk);
  if (split) return SPLIT[split[1]].map((v) => v + split[2]);
  const out = new Set<string>();
  for (const v of 'aeiou') if (v !== chunk) out.add(chunk.length === 1 ? v : chunk.replace(/[aeiou]/, v));
  out.delete(chunk);
  return [...out].slice(0, 3);
}

/** Believable wrong spellings, used in "spot the right one". Sound-alike swaps come first. */
export function fakeSpellings(entry: WordEntry, count: number, realWords: Set<string>): string[] {
  const { word, focus } = entry;
  const chunk = word.slice(focus[0], focus[1] + 1);
  const ok = (w: string) => w !== word && w.length > 0 && !realWords.has(w);
  const soundAlikes = shuffle(alternativesFor(chunk))
    .map((alt) => word.slice(0, focus[0]) + alt + word.slice(focus[1] + 1))
    .filter(ok);
  const others: string[] = [];
  const undoubled = word.replace(/(.)\1/, '$1');
  if (ok(undoubled)) others.push(undoubled);
  if (word.endsWith('e') && word.length > 3 && ok(word.slice(0, -1))) others.push(word.slice(0, -1));
  // Last resort: swap two neighbouring letters in the middle of the word.
  if (word.length > 3) {
    const i = 1 + Math.floor(Math.random() * (word.length - 3));
    const swapped = word.slice(0, i) + word[i + 1] + word[i] + word.slice(i + 2);
    if (ok(swapped)) others.push(swapped);
  }
  return [...new Set([...soundAlikes, ...shuffle(others)])].slice(0, count);
}

const ALPHABET = 'abcdefghijklmnopqrstuvwxyz';

export function buildSpellQuestion(entry: WordEntry, mode: SpellMode, realWords: Set<string>): SpellQuestion {
  const base: SpellQuestion = { type: 'spell', mode, word: entry.word, focus: entry.focus, sentence: entry.sentence };
  const letters = entry.word.split('');
  switch (mode) {
    case 'spot': {
      const fakes = fakeSpellings(entry, 2, realWords);
      if (fakes.length < 2) return buildSpellQuestion(entry, 'scramble', realWords);
      return { ...base, options: shuffle([entry.word, ...fakes]) };
    }
    case 'missing': {
      const [start, end] = entry.focus;
      const chunk = entry.word.slice(start, end + 1);
      // Skip choices that make a different real word (e.g. "to" -> "too").
      const alts = alternativesFor(chunk)
        .filter((alt) => !realWords.has(entry.word.slice(0, start) + alt + entry.word.slice(end + 1)))
        .slice(0, 2);
      if (alts.length === 0) return buildSpellQuestion(entry, 'scramble', realWords);
      return { ...base, options: shuffle([chunk, ...alts]) };
    }
    case 'scramble': {
      let tiles = shuffle(letters);
      for (let i = 0; i < 5 && tiles.join('') === entry.word && entry.word.length > 1; i++) tiles = shuffle(letters);
      return { ...base, tiles };
    }
    case 'listen': {
      const extra = shuffle(ALPHABET.split('').filter((c) => !letters.includes(c))).slice(0, Math.min(4, 2 + Math.floor(letters.length / 3)));
      return { ...base, tiles: shuffle([...letters, ...extra]) };
    }
    case 'keyboard':
      return base;
  }
}

/** Which kinds of spelling question to use at each difficulty tier. */
const MODES_BY_TIER: SpellMode[][] = [
  ['spot', 'missing'],
  ['missing', 'scramble'],
  ['scramble', 'listen'],
  ['listen', 'keyboard'],
];

export const SPELL_MAX_TIER = MODES_BY_TIER.length - 1;

/** Picks words fairly: each word comes up before any word repeats. */
export function wordSource(entries: WordEntry[], realWords: Set<string>): QuestionSource {
  let bag: WordEntry[] = [];
  let last = '';
  return {
    next(tier) {
      if (bag.length === 0) bag = shuffle(entries);
      let entry = bag.pop()!;
      if (entry.word === last && bag.length > 0) {
        const other = bag.pop()!;
        bag.unshift(entry);
        entry = other;
      }
      last = entry.word;
      const modes = MODES_BY_TIER[Math.max(0, Math.min(SPELL_MAX_TIER, tier))];
      const mode = chance(0.5) ? modes[0] : pick(modes);
      return buildSpellQuestion(entry, mode, realWords);
    },
  };
}

export function spellingLevel(title: string, entries: WordEntry[], realWords: Set<string>, startTier = 0): LevelDef {
  return { title, maxTier: SPELL_MAX_TIER, startTier, session: () => wordSource(entries, realWords) };
}
