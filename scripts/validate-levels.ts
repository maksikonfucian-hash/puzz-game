import levelsSource from '../src/data/levels.json';
import { validateLevelsSource } from '../src/game/levelValidation';

const report = validateLevelsSource(levelsSource);

for (const { level, solver, metrics } of report.validatedLevels) {
  if (solver.solvable) {
    console.log(
      `Level ${level.level}: area ${metrics.boardArea}, occupied ${metrics.occupiedCells}, density ${metrics.densityPercentage.toFixed(1)}%, minimum ${solver.minimumMoves}, branching ${metrics.branchingFactor.toFixed(2)}, difficulty ${metrics.estimatedDifficulty} (${metrics.difficultyScore.toFixed(1)}), visited ${solver.visitedStates}, solution ${solver.solution.join(' -> ')}`,
    );
  } else {
    console.log(
      `Level ${level.level}: unsolvable, visited ${solver.visitedStates}${solver.limitReached ? ', safety limit reached' : ''}`,
    );
  }
}

for (const warning of report.warnings) console.warn(`WARNING: ${warning}`);
for (const error of report.errors) console.error(`ERROR: ${error}`);

if (report.errors.length > 0) {
  process.exitCode = 1;
} else {
  console.log(
    `Validated ${report.levels.length} levels: all structurally valid and solvable (${report.warnings.length} warning${report.warnings.length === 1 ? '' : 's'}).`,
  );
}
