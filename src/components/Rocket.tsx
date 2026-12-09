import { pilot, rocketColour } from '../data/shop';

interface Props {
  colour: string;
  pilotId: string;
  size?: number;
  flying?: boolean;
}

export function Rocket({ colour, pilotId, size = 120, flying = true }: Props) {
  const c = rocketColour(colour);
  return (
    <svg className={`rocket ${flying ? 'flying' : ''}`} width={size} height={size * 1.5} viewBox="0 0 100 150" aria-hidden>
      <g className="flame">
        <path d="M38 118 Q50 150 62 118 Z" fill="#ffb703" />
        <path d="M43 118 Q50 138 57 118 Z" fill="#fb5607" />
      </g>
      <path d="M30 95 L12 122 L34 114 Z" fill={c.trim} />
      <path d="M70 95 L88 122 L66 114 Z" fill={c.trim} />
      <path d="M50 4 C78 26 78 80 70 118 L30 118 C22 80 22 26 50 4 Z" fill={c.body} stroke="#1e1b4b" strokeWidth="3" />
      <path d="M50 4 C62 13 69 24 72 36 L28 36 C31 24 38 13 50 4 Z" fill={c.trim} />
      <rect x="30" y="104" width="40" height="8" rx="3" fill={c.trim} />
      <circle cx="50" cy="66" r="19" fill="#a5f3fc" stroke="#1e1b4b" strokeWidth="3" />
      <text x="50" y="76" fontSize="26" textAnchor="middle">
        {pilot(pilotId).emoji}
      </text>
    </svg>
  );
}
