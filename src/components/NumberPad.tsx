import { sfx } from '../lib/sound';

interface Props {
  onDigit(d: string): void;
  onDelete(): void;
  onGo?: () => void;
  disabled?: boolean;
}

export function NumberPad({ onDigit, onDelete, onGo, disabled }: Props) {
  const press = (fn: () => void) => () => {
    if (disabled) return;
    sfx.tap();
    fn();
  };
  return (
    <div className={`numpad ${onGo ? '' : 'no-go'}`}>
      {['1', '2', '3', '4', '5', '6', '7', '8', '9'].map((d) => (
        <button key={d} className="key" onClick={press(() => onDigit(d))}>
          {d}
        </button>
      ))}
      <button className="key key-del" onClick={press(onDelete)} aria-label="Delete">
        ⌫
      </button>
      <button className="key" onClick={press(() => onDigit('0'))}>
        0
      </button>
      {onGo && (
        <button className="key key-go" onClick={press(onGo)} aria-label="Check">
          ✓
        </button>
      )}
    </div>
  );
}
