import { createGameState, parseLevels, tryMove } from '../src/game/engine';
import levelsSource from '../src/data/levels.json';
import {
  canBeginMove,
  isCurrentMoveCompletion,
  type PendingMove,
} from '../src/game/session';

describe('game session guards', () => {
  const level = parseLevels(levelsSource)[0];
  const state = createGameState(level);
  const outcome = tryMove(state, 'person-0');
  const pending: PendingMove = {
    person: state.people[0],
    outcome: outcome as PendingMove['outcome'],
    committedMoveCount: 1,
    sessionId: 7,
  };

  test('only one token launch can be active', () => {
    expect(canBeginMove(false, false)).toBe(true);
    expect(canBeginMove(true, false)).toBe(false);
    expect(canBeginMove(false, true)).toBe(false);
  });

  test('accepts the matching completion in the current session', () => {
    expect(isCurrentMoveCompletion(pending, 'person-0', 7, 7)).toBe(true);
  });

  test('rejects stale, mismatched, and cleared completions', () => {
    expect(isCurrentMoveCompletion(pending, 'person-0', 7, 8)).toBe(false);
    expect(isCurrentMoveCompletion(pending, 'person-1', 7, 7)).toBe(false);
    expect(isCurrentMoveCompletion(null, 'person-0', 7, 7)).toBe(false);
  });
});
