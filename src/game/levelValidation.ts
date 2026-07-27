import { parseLevels, type LevelData } from './engine';
import { analyzeLevel, type LevelMetrics } from './levelAnalysis';
import { solveLevel, type SolverResult } from './solver';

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

export type ValidatedLevel = {
  level: LevelData;
  solver: SolverResult;
  metrics: LevelMetrics;
};

export type LevelValidationReport = {
  levels: LevelData[];
  validatedLevels: ValidatedLevel[];
  errors: string[];
  warnings: string[];
};

export function validateLevelsSource(
  source: unknown,
  safetyLimit = 100_000,
): LevelValidationReport {
  const sourceObject =
    typeof source === 'object' && source !== null
      ? (source as { levels?: unknown })
      : {};
  const rawLevels = Array.isArray(sourceObject.levels)
    ? (sourceObject.levels as RawLevel[])
    : [];
  const errors: string[] = [];
  const warnings: string[] = [];
  const seenLevelNumbers = new Set<number>();
  const seenLevelStates = new Map<string, number>();

  if (rawLevels.length === 0) {
    errors.push('levels.json must contain a non-empty levels array.');
  }

  rawLevels.forEach((level, index) =>
    validateRawLevel(
      level,
      index,
      errors,
      seenLevelNumbers,
      seenLevelStates,
    ),
  );

  const levels = parseLevels(sourceObject);
  const validatedLevels: ValidatedLevel[] = [];
  if (errors.length === 0) {
    for (const level of [...levels].sort(
      (left, right) => left.level - right.level,
    )) {
      const solver = solveLevel(level, safetyLimit);
      if (solver.limitReached) {
        errors.push(
          `Level ${level.level}: solver exceeded the ${safetyLimit}-state safety limit.`,
        );
      } else if (!solver.solvable || solver.minimumMoves === null) {
        errors.push(`Level ${level.level}: unsolvable.`);
      } else if (solver.minimumMoves !== level.perfectMoves) {
        errors.push(
          `Level ${level.level}: minimum ${solver.minimumMoves} differs from configured perfect ${level.perfectMoves}.`,
        );
      }
      validatedLevels.push({
        level,
        solver,
        metrics: analyzeLevel(level, solver),
      });
    }
  }

  return { levels, validatedLevels, errors, warnings };
}

function validateRawLevel(
  level: RawLevel,
  index: number,
  errors: string[],
  seenLevelNumbers: Set<number>,
  seenLevelStates: Map<string, number>,
) {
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

  const people = arrayValue<RawPerson>(level.people, `${label}: people`, errors);
  const walls = arrayValue<RawCell>(level.walls, `${label}: walls`, errors);
  const hazards = arrayValue<RawCell>(
    level.hazards,
    `${label}: hazards`,
    errors,
  );
  if (people.length === 0) {
    errors.push(`${label}: must contain at least one agent.`);
  }

  const personCells = validateCells(
    people,
    width,
    height,
    `${label} agent`,
    errors,
  );
  const wallCells = validateCells(
    walls,
    width,
    height,
    `${label} wall`,
    errors,
  );
  const hazardCells = validateCells(
    hazards,
    width,
    height,
    `${label} hazard`,
    errors,
  );

  people.forEach((person, personIndex) => {
    const direction = numberValue(person.direction);
    if (![0, 1, 2, 3].includes(direction)) {
      errors.push(
        `${label} agent ${personIndex + 1}: direction must be 0, 1, 2, or 3.`,
      );
    }
  });

  rejectDuplicates(personCells, `${label}: agents`, errors);
  rejectDuplicates(wallCells, `${label}: walls`, errors);
  rejectDuplicates(hazardCells, `${label}: hazards`, errors);
  rejectOverlap(
    personCells,
    wallCells,
    `${label}: wall overlaps an agent`,
    errors,
  );
  rejectOverlap(
    personCells,
    hazardCells,
    `${label}: hazard overlaps an agent`,
    errors,
  );
  rejectOverlap(
    wallCells,
    hazardCells,
    `${label}: wall overlaps a hazard`,
    errors,
  );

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
  errors: string[],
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

function rejectDuplicates(
  cells: string[],
  label: string,
  errors: string[],
) {
  const unique = new Set<string>();
  for (const cell of cells) {
    if (unique.has(cell)) errors.push(`${label} share cell ${cell}.`);
    unique.add(cell);
  }
}

function rejectOverlap(
  left: string[],
  right: string[],
  message: string,
  errors: string[],
) {
  const rightSet = new Set(right);
  for (const cell of left) {
    if (rightSet.has(cell)) errors.push(`${message} at ${cell}.`);
  }
}

function arrayValue<T>(
  value: unknown,
  label: string,
  errors: string[],
): T[] {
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
