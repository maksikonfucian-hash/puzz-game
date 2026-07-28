import React, { memo, useEffect } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import Animated, {
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withSequence,
  withTiming,
} from 'react-native-reanimated';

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
  combo: number;
  disabled: boolean;
  reducedMotion: boolean;
  onBlockPress: (blockId: string) => void;
}>;

export const ArcadeBoard = memo(function ArcadeBoard({
  epoch,
  blocks,
  cellSize,
  commands,
  bursts,
  combo,
  disabled,
  reducedMotion,
  onBlockPress,
}: Props) {
  const width = cellSize * BOARD_COLUMNS;
  const height = cellSize * BOARD_ROWS;
  const energy = useSharedValue(0);
  const impulse = useSharedValue(0);

  useEffect(() => {
    if (combo < 2) {
      energy.value = withTiming(0, { duration: reducedMotion ? 0 : 180 });
      return;
    }
    energy.value = withSequence(
      withTiming(Math.min(1, combo * 0.23), {
        duration: reducedMotion ? 0 : 80,
      }),
      withTiming(0.18, { duration: reducedMotion ? 0 : 260 }),
    );
    if (combo >= 4 && !reducedMotion) {
      impulse.value = withSequence(
        withTiming(1, { duration: 35 }),
        withTiming(-0.7, { duration: 45 }),
        withTiming(0.35, { duration: 45 }),
        withTiming(0, { duration: 55, easing: Easing.out(Easing.cubic) }),
      );
    }
  }, [combo, energy, impulse, reducedMotion]);

  const frameStyle = useAnimatedStyle(() => ({
    transform: [
      { translateX: impulse.value * 4 },
      { rotate: `${impulse.value * 0.35}deg` },
    ],
  }));
  const glowStyle = useAnimatedStyle(() => ({
    opacity: 0.18 + energy.value * 0.72,
  }));

  return (
    <Animated.View
      accessibilityLabel="7 by 9 magnetic launch chamber"
      style={[
        styles.machine,
        { width: width + 24, height: height + 44 },
        frameStyle,
      ]}
    >
      <View style={styles.chamberCap}>
        <View style={styles.statusLamp} />
        <Text style={styles.chamberLabel}>MAGNETIC LAUNCH CHAMBER</Text>
        <View style={[styles.statusLamp, styles.statusLampActive]} />
      </View>
      <View style={styles.frameRailLeft}>
        <FrameBolts />
      </View>
      <View style={styles.frameRailRight}>
        <FrameBolts />
      </View>
      <View
        pointerEvents={disabled ? 'none' : 'auto'}
        style={[styles.board, { width, height }]}
      >
        <BoardGrid cellSize={cellSize} />
        <Animated.View
          pointerEvents="none"
          style={[StyleSheet.absoluteFill, styles.energyWash, glowStyle]}
        />
        {blocks.map((block) => (
          <ArcadeBlockSprite
            key={`${epoch}-${block.id}`}
            block={block}
            cellSize={cellSize}
            command={commands[block.id]}
            disabled={disabled}
            onPress={onBlockPress}
            reducedMotion={reducedMotion}
          />
        ))}
        {bursts.map((burst) => (
          <ParticleBurst
            key={burst.sequence}
            {...burst}
            reducedMotion={reducedMotion}
          />
        ))}
        <View pointerEvents="none" style={styles.magnetShelf}>
          {Array.from({ length: BOARD_COLUMNS }, (_, index) => (
            <View key={index} style={styles.magnetSlot} />
          ))}
        </View>
      </View>
    </Animated.View>
  );
});

const BoardGrid = memo(function BoardGrid({
  cellSize,
}: Readonly<{ cellSize: number }>) {
  return (
    <View pointerEvents="none" style={StyleSheet.absoluteFill}>
      <View style={styles.launchGate}>
        <View style={styles.launchGateBeam} />
        <View style={styles.launchGateCore} />
        <View style={styles.launchGateBeam} />
      </View>
      {Array.from({ length: BOARD_COLUMNS }, (_, index) => (
        <View
          key={`guide-${index}`}
          style={[
            styles.guideRail,
            {
              left: index * cellSize + cellSize * 0.5 - 2,
              top: cellSize * 0.82,
              bottom: cellSize * 0.45,
            },
          ]}
        >
          <View style={styles.guideDash} />
          <View style={[styles.guideDash, styles.guideDashMiddle]} />
          <View style={[styles.guideDash, styles.guideDashBottom]} />
        </View>
      ))}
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

function FrameBolts() {
  return (
    <>
      <View style={styles.bolt} />
      <View style={[styles.bolt, styles.boltMiddle]} />
      <View style={[styles.bolt, styles.boltBottom]} />
    </>
  );
}

const styles = StyleSheet.create({
  machine: {
    paddingHorizontal: 12,
    paddingTop: 32,
    paddingBottom: 12,
    borderRadius: 20,
    borderWidth: 4,
    borderColor: arcadeColors.cream,
    backgroundColor: arcadeColors.labOrange,
  },
  chamberCap: {
    position: 'absolute',
    left: 16,
    right: 16,
    top: 4,
    height: 27,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 7,
    borderRadius: 8,
    backgroundColor: arcadeColors.ink,
  },
  chamberLabel: {
    color: arcadeColors.cream,
    fontSize: 9,
    lineHeight: 12,
    fontWeight: '900',
    letterSpacing: 0.8,
  },
  statusLamp: {
    width: 7,
    height: 7,
    borderRadius: 4,
    backgroundColor: arcadeColors.sun,
  },
  statusLampActive: {
    backgroundColor: arcadeColors.success,
  },
  frameRailLeft: {
    position: 'absolute',
    left: 2,
    top: 42,
    bottom: 16,
    width: 10,
    borderRadius: 5,
    backgroundColor: arcadeColors.labOrangeDark,
  },
  frameRailRight: {
    position: 'absolute',
    right: 2,
    top: 42,
    bottom: 16,
    width: 10,
    borderRadius: 5,
    backgroundColor: arcadeColors.labOrangeDark,
  },
  bolt: {
    position: 'absolute',
    left: 2,
    top: 12,
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: arcadeColors.cream,
  },
  boltMiddle: {
    top: '49%',
  },
  boltBottom: {
    top: undefined,
    bottom: 12,
  },
  board: {
    backgroundColor: arcadeColors.board,
    borderRadius: 10,
    borderWidth: 3,
    borderColor: arcadeColors.inkDeep,
    overflow: 'hidden',
  },
  energyWash: {
    backgroundColor: arcadeColors.boardGlow,
  },
  launchGate: {
    position: 'absolute',
    top: 8,
    left: 12,
    right: 12,
    height: 18,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  launchGateBeam: {
    flex: 1,
    height: 4,
    borderRadius: 2,
    backgroundColor: arcadeColors.boardGlow,
    opacity: 0.55,
  },
  launchGateCore: {
    width: 15,
    height: 15,
    borderRadius: 8,
    backgroundColor: arcadeColors.sun,
    borderWidth: 3,
    borderColor: arcadeColors.cream,
  },
  guideRail: {
    position: 'absolute',
    width: 4,
    borderRadius: 2,
    backgroundColor: arcadeColors.boardRidge,
    opacity: 0.28,
  },
  guideDash: {
    position: 'absolute',
    left: -2,
    top: '18%',
    width: 8,
    height: 3,
    borderRadius: 2,
    backgroundColor: arcadeColors.boardGlow,
  },
  guideDashMiddle: {
    top: '48%',
  },
  guideDashBottom: {
    top: '78%',
  },
  verticalRidge: {
    position: 'absolute',
    top: 0,
    bottom: 0,
    width: 2,
    backgroundColor: arcadeColors.boardRidge,
    opacity: 0.34,
  },
  horizontalRidge: {
    position: 'absolute',
    left: 0,
    right: 0,
    height: 2,
    backgroundColor: arcadeColors.boardRidge,
    opacity: 0.34,
  },
  magnetShelf: {
    position: 'absolute',
    left: 4,
    right: 4,
    bottom: 2,
    height: 7,
    flexDirection: 'row',
    gap: 4,
  },
  magnetSlot: {
    flex: 1,
    borderRadius: 4,
    backgroundColor: arcadeColors.boardGlow,
    opacity: 0.48,
  },
});
