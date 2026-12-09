import { useState } from 'react';
import { BrickModel } from '../components/BrickModel';
import { MODELS } from '../data/models';
import { sfx, unlockAudio } from '../lib/sound';
import { unlockSpeech } from '../lib/speech';
import { update } from '../lib/store';

export function Welcome() {
  const [name, setName] = useState('');
  const go = () => {
    const clean = name.trim().slice(0, 20);
    if (!clean) return;
    unlockAudio();
    unlockSpeech();
    sfx.fanfare();
    update((d) => {
      d.name = clean;
    });
  };
  return (
    <div className="screen welcome">
      <BrickModel model={MODELS[0]} placed={MODELS[0].pieces.length} rocketColourId="red" pilotId="astronaut" width={220} />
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
