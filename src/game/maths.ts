import { chance, pick, rnd } from '../lib/rng';
import type { ChoiceQuestion, LevelDef, NumberQuestion, Question, QuestionSource } from './types';

export type Gen = (tier: number) => Question;

const MINUS = '−';
const TIMES = '×';

export function num(text: string, answer: number, extra: Partial<NumberQuestion> = {}): NumberQuestion {
  return { type: 'number', text, answer, ...extra };
}

export function choice(text: string, options: string[], answer: string, story?: string): ChoiceQuestion {
  return { type: 'choice', text, options, answer, story };
}

function keyOf(q: Question): string {
  if (q.type === 'spell') return `${q.mode}:${q.word}`;
  return `${q.story ?? ''}|${q.text}`;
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
  { id: 'doubles', name: 'Doubles and halves', emoji: '🪞', gen: () => (chance(0.5) ? doubles(rnd(0, 2)) : halves(rnd(0, 2))) as NumberQuestion },
];
