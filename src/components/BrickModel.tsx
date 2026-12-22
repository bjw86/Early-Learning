import type { ReactNode } from 'react';
import type { BrickColour, BrickModelDef, Move, Piece } from '../data/models';
import { pilot, rocketColour } from '../data/shop';

// Draws brick models with a little depth: each piece has a front, a lighter
// top and a darker right side, with studs on top.

const U = 20; // one stud, in drawing units
const P = 8; // one plate (a brick is 3 plates)
const D = 7; // depth of the top and side faces
const STUD = 4; // stud height
const PAD = 2;

const FIXED: Record<Exclude<BrickColour, 'main' | 'body'>, string> = {
  grey: '#a0a5a9',
  dark: '#5f6368',
  black: '#2b2b2b',
  yellow: '#f2cd37',
  gold: '#e0a93b',
  moon: '#c9cbce',
  orange: '#fe8a18',
  trans: '#8fd8ff',
  green: '#4b9f4a',
  blue: '#1e5aa8',
};

function shade(hex: string, amount: number): string {
  const n = parseInt(hex.slice(1), 16);
  const target = amount > 0 ? 255 : 0;
  const a = Math.abs(amount);
  const mix = (c: number) => Math.round(c + (target - c) * a);
  const r = mix((n >> 16) & 255);
  const g = mix((n >> 8) & 255);
  const b = mix(n & 255);
  return `#${((1 << 24) | (r << 16) | (g << 8) | b).toString(16).slice(1)}`;
}

export function colourOf(c: BrickColour, rocketColourId: string): string {
  if (c === 'main') return rocketColour(rocketColourId).trim;
  if (c === 'body') return rocketColour(rocketColourId).body;
  return FIXED[c];
}

interface Geo {
  height: number;
}

function drawPiece(piece: Piece, fill: string, geo: Geo, ghost: boolean, pilotEmoji: string): ReactNode {
  const L = PAD + piece.x * U;
  const R = PAD + (piece.x + piece.w) * U;
  const ys = (y: number) => PAD + D + STUD + (geo.height - y) * P;
  const B = ys(piece.y);
  const T = ys(piece.y + piece.h);

  const front = ghost ? 'none' : fill;
  const top = ghost ? 'none' : shade(fill, 0.35);
  const side = ghost ? 'none' : shade(fill, -0.28);
  const edge = ghost ? 'rgba(255,255,255,0.3)' : shade(fill, -0.5);
  const line = { stroke: edge, strokeWidth: ghost ? 1.2 : 0.8, strokeLinejoin: 'round' as const, strokeDasharray: ghost ? '3 3' : undefined };
  const poly = (pts: number[][], f: string) => <polygon points={pts.map((pt) => pt.join(',')).join(' ')} fill={f} {...line} />;

  const studs = (left: number, right: number, topY: number) => {
    if (ghost) return null;
    const count = Math.round((right - left) / U);
    return Array.from({ length: count }, (_, i) => {
      const cx = left + (i + 0.5) * U + D / 2;
      const cy = topY - D / 2;
      return (
        <g key={i}>
          <rect x={cx - 5.5} y={cy - STUD} width={11} height={STUD} fill={side} />
          <ellipse cx={cx} cy={cy - STUD} rx={5.5} ry={2.2} fill={top} stroke={edge} strokeWidth={0.6} />
        </g>
      );
    });
  };

  const box = (withStuds: boolean) => (
    <>
      {poly([[L, T], [R, T], [R, B], [L, B]], front)}
      {poly([[L, T], [L + D, T - D], [R + D, T - D], [R, T]], top)}
      {poly([[R, T], [R + D, T - D], [R + D, B - D], [R, B]], side)}
      {withStuds && studs(L, R, T)}
    </>
  );

  switch (piece.kind) {
    case 'brick':
    case 'plate':
      return box(true);
    case 'tile':
      return box(false);
    case 'window': {
      const inset = 4;
      return (
        <>
          {box(true)}
          {!ghost && (
            <>
              <rect x={L + inset} y={T + inset} width={R - L - inset * 2} height={B - T - inset * 2} rx={5} fill={FIXED.trans} stroke={edge} strokeWidth={0.8} />
              <rect x={L + inset + 3} y={T + inset + 2} width={6} height={B - T - inset * 2 - 6} rx={3} fill="#ffffff" opacity={0.45} />
              {piece.pilot && (
                <text x={(L + R) / 2} y={B - inset - 3} fontSize={(B - T) * 0.62} textAnchor="middle">
                  {pilotEmoji}
                </text>
              )}
            </>
          )}
        </>
      );
    }
    case 'slopeUp':
      return (
        <>
          {poly([[L, B], [R, B], [R, T], [L, B - P]], front)}
          {poly([[L, B - P], [R, T], [R + D, T - D], [L + D, B - P - D]], top)}
          {poly([[R, T], [R + D, T - D], [R + D, B - D], [R, B]], side)}
        </>
      );
    case 'slopeDown':
      return (
        <>
          {poly([[L, B], [R, B], [R, B - P], [L, T]], front)}
          {poly([[L, T], [R, B - P], [R + D, B - P - D], [L + D, T - D]], top)}
          {poly([[R, B - P], [R + D, B - P - D], [R + D, B - D], [R, B]], side)}
        </>
      );
    case 'underL':
      return (
        <>
          {poly([[L, T], [R, T], [R, B], [L, T + P]], front)}
          {poly([[L, T], [L + D, T - D], [R + D, T - D], [R, T]], top)}
          {poly([[R, T], [R + D, T - D], [R + D, B - D], [R, B]], side)}
          {studs(L, R, T)}
        </>
      );
    case 'underR':
      return (
        <>
          {poly([[L, T], [R, T], [R, T + P], [L, B]], front)}
          {poly([[L, T], [L + D, T - D], [R + D, T - D], [R, T]], top)}
          {poly([[L, B], [R, T + P], [R + D, T + P - D], [L + D, B - D]], side)}
          {poly([[R, T], [R + D, T - D], [R + D, T + P - D], [R, T + P]], side)}
          {studs(L, R, T)}
        </>
      );
    case 'dome': {
      const cx = (L + R) / 2 + D / 2;
      const base = B - D / 2;
      const rx = (R - L) / 2;
      const ry = base - T;
      return (
        <>
          {!ghost && piece.pilot && (
            <text x={cx} y={base - 4} fontSize={ry * 0.72} textAnchor="middle">
              {pilotEmoji}
            </text>
          )}
          <path d={`M ${cx - rx} ${base} A ${rx} ${ry} 0 0 1 ${cx + rx} ${base} Z`} fill={front} fillOpacity={0.45} {...line} />
          {!ghost && (
            <path d={`M ${cx - rx * 0.72} ${base - ry * 0.3} Q ${cx - rx * 0.6} ${base - ry * 0.72} ${cx - rx * 0.25} ${base - ry * 0.85}`} fill="none" stroke="#fff" strokeWidth={4} strokeLinecap="round" opacity={0.6} />
          )}
        </>
      );
    }
    case 'panel': {
      const cols = Math.max(1, Math.round((R - L) / U));
      const rows = Math.max(1, Math.round((B - T) / 16));
      return (
        <>
          {box(false)}
          {!ghost && (
            <g stroke="#9cc4f5" strokeWidth={1} opacity={0.8}>
              {Array.from({ length: cols - 1 }, (_, i) => (
                <line key={`c${i}`} x1={L + ((i + 1) * (R - L)) / cols} x2={L + ((i + 1) * (R - L)) / cols} y1={T} y2={B} />
              ))}
              {Array.from({ length: rows - 1 }, (_, i) => (
                <line key={`r${i}`} x1={L} x2={R} y1={T + ((i + 1) * (B - T)) / rows} y2={T + ((i + 1) * (B - T)) / rows} />
              ))}
            </g>
          )}
        </>
      );
    }
    case 'wheel': {
      const cx = (L + R) / 2;
      const cy = (T + B) / 2;
      const r = Math.min(R - L, B - T) / 2;
      return (
        <>
          <circle cx={cx + D / 2} cy={cy - D / 2} r={r} fill={side} {...line} />
          <g className="wheel">
            <circle cx={cx} cy={cy} r={r} fill={front} {...line} />
            {!ghost && (
              <>
                <circle cx={cx} cy={cy} r={r * 0.56} fill={FIXED.moon} stroke={edge} strokeWidth={0.8} />
                {[0, 60, 120].map((a) => (
                  <line key={a} x1={cx - r * 0.5} x2={cx + r * 0.5} y1={cy} y2={cy} stroke={FIXED.dark} strokeWidth={3} transform={`rotate(${a} ${cx} ${cy})`} />
                ))}
                <circle cx={cx} cy={cy} r={r * 0.15} fill={FIXED.yellow} />
              </>
            )}
          </g>
        </>
      );
    }
    case 'eye': {
      const cx = (L + R) / 2;
      const cy = (T + B) / 2;
      return (
        <>
          {box(true)}
          {!ghost && (
            <>
              <circle cx={cx} cy={cy} r={8.5} fill="#fff" stroke={edge} strokeWidth={0.8} />
              <circle cx={cx + 1.5} cy={cy} r={4.5} fill="#1b1b1b" />
              <circle cx={cx + 3} cy={cy - 1.8} r={1.5} fill="#fff" />
            </>
          )}
        </>
      );
    }
    case 'nozzle':
    case 'cone': {
      const inset = (R - L) * (piece.kind === 'cone' ? 0.36 : 0.2);
      return (
        <>
          {poly([[L, B], [R, B], [R - inset, T], [L + inset, T]], front)}
          {poly([[L + inset, T], [R - inset, T], [R - inset + D, T - D], [L + inset + D, T - D]], top)}
          {poly([[R, B], [R - inset, T], [R - inset + D, T - D], [R + D, B - D]], side)}
        </>
      );
    }
    case 'antenna': {
      const cx = (L + R) / 2 + D / 2;
      return (
        <>
          <rect x={cx - 1.6} y={T + 5} width={3.2} height={B - T - 5 - D / 2} fill={ghost ? 'none' : FIXED.dark} {...line} />
          <circle cx={cx} cy={T + 5} r={5} fill={front} {...line} />
        </>
      );
    }
    case 'flag': {
      const poleX = L + 3;
      return (
        <>
          <rect x={poleX} y={T} width={3} height={B - T} fill={ghost ? 'none' : FIXED.grey} {...line} />
          <path
            d={`M ${poleX + 3} ${T + 2} Q ${poleX + 18} ${T - 3} ${R} ${T + 4} L ${R} ${T + 22} Q ${poleX + 18} ${T + 15} ${poleX + 3} ${T + 22} Z`}
            fill={front}
            {...line}
          />
          {!ghost && (
            <text x={(poleX + R) / 2 + 2} y={T + 17} fontSize={11} textAnchor="middle" fill="#fff">
              ★
            </text>
          )}
        </>
      );
    }
  }
}

function drawFlame(piece: Piece, geo: Geo): ReactNode {
  const L = PAD + piece.x * U;
  const R = PAD + (piece.x + piece.w) * U;
  const B = PAD + D + STUD + (geo.height - piece.y) * P;
  const mid = (L + R) / 2;
  return (
    <g className="flame-piece">
      <path d={`M ${L + 3} ${B} Q ${mid} ${B + 70} ${R - 3} ${B} Z`} fill="#ffb703" opacity={0.9} />
      <path d={`M ${L + 8} ${B} Q ${mid} ${B + 40} ${R - 8} ${B} Z`} fill="#fff3b0" />
    </g>
  );
}

interface Props {
  model: BrickModelDef;
  /** How many pieces (in build order) are in place. */
  placed: number;
  rocketColourId: string;
  pilotId: string;
  width: number;
  /** Show the pieces still to come as dotted outlines. */
  ghost?: boolean;
  /** Index of the piece that has just been added, so it can drop in. */
  dropIndex?: number;
  /** What the model is doing right now. "land" brings a launched rocket back. */
  moving?: Move | 'land';
}

/** Width divided by height, for fitting a model into a space. */
export function modelAspect(model: BrickModelDef): number {
  return (model.width * U + D + PAD * 2) / (model.height * P + D + STUD + PAD * 2);
}

export function BrickModel({ model, placed, rocketColourId, pilotId, width, ghost, dropIndex, moving }: Props) {
  const vbW = model.width * U + D + PAD * 2;
  const vbH = model.height * P + D + STUD + PAD * 2;
  const geo: Geo = { height: model.height };
  const emoji = pilot(pilotId).emoji;

  const indexed = model.pieces.map((piece, i) => ({ piece, i }));
  // Pieces side by side are drawn left to right (so each covers its neighbour's
  // side face); otherwise lower pieces are drawn first.
  const order = ({ piece: a }: { piece: Piece }, { piece: b }: { piece: Piece }) => {
    // Wheels go on the outside, over everything else.
    if ((a.kind === 'wheel') !== (b.kind === 'wheel')) return a.kind === 'wheel' ? 1 : -1;
    const sideBySide = a.y < b.y + b.h && b.y < a.y + a.h;
    return sideBySide ? a.x - b.x : a.y - b.y;
  };
  // Draw the base first, then the vehicle, then anything standing beside it.
  const base = indexed.filter(({ piece }) => piece.ground && piece.y === 0);
  const vehicle = indexed.filter(({ piece }) => !piece.ground).sort(order);
  const beside = indexed.filter(({ piece }) => piece.ground && piece.y > 0).sort(order);

  const render = (list: typeof indexed) =>
    list.map(({ piece, i }) =>
      i < placed ? (
        <g key={i} className={i === dropIndex ? 'brick-drop' : undefined}>
          {drawPiece(piece, colourOf(piece.colour, rocketColourId), geo, false, emoji)}
        </g>
      ) : null
    );

  const flames = moving === 'launch' || moving === 'land' || moving === 'hover';

  return (
    <svg className="brick-model" width={width} height={(width * vbH) / vbW} viewBox={`0 0 ${vbW} ${vbH}`} style={{ overflow: 'visible' }} aria-hidden>
      {ghost && (
        <g>
          {indexed
            .filter(({ i }) => i >= placed)
            .map(({ piece, i }) => (
              <g key={i}>{drawPiece(piece, '#ffffff', geo, true, emoji)}</g>
            ))}
        </g>
      )}
      {render(base)}
      <g className={moving ? `vehicle move-${moving}` : 'vehicle'}>
        {flames && vehicle.filter(({ piece }) => piece.kind === 'nozzle').map(({ piece, i }) => <g key={`f${i}`}>{drawFlame(piece, geo)}</g>)}
        {render(vehicle)}
      </g>
      {render(beside)}
    </svg>
  );
}

/** One piece on its own, for the "next piece" box. */
export function PiecePreview({ piece, rocketColourId, pilotId, size }: { piece: Piece; rocketColourId: string; pilotId: string; size: number }) {
  const w = Math.max(1, piece.w);
  const model: BrickModelDef = {
    id: 'preview',
    name: '',
    move: 'float',
    width: w + 0.4,
    height: Math.max(3, piece.h) + 0.5,
    pieces: [{ ...piece, x: 0.2 + (w - piece.w) / 2, y: 0.25, ground: false }],
  };
  const scale = Math.min(size / (model.width * U), size / (model.height * P));
  return <BrickModel model={model} placed={1} rocketColourId={rocketColourId} pilotId={pilotId} width={model.width * U * scale} />;
}
