import {
  BOARD_COLUMNS,
  BOARD_ROWS,
  type ArcadeBlock,
  type ArcadeGameState,
  type ArcadeLevel,
  type Direction,
  type GravityMove,
  type MatchStep,
  type MoveResolution,
  type ResolutionStep,
} from './types';

const DIRECTION_VECTOR: Record<
  Direction,
  Readonly<{ row: number; column: number }>
> = {
  up: { row: -1, column: 0 },
  right: { row: 0, column: 1 },
  down: { row: 1, column: 0 },
  left: { row: 0, column: -1 },
};

export function createGameState(level: ArcadeLevel): ArcadeGameState {
  return {
    levelId: level.id,
    blocks: level.blocks.map((block) => ({ ...block })),
    movesRemaining: level.moveLimit,
    goalProgress: 0,
    removed: 0,
    combo: 0,
    status: 'playing',
  };
}

export function resolveMove(
  state: ArcadeGameState,
  blockId: string,
  goalTarget: number,
): MoveResolution {
  const block = state.blocks.find((candidate) => candidate.id === blockId);
  if (!block || state.status !== 'playing' || !isLaunchPathClear(state.blocks, block)) {
    return {
      kind: 'blocked',
      block: block ?? fallbackBlock(blockId),
      nextState: state,
      steps: [],
    };
  }

  const steps: ResolutionStep[] = [
    {
      type: 'launch',
      block,
      distance: distanceToEdge(block),
    },
  ];
  let blocks: readonly ArcadeBlock[] = state.blocks.filter(
    (candidate) => candidate.id !== block.id,
  );
  const goalProgress = state.goalProgress + 1;
  let removedCount = state.removed + 1;
  let combo = 0;

  while (true) {
    const gravity = applyGravity(blocks);
    blocks = gravity.blocks;
    if (gravity.moves.length > 0) {
      steps.push({
        type: 'gravity',
        blocks,
        moves: gravity.moves,
      });
    }

    const matchedIds = findMatchIds(blocks);
    if (matchedIds.size === 0) break;

    combo += 1;
    const removed = blocks.filter((candidate) => matchedIds.has(candidate.id));
    blocks = blocks.filter((candidate) => !matchedIds.has(candidate.id));
    removedCount += removed.length;
    const matchStep: MatchStep = {
      type: 'match',
      blocks,
      removed,
      combo,
    };
    steps.push(matchStep);
  }

  const movesRemaining = state.movesRemaining - 1;
  const status =
    goalProgress >= goalTarget
      ? 'won'
      : movesRemaining <= 0 || blocks.length === 0
        ? 'lost'
        : 'playing';

  return {
    kind: 'success',
    block,
    steps,
    nextState: {
      ...state,
      blocks,
      movesRemaining,
      goalProgress,
      removed: removedCount,
      combo,
      status,
    },
  };
}

export function isLaunchPathClear(
  blocks: readonly ArcadeBlock[],
  block: ArcadeBlock,
): boolean {
  const occupied = new Set(
    blocks
      .filter((candidate) => candidate.id !== block.id)
      .map(positionKey),
  );
  const vector = DIRECTION_VECTOR[block.direction];
  let row = block.row + vector.row;
  let column = block.column + vector.column;

  while (isInsideBoard(row, column)) {
    if (occupied.has(`${row}:${column}`)) return false;
    row += vector.row;
    column += vector.column;
  }
  return true;
}

export function applyGravity(
  blocks: readonly ArcadeBlock[],
): Readonly<{ blocks: readonly ArcadeBlock[]; moves: readonly GravityMove[] }> {
  const next: ArcadeBlock[] = [];
  const moves: GravityMove[] = [];

  for (let column = 0; column < BOARD_COLUMNS; column += 1) {
    const columnBlocks = blocks
      .filter((block) => block.column === column)
      .sort((left, right) => right.row - left.row);

    columnBlocks.forEach((block, index) => {
      const toRow = BOARD_ROWS - 1 - index;
      next.push({ ...block, row: toRow });
      if (block.row !== toRow) {
        moves.push({ id: block.id, fromRow: block.row, toRow });
      }
    });
  }

  return {
    blocks: sortBlocks(next),
    moves,
  };
}

export function findMatchIds(blocks: readonly ArcadeBlock[]): ReadonlySet<string> {
  const byPosition = new Map(blocks.map((block) => [positionKey(block), block]));
  const visited = new Set<string>();
  const matches = new Set<string>();

  blocks.forEach((start) => {
    if (visited.has(start.id)) return;
    const group: ArcadeBlock[] = [];
    const queue = [start];
    visited.add(start.id);

    while (queue.length > 0) {
      const current = queue.shift();
      if (!current) continue;
      group.push(current);

      for (const [rowOffset, columnOffset] of [
        [-1, 0],
        [1, 0],
        [0, -1],
        [0, 1],
      ] as const) {
        const neighbor = byPosition.get(
          `${current.row + rowOffset}:${current.column + columnOffset}`,
        );
        if (
          neighbor &&
          neighbor.color === current.color &&
          !visited.has(neighbor.id)
        ) {
          visited.add(neighbor.id);
          queue.push(neighbor);
        }
      }
    }

    if (group.length >= 3) {
      group.forEach((block) => matches.add(block.id));
    }
  });

  return matches;
}

export function validateBlockPlacement(blocks: readonly ArcadeBlock[]): string[] {
  const errors: string[] = [];
  const ids = new Set<string>();
  const positions = new Set<string>();

  blocks.forEach((block) => {
    if (ids.has(block.id)) errors.push(`duplicate id ${block.id}`);
    ids.add(block.id);
    if (!isInsideBoard(block.row, block.column)) {
      errors.push(`block ${block.id} is outside the 7x9 board`);
    }
    const key = positionKey(block);
    if (positions.has(key)) errors.push(`overlap at ${key}`);
    positions.add(key);
  });

  return errors;
}

export function stateKey(state: ArcadeGameState): string {
  const blocks = sortBlocks(state.blocks)
    .map(
      (block) =>
        `${block.color[0]}${block.direction[0]}${block.row}${block.column}`,
    )
    .join('|');
  return `${state.goalProgress}/${state.removed}/${state.movesRemaining}/${blocks}`;
}

function distanceToEdge(block: ArcadeBlock): number {
  switch (block.direction) {
    case 'up':
      return block.row + 1;
    case 'right':
      return BOARD_COLUMNS - block.column;
    case 'down':
      return BOARD_ROWS - block.row;
    case 'left':
      return block.column + 1;
  }
}

function positionKey(block: Pick<ArcadeBlock, 'row' | 'column'>): string {
  return `${block.row}:${block.column}`;
}

function isInsideBoard(row: number, column: number): boolean {
  return (
    row >= 0 &&
    row < BOARD_ROWS &&
    column >= 0 &&
    column < BOARD_COLUMNS
  );
}

function sortBlocks(blocks: readonly ArcadeBlock[]): ArcadeBlock[] {
  return [...blocks].sort(
    (left, right) =>
      left.row - right.row ||
      left.column - right.column ||
      left.id.localeCompare(right.id),
  );
}

function fallbackBlock(id: string): ArcadeBlock {
  return {
    id,
    color: 'coral',
    direction: 'up',
    row: 0,
    column: 0,
  };
}
