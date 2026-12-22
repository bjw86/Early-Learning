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
  | 'flag'
  | 'underL' // upside-down slope on the left side, like ◥
  | 'underR' // upside-down slope on the right side, like ◤
  | 'dome' // see-through bubble the pilot can sit under
  | 'panel' // solar panel
  | 'wheel'
  | 'eye';

/** Colour names. "main" and "body" follow the colours he picks in the Workshop. */
export type BrickColour = 'main' | 'body' | 'grey' | 'dark' | 'black' | 'yellow' | 'gold' | 'moon' | 'orange' | 'trans' | 'green' | 'blue';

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

/** What a finished model does when he presses its button. */
export type Move = 'launch' | 'hover' | 'drive' | 'dance' | 'float';

export const MOVE_LABEL: Record<Move, string> = {
  launch: '🚀 Blast off!',
  hover: '🛸 Zoom about!',
  drive: '🏁 Drive!',
  dance: '🕺 Dance!',
  float: '🛰️ Float in space!',
};

export interface BrickModelDef {
  id: string;
  name: string;
  move: Move;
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

// Progress is saved as one running total of pieces placed, so always add new
// models at the END and never change how many pieces an existing model has.
export const MODELS: BrickModelDef[] = [
  {
    id: 'star-rocket',
    name: 'Star Rocket',
    move: 'launch',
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
    move: 'launch',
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
    move: 'launch',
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
  {
    id: 'ufo',
    name: 'Flying Saucer',
    move: 'hover',
    width: 14,
    height: 25,
    pieces: [
      p('plate', 0, 0, 14, 1, 'moon', ground),
      p('plate', 2, 1, 2, 1, 'dark'),
      p('plate', 10, 1, 2, 1, 'dark'),
      p('brick', 3, 2, 1, 3, 'grey'),
      p('brick', 10, 2, 1, 3, 'grey'),
      p('nozzle', 6, 2, 2, 3, 'dark'),
      p('underL', 3, 5, 2, 3, 'green'),
      p('brick', 5, 5, 4, 3, 'green'),
      p('underR', 9, 5, 2, 3, 'green'),
      p('plate', 1, 8, 6, 1, 'main'),
      p('plate', 7, 8, 6, 1, 'main'),
      p('slopeUp', 1, 9, 2, 3, 'body'),
      p('brick', 3, 9, 2, 3, 'yellow'),
      p('brick', 5, 9, 1, 3, 'body'),
      p('brick', 6, 9, 2, 3, 'yellow'),
      p('brick', 8, 9, 1, 3, 'body'),
      p('brick', 9, 9, 2, 3, 'yellow'),
      p('slopeDown', 11, 9, 2, 3, 'body'),
      p('plate', 3, 12, 8, 1, 'main'),
      p('dome', 4, 13, 6, 8, 'trans', { pilot: true }),
      p('antenna', 6.75, 20, 0.5, 4, 'green'),
    ],
  },
  {
    id: 'moon-rover',
    name: 'Moon Rover',
    move: 'drive',
    width: 16,
    height: 21,
    pieces: [
      p('plate', 0, 0, 16, 1, 'moon', ground),
      p('plate', 1, 5, 7, 1, 'dark'),
      p('plate', 8, 5, 7, 1, 'dark'),
      p('brick', 1, 6, 4, 3, 'main'),
      p('brick', 5, 6, 6, 3, 'body'),
      p('brick', 11, 6, 4, 3, 'main'),
      p('wheel', 1, 1, 3, 7, 'black'),
      p('wheel', 6.5, 1, 3, 7, 'black'),
      p('wheel', 12, 1, 3, 7, 'black'),
      p('plate', 1, 9, 7, 1, 'grey'),
      p('plate', 8, 9, 7, 1, 'grey'),
      p('brick', 1, 10, 2, 3, 'yellow'),
      p('plate', 1, 13, 2, 1, 'dark'),
      p('antenna', 1.75, 14, 0.5, 6, 'main'),
      p('brick', 4, 10, 1, 3, 'main'),
      p('brick', 4, 13, 1, 3, 'main'),
      p('window', 5, 10, 3, 6, 'body', { pilot: true }),
      p('slopeDown', 8, 10, 2, 6, 'trans'),
      p('plate', 4, 16, 4, 1, 'main'),
      p('brick', 11, 10, 2, 3, 'grey'),
      p('panel', 10, 13, 5, 4, 'blue'),
      p('tile', 14, 10, 1, 1, 'yellow'),
    ],
  },
  {
    id: 'robo',
    name: 'Robo Explorer',
    move: 'dance',
    width: 12,
    height: 31,
    pieces: [
      p('plate', 1, 0, 10, 1, 'dark', ground),
      p('brick', 2, 1, 3, 3, 'main'),
      p('brick', 7, 1, 3, 3, 'main'),
      p('brick', 3, 4, 1, 3, 'grey'),
      p('brick', 8, 4, 1, 3, 'grey'),
      p('brick', 3, 7, 1, 3, 'grey'),
      p('brick', 8, 7, 1, 3, 'grey'),
      p('plate', 3, 10, 6, 1, 'dark'),
      p('brick', 3, 11, 6, 3, 'body'),
      p('brick', 3, 14, 1, 3, 'body'),
      p('brick', 8, 14, 1, 3, 'body'),
      p('brick', 3, 17, 1, 3, 'body'),
      p('brick', 8, 17, 1, 3, 'body'),
      p('window', 4, 14, 4, 6, 'body', { pilot: true }),
      p('plate', 3, 20, 6, 1, 'main'),
      p('brick', 1, 17, 2, 3, 'grey'),
      p('brick', 9, 17, 2, 3, 'grey'),
      p('brick', 1, 14, 1, 3, 'main'),
      p('brick', 10, 14, 1, 3, 'main'),
      p('nozzle', 1, 11, 1, 3, 'yellow'),
      p('nozzle', 10, 11, 1, 3, 'yellow'),
      p('plate', 5, 21, 2, 1, 'dark'),
      p('eye', 4, 22, 2, 3, 'body'),
      p('eye', 6, 22, 2, 3, 'body'),
      p('plate', 4, 25, 4, 1, 'main'),
      p('antenna', 5.75, 26, 0.5, 5, 'yellow'),
    ],
  },
  {
    id: 'shuttle',
    name: 'Space Shuttle',
    move: 'launch',
    width: 17,
    height: 31,
    pieces: [
      p('plate', 0, 0, 17, 1, 'grey', ground),
      p('nozzle', 2, 1, 2, 3, 'dark'),
      p('nozzle', 6, 1, 2, 3, 'dark'),
      p('nozzle', 8, 1, 2, 3, 'dark'),
      p('nozzle', 12, 1, 2, 3, 'dark'),
      p('brick', 2, 4, 2, 6, 'orange'),
      p('brick', 12, 4, 2, 6, 'orange'),
      p('slopeUp', 4, 4, 2, 6, 'main'),
      p('brick', 6, 4, 4, 3, 'body'),
      p('brick', 6, 7, 4, 3, 'body'),
      p('slopeDown', 10, 4, 2, 6, 'main'),
      p('brick', 2, 10, 2, 6, 'orange'),
      p('brick', 12, 10, 2, 6, 'orange'),
      p('cone', 2, 16, 2, 3, 'main'),
      p('cone', 12, 16, 2, 3, 'main'),
      p('slopeUp', 5, 10, 1, 6, 'main'),
      p('brick', 6, 10, 4, 3, 'dark'),
      p('brick', 6, 13, 4, 3, 'body'),
      p('slopeDown', 10, 10, 1, 6, 'main'),
      p('plate', 6, 16, 4, 1, 'main'),
      p('brick', 6, 17, 1, 3, 'body'),
      p('brick', 9, 17, 1, 3, 'body'),
      p('brick', 6, 20, 1, 3, 'body'),
      p('brick', 9, 20, 1, 3, 'body'),
      p('window', 7, 17, 2, 6, 'body', { pilot: true }),
      p('plate', 6, 23, 4, 1, 'main'),
      p('slopeUp', 6, 24, 2, 3, 'body'),
      p('slopeDown', 8, 24, 2, 3, 'body'),
      p('cone', 7, 27, 2, 3, 'main'),
      p('brick', 15, 1, 1, 6, 'grey', ground),
      p('brick', 15, 7, 1, 6, 'grey', ground),
      p('brick', 15, 13, 1, 6, 'grey', ground),
      p('plate', 14, 19, 3, 1, 'yellow', ground),
      p('cone', 15, 20, 1, 3, 'yellow', ground),
    ],
  },
  {
    id: 'space-station',
    name: 'Space Station',
    move: 'float',
    width: 20,
    height: 25,
    pieces: [
      p('nozzle', 9, 0, 2, 3, 'dark'),
      p('plate', 8, 3, 4, 1, 'main'),
      p('brick', 8, 4, 4, 3, 'body'),
      p('brick', 8, 7, 1, 3, 'body'),
      p('brick', 11, 7, 1, 3, 'body'),
      p('brick', 8, 10, 1, 3, 'body'),
      p('brick', 11, 10, 1, 3, 'body'),
      p('window', 9, 7, 2, 6, 'body', { pilot: true }),
      p('plate', 0, 9, 8, 1, 'grey'),
      p('plate', 12, 9, 8, 1, 'grey'),
      p('panel', 0, 3, 3, 6, 'blue'),
      p('panel', 4, 3, 3, 6, 'blue'),
      p('panel', 0, 10, 3, 6, 'blue'),
      p('panel', 4, 10, 3, 6, 'blue'),
      p('panel', 13, 3, 3, 6, 'blue'),
      p('panel', 17, 3, 3, 6, 'blue'),
      p('panel', 13, 10, 3, 6, 'blue'),
      p('panel', 17, 10, 3, 6, 'blue'),
      p('plate', 8, 13, 4, 1, 'main'),
      p('brick', 8, 14, 4, 3, 'body'),
      p('slopeUp', 8, 17, 2, 3, 'main'),
      p('slopeDown', 10, 17, 2, 3, 'main'),
      p('antenna', 9.75, 20, 0.5, 4, 'yellow'),
    ],
  },
  {
    id: 'planet-hopper',
    name: 'Planet Hopper',
    move: 'launch',
    width: 20,
    height: 41,
    pieces: [
      p('plate', 0, 0, 10, 1, 'dark', ground),
      p('plate', 10, 0, 10, 1, 'dark', ground),
      p('nozzle', 4, 1, 2, 3, 'dark'),
      p('nozzle', 8, 1, 2, 3, 'dark'),
      p('nozzle', 10, 1, 2, 3, 'dark'),
      p('nozzle', 14, 1, 2, 3, 'dark'),
      p('slopeUp', 1, 4, 3, 6, 'yellow'),
      p('brick', 4, 4, 2, 6, 'main'),
      p('plate', 6, 6, 1, 1, 'dark'),
      p('brick', 7, 4, 6, 3, 'body'),
      p('plate', 13, 6, 1, 1, 'dark'),
      p('brick', 14, 4, 2, 6, 'main'),
      p('slopeDown', 16, 4, 3, 6, 'yellow'),
      p('brick', 7, 7, 6, 3, 'main'),
      p('brick', 4, 10, 2, 6, 'body'),
      p('plate', 6, 12, 1, 1, 'dark'),
      p('brick', 7, 10, 6, 3, 'body'),
      p('plate', 13, 12, 1, 1, 'dark'),
      p('brick', 14, 10, 2, 6, 'body'),
      p('cone', 4, 16, 2, 3, 'main'),
      p('cone', 14, 16, 2, 3, 'main'),
      p('plate', 7, 13, 6, 1, 'yellow'),
      p('brick', 7, 14, 1, 3, 'body'),
      p('brick', 12, 14, 1, 3, 'body'),
      p('brick', 7, 17, 1, 3, 'body'),
      p('brick', 12, 17, 1, 3, 'body'),
      p('window', 8, 14, 4, 6, 'body', { pilot: true }),
      p('plate', 7, 20, 6, 1, 'main'),
      p('brick', 7, 21, 6, 3, 'body'),
      p('brick', 7, 24, 1, 3, 'body'),
      p('window', 8, 24, 2, 3, 'body'),
      p('window', 10, 24, 2, 3, 'body'),
      p('brick', 12, 24, 1, 3, 'body'),
      p('plate', 7, 27, 6, 1, 'yellow'),
      p('slopeUp', 7, 28, 2, 6, 'main'),
      p('brick', 9, 28, 2, 6, 'main'),
      p('slopeDown', 11, 28, 2, 6, 'main'),
      p('plate', 9, 34, 2, 1, 'yellow'),
      p('antenna', 9.75, 35, 0.5, 5, 'main'),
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
