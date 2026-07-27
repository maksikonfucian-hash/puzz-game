import { createGameState, findMatchIds, validateBlockPlacement } from '../src/arcade/engine';
import { ARCADE_LEVELS } from '../src/arcade/levels';
import { solveLevel } from '../src/arcade/solver';

let failed = false;

for (const level of ARCADE_LEVELS) {
  const placementErrors = validateBlockPlacement(level.blocks);
  const initialMatches = findMatchIds(level.blocks);
  const result = solveLevel(createGameState(level), level);
  const errors = [
    ...placementErrors,
    ...(initialMatches.size > 0
      ? [`starts with ${initialMatches.size} already-matched blocks`]
      : []),
    ...(!result.solved ? ['has no solution within the search limit'] : []),
    ...(result.minimumMoves !== level.parMoves
      ? [`parMoves=${level.parMoves}, solver minimum=${result.minimumMoves}`]
      : []),
  ];

  if (errors.length > 0) failed = true;
  const status = errors.length === 0 ? 'PASS' : 'FAIL';
  console.log(
    `${status} L${level.id} ${level.name}: min=${result.minimumMoves ?? '-'} ` +
      `goal=${level.goal.target} moves=${level.moveLimit} states=${result.visitedStates} ` +
      `branch=${result.averageBranchingFactor.toFixed(2)}`,
  );
  errors.forEach((error) => console.error(`  - ${error}`));
}

if (ARCADE_LEVELS.length !== 10) {
  failed = true;
  console.error(`Expected 10 levels, received ${ARCADE_LEVELS.length}`);
}

if (failed) process.exitCode = 1;
