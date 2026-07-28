import {
  createGameState,
  findMatchIds,
  resolveMove,
  validateBlockPlacement,
} from '../src/arcade/engine';
import { ARCADE_LEVELS } from '../src/arcade/levels';
import { solveLevel } from '../src/arcade/solver';

describe('arcade vertical-slice levels', () => {
  test('contains exactly ten unique handcrafted 7x9 boards', () => {
    expect(ARCADE_LEVELS).toHaveLength(10);
    const signatures = ARCADE_LEVELS.map((level) =>
      level.blocks
        .map(
          (block) =>
            `${block.row}:${block.column}:${block.color}:${block.direction}`,
        )
        .sort()
        .join('|'),
    );
    expect(new Set(signatures).size).toBe(10);
  });

  test.each(ARCADE_LEVELS.map((level) => [level.id, level] as const))(
    'level %s is valid, stable and solvable',
    (_id, level) => {
      expect(validateBlockPlacement(level.blocks)).toEqual([]);
      expect(findMatchIds(level.blocks).size).toBe(0);
      const result = solveLevel(createGameState(level), level);
      expect(result.solved).toBe(true);
      expect(result.minimumMoves).toBe(level.parMoves);
      expect(result.solution).toHaveLength(level.parMoves);

      let state = createGameState(level);
      result.solution.forEach((blockId) => {
        const move = resolveMove(state, blockId, level.goal.target);
        expect(move.kind).toBe('success');
        state = move.nextState;
      });
      expect(state.status).toBe('won');
    },
  );

  test('difficulty grows from five to ten required launches', () => {
    expect(ARCADE_LEVELS.map((level) => level.parMoves)).toEqual([
      5, 6, 6, 7, 7, 8, 8, 9, 9, 10,
    ]);
    expect(ARCADE_LEVELS.every((level) => level.moveLimit > level.parMoves)).toBe(
      true,
    );
  });

  test('levels 1 to 3 open with at least five populated rows', () => {
    ARCADE_LEVELS.slice(0, 3).forEach((level) => {
      expect(
        new Set(level.blocks.map((block) => block.row)).size,
      ).toBeGreaterThanOrEqual(5);
      expect(findMatchIds(level.blocks).size).toBe(0);
    });
  });

  test('level 1 teaches launch, gravity and a two-stage cascade in one move', () => {
    const level = ARCADE_LEVELS[0];
    const move = resolveMove(
      createGameState(level),
      'l1-c1-d0',
      level.goal.target,
    );

    expect(move.kind).toBe('success');
    if (move.kind !== 'success') return;

    expect(move.steps.filter((step) => step.type === 'launch')).toHaveLength(1);
    expect(
      move.steps.filter((step) => step.type === 'gravity').length,
    ).toBeGreaterThan(0);
    expect(
      move.steps
        .filter((step) => step.type === 'match')
        .map((step) => step.combo),
    ).toEqual([1, 2]);
    expect(move.nextState.goalProgress).toBe(1);
    expect(move.nextState.status).toBe('playing');
  });
});
