import { useState } from 'react';
import { Rocket } from '../components/Rocket';
import { sfx, unlockAudio } from '../lib/sound';
import { speak, unlockSpeech } from '../lib/speech';
import { update } from '../lib/store';

export function Welcome() {
  const [name, setName] = useState('');
  const go = () => {
    const clean = name.trim().slice(0, 20);
    if (!clean) return;
    unlockAudio();
    unlockSpeech();
    sfx.fanfare();
    speak(`Welcome, Captain ${clean}! Let's explore the stars.`);
    update((d) => {
      d.name = clean;
    });
  };
  return (
    <div className="screen welcome">
      <Rocket colour="red" pilotId="astronaut" size={140} />
      <h1>Star Explorer</h1>
      <p className="muted">Maths and spelling adventures in space</p>
      <label className="name-label" htmlFor="name">
        What's your name, explorer?
      </label>
      <input
        id="name"
        className="name-input"
        value={name}
        autoComplete="off"
        autoCapitalize="words"
        onChange={(e) => setName(e.target.value)}
        onKeyDown={(e) => e.key === 'Enter' && go()}
        placeholder="Your name"
      />
      <button className="btn btn-primary btn-huge" onClick={go} disabled={!name.trim()}>
        🚀 Start exploring
      </button>
    </div>
  );
}
