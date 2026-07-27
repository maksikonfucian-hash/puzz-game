import levelsSource from '../src/data/levels.json';
import { validateLevelsSource } from '../src/game/levelValidation';

const baseLevel = {
  level: 1,
  purpose: 'fixture',
  teaches: 'fixture',
  intendedSolution: 'person-0',
  perfectMoves: 1,
  width: 2,
  height: 2,
  people: [{ x: 0, y: 0, direction: 3 }],
  walls: [] as { x: number; y: number }[],
  hazards: [] as { x: number; y: number }[],
};

describe('level validator', () => {
  test('accepts all production levels with no warnings', () => {
    const report = validateLevelsSource(levelsSource);
    expect(report.errors).toEqual([]);
    expect(report.warnings).toEqual([]);
    expect(report.validatedLevels).toHaveLength(20);
  });

  test('rejects overlapping cells', () => {
    const source = {
      levels: [{ ...baseLevel, walls: [{ x: 0, y: 0 }] }],
    };
    expect(validateLevelsSource(source).errors).toEqual(
      expect.arrayContaining([
        expect.stringContaining('wall overlaps an agent'),
      ]),
    );
  });

  test('rejects duplicate complete initial states', () => {
    const source = {
      levels: [baseLevel, { ...baseLevel, level: 2 }],
    };
    expect(validateLevelsSource(source).errors).toEqual(
      expect.arrayContaining([
        expect.stringContaining('duplicates the complete initial state'),
      ]),
    );
  });

  test('rejects an incorrect perfectMoves value', () => {
    const source = {
      levels: [{ ...baseLevel, perfectMoves: 2 }],
    };
    expect(validateLevelsSource(source).errors).toEqual(
      expect.arrayContaining([
        expect.stringContaining('differs from configured perfect'),
      ]),
    );
  });

  test('distinguishes an unsolvable level', () => {
    const source = {
      levels: [
        {
          ...baseLevel,
          people: [{ x: 0, y: 0, direction: 1 }],
          walls: [{ x: 1, y: 0 }],
        },
      ],
    };
    expect(validateLevelsSource(source).errors).toEqual(
      expect.arrayContaining([expect.stringContaining('unsolvable')]),
    );
  });
});
