import { chance, pick, rnd, shuffle } from '../lib/rng';
import type { ChoiceQuestion, LevelDef, NumberQuestion, Question, QuestionSource } from './types';

export type Gen = (tier: number) => Question;

const MINUS = '−';
const TIMES = '×';
const DIVIDE = '÷';

export function num(text: string, answer: number, extra: Partial<NumberQuestion> = {}): NumberQuestion {
  return { type: 'number', text, answer, ...extra };
}

export function choice(text: string, options: string[], answer: string, story?: string): ChoiceQuestion {
  return { type: 'choice', text, options, answer, story };
}

function keyOf(q: Question): string {
  if (q.type === 'spell') return `${q.mode}:${q.word}`;
  return `${q.story ?? ''}|${q.text}|${q.picture ? JSON.stringify(q.picture) : ''}`;
}

/** Wraps a generator so the same question doesn't come up twice in one level. */
export function uniqueSource(gen: Gen): QuestionSource {
  const seen = new Set<string>();
  return {
    next(tier) {
      let q = gen(tier);
      for (let i = 0; i < 30 && seen.has(keyOf(q)); i++) q = gen(tier);
      seen.add(keyOf(q));
      return q;
    },
  };
}

export function mathsLevel(title: string, gen: Gen, startTier = 0): LevelDef {
  return { title, maxTier: 2, startTier, session: () => uniqueSource(gen) };
}

// ---------- Number Nebula ----------

const bonds10: Gen = (t) => {
  if (t === 0) {
    const a = rnd(0, 10);
    return num(`${a} + ? = 10`, 10 - a);
  }
  if (t === 1) {
    const a = rnd(1, 9);
    return chance(0.5) ? num(`? + ${a} = 10`, 10 - a) : num(`10 ${MINUS} ${a} = ?`, 10 - a);
  }
  const a = rnd(1, 9) * 10;
  return num(`${a} + ? = 100`, 100 - a);
};

const bonds20: Gen = (t) => {
  if (t === 0) {
    const a = rnd(2, 18);
    return num(`${a} + ? = 20`, 20 - a);
  }
  if (t === 1) {
    const a = rnd(1, 19);
    return chance(0.5) ? num(`? + ${a} = 20`, 20 - a) : num(`20 ${MINUS} ${a} = ?`, 20 - a);
  }
  const a = rnd(1, 19) * 5;
  return num(`${a} + ? = 100`, 100 - a);
};

function sequence(step: number, start: number, missing: number, descending = false): NumberQuestion {
  // Counting backwards must not go below zero.
  if (descending && start < step * 3) start += step * 3;
  const terms = Array.from({ length: 4 }, (_, i) => start + (descending ? -1 : 1) * step * i);
  const text = terms.map((n, i) => (i === missing ? '?' : String(n))).join(',  ');
  return num(text, terms[missing]);
}

const countIn2s: Gen = (t) => {
  if (t === 0) return sequence(2, 2 * rnd(0, 5), 3);
  if (t === 1) return sequence(2, 2 * rnd(5, 20), rnd(1, 3));
  return sequence(2, 2 * rnd(12, 30), rnd(1, 3), true);
};

const countIn5s10s: Gen = (t) => {
  if (t === 0) {
    const step = pick([5, 10]);
    return sequence(step, step * rnd(0, 4), 3);
  }
  if (t === 1) {
    const step = pick([5, 10]);
    return sequence(step, step * rnd(2, 10), rnd(1, 3), chance(0.3));
  }
  const step = pick([3, 4, 5, 10]);
  return sequence(step, step * rnd(4, 12), rnd(1, 3), chance(0.5));
};

const moreLess: Gen = (t) => {
  if (t < 2) {
    const n = t === 0 ? rnd(1, 19) : rnd(20, 99);
    return chance(0.5) ? num(`1 more than ${n} is ?`, n + 1) : num(`1 less than ${n} is ?`, n - 1);
  }
  const n = rnd(10, 90);
  return chance(0.5) ? num(`10 more than ${n} is ?`, n + 10) : num(`10 less than ${n} is ?`, n - 10);
};

const oddEven: Gen = (t) => {
  const n = t === 0 ? rnd(1, 20) : t === 1 ? rnd(21, 100) : rnd(101, 999);
  return choice(`Is ${n} odd or even?`, ['Odd', 'Even'], n % 2 === 0 ? 'Even' : 'Odd');
};

function sign(a: number, b: number): string {
  return a < b ? '<' : a > b ? '>' : '=';
}

const compare: Gen = (t) => {
  const max = t === 0 ? 20 : 100;
  if (t < 2) {
    const a = rnd(0, max);
    const b = chance(0.15) ? a : rnd(0, max);
    return choice(`${a}  ?  ${b}`, ['<', '=', '>'], sign(a, b));
  }
  const x = rnd(2, 15);
  const y = rnd(2, 15);
  const b = chance(0.25) ? x + y : x + y + pick([-2, -1, 1, 2]);
  return choice(`${x} + ${y}  ?  ${b}`, ['<', '=', '>'], sign(x + y, b));
};

const doubles: Gen = (t) => {
  const n = t === 0 ? rnd(1, 5) : t === 1 ? rnd(6, 10) : chance(0.5) ? rnd(11, 25) : rnd(2, 5) * 10;
  return num(`Double ${n} = ?`, n * 2);
};

const halves: Gen = (t) => {
  const n = t === 0 ? 2 * rnd(1, 5) : t === 1 ? 2 * rnd(6, 10) : chance(0.5) ? 2 * rnd(11, 25) : 20 * rnd(1, 5);
  return num(`Half of ${n} = ?`, n / 2);
};

const nebulaGens = [bonds10, bonds20, countIn2s, countIn5s10s, moreLess, oddEven, compare, doubles, halves];

// ---------- Plus-Minus Planet ----------

function add(a: number, b: number, line?: number): NumberQuestion {
  return num(`${a} + ${b} = ?`, a + b, line ? { line: { from: a, max: line } } : {});
}

function sub(a: number, b: number, line?: number): NumberQuestion {
  return num(`${a} ${MINUS} ${b} = ?`, a - b, line ? { line: { from: a, max: line } } : {});
}

const addTo10: Gen = (t) => {
  if (t === 0) {
    const a = rnd(1, 8);
    return add(a, rnd(1, 10 - a), 10);
  }
  if (t === 1) {
    if (chance(0.4)) {
      const a = rnd(1, 4);
      const b = rnd(1, 4);
      const c = rnd(1, 10 - a - b);
      return num(`${a} + ${b} + ${c} = ?`, a + b + c);
    }
    const a = rnd(1, 9);
    return add(a, rnd(1, 10 - a));
  }
  const a = rnd(5, 15);
  return add(a, rnd(2, 20 - a));
};

const takeFrom10: Gen = (t) => {
  if (t === 0) {
    const a = rnd(3, 10);
    return sub(a, rnd(1, a), 10);
  }
  if (t === 1) {
    const a = rnd(4, 10);
    return sub(a, rnd(1, a));
  }
  const a = rnd(11, 20);
  return sub(a, rnd(2, 10));
};

const addTo20: Gen = (t) => {
  if (t < 2) {
    const a = rnd(5, 9);
    const b = rnd(11 - a, 9);
    return add(a, b, t === 0 ? 20 : undefined);
  }
  const a = rnd(3, 9);
  const b = rnd(3, 9);
  const c = rnd(1, Math.max(1, 20 - a - b));
  return num(`${a} + ${b} + ${c} = ?`, a + b + c);
};

const takeFrom20: Gen = (t) => {
  if (t < 2) {
    const a = rnd(11, 18);
    const b = rnd(a - 9, 9);
    return sub(a, b, t === 0 ? 20 : undefined);
  }
  if (chance(0.5)) return sub(20, rnd(3, 17));
  const a = rnd(14, 20);
  const b = rnd(2, 6);
  const c = rnd(2, 6);
  return num(`${a} ${MINUS} ${b} ${MINUS} ${c} = ?`, a - b - c);
};

const missingNumber: Gen = (t) => {
  const max = t === 0 ? 10 : t === 1 ? 20 : 50;
  const c = rnd(4, max);
  const a = rnd(1, c - 1);
  const b = c - a;
  switch (rnd(0, 3)) {
    case 0:
      return num(`${a} + ? = ${c}`, b);
    case 1:
      return num(`? + ${b} = ${c}`, a);
    case 2:
      return num(`${c} ${MINUS} ? = ${a}`, b);
    default:
      return num(`? ${MINUS} ${b} = ${a}`, c);
  }
};

const twoDigitOneDigit: Gen = (t) => {
  if (t === 0) {
    const a = rnd(1, 8) * 10 + rnd(1, 7);
    return add(a, rnd(1, 9 - (a % 10)));
  }
  if (t === 1) {
    const a = rnd(1, 8) * 10 + rnd(5, 9);
    return add(a, rnd(11 - (a % 10), 9));
  }
  const a = rnd(2, 9) * 10 + rnd(0, 6);
  return sub(a, rnd((a % 10) + 1, 9));
};

const tens: Gen = (t) => {
  if (t === 0) {
    const a = rnd(1, 8);
    return add(a * 10, rnd(1, 10 - a) * 10);
  }
  if (t === 1) {
    const a = rnd(3, 10);
    return sub(a * 10, rnd(1, a - 1) * 10);
  }
  const a = rnd(2, 6) * 10 + rnd(1, 9);
  return chance(0.5) ? add(a, rnd(1, 3) * 10) : sub(a + 30, rnd(1, 3) * 10);
};

function noRegroupAdd(): NumberQuestion {
  const u1 = rnd(0, 8);
  const u2 = rnd(1, 9 - u1);
  const t1 = rnd(1, 7);
  const t2 = rnd(1, 8 - t1);
  return add(t1 * 10 + u1, t2 * 10 + u2);
}

function noRegroupSub(): NumberQuestion {
  const u1 = rnd(2, 9);
  const u2 = rnd(1, u1);
  const t1 = rnd(3, 9);
  const t2 = rnd(1, t1 - 1);
  return sub(t1 * 10 + u1, t2 * 10 + u2);
}

function regroupAdd(): NumberQuestion {
  const u1 = rnd(3, 9);
  const u2 = rnd(10 - u1, 9);
  const t1 = rnd(1, 6);
  const t2 = rnd(1, 8 - t1);
  return add(t1 * 10 + u1, t2 * 10 + u2);
}

function regroupSub(): NumberQuestion {
  const u1 = rnd(0, 7);
  const u2 = rnd(u1 + 1, 9);
  const t1 = rnd(3, 9);
  const t2 = rnd(1, t1 - 1);
  return sub(t1 * 10 + u1, t2 * 10 + u2);
}

const twoDigitNoRegroup: Gen = (t) => (t === 0 ? noRegroupAdd() : t === 1 ? noRegroupSub() : regroupAdd());

const twoDigitRegroup: Gen = (t) => {
  if (t === 0) return regroupAdd();
  if (t === 1) return regroupSub();
  const q = regroupAdd();
  const [a] = q.text.split(' + ').map(Number);
  return num(`? + ${q.answer - a} = ${q.answer}`, a);
};

const NAMES = ['Leo', 'Mia', 'Sam', 'Ava', 'Finn', 'Ruby', 'Alfie', 'Zara', 'Max', 'Isla'];

const wordProblems: Gen = (t) => {
  const name = pick(NAMES);
  if (t === 2 && chance(0.5)) {
    if (chance(0.5)) {
      const a = rnd(12, 30);
      const b = rnd(3, 9);
      const c = rnd(2, 9);
      return num('?', a - b + c, {
        story: `There are ${a} stars in the sky. ${b} fade away, then ${c} new ones appear. How many stars are there now?`,
      });
    }
    const k = pick([2, 5, 10]);
    const n = rnd(2, 5);
    return num('?', k * n, { story: `Each rocket has ${k} windows. How many windows are there on ${n} rockets?` });
  }
  const max = t === 0 ? 20 : 50;
  const a = rnd(Math.floor(max / 2), max);
  const b = rnd(2, Math.min(a - 1, t === 0 ? 9 : 25));
  const adds = [
    `${name} has ${a - b} space stickers and is given ${b} more. How many stickers does ${name} have now?`,
    `There are ${a - b} astronauts on the rocket. ${b} more climb aboard. How many astronauts are on the rocket now?`,
    `${name} counts ${a - b} shooting stars on Monday and ${b} on Tuesday. How many is that altogether?`,
    `An alien has ${a - b} eyes on its head and ${b} eyes on its tail. How many eyes does it have altogether?`,
  ];
  const subs = [
    `There are ${a} moon rocks in a box. ${b} are taken out. How many moon rocks are left?`,
    `A rocket has ${a} litres of fuel. It uses ${b} litres. How many litres are left?`,
    `${name} had ${a} sweets and ate ${b}. How many sweets are left?`,
    `Planet Zog has ${a} moons. Planet Blip has ${b} moons. How many more moons does Planet Zog have?`,
  ];
  return chance(0.5) ? num('?', a, { story: pick(adds) }) : num('?', a - b, { story: pick(subs) });
};

const plusMinusGens = [addTo10, takeFrom10, addTo20, takeFrom20, missingNumber, twoDigitOneDigit, tens, twoDigitNoRegroup, twoDigitRegroup];

const mixed = (gens: Gen[]): Gen => (t) => pick(gens)(t);

export const numberNebulaLevels: LevelDef[] = [
  mathsLevel('Number bonds to 10', bonds10),
  mathsLevel('Number bonds to 20', bonds20),
  mathsLevel('Counting in 2s', countIn2s),
  mathsLevel('Counting in 5s and 10s', countIn5s10s),
  mathsLevel('One more, one less', moreLess),
  mathsLevel('Odd or even?', oddEven),
  mathsLevel('Bigger or smaller?', compare),
  mathsLevel('Doubles', doubles),
  mathsLevel('Halves', halves),
  mathsLevel('Nebula challenge', mixed(nebulaGens), 1),
];

export const plusMinusLevels: LevelDef[] = [
  mathsLevel('Adding to 10', addTo10),
  mathsLevel('Taking away within 10', takeFrom10),
  mathsLevel('Adding to 20', addTo20),
  mathsLevel('Taking away within 20', takeFrom20),
  mathsLevel('Missing numbers', missingNumber),
  mathsLevel('Big number + small number', twoDigitOneDigit),
  mathsLevel('Adding and taking tens', tens),
  mathsLevel('Two-digit sums', twoDigitNoRegroup),
  mathsLevel('Tricky two-digit sums', twoDigitRegroup),
  mathsLevel('Space stories', mixed([wordProblems, wordProblems, wordProblems, ...plusMinusGens.slice(4)])),
];

// ---------- Times Table Galaxy ----------

const GROUP_EMOJI = ['⭐', '🚀', '👽', '🪐', '🌙', '🛸'];

/** One times table: small facts with pictures, then all of it, then backwards. */
const timesTable = (tables: number[]): Gen => (t) => {
  const n = pick(tables);
  if (t === 0) {
    const b = rnd(1, 6);
    const picture = b * n <= 30 ? { kind: 'groups' as const, groups: b, size: n, emoji: pick(GROUP_EMOJI) } : undefined;
    return num(`${b} ${TIMES} ${n} = ?`, b * n, { picture });
  }
  const b = rnd(2, 12);
  if (t === 1) return chance(0.5) ? num(`${b} ${TIMES} ${n} = ?`, b * n) : num(`${n} ${TIMES} ${b} = ?`, b * n);
  return chance(0.5) ? num(`? ${TIMES} ${n} = ${b * n}`, b) : num(`${b * n} ${DIVIDE} ${n} = ?`, b);
};

const equalGroups: Gen = (t) => {
  const size = t === 0 ? pick([2, 5]) : t === 1 ? pick([2, 5, 10]) : pick([3, 4, 5]);
  const groups = t === 0 ? rnd(2, 5) : rnd(3, t === 1 ? 10 : 8);
  const [story, emoji] = pick([
    [`There are ${groups} rockets. Each rocket carries ${size} astronauts. How many astronauts is that?`, '🧑‍🚀'],
    [`${groups} aliens each have ${size} eyes. How many eyes are there altogether?`, '👁️'],
    [`A space snack box holds ${size} biscuits. How many biscuits are in ${groups} boxes?`, '🍪'],
    [`Each planet has ${size} moons. How many moons do ${groups} planets have?`, '🌙'],
  ]);
  const picture = t === 0 ? { kind: 'groups' as const, groups, size, emoji } : undefined;
  return num('?', groups * size, { story, picture });
};

const sharing: Gen = (t) => {
  const by = t === 0 ? 2 : t === 1 ? pick([2, 5, 10]) : pick([3, 4, 5]);
  const each = t === 0 ? rnd(2, 6) : rnd(2, 10);
  const total = by * each;
  return num('?', each, {
    story: pick([
      `${total} moon rocks are shared equally between ${by} astronauts. How many does each one get?`,
      `${total} stickers are shared fairly between ${by} friends. How many stickers does each friend get?`,
      `${total} aliens sit in ${by} equal rows. How many aliens are in each row?`,
      `${by} rockets share ${total} bags of fuel equally. How many bags does each rocket get?`,
    ]),
  });
};

const tableGaps: Gen = (t) => {
  const n = t === 0 ? pick([2, 10]) : t === 1 ? pick([2, 5, 10]) : pick([2, 3, 4, 5, 10]);
  const b = rnd(2, t === 0 ? 8 : 12);
  return chance(0.5) ? num(`? ${TIMES} ${n} = ${b * n}`, b) : num(`${n} ${TIMES} ? = ${b * n}`, b);
};

export const timesTableLevels: LevelDef[] = [
  mathsLevel('2 times table', timesTable([2])),
  mathsLevel('10 times table', timesTable([10])),
  mathsLevel('5 times table', timesTable([5])),
  mathsLevel('Mix of 2s, 5s and 10s', timesTable([2, 5, 10])),
  mathsLevel('Equal groups', equalGroups),
  mathsLevel('Sharing fairly', sharing),
  mathsLevel('3 times table', timesTable([3])),
  mathsLevel('4 times table', timesTable([4])),
  mathsLevel('Missing numbers', tableGaps),
  mathsLevel('Galaxy challenge', mixed([timesTable([2, 3, 4, 5, 10]), tableGaps, equalGroups, sharing]), 1),
];

// ---------- Puzzle Planet ----------

const tensAndOnes: Gen = (t) => {
  const tensPart = rnd(1, 9);
  const ones = rnd(1, 9);
  const n = tensPart * 10 + ones;
  if (t === 0) return num(`${tensPart} ten${tensPart === 1 ? '' : 's'} and ${ones} one${ones === 1 ? '' : 's'} = ?`, n);
  if (t === 1) return chance(0.5) ? num(`${n} = ${tensPart * 10} + ?`, ones) : num(`${n} = ? + ${ones}`, tensPart * 10);
  const h = rnd(1, 9);
  return chance(0.5) ? num(`${h * 100} + ${tensPart * 10} + ${ones} = ?`, h * 100 + n) : num(`${h * 100 + n} = ${h * 100} + ? + ${ones}`, tensPart * 10);
};

const countCoins: Gen = (t) => {
  const kinds = t === 0 ? [1, 2, 5] : t === 1 ? [1, 2, 5, 10, 20] : [2, 5, 10, 20, 50];
  const coins = Array.from({ length: t === 0 ? rnd(2, 4) : rnd(3, 5) }, () => pick(kinds)).sort((a, b) => b - a);
  return num('? p', coins.reduce((a, b) => a + b, 0), { story: 'How much money is this?', picture: { kind: 'coins', coins } });
};

const SHOP = ['space badge', 'toy alien', 'moon pie', 'comet lolly', 'star sticker', 'rocket pen'];

const change: Gen = (t) => {
  const paid = t === 0 ? 10 : t === 1 ? 20 : pick([50, 100]);
  const price = t === 2 ? rnd(1, paid / 5 - 1) * 5 : rnd(1, paid - 1);
  return num('? p', paid - price, {
    story: `A ${pick(SHOP)} costs ${price}p. You pay with ${paid === 100 ? '£1' : `${paid}p`}. How much change do you get?`,
    picture: { kind: 'coins', coins: [paid] },
  });
};

const CLOCK_WORDS: Record<number, (h: number) => string> = {
  0: (h) => `${h} o'clock`,
  15: (h) => `quarter past ${h}`,
  30: (h) => `half past ${h}`,
  45: (h) => `quarter to ${(h % 12) + 1}`,
};

function clock(minutes: number[], near: number[]): ChoiceQuestion {
  const hour = rnd(1, 12);
  const minute = pick(minutes);
  const answer = CLOCK_WORDS[minute](hour);
  // Wrong answers are easy mix-ups: the wrong hour, or the wrong part of the hour.
  const wrong = new Set<string>();
  for (const m of near) for (const h of [hour, (hour % 12) + 1, ((hour + 10) % 12) + 1]) wrong.add(CLOCK_WORDS[m](h));
  wrong.delete(answer);
  return {
    ...choice('What time is it?', shuffle([answer, ...shuffle([...wrong]).slice(0, 2)]), answer),
    picture: { kind: 'clock', hour, minute },
  };
}

const clockHalf: Gen = (t) => clock(t === 0 ? [0] : [0, 30], [0, 30]);
const clockQuarter: Gen = (t) => (t === 0 ? clock([15], [0, 15, 30]) : clock(t === 1 ? [15, 45] : [0, 15, 30, 45], [15, 45]));

const fractionsOf: Gen = (t) => {
  if (t === 0) {
    const n = rnd(1, 10) * 2;
    return num(`Half of ${n} = ?`, n / 2);
  }
  if (t === 1) {
    const n = rnd(1, 5) * 4;
    return num(`A quarter of ${n} = ?`, n / 4);
  }
  const n = rnd(2, 10) * 4;
  return chance(0.5) ? num(`A quarter of ${n} = ?`, n / 4) : num(`Three quarters of ${n} = ?`, (n / 4) * 3);
};

const SHAPES: [string, number][] = [
  ['triangle', 3],
  ['square', 4],
  ['rectangle', 4],
  ['pentagon', 5],
  ['hexagon', 6],
  ['octagon', 8],
];

const shapeSides: Gen = (t) => {
  const [name, sides] = pick(t === 0 ? SHAPES.slice(0, 5) : SHAPES);
  if (t === 0) return chance(0.5) ? num(`A ${name} has ? sides`, sides) : num(`A ${name} has ? corners`, sides);
  if (t === 1) {
    const n = rnd(2, 3);
    return num('?', n * sides, { story: `How many sides do ${n} ${name}s have altogether?` });
  }
  const [other, otherSides] = pick(SHAPES.filter(([s]) => s !== name));
  return num('?', sides + otherSides, {
    story: `How many sides do ${/^o/.test(name) ? 'an' : 'a'} ${name} and ${/^o/.test(other) ? 'an' : 'a'} ${other} have altogether?`,
  });
};

const balance: Gen = (t) => {
  const max = t === 0 ? 10 : 20;
  const total = rnd(5, max);
  const a = rnd(1, total - 1);
  const b = rnd(1, total - 1);
  if (t < 2) return num(`${a} + ${total - a} = ${b} + ?`, total - b);
  const extra = rnd(1, 10);
  return num(`${total + extra} ${MINUS} ${extra} = ${b} + ?`, total - b);
};

const detective: Gen = (t) => {
  const n = t === 0 ? rnd(2, 10) : rnd(3, 20);
  const a = rnd(2, 9);
  if (t === 0) return num('?', n, { story: `I'm thinking of a number. I add ${a} and get ${n + a}. What is my number?` });
  if (t === 1)
    return chance(0.5)
      ? num('?', n, { story: `I'm thinking of a number. I double it and get ${n * 2}. What is my number?` })
      : num('?', n + a, { story: `I'm thinking of a number. I take away ${a} and get ${n}. What is my number?` });
  const m = rnd(2, 10);
  return num('?', m, { story: `I'm thinking of a number. I double it, then add ${a}, and get ${m * 2 + a}. What is my number?` });
};

export const puzzleLevels: LevelDef[] = [
  mathsLevel('Tens and ones', tensAndOnes),
  mathsLevel('Counting coins', countCoins),
  mathsLevel("O'clock and half past", clockHalf),
  mathsLevel('Balance the sums', balance),
  mathsLevel('Halves and quarters', fractionsOf),
  mathsLevel('Shape sides', shapeSides),
  mathsLevel('Space shop change', change),
  mathsLevel('Quarter past and quarter to', clockQuarter),
  mathsLevel('Number detective', detective),
  mathsLevel('Puzzle challenge', mixed([tensAndOnes, countCoins, balance, fractionsOf, shapeSides, change, clockQuarter, detective]), 1),
];

// ---------- Quick Fire ----------

export interface QuickFireTopic {
  id: string;
  name: string;
  emoji: string;
  gen: () => NumberQuestion;
}

const table = (tables: number[]) => (): NumberQuestion => {
  const a = pick(tables);
  const b = rnd(1, 12);
  return chance(0.5) ? num(`${a} ${TIMES} ${b} = ?`, a * b) : num(`${b} ${TIMES} ${a} = ?`, a * b);
};

export const quickFireTopics: QuickFireTopic[] = [
  { id: 'bonds', name: 'Number bonds', emoji: '🔗', gen: () => (chance(0.5) ? bonds10(rnd(0, 1)) : bonds20(rnd(0, 1))) as NumberQuestion },
  {
    id: 'addsub',
    name: 'Add and take away',
    emoji: '➕',
    gen: () => {
      const q = pick([addTo10, takeFrom10, addTo20, takeFrom20])(1) as NumberQuestion;
      return { ...q, line: undefined };
    },
  },
  { id: 'tables', name: '2, 5 and 10 times tables', emoji: '✖️', gen: table([2, 5, 10]) },
  { id: 'tables34', name: '3 and 4 times tables', emoji: '🌟', gen: table([3, 4]) },
  { id: 'doubles', name: 'Doubles and halves', emoji: '🪞', gen: () => (chance(0.5) ? doubles(rnd(0, 2)) : halves(rnd(0, 2))) as NumberQuestion },
];
