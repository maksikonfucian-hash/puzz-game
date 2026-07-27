import {
  applyGravity,
  createGameState,
  findMatchIds,
  isLaunchPathClear,
  resolveMove,
  validateBlockPlacement,
} from '../src/arcade/engine';
import type {
  ArcadeBlock,
  ArcadeLevel,
  BlockColor,
  Direction,
} from '../src/arcade/types';

function block(
  id: string,
  row: number,
  column: number,
  color: BlockColor = 'coral',
  direction: Direction = 'up',
): ArcadeBlock {
  return { id, row, column, color, direction };
}

function level(blocks: readonly ArcadeBlock[], goal = 1): ArcadeLevel {
  return {
    id: 99,
    name: 'Test',
    moveLimit: 5,
    goal: { target: goal },
    blocks,
    parMoves: goal,
  };
}

describe('arcade engine', () => {
  test('rejects a blocked launch without spending a move', () => {
    const source = level([
      block('tapped', 8, 3, 'coral', 'left'),
      block('wall', 8, 2, 'cyan', 'up'),
    ]);
    const state = createGameState(source);

    expect(isLaunchPathClear(state.blocks, state.blocks[0])).toBe(false);
    const result = resolveMove(state, 'tapped', source.goal.target);

    expect(result.kind).toBe('blocked');
    expect(result.nextState).toBe(state);
    expect(result.nextState.movesRemaining).toBe(5);
    expect(result.nextState.goalProgress).toBe(0);
  });

  test('a successful launch advances the goal and spends one move', () => {
    const source = level([block('rocket', 5, 2, 'sun', 'up')]);
    const result = resolveMove(
      createGameState(source),
      'rocket',
      source.goal.target,
    );

    expect(result.kind).toBe('success');
    expect(result.nextState.goalProgress).toBe(1);
    expect(result.nextState.removed).toBe(1);
    expect(result.nextState.movesRemaining).toBe(4);
    expect(result.nextState.status).toBe('won');
  });

  test('gravity compacts each column without changing block identity', () => {
    const result = applyGravity([
      block('top', 1, 2, 'coral'),
      block('bottom', 6, 2, 'cyan'),
      block('other', 2, 5, 'lime'),
    ]);

    expect(result.blocks).toEqual(
      expect.arrayContaining([
        expect.objectContaining({ id: 'bottom', row: 8, column: 2 }),
        expect.objectContaining({ id: 'top', row: 7, column: 2 }),
        expect.objectContaining({ id: 'other', row: 8, column: 5 }),
      ]),
    );
    expect(result.moves).toHaveLength(3);
  });

  test('orthogonally connected groups of three or more match', () => {
    const blocks = [
      block('a', 7, 2, 'lime'),
      block('b', 8, 2, 'lime'),
      block('c', 8, 3, 'lime'),
      block('diagonal', 7, 4, 'lime'),
      block('other', 8, 4, 'coral'),
    ];

    expect([...findMatchIds(blocks)].sort()).toEqual(['a', 'b', 'c']);
  });

  test('launch, gravity, match and a second cascade form combo x2', () => {
    const source = level([
      block('base-a', 8, 0, 'cyan'),
      block('red-a', 7, 0, 'coral'),
      block('purple-a', 6, 0, 'violet'),
      block('base-b', 8, 1, 'lime'),
      block('red-b', 7, 1, 'coral'),
      block('purple-b', 6, 1, 'violet'),
      block('trigger', 8, 2, 'sun', 'right'),
      block('base-c', 7, 2, 'sun'),
      block('red-c1', 6, 2, 'coral'),
      block('red-c2', 5, 2, 'coral'),
      block('purple-c', 4, 2, 'violet'),
    ]);

    const result = resolveMove(
      createGameState(source),
      'trigger',
      source.goal.target,
    );
    expect(result.kind).toBe('success');
    if (result.kind !== 'success') return;

    const matches = result.steps.filter((step) => step.type === 'match');
    expect(matches.map((step) => step.combo)).toEqual([1, 2]);
    expect(matches.map((step) => step.removed.length)).toEqual([4, 3]);
    expect(result.nextState.removed).toBe(8);
    expect(result.nextState.goalProgress).toBe(1);
    expect(result.nextState.combo).toBe(2);
    expect(result.nextState.blocks).toHaveLength(3);
  });

  test('placement validator reports overlaps, duplicate ids and bounds', () => {
    const errors = validateBlockPlacement([
      block('same', 8, 0),
      block('same', 8, 0),
      block('outside', 9, 1),
    ]);

    expect(errors).toEqual(
      expect.arrayContaining([
        'duplicate id same',
        'overlap at 8:0',
        'block outside is outside the 7x9 board',
      ]),
    );
  });
});
