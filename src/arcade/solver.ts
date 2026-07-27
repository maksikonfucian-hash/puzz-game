import { isLaunchPathClear, resolveMove, stateKey } from './engine';
import type { ArcadeGameState, ArcadeLevel, SolverResult } from './types';

export function solveLevel(
  initialState: ArcadeGameState,
  level: ArcadeLevel,
  stateLimit = 100_000,
): SolverResult {
  const visited = new Set<string>();
  let expandedStates = 0;
  let branchCount = 0;
  let maximumFrontier = 1;
  let solution: readonly string[] | null = null;

  function visit(state: ArcadeGameState, path: readonly string[]): boolean {
    if (state.status === 'won') {
      solution = path;
      return true;
    }
    if (state.status !== 'playing' || visited.size >= stateLimit) return false;

    const key = stateKey(state);
    if (visited.has(key)) return false;
    visited.add(key);
    expandedStates += 1;
    maximumFrontier = Math.max(maximumFrontier, path.length + 1);

    const choices = state.blocks
      .filter((block) => isLaunchPathClear(state.blocks, block))
      .map((block) => resolveMove(state, block.id, level.goal.target))
      .filter((move) => move.kind === 'success')
      .sort(
        (left, right) =>
          left.nextState.removed -
          state.removed -
          (right.nextState.removed - state.removed),
      );
    branchCount += choices.length;

    for (const choice of choices) {
      if (visit(choice.nextState, [...path, choice.block.id])) return true;
    }
    return false;
  }

  const solved = visit(initialState, []);
  return {
    solved,
    // One successful launch advances the launch goal by exactly one, so any
    // valid solution has this exact lower bound.
    minimumMoves: solved
      ? Math.max(0, level.goal.target - initialState.goalProgress)
      : null,
    solution: solution ?? [],
    visitedStates: visited.size,
    expandedStates,
    maximumFrontier,
    averageBranchingFactor:
      expandedStates === 0 ? 0 : branchCount / expandedStates,
  };
}
