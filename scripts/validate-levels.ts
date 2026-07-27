import levelsSource from '../src/data/levels.json';
import { parseLevels, type LevelData } from '../src/game/engine';
import { analyzeLevel } from '../src/game/levelAnalysis';
import { solveLevel } from '../src/game/solver';

declare const process: { exitCode?: number };

type RawCell = { x?: unknown; y?: unknown };
type RawPerson = RawCell & { direction?: unknown };
type RawLevel = {
  level?: unknown;
  width?: unknown;
  height?: unknown;
  perfectMoves?: unknown;
  people?: unknown;
  walls?: unknown;
  hazards?: unknown;
};

const rawLevels = Array.isArray((levelsSource as { levels?: unknown }).levels)
  ? ((levelsSource as { levels: unknown[] }).levels as RawLevel[])
  : [];
const errors: string[] = [];
const warnings: string[] = [];

if (rawLevels.length === 0) errors.push('levels.json must contain a non-empty levels array.');

const seenLevelNumbers = new Set<number>();
const seenLevelStates = new Map<string, number>();
rawLevels.forEach((level, index) => validateRawLevel(level, index));

const parsedLevels = parseLevels(levelsSource);
const results: Array<{ level: LevelData; result: ReturnType<typeof solveLevel> }> = [];
if (errors.length === 0) {
  for (const level of [...parsedLevels].sort((left, right) => left.level - right.level)) {
    const result = solveLevel(level);
    results.push({ level, result });
    if (result.limitReached) {
      errors.push(
        `Level ${level.level}: solver exceeded the 100000-state safety limit.`,
      );
    } else if (!result.solvable || result.minimumMoves === null) {
      errors.push(`Level ${level.level}: unsolvable.`);
    } else if (result.minimumMoves !== level.perfectMoves) {
      errors.push(
        `Level ${level.level}: minimum ${result.minimumMoves} differs from configured perfect ${level.perfectMoves}.`,
      );
    }
  }
}

for (const { level, result } of results) {
  if (result.solvable) {
    const metrics = analyzeLevel(level, result);
    console.log(
      `Level ${level.level}: area ${metrics.boardArea}, occupied ${metrics.occupiedCells}, density ${metrics.densityPercentage.toFixed(1)}%, minimum ${result.minimumMoves}, branching ${metrics.branchingFactor.toFixed(2)}, difficulty ${metrics.estimatedDifficulty} (${metrics.difficultyScore.toFixed(1)}), visited ${result.visitedStates}, solution ${result.solution.join(' -> ')}`,
    );
  } else {
    console.log(
      `Level ${level.level}: unsolvable, visited ${result.visitedStates}${result.limitReached ? ', safety limit reached' : ''}`,
    );
  }
}

for (const warning of warnings) console.warn(`WARNING: ${warning}`);
for (const error of errors) console.error(`ERROR: ${error}`);

if (errors.length > 0) {
  process.exitCode = 1;
} else {
  console.log(
    `Validated ${parsedLevels.length} levels: all structurally valid and solvable (${warnings.length} warning${warnings.length === 1 ? '' : 's'}).`,
  );
}

function validateRawLevel(level: RawLevel, index: number) {
  const label = `Level entry ${index + 1}`;
  const levelNumber = numberValue(level.level);
  const width = numberValue(level.width);
  const height = numberValue(level.height);
  const perfectMoves = numberValue(level.perfectMoves);

  if (!Number.isInteger(levelNumber) || levelNumber <= 0) {
    errors.push(`${label}: level number must be a positive integer.`);
  } else if (seenLevelNumbers.has(levelNumber)) {
    errors.push(`${label}: duplicate level number ${levelNumber}.`);
  } else {
    seenLevelNumbers.add(levelNumber);
  }
  if (!Number.isInteger(width) || width <= 0) {
    errors.push(`${label}: width must be a positive integer.`);
  }
  if (!Number.isInteger(height) || height <= 0) {
    errors.push(`${label}: height must be a positive integer.`);
  }
  if (!Number.isInteger(perfectMoves) || perfectMoves <= 0) {
    errors.push(`${label}: perfectMoves must be a positive integer.`);
  }

  const people = arrayValue<RawPerson>(level.people, `${label}: people`);
  const walls = arrayValue<RawCell>(level.walls, `${label}: walls`);
  const hazards = arrayValue<RawCell>(level.hazards, `${label}: hazards`);
  if (people.length === 0) errors.push(`${label}: must contain at least one agent.`);

  const personCells = validateCells(people, width, height, `${label} agent`);
  const wallCells = validateCells(walls, width, height, `${label} wall`);
  const hazardCells = validateCells(hazards, width, height, `${label} hazard`);

  people.forEach((person, personIndex) => {
    const direction = numberValue(person.direction);
    if (![0, 1, 2, 3].includes(direction)) {
      errors.push(
        `${label} agent ${personIndex + 1}: direction must be 0, 1, 2, or 3.`,
      );
    }
  });

  rejectDuplicates(personCells, `${label}: agents`);
  rejectDuplicates(wallCells, `${label}: walls`);
  rejectDuplicates(hazardCells, `${label}: hazards`);
  rejectOverlap(personCells, wallCells, `${label}: wall overlaps an agent`);
  rejectOverlap(personCells, hazardCells, `${label}: hazard overlaps an agent`);
  rejectOverlap(wallCells, hazardCells, `${label}: wall overlaps a hazard`);

  if (
    Number.isInteger(width) &&
    Number.isInteger(height) &&
    people.length > 0
  ) {
    const signature = [
      `${width}x${height}`,
      `p:${serializeRawPeople(people)}`,
      `w:${[...wallCells].sort().join('|')}`,
      `h:${[...hazardCells].sort().join('|')}`,
    ].join(';');
    const duplicateLevel = seenLevelStates.get(signature);
    if (duplicateLevel !== undefined) {
      errors.push(
        `${label}: duplicates the complete initial state of level ${duplicateLevel}.`,
      );
    } else if (Number.isInteger(levelNumber)) {
      seenLevelStates.set(signature, levelNumber);
    }
  }
}

function validateCells(
  cells: RawCell[],
  width: number,
  height: number,
  label: string,
): string[] {
  return cells.map((cell, index) => {
    const x = numberValue(cell.x);
    const y = numberValue(cell.y);
    if (!Number.isInteger(x) || !Number.isInteger(y)) {
      errors.push(`${label} ${index + 1}: coordinates must be integers.`);
    } else if (x < 0 || x >= width || y < 0 || y >= height) {
      errors.push(
        `${label} ${index + 1}: coordinate (${x}, ${y}) is outside ${width}x${height}.`,
      );
    }
    return `${x}:${y}`;
  });
}

function rejectDuplicates(cells: string[], label: string) {
  const unique = new Set<string>();
  for (const cell of cells) {
    if (unique.has(cell)) errors.push(`${label} share cell ${cell}.`);
    unique.add(cell);
  }
}

function rejectOverlap(left: string[], right: string[], message: string) {
  const rightSet = new Set(right);
  for (const cell of left) {
    if (rightSet.has(cell)) errors.push(`${message} at ${cell}.`);
  }
}

function arrayValue<T>(value: unknown, label: string): T[] {
  if (!Array.isArray(value)) {
    errors.push(`${label} must be an array.`);
    return [];
  }
  return value as T[];
}

function numberValue(value: unknown): number {
  return Number(value);
}

function serializeRawPeople(people: RawPerson[]): string {
  return people
    .map(
      (person) =>
        `${numberValue(person.x)}:${numberValue(person.y)}:${numberValue(person.direction)}`,
    )
    .sort()
    .join('|');
}
