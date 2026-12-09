import { useEffect, useRef, useState } from 'react';
import { NumberPad } from '../components/NumberPad';
import { quickFireTopics, type QuickFireTopic } from '../game/maths';
import type { NumberQuestion } from '../game/types';
import { confetti } from '../lib/confetti';
import { sfx, unlockAudio } from '../lib/sound';
import { speak, unlockSpeech } from '../lib/speech';
import { recordAnswer, update, useProgress } from '../lib/store';

const SECONDS = 60;

export function QuickFire({ onExit, onBuild }: { onExit(): void; onBuild(): void }) {
  const p = useProgress();
  const [topic, setTopic] = useState<QuickFireTopic | null>(null);
  const [round, setRound] = useState(0);

  if (topic) {
    return <QuickFireRound key={round} topic={topic} onAgain={() => setRound((r) => r + 1)} onBack={() => setTopic(null)} onBuild={onBuild} />;
  }

  return (
    <div className="screen quickfire-menu">
      <button className="btn btn-ghost back" onClick={onExit}>
        ← Map
      </button>
      <h1>⚡ Quick Fire</h1>
      <p className="muted">How many can you get right in {SECONDS} seconds?</p>
      <div className="topic-list">
        {quickFireTopics.map((t) => (
          <button
            key={t.id}
            className="topic"
            onClick={() => {
              unlockAudio();
              unlockSpeech();
              setTopic(t);
            }}
          >
            <span className="topic-emoji">{t.emoji}</span>
            <span className="topic-name">{t.name}</span>
            <span className="topic-best">🏆 Best: {p.quickFire[t.id] ?? 0}</span>
          </button>
        ))}
      </div>
    </div>
  );
}

function QuickFireRound({ topic, onAgain, onBack, onBuild }: { topic: QuickFireTopic; onAgain(): void; onBack(): void; onBuild(): void }) {
  const p = useProgress();
  const [phase, setPhase] = useState<'countdown' | 'play' | 'done'>('countdown');
  const [count, setCount] = useState(3);
  const [left, setLeft] = useState(SECONDS);
  const [q, setQ] = useState<NumberQuestion>(() => topic.gen());
  const [input, setInput] = useState('');
  const [score, setScore] = useState(0);
  const [flash, setFlash] = useState<'' | 'good' | 'bad'>('');
  const [record, setRecord] = useState(false);
  const previousBest = useRef(p.quickFire[topic.id] ?? 0);

  useEffect(() => {
    if (phase !== 'countdown') return;
    if (count === 0) {
      setPhase('play');
      return;
    }
    sfx.tap();
    const t = setTimeout(() => setCount((c) => c - 1), 800);
    return () => clearTimeout(t);
  }, [phase, count]);

  useEffect(() => {
    if (phase !== 'play') return;
    if (left === 0) {
      setPhase('done');
      const coins = Math.floor(score / 2);
      const isRecord = score > previousBest.current;
      setRecord(isRecord);
      update((d) => {
        d.coins += coins;
        d.quickFire[topic.id] = Math.max(d.quickFire[topic.id] ?? 0, score);
        if (isRecord) d.bricks += 1;
      });
      if (isRecord) {
        sfx.fanfare();
        confetti();
        speak(`New record! ${score}!`);
      } else speak(`${score} right! Well done!`);
      return;
    }
    const t = setTimeout(() => setLeft((s) => s - 1), 1000);
    return () => clearTimeout(t);
  }, [phase, left, score, topic.id]);

  const type = (d: string) => {
    if (phase !== 'play') return;
    const next = (input + d).slice(0, 4);
    const target = String(q.answer);
    if (next.length < target.length) {
      setInput(next);
      return;
    }
    if (next === target) {
      sfx.correct();
      setScore((s) => s + 1);
      setFlash('good');
      recordAnswer('maths', true);
      let nq = topic.gen();
      for (let i = 0; i < 10 && nq.text === q.text; i++) nq = topic.gen();
      setQ(nq);
    } else {
      sfx.wrong();
      setFlash('bad');
      recordAnswer('maths', false);
    }
    setInput('');
    setTimeout(() => setFlash(''), 300);
  };

  if (phase === 'countdown') {
    return (
      <div className="screen quickfire countdown">
        <h2>{topic.name}</h2>
        <div className="countdown-number">{count || 'Go!'}</div>
      </div>
    );
  }

  if (phase === 'done') {
    return (
      <div className="screen results">
        <h1>{record ? '🏆 New record!' : "Time's up!"}</h1>
        <div className="big-score">{score}</div>
        <p className="results-score">right in {SECONDS} seconds</p>
        <p className="muted">Your best: {Math.max(previousBest.current, score)}</p>
        <div className="results-rewards">
          <span className="pill">🪙 +{Math.floor(score / 2)} coins</span>
          {record && <span className="pill pill-brick">🧱 +1 brick</span>}
        </div>
        <div className="results-buttons">
          {record && (
            <button className="btn btn-build btn-big" onClick={onBuild}>
              🧱 Build your rocket!
            </button>
          )}
          <button className="btn btn-primary btn-big" onClick={onAgain}>
            ↻ Go again
          </button>
          <button className="btn btn-ghost btn-big" onClick={onBack}>
            ← Choose a different one
          </button>
        </div>
      </div>
    );
  }

  const parts = q.text.split('?');
  return (
    <div className="screen quickfire">
      <div className="qf-top">
        <button className="btn btn-ghost close" onClick={onBack} aria-label="Stop">
          ✕
        </button>
        <div className="timer">
          <div className="timer-fill" style={{ width: `${(left / SECONDS) * 100}%` }} />
        </div>
        <span className="qf-left">{left}s</span>
        <span className="qf-score">✅ {score}</span>
      </div>
      <div className={`question qf-question ${flash}`}>
        <div className="sum">
          {parts[0]}
          <span className={`answer-box ${flash === 'good' ? 'right' : ''}`}>{input || ' '}</span>
          {parts[1]}
        </div>
        <NumberPad onDigit={type} onDelete={() => setInput((s) => s.slice(0, -1))} />
      </div>
    </div>
  );
}
