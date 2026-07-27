import {
  createGameState,
  tryMove,
  type LevelData,
} from './engine';
import type { SolverResult } from './solver';

export type EstimatedDifficulty =
  | 'gentle'
  | 'developing'
  | 'strategic'
  | 'expert';

export type LevelMetrics = {
  boardArea: number;
  occupiedCells: number;
  densityPercentage: number;
  initialSuccessfulMoves: number;
  branchingFactor: number;
  difficultyScore: number;
  estimatedDifficulty: EstimatedDifficulty;
};

export function analyzeLevel(
  level: LevelData,
  solverResult: SolverResult,
): LevelMetrics {
  const boardArea = level.width * level.height;
  const occupiedCells =
    level.people.length + level.walls.length + level.hazards.length;
  const initialState = createGameState(level);
  const initialSuccessfulMoves = initialState.people.filter(
    (person) => tryMove(initialState, person.id)?.kind === 'success',
  ).length;
  const minimumMoves = solverResult.minimumMoves ?? level.people.length;
  const obstacleCount = level.walls.length + level.hazards.length;
  const constrainedBonus =
    initialSuccessfulMoves === 0
      ? 3
      : Math.max(0, level.people.length - initialSuccessfulMoves) * 0.45;
  const score =
    minimumMoves * 0.8 +
    obstacleCount * 0.28 +
    constrainedBonus +
    Math.max(0, 1.4 - solverResult.branchingFactor) * 1.2;

  return {
    boardArea,
    occupiedCells,
    densityPercentage:
      boardArea === 0 ? 0 : (occupiedCells / boardArea) * 100,
    initialSuccessfulMoves,
    branchingFactor: solverResult.branchingFactor,
    difficultyScore: score,
    estimatedDifficulty:
      score < 3
        ? 'gentle'
        : score < 5.5
          ? 'developing'
          : score < 8
            ? 'strategic'
            : 'expert',
  };
}
