// Brick models he builds one piece at a time, like an instruction booklet.
//
// Positions are on a brick grid: x and w are in studs (left to right), y and h
// are in plates (bottom to top). A normal brick is 3 plates tall, a plate is 1.
// Pieces are listed in build order.

export type PieceKind =
  | 'brick'
  | 'plate'
  | 'tile' // flat, no studs
  | 'slopeUp' // rises to the right, like ◢
  | 'slopeDown' // rises to the left, like ◣
  | 'nozzle' // engine bell, wider at the bottom
  | 'cone'
  | 'window'
  | 'antenna'
  | 'flag';

/** Colour names. "main" and "body" follow the colours he picks in the Workshop. */
export type BrickColour = 'main' | 'body' | 'grey' | 'dark' | 'black' | 'yellow' | 'gold' | 'moon' | 'orange' | 'trans';

export interface Piece {
  kind: PieceKind;
  x: number;
  y: number;
  w: number;
  h: number;
  colour: BrickColour;
  /** Stays on the ground when the model blasts off (launch pads, towers). */
  ground?: boolean;
  /** The window the pilot sits in. */
  pilot?: boolean;
}

export interface BrickModelDef {
  id: string;
  name: string;
  /** Width in studs and height in plates, for drawing. */
  width: number;
  height: number;
  pieces: Piece[];
}

const p = (kind: PieceKind, x: number, y: number, w: number, h: number, colour: BrickColour, extra: Partial<Piece> = {}): Piece => ({
  kind,
  x,
  y,
  w,
  h,
  colour,
  ...extra,
});

const ground = { ground: true };

export const MODELS: BrickModelDef[] = [
  {
    id: 'star-rocket',
    name: 'Star Rocket',
    width: 12,
    height: 25,
    pieces: [
      p('plate', 0, 0, 12, 1, 'grey', ground),
      p('nozzle', 4, 1, 2, 3, 'dark'),
      p('nozzle', 6, 1, 2, 3, 'dark'),
      p('brick', 4, 4, 4, 3, 'body'),
      p('slopeUp', 2, 4, 2, 3, 'main'),
      p('slopeDown', 8, 4, 2, 3, 'main'),
      p('brick', 4, 7, 4, 3, 'body'),
      p('slopeUp', 3, 7, 1, 3, 'main'),
      p('slopeDown', 8, 7, 1, 3, 'main'),
      p('plate', 4, 10, 4, 1, 'main'),
      p('brick', 4, 11, 1, 3, 'body'),
      p('brick', 7, 11, 1, 3, 'body'),
      p('brick', 4, 14, 1, 3, 'body'),
      p('brick', 7, 14, 1, 3, 'body'),
      p('window', 5, 11, 2, 6, 'body', { pilot: true }),
      p('plate', 4, 17, 4, 1, 'main'),
      p('slopeUp', 4, 18, 2, 3, 'main'),
      p('slopeDown', 6, 18, 2, 3, 'main'),
      p('antenna', 5.75, 21, 0.5, 4, 'main'),
      p('brick', 10, 1, 1, 3, 'grey', ground),
      p('brick', 10, 4, 1, 3, 'grey', ground),
      p('brick', 10, 7, 1, 3, 'grey', ground),
      p('brick', 10, 10, 1, 3, 'grey', ground),
      p('plate', 8, 13, 3, 1, 'yellow', ground),
      p('cone', 10, 14, 1, 3, 'yellow', ground),
    ],
  },
  {
    id: 'moon-lander',
    name: 'Moon Lander',
    width: 13,
    height: 24,
    pieces: [
      p('plate', 0, 0, 12, 1, 'moon', ground),
      p('plate', 1, 1, 2, 1, 'dark'),
      p('plate', 9, 1, 2, 1, 'dark'),
      p('brick', 2, 2, 1, 3, 'grey'),
      p('brick', 9, 2, 1, 3, 'grey'),
      p('brick', 2, 5, 1, 3, 'grey'),
      p('brick', 9, 5, 1, 3, 'grey'),
      p('nozzle', 5, 5, 2, 3, 'dark'),
      p('plate', 2, 8, 8, 1, 'main'),
      p('brick', 3, 9, 2, 3, 'gold'),
      p('brick', 7, 9, 2, 3, 'gold'),
      p('plate', 2, 10, 1, 1, 'dark'),
      p('plate', 9, 10, 1, 1, 'dark'),
      p('brick', 3, 12, 2, 3, 'gold'),
      p('brick', 7, 12, 2, 3, 'gold'),
      p('window', 5, 9, 2, 6, 'gold', { pilot: true }),
      p('plate', 3, 15, 6, 1, 'main'),
      p('slopeUp', 3, 16, 2, 3, 'body'),
      p('brick', 5, 16, 2, 3, 'body'),
      p('slopeDown', 7, 16, 2, 3, 'body'),
      p('plate', 5, 19, 2, 1, 'dark'),
      p('antenna', 5.75, 20, 0.5, 4, 'main'),
      p('flag', 11, 1, 2, 8, 'main', ground),
    ],
  },
  {
    id: 'mega-rocket',
    name: 'Mega Rocket',
    width: 14,
    height: 34,
    pieces: [
      p('plate', 0, 0, 14, 1, 'dark', ground),
      p('nozzle', 6, 1, 2, 3, 'dark'),
      p('nozzle', 2, 1, 2, 3, 'dark'),
      p('nozzle', 10, 1, 2, 3, 'dark'),
      p('brick', 5, 4, 4, 3, 'body'),
      p('brick', 2, 4, 2, 3, 'grey'),
      p('brick', 10, 4, 2, 3, 'grey'),
      p('brick', 5, 7, 4, 3, 'main'),
      p('brick', 2, 7, 2, 3, 'grey'),
      p('brick', 10, 7, 2, 3, 'grey'),
      p('plate', 4, 9, 1, 1, 'dark'),
      p('plate', 9, 9, 1, 1, 'dark'),
      p('brick', 5, 10, 4, 3, 'body'),
      p('brick', 2, 10, 2, 3, 'grey'),
      p('brick', 10, 10, 2, 3, 'grey'),
      p('cone', 2, 13, 2, 3, 'main'),
      p('cone', 10, 13, 2, 3, 'main'),
      p('brick', 5, 13, 1, 3, 'body'),
      p('brick', 8, 13, 1, 3, 'body'),
      p('brick', 5, 16, 1, 3, 'body'),
      p('brick', 8, 16, 1, 3, 'body'),
      p('window', 6, 13, 2, 6, 'body', { pilot: true }),
      p('plate', 5, 19, 4, 1, 'main'),
      p('brick', 5, 20, 4, 3, 'body'),
      p('brick', 5, 23, 1, 3, 'body'),
      p('window', 6, 23, 2, 3, 'body'),
      p('brick', 8, 23, 1, 3, 'body'),
      p('plate', 5, 26, 4, 1, 'main'),
      p('slopeUp', 5, 27, 2, 3, 'main'),
      p('slopeDown', 7, 27, 2, 3, 'main'),
      p('antenna', 6.75, 30, 0.5, 4, 'main'),
    ],
  },
];

export const TOTAL_PIECES = MODELS.reduce((n, m) => n + m.pieces.length, 0);

export interface BuildState {
  /** Models already finished. */
  finished: BrickModelDef[];
  /** The model being built, or null when every model is finished. */
  current: BrickModelDef | null;
  /** How many pieces of the current model are in place. */
  placed: number;
}

/** Works out where he is from the total number of pieces he has placed. */
export function buildState(built: number): BuildState {
  let left = built;
  const finished: BrickModelDef[] = [];
  for (const m of MODELS) {
    if (left < m.pieces.length) return { finished, current: m, placed: left };
    left -= m.pieces.length;
    finished.push(m);
  }
  return { finished, current: null, placed: 0 };
}
