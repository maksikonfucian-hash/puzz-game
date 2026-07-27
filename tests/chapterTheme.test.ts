import {
  chapterForLevel,
  chapterProgress,
} from '../src/theme/chapterTheme';

describe('chapter theme progression', () => {
  test('maps all level boundaries to the intended visual chapter', () => {
    expect(chapterForLevel(1).id).toBe('meadow');
    expect(chapterForLevel(5).id).toBe('meadow');
    expect(chapterForLevel(6).id).toBe('sunset');
    expect(chapterForLevel(10).id).toBe('sunset');
    expect(chapterForLevel(11).id).toBe('lagoon');
    expect(chapterForLevel(16).id).toBe('midnight');
    expect(chapterForLevel(20).id).toBe('midnight');
  });

  test('reports normalized progress inside a chapter', () => {
    expect(chapterProgress(1)).toBeCloseTo(0.2);
    expect(chapterProgress(3)).toBeCloseTo(0.6);
    expect(chapterProgress(5)).toBe(1);
  });
});
