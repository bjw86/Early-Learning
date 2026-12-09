import { useMemo, useState } from 'react';
import { NumberPad } from '../components/NumberPad';
import { buildState } from '../data/models';
import { PLANETS, SCHOOL_PLANET_ID } from '../data/planets';
import { rnd } from '../lib/rng';
import { speak } from '../lib/speech';
import {
  DEFAULT_PROGRESS,
  planetStars,
  replaceProgress,
  streak,
  subjectStars,
  today,
  update,
  useProgress,
  type Progress,
} from '../lib/store';

export function Parents({ onExit }: { onExit(): void }) {
  const [unlocked, setUnlocked] = useState(false);
  return (
    <div className="screen parents">
      <button className="btn btn-ghost back" onClick={onExit}>
        ← Map
      </button>
      {unlocked ? <ParentArea /> : <PinGate onOpen={() => setUnlocked(true)} />}
    </div>
  );
}

// ---------- PIN ----------

function PinGate({ onOpen }: { onOpen(): void }) {
  const p = useProgress();
  const setting = !p.pin;
  const [pin, setPin] = useState('');
  const [first, setFirst] = useState('');
  const [error, setError] = useState('');
  const [forgot, setForgot] = useState(false);

  const enter = (d: string) => {
    const next = (pin + d).slice(0, 4);
    setPin(next);
    setError('');
    if (next.length < 4) return;
    if (setting) {
      if (!first) {
        setFirst(next);
        setPin('');
      } else if (next === first) {
        update((draft) => {
          draft.pin = next;
        });
        onOpen();
      } else {
        setFirst('');
        setPin('');
        setError("Those didn't match. Start again.");
      }
    } else if (next === p.pin) {
      onOpen();
    } else {
      setPin('');
      setError('Wrong PIN');
    }
  };

  if (forgot) return <ForgotPin onDone={() => setForgot(false)} />;

  return (
    <div className="pin-gate">
      <h1>🔐 Grown-ups only</h1>
      <p className="muted">{setting ? (first ? 'Type the same PIN again' : 'Choose a 4-digit PIN for the grown-up area') : 'Enter your PIN'}</p>
      <div className="pin-dots">
        {[0, 1, 2, 3].map((i) => (
          <span key={i} className={`pin-dot ${i < pin.length ? 'on' : ''}`} />
        ))}
      </div>
      {error && <p className="error">{error}</p>}
      <NumberPad onDigit={enter} onDelete={() => setPin((s) => s.slice(0, -1))} />
      {!setting && (
        <button className="btn btn-ghost" onClick={() => setForgot(true)}>
          Forgot PIN?
        </button>
      )}
    </div>
  );
}

function ForgotPin({ onDone }: { onDone(): void }) {
  // A sum hard enough for a grown-up but not a 6-year-old.
  const [a] = useState(() => rnd(23, 49));
  const [b] = useState(() => rnd(13, 29));
  const [answer, setAnswer] = useState('');
  const check = () => {
    if (Number(answer) === a * b) {
      update((d) => {
        d.pin = '';
      });
      onDone();
    } else setAnswer('');
  };
  return (
    <div className="pin-gate">
      <h1>Reset the PIN</h1>
      <p className="muted">Answer this to choose a new PIN:</p>
      <div className="sum">
        {a} × {b} = <span className="answer-box">{answer || ' '}</span>
      </div>
      <NumberPad onDigit={(d) => setAnswer((s) => (s + d).slice(0, 5))} onDelete={() => setAnswer((s) => s.slice(0, -1))} onGo={check} />
      <button className="btn btn-ghost" onClick={onDone}>
        Cancel
      </button>
    </div>
  );
}

// ---------- Parent area ----------

type Tab = 'progress' | 'school' | 'settings' | 'backup';

function ParentArea() {
  const [tab, setTab] = useState<Tab>('progress');
  const tabs: [Tab, string][] = [
    ['progress', '📈 Progress'],
    ['school', '🏫 School words'],
    ['settings', '⚙️ Settings'],
    ['backup', '💾 Backup'],
  ];
  return (
    <div className="parent-area">
      <h1>Grown-up area</h1>
      <div className="tabs">
        {tabs.map(([id, label]) => (
          <button key={id} className={`tab ${tab === id ? 'active' : ''}`} onClick={() => setTab(id)}>
            {label}
          </button>
        ))}
      </div>
      {tab === 'progress' && <ProgressTab />}
      {tab === 'school' && <SchoolTab />}
      {tab === 'settings' && <SettingsTab />}
      {tab === 'backup' && <BackupTab />}
    </div>
  );
}

function pct(a: number, b: number): string {
  return b ? `${Math.round((a / b) * 100)}%` : '–';
}

function ProgressTab() {
  const p = useProgress();
  const week = useMemo(() => {
    const totals = { maths: 0, mathsCorrect: 0, spelling: 0, spellingCorrect: 0, days: 0 };
    const d = new Date();
    for (let i = 0; i < 7; i++) {
      const rec = p.days[today(d)];
      if (rec) {
        totals.days++;
        totals.maths += rec.maths;
        totals.mathsCorrect += rec.mathsCorrect;
        totals.spelling += rec.spelling;
        totals.spellingCorrect += rec.spellingCorrect;
      }
      d.setDate(d.getDate() - 1);
    }
    return totals;
  }, [p.days]);

  const tricky = Object.entries(p.tricky).sort((a, b) => b[1].misses - a[1].misses);

  return (
    <div className="tab-body">
      <div className="stat-grid">
        <div className="stat">
          <span className="stat-value">{week.days}/7</span>
          <span className="stat-label">days played this week</span>
        </div>
        <div className="stat">
          <span className="stat-value">🔥 {streak(p)}</span>
          <span className="stat-label">days in a row</span>
        </div>
        <div className="stat">
          <span className="stat-value">{pct(week.mathsCorrect, week.maths)}</span>
          <span className="stat-label">maths right first time ({week.maths} questions this week)</span>
        </div>
        <div className="stat">
          <span className="stat-value">{pct(week.spellingCorrect, week.spelling)}</span>
          <span className="stat-label">spellings right first time ({week.spelling} words this week)</span>
        </div>
        <div className="stat">
          <span className="stat-value">⭐ {subjectStars(p, 'maths')}</span>
          <span className="stat-label">maths stars</span>
        </div>
        <div className="stat">
          <span className="stat-value">⭐ {subjectStars(p, 'spelling')}</span>
          <span className="stat-label">spelling stars</span>
        </div>
        <div className="stat">
          <span className="stat-value">🧱 {p.bricks}</span>
          <span className="stat-label">bricks earned · {buildState(p.built).finished.length} models built</span>
        </div>
      </div>

      <h2>Planets</h2>
      {PLANETS.map((pl) => {
        const stars = planetStars(p, pl);
        const max = pl.levels.length * 3;
        return (
          <div key={pl.id} className="bar-row">
            <span className="bar-label">{pl.name}</span>
            <span className="bar">
              <span className="bar-fill" style={{ width: `${(stars / max) * 100}%`, background: pl.colors[1] }} />
            </span>
            <span className="bar-value">
              {stars}/{max}
            </span>
          </div>
        );
      })}

      <h2>Tricky words ({tricky.length})</h2>
      <p className="muted">
        Words he got wrong. Each one leaves the list once it has been spelt right on 3 different days (he can practise them on the Tricky
        Asteroid).
      </p>
      {tricky.length === 0 ? (
        <p className="muted">None right now. 🎉</p>
      ) : (
        <table className="word-table">
          <thead>
            <tr>
              <th>Word</th>
              <th>Times wrong</th>
              <th>Days right</th>
            </tr>
          </thead>
          <tbody>
            {tricky.map(([w, t]) => (
              <tr key={w}>
                <td>
                  <button className="link" onClick={() => speak(w)}>
                    {w}
                  </button>
                </td>
                <td>{t.misses}</td>
                <td>{t.days.length}/3</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}

      <h2>Mastered words ({p.mastered.length})</h2>
      <div className="chips">
        {p.mastered.length === 0 ? <span className="muted">None yet.</span> : p.mastered.map((w) => <span key={w} className="chip">{w}</span>)}
      </div>
    </div>
  );
}

/** Tidies typed words: lower case unless capitalised (e.g. Monday), letters, apostrophes and [ ] only. */
export function cleanWords(text: string): string[] {
  const out: string[] = [];
  for (const raw of text.split(/[\n,;]+/)) {
    const w = raw.trim().replace(/[^A-Za-z'[\]-]/g, '');
    if (w.replace(/[[\]]/g, '').length < 1) continue;
    if (!out.includes(w)) out.push(w);
  }
  return out.slice(0, 60);
}

function SchoolTab() {
  const p = useProgress();
  const [text, setText] = useState(p.schoolWords.join('\n'));
  const [saved, setSaved] = useState(false);
  const words = cleanWords(text);

  const save = () => {
    update((d) => {
      d.schoolWords = words;
      // A new list means new levels, so old stars no longer apply.
      for (const key of Object.keys(d.levels)) if (key.startsWith(SCHOOL_PLANET_ID + ':')) delete d.levels[key];
    });
    setSaved(true);
  };

  return (
    <div className="tab-body">
      <p>
        Type this week's spellings from school, one per line. They become levels on the <strong>My School Words</strong> planet (6 words
        per level).
      </p>
      <p className="muted">
        Tip: put square brackets around the tricky part of a word, like <code>fr[ie]nd</code> or <code>s[ai]d</code>. That part is
        highlighted when he gets it wrong and used for "missing letters". Without brackets the app makes a guess.
      </p>
      <textarea
        className="words-input"
        rows={10}
        value={text}
        onChange={(e) => {
          setText(e.target.value);
          setSaved(false);
        }}
        placeholder={'fr[ie]nd\nsch[oo]l\nwh[ere]\nMonday'}
        autoCapitalize="none"
        autoCorrect="off"
        spellCheck={false}
      />
      <p className="muted">
        {words.length} word{words.length === 1 ? '' : 's'} → {Math.ceil(words.length / 6)} level{Math.ceil(words.length / 6) === 1 ? '' : 's'}
      </p>
      <div className="row">
        <button className="btn btn-primary" onClick={save}>
          Save words
        </button>
        {saved && <span className="ok">✓ Saved</span>}
      </div>
    </div>
  );
}

function SettingsTab() {
  const p = useProgress();
  const [confirmReset, setConfirmReset] = useState(false);
  return (
    <div className="tab-body settings">
      <label className="setting">
        <span>Explorer's name</span>
        <input
          value={p.name}
          onChange={(e) =>
            update((d) => {
              d.name = e.target.value.slice(0, 20);
            })
          }
        />
      </label>
      <label className="setting">
        <span>Sound effects</span>
        <input
          type="checkbox"
          checked={p.sound}
          onChange={(e) =>
            update((d) => {
              d.sound = e.target.checked;
            })
          }
        />
      </label>
      <label className="setting">
        <span>Speaking speed</span>
        <input
          type="range"
          min={0.6}
          max={1.1}
          step={0.05}
          value={p.speechRate}
          onChange={(e) =>
            update((d) => {
              d.speechRate = Number(e.target.value);
            })
          }
        />
        <button className="btn btn-secondary" onClick={() => speak(['friend', 'My best friend lives next door.', 'friend'])}>
          🔊 Test
        </button>
      </label>
      <label className="setting">
        <span>
          Unlock every level and planet
          <small>Lets him skip ahead if something is too easy.</small>
        </span>
        <input
          type="checkbox"
          checked={p.unlockAll}
          onChange={(e) =>
            update((d) => {
              d.unlockAll = e.target.checked;
            })
          }
        />
      </label>
      <div className="setting">
        <span>
          Rewards
          <small>For a good week, or real-life homework.</small>
        </span>
        <span className="row">
          <button
            className="btn btn-secondary"
            onClick={() =>
              update((d) => {
                d.coins += 20;
              })
            }
          >
            🎁 Give 20 coins
          </button>
          <button
            className="btn btn-secondary"
            onClick={() =>
              update((d) => {
                d.bricks += 5;
              })
            }
          >
            🧱 Give 5 bricks
          </button>
        </span>
      </div>
      <div className="setting">
        <span>PIN</span>
        <button
          className="btn btn-secondary"
          onClick={() =>
            update((d) => {
              d.pin = '';
            })
          }
        >
          Change PIN (next visit)
        </button>
      </div>
      <div className="setting danger">
        <span>
          Start again
          <small>Deletes all stars, coins and words on this device.</small>
        </span>
        {confirmReset ? (
          <span className="row">
            <button className="btn btn-danger" onClick={() => replaceProgress({ ...DEFAULT_PROGRESS })}>
              Yes, delete everything
            </button>
            <button className="btn btn-ghost" onClick={() => setConfirmReset(false)}>
              Cancel
            </button>
          </span>
        ) : (
          <button className="btn btn-ghost" onClick={() => setConfirmReset(true)}>
            Reset progress…
          </button>
        )}
      </div>
    </div>
  );
}

function BackupTab() {
  const p = useProgress();
  const code = useMemo(() => btoa(unescape(encodeURIComponent(JSON.stringify(p)))), [p]);
  const [input, setInput] = useState('');
  const [message, setMessage] = useState('');

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(code);
      setMessage('Copied. Paste it into a note or message to keep it safe.');
    } catch {
      setMessage('Could not copy automatically. Select the text and copy it.');
    }
  };

  const restore = () => {
    try {
      const data = JSON.parse(decodeURIComponent(escape(atob(input.trim())))) as Progress;
      if (data.version !== 1 || typeof data.levels !== 'object') throw new Error('bad');
      replaceProgress(data);
      setMessage('✓ Progress restored.');
      setInput('');
    } catch {
      setMessage("That code didn't work. Check it was copied in full.");
    }
  };

  return (
    <div className="tab-body">
      <p>
        Progress is saved on this device only. To move it to another iPad or iPhone, copy this code and paste it into the Backup tab
        on the other device.
      </p>
      <textarea className="words-input code" readOnly rows={4} value={code} onFocus={(e) => e.target.select()} />
      <button className="btn btn-secondary" onClick={copy}>
        📋 Copy backup code
      </button>
      <h2>Restore from a code</h2>
      <textarea className="words-input code" rows={4} value={input} onChange={(e) => setInput(e.target.value)} placeholder="Paste a backup code here" />
      <button className="btn btn-primary" onClick={restore} disabled={!input.trim()}>
        Restore
      </button>
      {message && <p className="ok">{message}</p>}
    </div>
  );
}
