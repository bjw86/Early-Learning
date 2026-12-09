interface Props {
  from: number;
  max: number;
  /** Where the frog lands once the answer is known. */
  to?: number;
}

const STEP = 34;
const PAD = 22;

export function NumberLine({ from, max, to }: Props) {
  const width = max * STEP + PAD * 2;
  const x = (n: number) => PAD + n * STEP;
  const frogAt = to ?? from;
  const labelEvery = max > 10 ? 2 : 1;
  return (
    <svg className="numberline" viewBox={`0 0 ${width} 92`} preserveAspectRatio="xMidYMid meet">
      <line x1={PAD - 8} y1={62} x2={width - PAD + 8} y2={62} stroke="#c7d2fe" strokeWidth={4} strokeLinecap="round" />
      {Array.from({ length: max + 1 }, (_, n) => (
        <g key={n}>
          <line x1={x(n)} y1={54} x2={x(n)} y2={70} stroke="#c7d2fe" strokeWidth={n % 5 === 0 ? 4 : 2} />
          {(n % labelEvery === 0 || n === from) && (
            <text x={x(n)} y={88} textAnchor="middle" fontSize={15} fill={n === from ? '#ffd166' : '#e0e7ff'} fontWeight={700}>
              {n}
            </text>
          )}
        </g>
      ))}
      {to !== undefined && to !== from && (
        <path
          className="jump-arc"
          d={`M ${x(from)} 50 Q ${(x(from) + x(to)) / 2} ${50 - Math.min(48, Math.abs(to - from) * 6 + 14)} ${x(to)} 50`}
          fill="none"
          stroke="#ffd166"
          strokeWidth={3}
          strokeDasharray="6 5"
        />
      )}
      <g className="frog" style={{ transform: `translateX(${x(frogAt)}px)` }}>
        <text y={48} textAnchor="middle" fontSize={26}>
          🐸
        </text>
      </g>
    </svg>
  );
}
