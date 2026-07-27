import React, { memo } from 'react';
import { StyleSheet, View } from 'react-native';

import {
  ArcadeBlockSprite,
  type BlockCommand,
} from './ArcadeBlockSprite';
import { ParticleBurst } from './ParticleBurst';
import { arcadeColors } from './theme';
import {
  BOARD_COLUMNS,
  BOARD_ROWS,
  type ArcadeBlock,
  type BlockColor,
} from './types';

export type Burst = Readonly<{
  sequence: number;
  x: number;
  y: number;
  color: BlockColor;
  combo: number;
}>;

type Props = Readonly<{
  epoch: number;
  blocks: readonly ArcadeBlock[];
  cellSize: number;
  commands: Readonly<Record<string, BlockCommand>>;
  bursts: readonly Burst[];
  disabled: boolean;
  onBlockPress: (blockId: string) => void;
}>;

export const ArcadeBoard = memo(function ArcadeBoard({
  epoch,
  blocks,
  cellSize,
  commands,
  bursts,
  disabled,
  onBlockPress,
}: Props) {
  const width = cellSize * BOARD_COLUMNS;
  const height = cellSize * BOARD_ROWS;

  return (
    <View
      accessibilityLabel="7 by 9 arcade block board"
      pointerEvents={disabled ? 'none' : 'auto'}
      style={[styles.frame, { width: width + 8, height: height + 8 }]}
    >
      <View style={[styles.board, { width, height }]}>
        <BoardGrid cellSize={cellSize} />
        {blocks.map((block) => (
          <ArcadeBlockSprite
            key={`${epoch}-${block.id}`}
            block={block}
            cellSize={cellSize}
            command={commands[block.id]}
            onPress={onBlockPress}
          />
        ))}
        {bursts.map((burst) => (
          <ParticleBurst key={burst.sequence} {...burst} />
        ))}
      </View>
    </View>
  );
});

const BoardGrid = memo(function BoardGrid({
  cellSize,
}: Readonly<{ cellSize: number }>) {
  return (
    <View pointerEvents="none" style={StyleSheet.absoluteFill}>
      {Array.from({ length: BOARD_COLUMNS - 1 }, (_, index) => (
        <View
          key={`column-${index}`}
          style={[
            styles.verticalRidge,
            { left: (index + 1) * cellSize - 1 },
          ]}
        />
      ))}
      {Array.from({ length: BOARD_ROWS - 1 }, (_, index) => (
        <View
          key={`row-${index}`}
          style={[
            styles.horizontalRidge,
            { top: (index + 1) * cellSize - 1 },
          ]}
        />
      ))}
    </View>
  );
});

const styles = StyleSheet.create({
  frame: {
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: arcadeColors.boardEdge,
    borderRadius: 13,
    borderWidth: 2,
    borderColor: '#29465D',
  },
  board: {
    backgroundColor: arcadeColors.board,
    borderRadius: 8,
    overflow: 'hidden',
  },
  verticalRidge: {
    position: 'absolute',
    top: 0,
    bottom: 0,
    width: 2,
    backgroundColor: arcadeColors.boardRidge,
    opacity: 0.38,
  },
  horizontalRidge: {
    position: 'absolute',
    left: 0,
    right: 0,
    height: 2,
    backgroundColor: arcadeColors.boardRidge,
    opacity: 0.38,
  },
});
