import React, { memo, useEffect, useMemo, useRef } from 'react';
import {
  Animated,
  Easing,
  PixelRatio,
  StyleSheet,
  View,
} from 'react-native';

import type {
  Cell,
  Direction,
  GameState,
  MoveOutcome,
  Person,
} from '../../game/engine';
import {
  HazardArtwork,
  WallArtwork,
} from '../art/ProductionArt';
import {
  colors,
  layout,
  radii,
  shadows,
  spacing,
} from '../../theme/gameTheme';
import {
  chapterForLevel,
  type ChapterTheme,
} from '../../theme/chapterTheme';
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
  reducedMotion: boolean;
  onPersonPress: (person: Person) => void;
  onLaunchComplete: (personId: string, sessionId: number) => void;
  onRotationComplete: (personId: string, sessionId: number) => void;
};

export function createBoardGeometry(
  level: GameState['level'],
  maxWidth: number,
  maxHeight: number,
): BoardGeometry {
  const padding = spacing.xs;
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
  reducedMotion,
  onPersonPress,
  onLaunchComplete,
  onRotationComplete,
}: GameBoardProps) {
  const geometry = useMemo(
    () => createBoardGeometry(game.level, maxWidth, maxHeight),
    [game.level, maxHeight, maxWidth],
  );
  const chapter = chapterForLevel(game.level.level);
  const appearance = useRef(new Animated.Value(reducedMotion ? 1 : 0)).current;

  useEffect(() => {
    if (reducedMotion) {
      appearance.setValue(1);
      return;
    }
    const animation = Animated.timing(appearance, {
      toValue: 1,
      duration: 220,
      easing: Easing.out(Easing.cubic),
      useNativeDriver: true,
    });
    animation.start();
    return () => {
      animation.stop();
      appearance.stopAnimation();
    };
  }, [appearance, reducedMotion]);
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
    <Animated.View
      accessibilityLabel={`Puzzle board, ${game.level.width} by ${game.level.height}`}
      style={[
        styles.board,
        shadows.raised,
        {
          width: geometry.boardWidth,
          height: geometry.boardHeight,
          borderColor: chapter.boardEdge,
          backgroundColor: chapter.board,
          opacity: appearance,
          transform: [
            {
              scale: appearance.interpolate({
                inputRange: [0, 1],
                outputRange: [0.985, 1],
              }),
            },
          ],
        },
      ]}
    >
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
            x={cell.x}
            y={cell.y}
            size={geometry.cellSize}
            left={position.left}
            top={position.top}
            wall={wallKeys.has(key)}
            hazard={hazardKeys.has(key)}
            blockerHighlighted={blockerHighlighted}
            chapter={chapter}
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
            reducedMotion={reducedMotion}
            onPress={() => onPersonPress(person)}
            onLaunchComplete={onLaunchComplete}
            onRotationComplete={onRotationComplete}
          />
        );
      })}
    </Animated.View>
  );
}

function BoardCellComponent({
  x,
  y,
  size,
  left,
  top,
  wall,
  hazard,
  blockerHighlighted,
  chapter,
}: {
  x: number;
  y: number;
  size: number;
  left: number;
  top: number;
  wall: boolean;
  hazard: boolean;
  blockerHighlighted: boolean;
  chapter: ChapterTheme;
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
          backgroundColor:
            (x + y) % 2 === 0 ? chapter.cell : chapter.cellAlt,
          borderColor: chapter.grid,
        },
        blockerHighlighted && styles.blockedCell,
      ]}
    >
      {wall && (
        <View style={styles.obstacle}>
          <WallArtwork size={size * layout.obstacleCellRatio} />
        </View>
      )}
      {hazard && (
        <View style={styles.obstacle}>
          <HazardArtwork size={size * layout.obstacleCellRatio} />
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
    borderWidth: 1.25,
    borderColor: colors.boardEdge,
    backgroundColor: colors.boardSurface,
    overflow: 'visible',
  },
  cell: {
    position: 'absolute',
    borderWidth: 0.65,
    borderColor: colors.gridLine,
    alignItems: 'center',
    justifyContent: 'center',
  },
  blockedCell: {
    borderWidth: 2,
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
