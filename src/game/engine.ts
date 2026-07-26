export type Direction = 0 | 1 | 2 | 3;

export type Cell = {
  x: number;
  y: number;
};

export type Person = Cell & {
  id: string;
  direction: Direction;
};

export type LevelData = {
  level: number;
  purpose: string;
  teaches: string;
  intendedSolution: string;
  perfectMoves: number;
  width: number;
  height: number;
  people: Array<{ x: number; y: number; direction: Direction }>;
  walls: Cell[];
  hazards: Cell[];
};

export type GameState = {
  level: LevelData;
  people: Person[];
};

export type MoveOutcome =
  | {
      kind: 'blocked';
      state: GameState;
      blockedCell: Cell;
      blocker: 'wall' | 'hazard' | 'person';
      blockerId?: string;
    }
  | {
      kind: 'success';
      state: GameState;
      path: Cell[];
      rotatedPersonIds: string[];
      evacuatedId: string;
    };

const STEPS: Record<Direction, Cell> = {
  0: { x: 0, y: 1 },
  1: { x: 1, y: 0 },
  2: { x: 0, y: -1 },
  3: { x: -1, y: 0 },
};

export const DIRECTION_ARROWS: Record<Direction, string> = {
  0: '↑',
  1: '→',
  2: '↓',
  3: '←',
};

export function parseLevels(source: { levels?: unknown }): LevelData[] {
  if (!Array.isArray(source.levels)) return [];

  return source.levels.map((raw) => {
    const level = raw as Partial<LevelData>;
    return {
      level: Number(level.level ?? 1),
      purpose: String(level.purpose ?? ''),
      teaches: String(level.teaches ?? ''),
      intendedSolution: String(level.intendedSolution ?? ''),
      perfectMoves: Math.max(1, Number(level.perfectMoves ?? 1)),
      width: Number(level.width ?? 4),
      height: Number(level.height ?? 4),
      people: Array.isArray(level.people)
        ? level.people.map((person) => {
            const value = person as Partial<Person>;
            return {
              x: Number(value.x ?? 0),
              y: Number(value.y ?? 0),
              direction: normalizeDirection(value.direction),
            };
          })
        : [],
      walls: normalizeCells(level.walls),
      hazards: normalizeCells(level.hazards),
    };
  });
}

export function createGameState(level: LevelData): GameState {
  return {
    level,
    people: level.people.map((person, index) => ({
      ...person,
      id: `person-${index}`,
    })),
  };
}

export function buildPath(state: GameState, person: Person): Cell[] {
  const path: Cell[] = [];
  const step = STEPS[person.direction];
  let current = { x: person.x + step.x, y: person.y + step.y };

  while (isInside(state.level, current)) {
    path.push(current);
    current = { x: current.x + step.x, y: current.y + step.y };
  }

  return path;
}

export function tryMove(state: GameState, personId: string): MoveOutcome | null {
  const person = state.people.find((candidate) => candidate.id === personId);
  if (!person) return null;

  const path = buildPath(state, person);
  for (const cell of path) {
    const blockerPerson = state.people.find(
      (candidate) => candidate.id !== person.id && sameCell(candidate, cell),
    );
    if (blockerPerson) {
      return {
        kind: 'blocked',
        state,
        blockedCell: cell,
        blocker: 'person',
        blockerId: blockerPerson.id,
      };
    }
    if (state.level.walls.some((wall) => sameCell(wall, cell))) {
      return { kind: 'blocked', state, blockedCell: cell, blocker: 'wall' };
    }
    if (state.level.hazards.some((hazard) => sameCell(hazard, cell))) {
      return { kind: 'blocked', state, blockedCell: cell, blocker: 'hazard' };
    }
  }

  const people = state.people.map((candidate) => ({ ...candidate }));
  const movingPerson = people.find((candidate) => candidate.id === person.id);
  if (!movingPerson) return null;

  const rotated = new Set<string>();
  const adjacentOffsets: Cell[] = [
    { x: 0, y: 1 },
    { x: 1, y: 0 },
    { x: 0, y: -1 },
    { x: -1, y: 0 },
  ];

  for (const pathCell of path) {
    for (const offset of adjacentOffsets) {
      const adjacent = { x: pathCell.x + offset.x, y: pathCell.y + offset.y };
      const adjacentPerson = people.find(
        (candidate) => candidate.id !== movingPerson.id && sameCell(candidate, adjacent),
      );
      if (!adjacentPerson || rotated.has(adjacentPerson.id)) continue;

      adjacentPerson.direction = rotateClockwise(adjacentPerson.direction);
      rotated.add(adjacentPerson.id);
    }
  }

  return {
    kind: 'success',
    state: {
      level: state.level,
      people: people.filter((candidate) => candidate.id !== movingPerson.id),
    },
    path,
    rotatedPersonIds: [...rotated],
    evacuatedId: movingPerson.id,
  };
}

export function rotateClockwise(direction: Direction): Direction {
  return ((direction + 1) % 4) as Direction;
}

export function isInside(level: LevelData, cell: Cell): boolean {
  return cell.x >= 0 && cell.x < level.width && cell.y >= 0 && cell.y < level.height;
}

export function sameCell(left: Cell, right: Cell): boolean {
  return left.x === right.x && left.y === right.y;
}

function normalizeDirection(value: unknown): Direction {
  const number = Number(value);
  return ([0, 1, 2, 3] as number[]).includes(number) ? (number as Direction) : 0;
}

function normalizeCells(value: unknown): Cell[] {
  if (!Array.isArray(value)) return [];
  return value.map((cell) => {
    const value = cell as Partial<Cell>;
    return { x: Number(value.x ?? 0), y: Number(value.y ?? 0) };
  });
}
