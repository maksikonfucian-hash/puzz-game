import {
  completeProgressLevel,
  EMPTY_PROGRESS,
  markTutorialSeen,
  parseProgress,
  selectLevel,
  serializeProgress,
} from '../src/services/progress';

describe('progress persistence', () => {
  test('round-trips a valid payload and falls back safely', () => {
    const progress = {
      ...EMPTY_PROGRESS,
      currentLevel: 4,
      highestUnlocked: 6,
      bestMoves: { '3': 2 },
      tutorialSeen: { tap: true },
    };
    expect(parseProgress(serializeProgress(progress))).toEqual(progress);
    expect(parseProgress('{broken')).toEqual(EMPTY_PROGRESS);
  });

  test('selecting a level only updates the resume level', () => {
    const progress = { ...EMPTY_PROGRESS, highestUnlocked: 4 };
    expect(selectLevel(progress, 3)).toEqual({
      ...progress,
      currentLevel: 3,
    });
  });

  test('completion unlocks the next level and preserves the best score', () => {
    const first = completeProgressLevel(EMPTY_PROGRESS, 1, 4, 20);
    const improved = completeProgressLevel(first, 1, 2, 20);
    const worse = completeProgressLevel(improved, 1, 5, 20);

    expect(first.highestUnlocked).toBe(2);
    expect(improved.bestMoves['1']).toBe(2);
    expect(worse.bestMoves['1']).toBe(2);
  });

  test('tutorial acknowledgement is idempotent', () => {
    const marked = markTutorialSeen(EMPTY_PROGRESS, 'panic');
    expect(marked.tutorialSeen.panic).toBe(true);
    expect(markTutorialSeen(marked, 'panic')).toBe(marked);
  });
});
