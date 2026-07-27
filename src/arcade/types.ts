export const BOARD_COLUMNS = 7;
export const BOARD_ROWS = 9;

export type BlockColor = 'coral' | 'cyan' | 'lime' | 'sun' | 'violet';
export type Direction = 'up' | 'right' | 'down' | 'left';
export type GameStatus = 'playing' | 'won' | 'lost';

export type ArcadeBlock = Readonly<{
  id: string;
  color: BlockColor;
  direction: Direction;
  row: number;
  column: number;
}>;

export type ArcadeGoal = Readonly<{
  target: number;
}>;

export type ArcadeLevel = Readonly<{
  id: number;
  name: string;
  moveLimit: number;
  goal: ArcadeGoal;
  blocks: readonly ArcadeBlock[];
  parMoves: number;
}>;

export type ArcadeGameState = Readonly<{
  levelId: number;
  blocks: readonly ArcadeBlock[];
  movesRemaining: number;
  goalProgress: number;
  removed: number;
  combo: number;
  status: GameStatus;
}>;

export type GravityMove = Readonly<{
  id: string;
  fromRow: number;
  toRow: number;
}>;

export type LaunchStep = Readonly<{
  type: 'launch';
  block: ArcadeBlock;
  distance: number;
}>;

export type GravityStep = Readonly<{
  type: 'gravity';
  blocks: readonly ArcadeBlock[];
  moves: readonly GravityMove[];
}>;

export type MatchStep = Readonly<{
  type: 'match';
  blocks: readonly ArcadeBlock[];
  removed: readonly ArcadeBlock[];
  combo: number;
}>;

export type ResolutionStep = LaunchStep | GravityStep | MatchStep;

export type BlockedMove = Readonly<{
  kind: 'blocked';
  block: ArcadeBlock;
  nextState: ArcadeGameState;
  steps: readonly [];
}>;

export type SuccessfulMove = Readonly<{
  kind: 'success';
  block: ArcadeBlock;
  nextState: ArcadeGameState;
  steps: readonly ResolutionStep[];
}>;

export type MoveResolution = BlockedMove | SuccessfulMove;

export type SolverResult = Readonly<{
  solved: boolean;
  minimumMoves: number | null;
  solution: readonly string[];
  visitedStates: number;
  expandedStates: number;
  maximumFrontier: number;
  averageBranchingFactor: number;
}>;
