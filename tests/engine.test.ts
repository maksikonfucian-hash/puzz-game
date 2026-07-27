import levelsSource from '../src/data/levels.json';
import {
  createGameState,
  parseLevels,
  rotateClockwise,
  tryMove,
  type LevelData,
} from '../src/game/engine';
import {
  committedMovesAfterOutcome,
  getHintCandidateIds,
} from '../src/game/session';

const levels = parseLevels(levelsSource);

describe('game engine invariants', () => {
  test('a blocked tap leaves state and move count unchanged', () => {
    const state = createGameState(levels[2]);
    const outcome = tryMove(state, 'person-0');

    expect(outcome?.kind).toBe('blocked');
    expect(outcome?.state).toBe(state);
    expect(committedMovesAfterOutcome(4, outcome!)).toBe(4);
  });

  test('a successful move commits exactly once and evacuates one token', () => {
    const state = createGameState(levels[0]);
    const outcome = tryMove(state, 'person-0');

    expect(outcome?.kind).toBe('success');
    expect(committedMovesAfterOutcome(0, outcome!)).toBe(1);
    expect(outcome?.state.people).toHaveLength(0);
  });

  test('Panic Chain rotates an adjacent agent by one clockwise quarter-turn', () => {
    const level: LevelData = {
      level: 99,
      purpose: 'test',
      teaches: 'test',
      intendedSolution: 'person-0',
      perfectMoves: 1,
      width: 3,
      height: 3,
      people: [
        { x: 0, y: 2, direction: 1 },
        { x: 1, y: 1, direction: 1 },
      ],
      walls: [],
      hazards: [],
    };
    const outcome = tryMove(createGameState(level), 'person-0');

    expect(outcome?.kind).toBe('success');
    if (!outcome || outcome.kind !== 'success') {
      throw new Error('Expected the test move to succeed.');
    }
    expect(outcome.rotatedPersonIds).toEqual(['person-1']);
    expect(outcome.state.people[0].direction).toBe(rotateClockwise(1));
  });

  test('restart recreates the exact initial state', () => {
    const level = levels[3];
    const initial = createGameState(level);
    const firstMove = tryMove(initial, 'person-2');

    expect(firstMove?.kind).toBe('success');
    expect(createGameState(level)).toEqual(initial);
  });

  test('hint discovery does not mutate GameState', () => {
    const state = createGameState(levels[6]);
    const snapshot = JSON.stringify(state);

    expect(getHintCandidateIds(state)).toEqual(['person-1']);
    expect(JSON.stringify(state)).toBe(snapshot);
  });
});
