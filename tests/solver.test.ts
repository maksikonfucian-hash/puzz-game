import levelsSource from '../src/data/levels.json';
import { createGameState, parseLevels } from '../src/game/engine';
import { serializeGameState, solveLevel } from '../src/game/solver';

describe('deterministic solver', () => {
  const levels = parseLevels(levelsSource);

  test('finds the configured minimum for every production level', () => {
    for (const level of levels) {
      const result = solveLevel(level);
      expect(result.solvable).toBe(true);
      expect(result.limitReached).toBe(false);
      expect(result.minimumMoves).toBe(level.perfectMoves);
      expect(result.solution).toHaveLength(level.perfectMoves);
    }
  });

  test('reports the safety limit distinctly from unsolvable exhaustion', () => {
    const result = solveLevel(levels[0], 1);
    expect(result.solvable).toBe(false);
    expect(result.limitReached).toBe(true);
    expect(result.minimumMoves).toBeNull();
  });

  test('serialization is stable regardless of people array order', () => {
    const state = createGameState(levels[3]);
    const reversed = { ...state, people: [...state.people].reverse() };
    expect(serializeGameState(reversed)).toBe(serializeGameState(state));
  });
});
