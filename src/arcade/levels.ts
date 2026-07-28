import {
  BOARD_ROWS,
  type ArcadeBlock,
  type ArcadeLevel,
  type BlockColor,
  type Direction,
} from './types';

const COLOR_BY_CODE: Record<string, BlockColor> = {
  R: 'coral',
  B: 'cyan',
  G: 'lime',
  Y: 'sun',
  P: 'violet',
};

const DIRECTION_BY_CODE: Record<string, Direction> = {
  '^': 'up',
  '>': 'right',
  v: 'down',
  '<': 'left',
};

type LevelDraft = Readonly<{
  name: string;
  moveLimit: number;
  goal: number;
  parMoves: number;
  columns: readonly string[];
}>;

const LEVEL_DRAFTS: readonly LevelDraft[] = [
  {
    name: 'First Drop',
    moveLimit: 7,
    goal: 5,
    parMoves: 5,
    columns: [
      'Rv B> G< Y> P^',
      'Bv R< Y> P< G^',
      'Rv Y> P< G> B^',
      'Yv P< R> B< G^',
      'Pv R> B< G> Y^',
      'Rv B< G> Y< P^',
      'Bv G> Y< P> R^',
    ],
  },
  {
    name: 'Color Lock',
    moveLimit: 8,
    goal: 6,
    parMoves: 6,
    columns: [
      'Bv G< Y> R< P^',
      'Gv Y> R< P> B^',
      'Yv R< P> B< G^',
      'Rv P> B< G> Y^',
      'Pv B< G> Y< R^',
      'Bv G> Y< R> P^',
      'Gv Y< R> P< B^',
    ],
  },
  {
    name: 'Heavy Fall',
    moveLimit: 9,
    goal: 6,
    parMoves: 6,
    columns: [
      'Gv Y> B< P> R^',
      'Yv B< P> R< G^',
      'Bv P> R< G> Y^',
      'Pv R< G> Y< B^',
      'Rv G> Y< B> P^',
      'Gv Y< B> P< R^',
      'Yv B> P< R> G^',
    ],
  },
  {
    name: 'Cross Current',
    moveLimit: 10,
    goal: 7,
    parMoves: 7,
    columns: [
      'Gv R> P< B> Y^',
      'Yv G< R> P< B^',
      'Bv Y> G< R> P^',
      'Pv B< Y> G< R^',
      'Rv P> B< Y> G^',
      'Gv R< P> B< Y^',
      'Yv G> R< P> B^',
    ],
  },
  {
    name: 'Combo Foundry',
    moveLimit: 10,
    goal: 7,
    parMoves: 7,
    columns: [
      'Rv B> G< R> Y^',
      'Bv G< Y> B< P^',
      'Gv Y> P< G> R^',
      'Yv P< R> Y< B^',
      'Pv R> B< P> G^',
      'Rv B< G> R< Y^',
      'Bv G> Y< B> P^',
    ],
  },
  {
    name: 'Pressure Stack',
    moveLimit: 11,
    goal: 8,
    parMoves: 8,
    columns: [
      'Bv P> R< G> Y^',
      'Gv B< P> R< G^',
      'Yv G> B< P> R^',
      'Rv Y< G> B< P^',
      'Pv R> Y< G> B^',
      'Bv P< R> Y< G^',
      'Gv B> P< R> Y^',
    ],
  },
  {
    name: 'Chain Reactor',
    moveLimit: 12,
    goal: 8,
    parMoves: 8,
    columns: [
      'Rv G> B< P> Y< R^',
      'Bv R< G> B< P> Y^',
      'Gv B> R< G> B< P^',
      'Yv G< B> R< G> B^',
      'Pv Y> G< B> R< G^',
      'Rv P< Y> G< B> R^',
      'Bv R> P< Y> G< B^',
    ],
  },
  {
    name: 'Arcade Crush',
    moveLimit: 12,
    goal: 9,
    parMoves: 9,
    columns: [
      'Gv Y> R< B> P< G^',
      'Yv R< B> P< G> Y^',
      'Rv B> P< G> Y< R^',
      'Bv P< G> Y< R> B^',
      'Pv G> Y< R> B< P^',
      'Gv Y< R> B< P> G^',
      'Yv R> B< P> G< Y^',
    ],
  },
  {
    name: 'Maximum Drop',
    moveLimit: 13,
    goal: 9,
    parMoves: 9,
    columns: [
      'Rv P> B< Y> G< R> P^',
      'Bv R< P> B< Y> G< R^',
      'Gv B> R< P> B< Y> G^',
      'Yv G< B> R< P> B< Y^',
      'Pv Y> G< B> R< P> B^',
      'Rv P< Y> G< B> R< P^',
      'Bv R> P< Y> G< B> R^',
    ],
  },
  {
    name: 'Toybox Finale',
    moveLimit: 14,
    goal: 10,
    parMoves: 10,
    columns: [
      'Bv G> R< P> Y< B> G^',
      'Gv R< P> Y< B> G< R^',
      'Rv P> Y< B> G< R> P^',
      'Pv Y< B> G< R> P< Y^',
      'Yv B> G< R> P< Y> B^',
      'Bv G< R> P< Y> B< G^',
      'Gv R> P< Y> B< G> R^',
    ],
  },
];

export const ARCADE_LEVELS: readonly ArcadeLevel[] = LEVEL_DRAFTS.map(
  (draft, index) => ({
    id: index + 1,
    name: draft.name,
    moveLimit: draft.moveLimit,
    goal: { target: draft.goal },
    parMoves: draft.parMoves,
    blocks: parseColumns(index + 1, draft.columns),
  }),
);

function parseColumns(
  levelId: number,
  columns: readonly string[],
): readonly ArcadeBlock[] {
  return columns.flatMap((columnSource, column) => {
    const tokens = columnSource.split(' ');
    return tokens.map((token, depth) => {
      const color = COLOR_BY_CODE[token[0]];
      const direction = DIRECTION_BY_CODE[token[1]];
      if (!color || !direction) {
        throw new Error(`Invalid block token "${token}" in level ${levelId}`);
      }
      return {
        id: `l${levelId}-c${column}-d${depth}`,
        color,
        direction,
        row: BOARD_ROWS - 1 - depth,
        column,
      };
    });
  });
}
