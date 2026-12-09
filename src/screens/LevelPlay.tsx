import { useCallback, useEffect, useMemo, useState } from 'react';
import { Planet } from '../components/Planet';
import { Stars } from '../components/Stars';
import { starsFor, type Question, type QuestionSource, type Subject } from '../game/types';
import { confetti } from '../lib/confetti';
import { sfx, unlockAudio } from '../lib/sound';
import { speak, stopSpeaking, unlockSpeech } from '../lib/speech';
import { claimDailyBrick, recordAnswer, recordLevel, recordSpelling, unplacedBricks, update, useProgress } from '../lib/store';
import { ChoiceQuestionView, NumberQuestionView, SpellQuestionView } from './questions';

export interface LevelSpec {
  title: string;
  heading: string;
  subject: Subject;
  colors: [string, string];
  ring?: boolean;
  makeSource(): QuestionSource;
  startTier: number;
  maxTier: number;
  count: number;
  /** Where to save stars. Practice rounds (Tricky Words) don't have one. */
  levelKey?: string;
}

interface Props {
  spec: LevelSpec;
  onExit(): void;
  onNext?: () => void;
  /** Go to the Workshop to build with new bricks. */
  onBuild?: () => void;
}

export function LevelPlay({ spec, onExit, onNext, onBuild }: Props) {
  const [run, setRun] = useState(0);
  return (
    <LevelRun
      key={`${spec.levelKey ?? spec.title}:${run}`}
      spec={spec}
      onExit={onExit}
      onNext={onNext}
      onBuild={onBuild}
      onReplay={() => setRun((r) => r + 1)}
    />
  );
}

interface Result {
  correct: number;
  stars: number;
  newStars: number;
  coins: number;
  bricks: number;
  dailyBrick: boolean;
  mastered: string[];
}

function LevelRun({ spec, onExit, onNext, onBuild, onReplay }: Props & { onReplay(): void }) {
  const progress = useProgress();
  const source = useMemo(() => spec.makeSource(), [spec]);
  const [phase, setPhase] = useState<'intro' | 'play' | 'done'>('intro');
  const [index, setIndex] = useState(0);
  const [tier, setTier] = useState(spec.startTier);
  const [streaks, setStreaks] = useState({ right: 0, wrong: 0 });
  const [marks, setMarks] = useState<boolean[]>([]);
  const [question, setQuestion] = useState<Question | null>(null);
  const [mastered, setMastered] = useState<string[]>([]);
  const [result, setResult] = useState<Result | null>(null);
  const [confirmExit, setConfirmExit] = useState(false);

  useEffect(() => () => stopSpeaking(), []);

  const start = () => {
    unlockSpeech();
    unlockAudio();
    setQuestion(source.next(tier));
    setPhase('play');
  };

  const finish = useCallback(
    (allMarks: boolean[], masteredWords: string[]) => {
      const correct = allMarks.filter(Boolean).length;
      // Scale to a score out of 10 so shorter practice rounds use the same star rules.
      const stars = starsFor(Math.round((correct / spec.count) * 10));
      let coins: number;
      let newStars = 0;
      if (spec.levelKey) {
        const outcome = recordLevel(spec.levelKey, correct, stars, correct);
        coins = outcome.coins;
        newStars = outcome.bricks;
      } else {
        coins = correct * 2;
        update((d) => {
          d.coins += coins;
        });
      }
      const dailyBrick = claimDailyBrick();
      // New stars, the daily bonus and mastered words each give a brick.
      const bricks = newStars + (dailyBrick ? 1 : 0) + masteredWords.length;
      setResult({ correct, stars, newStars, coins, bricks, dailyBrick, mastered: masteredWords });
      setPhase('done');
      if (stars >= 1) {
        sfx.fanfare();
        confetti(stars >= 3 ? 220 : 120);
      }
      speak(stars === 3 ? 'Perfect! Three stars!' : stars > 0 ? `Well done! ${stars} ${stars === 1 ? 'star' : 'stars'}!` : 'Good try! Have another go.');
    },
    [spec]
  );

  const onDone = useCallback(
    (firstTry: boolean) => {
      if (!question) return;
      recordAnswer(spec.subject, firstTry);
      let newlyMastered = mastered;
      if (question.type === 'spell') {
        if (recordSpelling(question.word, question.focus, question.sentence, firstTry)) newlyMastered = [...mastered, question.word];
        setMastered(newlyMastered);
      }

      const allMarks = [...marks, firstTry];
      setMarks(allMarks);

      // Adaptive difficulty: 3 right in a row steps up, 2 wrong in a row steps down.
      let nextTier = tier;
      const s = firstTry ? { right: streaks.right + 1, wrong: 0 } : { right: 0, wrong: streaks.wrong + 1 };
      if (s.right >= 3 && tier < spec.maxTier) {
        nextTier = tier + 1;
        s.right = 0;
      } else if (s.wrong >= 2 && tier > 0) {
        nextTier = tier - 1;
        s.wrong = 0;
      }
      setStreaks(s);
      setTier(nextTier);

      if (allMarks.length >= spec.count) {
        finish(allMarks, newlyMastered);
      } else {
        setIndex((i) => i + 1);
        setQuestion(source.next(nextTier));
      }
    },
    [question, marks, tier, streaks, spec, source, mastered, finish]
  );

  if (phase === 'intro') {
    return (
      <div className="screen level-intro">
        <button className="btn btn-ghost back" onClick={onExit}>
          ← Back
        </button>
        <Planet colors={spec.colors} ring={spec.ring} size={150} />
        <p className="eyebrow">{spec.heading}</p>
        <h1>{spec.title}</h1>
        <p className="muted">
          {spec.count} questions · get 6 right for a ⭐
        </p>
        <button className="btn btn-primary btn-huge" onClick={start}>
          🚀 Blast off!
        </button>
      </div>
    );
  }

  if (phase === 'done' && result) {
    return (
      <div className="screen results">
        <Planet colors={spec.colors} ring={spec.ring} size={110} />
        <h1>{result.stars === 3 ? 'Perfect!' : result.stars > 0 ? 'Level complete!' : 'Good try!'}</h1>
        <div className="results-stars">
          <Stars count={result.stars} size="lg" />
        </div>
        <p className="results-score">
          {result.correct} out of {spec.count} right first time
        </p>
        <div className="results-rewards">
          <span className="pill">🪙 +{result.coins} coins</span>
          {result.bricks > 0 && <span className="pill pill-brick">🧱 +{result.bricks} brick{result.bricks === 1 ? '' : 's'}</span>}
        </div>
        {result.dailyBrick && <p className="muted">☀️ Includes your bonus brick for playing today!</p>}
        {result.mastered.length > 0 && (
          <div className="mastered">
            🎓 Mastered: <strong>{result.mastered.join(', ')}</strong>
          </div>
        )}
        {result.stars === 0 && <p className="muted">Get 6 right to earn a star and open the next level.</p>}
        <div className="results-buttons">
          {onBuild && unplacedBricks(progress) > 0 && (
            <button className="btn btn-build btn-big" onClick={onBuild}>
              🧱 Build your rocket!
            </button>
          )}
          <button className="btn btn-secondary btn-big" onClick={onReplay}>
            ↻ Play again
          </button>
          {onNext && result.stars > 0 && (
            <button className="btn btn-primary btn-big" onClick={onNext}>
              Next level ➜
            </button>
          )}
          <button className="btn btn-ghost btn-big" onClick={onExit}>
            {spec.levelKey ? '🪐 Back to planet' : '🗺️ Back to map'}
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="screen play">
      <div className="play-top">
        <button className="btn btn-ghost close" onClick={() => setConfirmExit(true)} aria-label="Leave level">
          ✕
        </button>
        <div className="track">
          {Array.from({ length: spec.count }, (_, i) => (
            <span key={i} className={`track-dot ${i < marks.length ? (marks[i] ? 'good' : 'miss') : ''} ${i === index ? 'now' : ''}`} />
          ))}
          <span className="track-rocket" style={{ left: `calc(${(index / spec.count) * 100}% )` }}>
            🚀
          </span>
        </div>
        <span className="play-count">
          {index + 1}/{spec.count}
        </span>
      </div>

      <div className="play-body">
        {question?.type === 'number' && <NumberQuestionView key={index} q={question} onDone={onDone} />}
        {question?.type === 'choice' && <ChoiceQuestionView key={index} q={question} onDone={onDone} />}
        {question?.type === 'spell' && <SpellQuestionView key={index} q={question} onDone={onDone} />}
      </div>

      {confirmExit && (
        <div className="modal-backdrop">
          <div className="modal">
            <h2>Leave this level?</h2>
            <p className="muted">You'll lose your progress in this level.</p>
            <div className="modal-buttons">
              <button className="btn btn-primary btn-big" onClick={() => setConfirmExit(false)}>
                Keep playing
              </button>
              <button className="btn btn-ghost btn-big" onClick={onExit}>
                Leave
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
