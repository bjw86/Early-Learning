import { useState, type ReactNode } from 'react';
import { Rocket } from '../components/Rocket';
import { PILOTS, ROCKET_COLOURS } from '../data/shop';
import { confetti } from '../lib/confetti';
import { sfx } from '../lib/sound';
import { update, useProgress } from '../lib/store';

interface Item {
  id: string;
  name: string;
  cost: number;
  kind: 'colour' | 'pilot';
}

export function Hangar({ onExit }: { onExit(): void }) {
  const p = useProgress();
  const [message, setMessage] = useState('');

  const choose = (item: Item) => {
    const owned = p.owned.includes(item.id);
    if (!owned) {
      if (p.coins < item.cost) {
        sfx.wrong();
        setMessage(`You need ${item.cost - p.coins} more coins for ${item.name}. Play some levels to earn them!`);
        return;
      }
      sfx.coin();
      confetti(80);
      setMessage(`You bought ${item.name}! 🎉`);
    } else {
      sfx.tap();
      setMessage('');
    }
    update((d) => {
      if (!owned) {
        d.coins -= item.cost;
        d.owned.push(item.id);
      }
      if (item.kind === 'colour') d.rocketColor = item.id;
      else d.pilot = item.id;
    });
  };

  const card = (item: Item, swatch: ReactNode, selected: boolean) => {
    const owned = p.owned.includes(item.id);
    return (
      <button key={item.id} className={`shop-item ${selected ? 'selected' : ''} ${!owned && p.coins < item.cost ? 'too-dear' : ''}`} onClick={() => choose(item)}>
        {swatch}
        <span className="shop-name">{item.name}</span>
        <span className="shop-price">{selected ? '✓ Using' : owned ? 'Use' : `🪙 ${item.cost}`}</span>
      </button>
    );
  };

  return (
    <div className="screen hangar">
      <div className="hangar-top">
        <button className="btn btn-ghost back" onClick={onExit}>
          ← Map
        </button>
        <span className="counter">🪙 {p.coins}</span>
      </div>
      <h1>🚀 Rocket Hangar</h1>
      <div className="hangar-preview">
        <Rocket colour={p.rocketColor} pilotId={p.pilot} size={130} />
      </div>
      {message && <p className="shop-message">{message}</p>}

      <h2>Rocket colours</h2>
      <div className="shop-grid">
        {ROCKET_COLOURS.map((c) =>
          card(
            { ...c, kind: 'colour' },
            <span className="swatch" style={{ background: `linear-gradient(135deg, ${c.body} 50%, ${c.trim} 50%)` }} />,
            p.rocketColor === c.id
          )
        )}
      </div>

      <h2>Pilots</h2>
      <div className="shop-grid">
        {PILOTS.map((pl) => card({ ...pl, kind: 'pilot' }, <span className="swatch swatch-emoji">{pl.emoji}</span>, p.pilot === pl.id))}
      </div>
    </div>
  );
}
