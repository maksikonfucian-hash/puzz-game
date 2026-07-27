import {
  createGameState,
  tryMove,
  type GameState,
  type LevelData,
} from './engine';

export type SolverResult = {
  solvable: boolean;
  minimumMoves: number | null;
  visitedStates: number;
  expandedStates: number;
  successfulTransitions: number;
  branchingFactor: number;
  limitReached: boolean;
  solution: string[];
};

type QueueEntry = {
  state: GameState;
  solution: string[];
};

export function solveLevel(
  level: LevelData,
  safetyLimit = 100_000,
): SolverResult {
  const initialState = createGameState(level);
  const queue: QueueEntry[] = [{ state: initialState, solution: [] }];
  const visited = new Set<string>([serializeGameState(initialState)]);
  let cursor = 0;
  let expandedStates = 0;
  let successfulTransitions = 0;

  while (cursor < queue.length) {
    const current = queue[cursor];
    cursor += 1;
    if (current.state.people.length === 0) {
      return {
        solvable: true,
        minimumMoves: current.solution.length,
        visitedStates: visited.size,
        expandedStates,
        successfulTransitions,
        branchingFactor: calculateBranchingFactor(
          successfulTransitions,
          expandedStates,
        ),
        limitReached: false,
        solution: current.solution,
      };
    }

    expandedStates += 1;
    const people = [...current.state.people].sort((left, right) =>
      compareIds(left.id, right.id),
    );
    for (const person of people) {
      const outcome = tryMove(current.state, person.id);
      if (!outcome || outcome.kind !== 'success') continue;
      successfulTransitions += 1;
      const serialized = serializeGameState(outcome.state);
      if (visited.has(serialized)) continue;
      if (visited.size >= safetyLimit) {
        return {
          solvable: false,
          minimumMoves: null,
          visitedStates: visited.size,
          expandedStates,
          successfulTransitions,
          branchingFactor: calculateBranchingFactor(
            successfulTransitions,
            expandedStates,
          ),
          limitReached: true,
          solution: [],
        };
      }
      visited.add(serialized);
      queue.push({
        state: outcome.state,
        solution: [...current.solution, person.id],
      });
    }
  }

  return {
    solvable: false,
    minimumMoves: null,
    visitedStates: visited.size,
    expandedStates,
    successfulTransitions,
    branchingFactor: calculateBranchingFactor(
      successfulTransitions,
      expandedStates,
    ),
    limitReached: false,
    solution: [],
  };
}

export function serializeGameState(state: GameState): string {
  return [...state.people]
    .sort((left, right) => compareIds(left.id, right.id))
    .map(
      (person) =>
        `${person.id}:${person.x},${person.y},${person.direction}`,
    )
    .join('|');
}

function compareIds(left: string, right: string): number {
  if (left < right) return -1;
  if (left > right) return 1;
  return 0;
}

function calculateBranchingFactor(
  successfulTransitions: number,
  expandedStates: number,
): number {
  if (expandedStates === 0) return 0;
  return successfulTransitions / expandedStates;
}
