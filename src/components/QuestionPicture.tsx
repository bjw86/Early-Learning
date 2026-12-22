import type { Picture } from '../game/types';

// Pictures for maths questions: coins, clocks and equal groups.

const COIN: Record<number, { size: number; face: string; rim: string; sides?: number }> = {
  1: { size: 54, face: '#d08a4e', rim: '#8f5426' },
  2: { size: 68, face: '#d08a4e', rim: '#8f5426' },
  5: { size: 50, face: '#d5d9de', rim: '#8b939c' },
  10: { size: 64, face: '#d5d9de', rim: '#8b939c' },
  20: { size: 58, face: '#d5d9de', rim: '#8b939c', sides: 7 },
  50: { size: 72, face: '#d5d9de', rim: '#8b939c', sides: 7 },
  100: { size: 64, face: '#d5d9de', rim: '#d9a92e' },
};

function Coin({ value }: { value: number }) {
  const c = COIN[value];
  const label = value === 100 ? '£1' : `${value}p`;
  const points = (r: number) =>
    Array.from({ length: c.sides ?? 0 }, (_, i) => {
      const a = (i / c.sides!) * Math.PI * 2 - Math.PI / 2;
      return `${50 + r * Math.cos(a)},${50 + r * Math.sin(a)}`;
    }).join(' ');
  return (
    <svg width={c.size} height={c.size} viewBox="0 0 100 100" role="img" aria-label={label}>
      {c.sides ? (
        <polygon points={points(44)} fill={c.face} stroke={c.rim} strokeWidth={8} strokeLinejoin="round" />
      ) : (
        <circle cx={50} cy={50} r={44} fill={c.face} stroke={c.rim} strokeWidth={value === 100 ? 14 : 8} />
      )}
      <text x={50} y={52} fontSize={36} fontWeight={700} textAnchor="middle" dominantBaseline="central" fill="#2b2b2b">
        {label}
      </text>
    </svg>
  );
}

function Clock({ hour, minute }: { hour: number; minute: number }) {
  const hand = (turns: number, length: number) => {
    const a = turns * Math.PI * 2 - Math.PI / 2;
    return { x2: 100 + length * Math.cos(a), y2: 100 + length * Math.sin(a) };
  };
  return (
    <svg className="clock" viewBox="0 0 200 200" role="img" aria-label="Clock">
      <circle cx={100} cy={100} r={94} fill="#fffdf5" stroke="#ffd166" strokeWidth={9} />
      {Array.from({ length: 60 }, (_, i) => {
        const a = (i / 60) * Math.PI * 2;
        const r = i % 5 ? 84 : 80;
        return (
          <line
            key={i}
            x1={100 + r * Math.cos(a)}
            y1={100 + r * Math.sin(a)}
            x2={100 + 88 * Math.cos(a)}
            y2={100 + 88 * Math.sin(a)}
            stroke="#6b6490"
            strokeWidth={i % 5 ? 1 : 3}
          />
        );
      })}
      {Array.from({ length: 12 }, (_, i) => {
        const a = ((i + 1) / 12) * Math.PI * 2 - Math.PI / 2;
        return (
          <text key={i} x={100 + 67 * Math.cos(a)} y={101 + 67 * Math.sin(a)} fontSize={20} fontWeight={700} textAnchor="middle" dominantBaseline="central" fill="#241b63">
            {i + 1}
          </text>
        );
      })}
      <line x1={100} y1={100} {...hand((hour + minute / 60) / 12, 34)} stroke="#e11d48" strokeWidth={9} strokeLinecap="round" />
      <line x1={100} y1={100} {...hand(minute / 60, 54)} stroke="#2154e8" strokeWidth={5} strokeLinecap="round" />
      <circle cx={100} cy={100} r={7} fill="#241b63" />
    </svg>
  );
}

export function QuestionPicture({ picture }: { picture: Picture }) {
  switch (picture.kind) {
    case 'coins':
      return (
        <div className="picture coins">
          {picture.coins.map((c, i) => (
            <Coin key={i} value={c} />
          ))}
        </div>
      );
    case 'clock':
      return (
        <div className="picture">
          <Clock hour={picture.hour} minute={picture.minute} />
        </div>
      );
    case 'groups':
      return (
        <div className="picture groups">
          {Array.from({ length: picture.groups }, (_, g) => (
            <span key={g} className="group">
              {Array.from({ length: picture.size }, (_, i) => (
                <span key={i}>{picture.emoji}</span>
              ))}
            </span>
          ))}
        </div>
      );
  }
}
