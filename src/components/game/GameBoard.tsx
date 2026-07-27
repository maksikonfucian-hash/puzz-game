import React, { memo, useMemo } from 'react';
import { PixelRatio, StyleSheet, View } from 'react-native';

import { HazardArtwork } from '../../art/HazardArtwork';
import { WallArtwork } from '../../art/WallArtwork';
import type {
  Cell,
  Direction,
  GameState,
  MoveOutcome,
  Person,
} from '../../game/engine';
import {
  colors,
  radii,
  shadows,
  spacing,
} from '../../theme/gameTheme';
import {
  AgentToken,
  type LaunchMotion,
  type RotationTransition,
} from './AgentToken';

export type SuccessOutcome = Extract<MoveOutcome, { kind: 'success' }>;

export type ActiveMove = {
  person: Person;
  outcome: SuccessOutcome;
  committedMoveCount: number;
  sessionId: number;
};

export type BlockedFeedback = {
  agentId: string;
  blockedCell: Cell;
  blocker: 'wall' | 'hazard' | 'person';
  blockerId?: string;
  sequence: number;
};

export type BoardGeometry = {
  cellSize: number;
  gridWidth: number;
  gridHeight: number;
  boardWidth: number;
  boardHeight: number;
  padding: number;
  cellPosition: (x: number, y: number) => {
    left: number;
    top: number;
    centerX: number;
    centerY: number;
  };
  launchVector: (person: Person) => {
    translateX: number;
    translateY: number;
  };
};

type GameBoardProps = {
  game: GameState;
  maxWidth: number;
  maxHeight: number;
  activeMove: ActiveMove | null;
  blockedFeedback: BlockedFeedback | null;
  hintAgentId: string | null;
  tutorialAgentId: string | null;
  rotationTransitions: Record<string, RotationTransition>;
  inputLocked: boolean;
  onPersonPress: (person: Person) => void;
  onLaunchComplete: (personId: string, sessionId: number) => void;
  onRotationComplete: (personId: string, sessionId: number) => void;
};

export function createBoardGeometry(
  level: GameState['level'],
  maxWidth: number,
  maxHeight: number,
): BoardGeometry {
  const padding = spacing.sm;
  const maxGridWidth = Math.max(1, maxWidth - padding * 2);
  const maxGridHeight = Math.max(1, maxHeight - padding * 2);
  const exactCandidate = Math.min(
    maxGridWidth / level.width,
    maxGridHeight / level.height,
  );
  const roundedCandidate = PixelRatio.roundToNearestPixel(exactCandidate);
  const roundedFits =
    roundedCandidate * level.width <= maxGridWidth + 0.001 &&
    roundedCandidate * level.height <= maxGridHeight + 0.001;
  const cellSize = roundedFits ? roundedCandidate : exactCandidate;
  const gridWidth = cellSize * level.width;
  const gridHeight = cellSize * level.height;
  const boardWidth = gridWidth + padding * 2;
  const boardHeight = gridHeight + padding * 2;

  const cellPosition = (x: number, y: number) => {
    const left = padding + x * cellSize;
    const top = padding + (level.height - 1 - y) * cellSize;
    return {
      left,
      top,
      centerX: left + cellSize / 2,
      centerY: top + cellSize / 2,
    };
  };

  const launchVector = (person: Person) => {
    const { centerX, centerY } = cellPosition(person.x, person.y);
    const overshoot = cellSize * 0.84;
    const leftEdge = padding;
    const topEdge = padding;
    const rightEdge = padding + gridWidth;
    const bottomEdge = padding + gridHeight;
    const vectors: Record<Direction, { translateX: number; translateY: number }> = {
      0: { translateX: 0, translateY: -(centerY - topEdge + overshoot) },
      1: { translateX: rightEdge - centerX + overshoot, translateY: 0 },
      2: { translateX: 0, translateY: bottomEdge - centerY + overshoot },
      3: { translateX: -(centerX - leftEdge + overshoot), translateY: 0 },
    };
    return vectors[person.direction];
  };

  return {
    cellSize,
    gridWidth,
    gridHeight,
    boardWidth,
    boardHeight,
    padding,
    cellPosition,
    launchVector,
  };
}

export function GameBoard({
  game,
  maxWidth,
  maxHeight,
  activeMove,
  blockedFeedback,
  hintAgentId,
  tutorialAgentId,
  rotationTransitions,
  inputLocked,
  onPersonPress,
  onLaunchComplete,
  onRotationComplete,
}: GameBoardProps) {
  const geometry = useMemo(
    () => createBoardGeometry(game.level, maxWidth, maxHeight),
    [game.level, maxHeight, maxWidth],
  );
  const wallKeys = useMemo(
    () => new Set(game.level.walls.map(cellKey)),
    [game.level.walls],
  );
  const hazardKeys = useMemo(
    () => new Set(game.level.hazards.map(cellKey)),
    [game.level.hazards],
  );
  const cells = useMemo(
    () =>
      Array.from({ length: game.level.width * game.level.height }, (_, index) => ({
        x: index % game.level.width,
        y: Math.floor(index / game.level.width),
      })),
    [game.level.height, game.level.width],
  );

  return (
    <View
      accessibilityLabel={`Puzzle board, ${game.level.width} by ${game.level.height}`}
      style={[
        styles.board,
        shadows.raised,
        { width: geometry.boardWidth, height: geometry.boardHeight },
      ]}
    >
      <View pointerEvents="none" style={styles.boardDepth} />
      <View
        pointerEvents="none"
        style={[
          styles.boardSurface,
          {
            left: geometry.padding - 3,
            top: geometry.padding - 3,
            width: geometry.gridWidth + 6,
            height: geometry.gridHeight + 6,
          },
        ]}
      />
      <View pointerEvents="none" style={styles.rimHighlight} />
      {cells.map((cell) => {
        const key = cellKey(cell);
        const position = geometry.cellPosition(cell.x, cell.y);
        const blockerHighlighted =
          blockedFeedback?.blockedCell.x === cell.x &&
          blockedFeedback.blockedCell.y === cell.y &&
          blockedFeedback.blocker !== 'person';
        return (
          <BoardCell
            key={key}
            size={geometry.cellSize}
            left={position.left}
            top={position.top}
            wall={wallKeys.has(key)}
            hazard={hazardKeys.has(key)}
            blockerHighlighted={blockerHighlighted}
          />
        );
      })}
      {game.people.map((person) => {
        const position = geometry.cellPosition(person.x, person.y);
        const launch: LaunchMotion | undefined =
          activeMove?.person.id === person.id
            ? {
                sessionId: activeMove.sessionId,
                ...geometry.launchVector(person),
              }
            : undefined;
        return (
          <AgentToken
            key={person.id}
            person={person}
            cellSize={geometry.cellSize}
            left={position.left}
            top={position.top}
            disabled={inputLocked}
            blockedSequence={
              blockedFeedback?.agentId === person.id
                ? blockedFeedback.sequence
                : undefined
            }
            highlighted={hintAgentId === person.id || tutorialAgentId === person.id}
            blockerHighlighted={blockedFeedback?.blockerId === person.id}
            launch={launch}
            rotation={rotationTransitions[person.id]}
            onPress={() => onPersonPress(person)}
            onLaunchComplete={onLaunchComplete}
            onRotationComplete={onRotationComplete}
          />
        );
      })}
    </View>
  );
}

function BoardCellComponent({
  size,
  left,
  top,
  wall,
  hazard,
  blockerHighlighted,
}: {
  size: number;
  left: number;
  top: number;
  wall: boolean;
  hazard: boolean;
  blockerHighlighted: boolean;
}) {
  return (
    <View
      style={[
        styles.cell,
        {
          width: size,
          height: size,
          left,
          top,
          backgroundColor: colors.cellSurface,
        },
        blockerHighlighted && styles.blockedCell,
      ]}
    >
      {wall && (
        <View style={styles.obstacle}>
          <WallArtwork size={size * 0.84} />
        </View>
      )}
      {hazard && (
        <View style={styles.obstacle}>
          <HazardArtwork size={size * 0.82} />
        </View>
      )}
    </View>
  );
}

const BoardCell = memo(BoardCellComponent);

function cellKey(cell: Cell): string {
  return `${cell.x}:${cell.y}`;
}

const styles = StyleSheet.create({
  board: {
    alignSelf: 'center',
    position: 'relative',
    borderRadius: radii.board,
    borderWidth: 3,
    borderColor: colors.boardRim,
    backgroundColor: colors.boardShell,
    overflow: 'visible',
  },
  boardDepth: {
    position: 'absolute',
    left: 2,
    right: 2,
    top: 7,
    bottom: -8,
    borderRadius: radii.board,
    backgroundColor: colors.boardShellDark,
    zIndex: -2,
  },
  boardSurface: {
    position: 'absolute',
    borderRadius: radii.lg,
    backgroundColor: colors.boardSurfaceDark,
    borderWidth: 2,
    borderColor: 'rgba(42,35,90,0.18)',
    zIndex: -1,
  },
  rimHighlight: {
    position: 'absolute',
    left: 18,
    right: 42,
    top: 5,
    height: 5,
    borderRadius: radii.pill,
    backgroundColor: colors.highlight,
    opacity: 0.55,
  },
  cell: {
    position: 'absolute',
    borderWidth: 1,
    borderColor: 'rgba(61,70,105,0.11)',
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 7,
    transform: [{ scale: 0.96 }],
  },
  blockedCell: {
    borderWidth: 3,
    borderColor: colors.danger,
    backgroundColor: colors.dangerSoft,
  },
  obstacle: {
    width: '100%',
    height: '100%',
    alignItems: 'center',
    justifyContent: 'center',
  },
});
