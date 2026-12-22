import { useEffect, useRef, useState, type CSSProperties } from 'react';
import { NumberLine } from '../components/NumberLine';
import { NumberPad } from '../components/NumberPad';
import { QuestionPicture } from '../components/QuestionPicture';
import { Word } from '../components/Word';
import type { ChoiceQuestion, NumberQuestion, SpellQuestion } from '../game/types';
import { sfx } from '../lib/sound';
import { mathsToSpeech, sayWord, speak, spellOut } from '../lib/speech';
import { pick } from '../lib/rng';

export interface DoneProps {
  /** Called once the question is over, with whether it was right first time. */
  onDone(firstTry: boolean): void;
}

const PRAISE = ['Brilliant!', 'Super!', 'Amazing!', 'Out of this world!', 'Stellar!', 'You got it!', 'Fantastic!', 'Rocket power!'];
const NEARLY = ['Nearly! Have another go.', 'So close! Try again.', 'Not quite. Try again!'];

function Feedback({ kind, text }: { kind: 'good' | 'nearly' | 'info'; text: string }) {
  return <div className={`feedback feedback-${kind}`}>{text}</div>;
}

function SpeakButton({ onClick, big }: { onClick(): void; big?: boolean }) {
  return (
    <button className={`speak ${big ? 'speak-big' : ''}`} onClick={onClick} aria-label="Hear it again">
      🔊
    </button>
  );
}

/** "7 + ? = 10" with the ? drawn as an answer box. */
function SumText({ text, box, state }: { text: string; box: string; state: string }) {
  const parts = text.split('?');
  return (
    <div className="sum">
      {parts.map((p, i) => (
        <span key={i}>
          {p}
          {i < parts.length - 1 && <span className={`answer-box ${state}`}>{box || ' '}</span>}
        </span>
      ))}
    </div>
  );
}

// ---------- Maths: type a number ----------

export function NumberQuestionView({ q, onDone }: DoneProps & { q: NumberQuestion }) {
  const [input, setInput] = useState('');
  const [state, setState] = useState<'asking' | 'nearly' | 'right' | 'reveal'>('asking');
  const [praise] = useState(() => pick(PRAISE));
  const [nearly] = useState(() => pick(NEARLY));
  const tries = useRef(0);

  const finished = state === 'right' || state === 'reveal';

  const check = () => {
    if (!input || finished) return;
    if (Number(input) === q.answer) {
      setState('right');
      sfx.correct();
      setTimeout(() => onDone(tries.current === 0), q.line ? 1600 : 1000);
    } else if (tries.current === 0) {
      tries.current = 1;
      setState('nearly');
      sfx.wrong();
      setInput('');
    } else {
      setState('reveal');
      sfx.wrong();
      setInput(String(q.answer));
    }
  };

  return (
    <div className={`question ${state === 'nearly' ? 'shake' : ''}`} key={tries.current}>
      {q.story && (
        <div className="story">
          <p>{q.story}</p>
          <SpeakButton onClick={() => speak(q.story!)} />
        </div>
      )}
      {q.picture && <QuestionPicture picture={q.picture} />}
      <SumText text={q.text} box={input} state={state} />
      {q.line && <NumberLine from={q.line.from} max={q.line.max} to={finished ? q.answer : undefined} />}
      <div className="feedback-row">
        {state === 'right' && <Feedback kind="good" text={praise} />}
        {state === 'nearly' && <Feedback kind="nearly" text={nearly} />}
        {state === 'reveal' && <Feedback kind="info" text={`The answer is ${q.answer}. You'll get it next time!`} />}
      </div>
      {state === 'reveal' ? (
        <button className="btn btn-primary btn-big" onClick={() => onDone(false)}>
          Next ➜
        </button>
      ) : (
        <NumberPad
          disabled={finished}
          onDigit={(d) => setInput((s) => (s.length < 4 ? (s === '0' ? d : s + d) : s))}
          onDelete={() => setInput((s) => s.slice(0, -1))}
          onGo={check}
        />
      )}
      {!q.story && (
        <button className="speak speak-corner" onClick={() => speak(mathsToSpeech(q.text))} aria-label="Read it to me">
          🔊
        </button>
      )}
    </div>
  );
}

// ---------- Maths: pick an answer ----------

export function ChoiceQuestionView({ q, onDone }: DoneProps & { q: ChoiceQuestion }) {
  const [wrong, setWrong] = useState<string[]>([]);
  const [state, setState] = useState<'asking' | 'right' | 'reveal'>('asking');
  const [praise] = useState(() => pick(PRAISE));

  const choose = (opt: string) => {
    if (state !== 'asking' || wrong.includes(opt)) return;
    if (opt === q.answer) {
      setState('right');
      sfx.correct();
      setTimeout(() => onDone(wrong.length === 0), 1000);
    } else {
      sfx.wrong();
      const nextWrong = [...wrong, opt];
      setWrong(nextWrong);
      if (nextWrong.length >= 2 || q.options.length <= 2) setState('reveal');
    }
  };

  const isSymbols = q.options.every((o) => o.length === 1);
  return (
    <div className="question">
      {q.story && <p className="story">{q.story}</p>}
      {q.picture && <QuestionPicture picture={q.picture} />}
      {q.picture ? <h2>{q.text}</h2> : <SumText text={q.text} box={state === 'asking' ? '' : q.answer} state={state} />}
      {isSymbols && <p className="hint">&lt; means smaller than &nbsp;·&nbsp; &gt; means bigger than</p>}
      <div className={`choices ${isSymbols ? 'choices-symbols' : ''}`}>
        {q.options.map((o) => (
          <button
            key={o}
            className={`choice ${wrong.includes(o) ? 'wrong' : ''} ${state !== 'asking' && o === q.answer ? 'right' : ''}`}
            onClick={() => choose(o)}
          >
            {o}
          </button>
        ))}
      </div>
      <div className="feedback-row">
        {state === 'right' && <Feedback kind="good" text={praise} />}
        {state === 'asking' && wrong.length > 0 && <Feedback kind="nearly" text="Nearly! Try another one." />}
        {state === 'reveal' && <Feedback kind="info" text={`It's ${q.answer}. Remember that one!`} />}
      </div>
      {state === 'reveal' && (
        <button className="btn btn-primary btn-big" onClick={() => onDone(false)}>
          Next ➜
        </button>
      )}
    </div>
  );
}

// ---------- Spelling ----------

function Correction({ word, focus, attempt }: { word: string; focus: [number, number]; attempt?: string }) {
  useEffect(() => {
    spellOut(word);
  }, [word]);
  return (
    <div className="correction">
      {attempt && (
        <div className="correction-row">
          <span className="correction-label">You wrote</span>
          <span className="word word-wrong">{attempt}</span>
        </div>
      )}
      <div className="correction-row">
        <span className="correction-label">It's spelt</span>
        <Word word={word} focus={focus} className="word-right" />
        <SpeakButton onClick={() => spellOut(word)} />
      </div>
      <p className="hint">Look carefully at the yellow part.</p>
    </div>
  );
}

export function SpellQuestionView({ q, onDone }: DoneProps & { q: SpellQuestion }) {
  useEffect(() => {
    sayWord(q.word, q.sentence);
  }, [q]);
  const say = () => sayWord(q.word, q.sentence);
  if (q.mode === 'spot') return <SpotView q={q} onDone={onDone} say={say} />;
  if (q.mode === 'missing') return <MissingView q={q} onDone={onDone} say={say} />;
  return <BuildView q={q} onDone={onDone} say={say} />;
}

type SpellProps = DoneProps & { q: SpellQuestion; say(): void };

function SpotView({ q, onDone, say }: SpellProps) {
  const [picked, setPicked] = useState<string | null>(null);
  const [praise] = useState(() => pick(PRAISE));
  const right = picked === q.word;

  const choose = (w: string) => {
    if (picked) return;
    setPicked(w);
    if (w === q.word) {
      sfx.correct();
      setTimeout(() => onDone(true), 1000);
    } else sfx.wrong();
  };

  return (
    <div className="question">
      <div className="prompt">
        <SpeakButton onClick={say} big />
        <h2>Which is the right spelling?</h2>
      </div>
      <div className="choices choices-words">
        {q.options!.map((w) => (
          <button
            key={w}
            className={`choice word-choice ${picked === w ? (right ? 'right' : 'wrong') : ''} ${picked && !right && w === q.word ? 'right' : ''}`}
            onClick={() => choose(w)}
          >
            {w}
          </button>
        ))}
      </div>
      <div className="feedback-row">{right && <Feedback kind="good" text={praise} />}</div>
      {picked && !right && (
        <>
          <Correction word={q.word} focus={q.focus} />
          <button className="btn btn-primary btn-big" onClick={() => onDone(false)}>
            Got it ➜
          </button>
        </>
      )}
    </div>
  );
}

function MissingView({ q, onDone, say }: SpellProps) {
  const [picked, setPicked] = useState<string | null>(null);
  const [praise] = useState(() => pick(PRAISE));
  const [a, b] = q.focus;
  const chunk = q.word.slice(a, b + 1);
  const right = picked === chunk;

  const choose = (c: string) => {
    if (picked) return;
    setPicked(c);
    if (c === chunk) {
      sfx.correct();
      setTimeout(() => onDone(true), 1100);
    } else sfx.wrong();
  };

  return (
    <div className="question">
      <div className="prompt">
        <SpeakButton onClick={say} big />
        <h2>Fill in the missing letters</h2>
      </div>
      <div className="word big-word">
        {q.word.slice(0, a)}
        <span className={`gap ${right ? 'right' : picked ? 'wrong' : ''}`} style={{ minWidth: `${chunk.length * 0.75 + 0.4}em` }}>
          {picked ?? ''}
        </span>
        {q.word.slice(b + 1)}
      </div>
      <div className="choices choices-chunks">
        {q.options!.map((c) => (
          <button key={c} className={`choice word-choice ${picked === c ? (right ? 'right' : 'wrong') : ''}`} onClick={() => choose(c)}>
            {c}
          </button>
        ))}
      </div>
      <div className="feedback-row">{right && <Feedback kind="good" text={praise} />}</div>
      {picked && !right && (
        <>
          <Correction word={q.word} focus={q.focus} />
          <button className="btn btn-primary btn-big" onClick={() => onDone(false)}>
            Got it ➜
          </button>
        </>
      )}
    </div>
  );
}

const KEYBOARD = 'abcdefghijklmnopqrstuvwxyz'.split('');

function BuildView({ q, onDone, say }: SpellProps) {
  const tiles = q.tiles ?? [];
  const [placed, setPlaced] = useState<{ letter: string; tile: number }[]>([]);
  const [phase, setPhase] = useState<'build' | 'right' | 'correction' | 'reveal'>('build');
  const [attempt, setAttempt] = useState('');
  const [praise] = useState(() => pick(PRAISE));
  const tries = useRef(0);

  const len = q.word.length;
  const used = new Set(placed.map((p) => p.tile));

  useEffect(() => {
    if (phase !== 'build' || placed.length !== len) return;
    const guess = placed.map((p) => p.letter).join('');
    const t = setTimeout(() => {
      if (guess.toLowerCase() === q.word.toLowerCase()) {
        setPhase('right');
        sfx.correct();
        setTimeout(() => onDone(tries.current === 0), 1100);
      } else {
        sfx.wrong();
        setAttempt(guess);
        setPhase(tries.current === 0 ? 'correction' : 'reveal');
      }
    }, 250);
    return () => clearTimeout(t);
  }, [placed, phase, len, q.word, onDone]);

  const add = (letter: string, tile: number) => {
    if (phase !== 'build' || placed.length >= len) return;
    sfx.tap();
    setPlaced((p) => [...p, { letter, tile }]);
  };
  const removeAt = (i: number) => {
    if (phase !== 'build') return;
    setPlaced((p) => p.filter((_, j) => j !== i));
  };
  const retry = () => {
    tries.current = 1;
    setPlaced([]);
    setPhase('build');
    say();
  };

  const title = q.mode === 'scramble' ? 'Put the letters in order' : 'Listen and spell';

  return (
    <div className="question">
      <div className="prompt">
        <SpeakButton onClick={say} big />
        <h2>{tries.current > 0 && phase === 'build' ? 'Have another go!' : title}</h2>
      </div>

      {(phase === 'build' || phase === 'right') && (
        <div className={`slots ${phase === 'right' ? 'right' : ''}`} style={{ '--len': len } as CSSProperties}>
          {Array.from({ length: len }, (_, i) => (
            <button key={i} className={`slot ${placed[i] ? 'filled' : ''}`} onClick={() => removeAt(i)}>
              {placed[i]?.letter ?? ''}
            </button>
          ))}
        </div>
      )}

      {phase === 'right' && <Feedback kind="good" text={praise} />}

      {phase === 'build' && q.mode !== 'keyboard' && (
        <div className="tiles">
          {tiles.map((t, i) => (
            <button key={i} className={`tile ${used.has(i) ? 'used' : ''}`} disabled={used.has(i)} onClick={() => add(t, i)}>
              {t}
            </button>
          ))}
        </div>
      )}

      {phase === 'build' && q.mode === 'keyboard' && (
        <div className="keyboard">
          {KEYBOARD.map((k, i) => (
            <button key={k} className="tile tile-key" onClick={() => add(k, 100 + i)}>
              {k}
            </button>
          ))}
        </div>
      )}

      {phase === 'build' && placed.length > 0 && (
        <button className="btn btn-ghost" onClick={() => setPlaced((p) => p.slice(0, -1))}>
          ⌫ Undo
        </button>
      )}

      {phase === 'correction' && (
        <>
          <Feedback kind="nearly" text="Nearly! Look at this one." />
          <Correction word={q.word} focus={q.focus} attempt={attempt} />
          <button className="btn btn-primary btn-big" onClick={retry}>
            Have another go ➜
          </button>
        </>
      )}

      {phase === 'reveal' && (
        <>
          <Correction word={q.word} focus={q.focus} attempt={attempt} />
          <p className="hint">This word is going in your Tricky Words box so you can practise it.</p>
          <button className="btn btn-primary btn-big" onClick={() => onDone(false)}>
            Next ➜
          </button>
        </>
      )}
    </div>
  );
}
