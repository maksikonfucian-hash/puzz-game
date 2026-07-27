import React, { memo, useEffect } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import Animated, {
  Easing,
  cancelAnimation,
  useAnimatedStyle,
  useSharedValue,
  withSequence,
  withSpring,
  withTiming,
} from 'react-native-reanimated';

import { blockPalette } from './theme';
import type { ArcadeBlock, Direction } from './types';

export type BlockCommand =
  | Readonly<{ sequence: number; kind: 'blocked'; direction: Direction }>
  | Readonly<{ sequence: number; kind: 'launch'; direction: Direction }>
  | Readonly<{ sequence: number; kind: 'gravity' }>
  | Readonly<{ sequence: number; kind: 'match'; combo: number }>;

type Props = Readonly<{
  block: ArcadeBlock;
  cellSize: number;
  command?: BlockCommand;
  onPress: (blockId: string) => void;
}>;

const ARROW: Record<Direction, string> = {
  up: '↑',
  right: '→',
  down: '↓',
  left: '←',
};

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

export const ArcadeBlockSprite = memo(function ArcadeBlockSprite({
  block,
  cellSize,
  command,
  onPress,
}: Props) {
  const x = useSharedValue(block.column * cellSize);
  const y = useSharedValue(block.row * cellSize);
  const scaleX = useSharedValue(1);
  const scaleY = useSharedValue(1);
  const opacity = useSharedValue(1);
  const trailOpacity = useSharedValue(0);
  const palette = blockPalette[block.color];

  useEffect(() => {
    if (!command) return;
    const targetX = block.column * cellSize;
    const targetY = block.row * cellSize;

    if (command.kind === 'gravity') {
      y.value = withTiming(targetY, {
        duration: 230,
        easing: Easing.out(Easing.cubic),
      });
      x.value = targetX;
      return;
    }

    if (command.kind === 'blocked') {
      const vector = directionVector(command.direction, cellSize * 0.12);
      scaleX.value = withSequence(
        withTiming(0.86, { duration: 65 }),
        withSpring(1, { damping: 9, stiffness: 320 }),
      );
      scaleY.value = withSequence(
        withTiming(1.12, { duration: 65 }),
        withSpring(1, { damping: 9, stiffness: 320 }),
      );
      x.value = withSequence(
        withTiming(targetX + vector.x, { duration: 70 }),
        withSpring(targetX, { damping: 8, stiffness: 420 }),
      );
      y.value = withSequence(
        withTiming(targetY + vector.y, { duration: 70 }),
        withSpring(targetY, { damping: 8, stiffness: 420 }),
      );
      return;
    }

    if (command.kind === 'launch') {
      const vector = directionVector(command.direction, cellSize * 10);
      trailOpacity.value = withSequence(
        withTiming(0.72, { duration: 90 }),
        withTiming(0, { duration: 190 }),
      );
      scaleX.value = withSequence(
        withTiming(
          command.direction === 'left' || command.direction === 'right'
            ? 0.78
            : 1.12,
          { duration: 75 },
        ),
        withTiming(1, { duration: 65 }),
      );
      scaleY.value = withSequence(
        withTiming(
          command.direction === 'up' || command.direction === 'down'
            ? 0.78
            : 1.12,
          { duration: 75 },
        ),
        withTiming(1, { duration: 65 }),
      );
      x.value = withSequence(
        withTiming(targetX, { duration: 90 }),
        withTiming(targetX + vector.x, {
          duration: 220,
          easing: Easing.in(Easing.cubic),
        }),
      );
      y.value = withSequence(
        withTiming(targetY, { duration: 90 }),
        withTiming(targetY + vector.y, {
          duration: 220,
          easing: Easing.in(Easing.cubic),
        }),
      );
      return;
    }

    const power = Math.min(1.32, 1.12 + command.combo * 0.05);
    scaleX.value = withSequence(
      withTiming(power, { duration: 105 }),
      withTiming(0, { duration: 145, easing: Easing.in(Easing.back(1.4)) }),
    );
    scaleY.value = withSequence(
      withTiming(power, { duration: 105 }),
      withTiming(0, { duration: 145, easing: Easing.in(Easing.back(1.4)) }),
    );
    opacity.value = withTiming(0, { duration: 250 });
  }, [
    block.column,
    block.row,
    cellSize,
    command,
    opacity,
    scaleX,
    scaleY,
    trailOpacity,
    x,
    y,
  ]);

  useEffect(
    () => () => {
      cancelAnimation(x);
      cancelAnimation(y);
      cancelAnimation(scaleX);
      cancelAnimation(scaleY);
      cancelAnimation(opacity);
      cancelAnimation(trailOpacity);
    },
    [opacity, scaleX, scaleY, trailOpacity, x, y],
  );

  const animatedStyle = useAnimatedStyle(() => ({
    opacity: opacity.value,
    transform: [
      { translateX: x.value },
      { translateY: y.value },
      { scaleX: scaleX.value },
      { scaleY: scaleY.value },
    ],
  }));
  const trailStyle = useAnimatedStyle(() => ({
    opacity: trailOpacity.value,
  }));
  const inset = Math.max(2, Math.round(cellSize * 0.055));
  const blockSize = cellSize - inset * 2;

  return (
    <AnimatedPressable
      accessibilityLabel={`${block.color} block, arrow ${block.direction}`}
      accessibilityRole="button"
      hitSlop={2}
      onPress={() => onPress(block.id)}
      style={[
        styles.positioner,
        {
          width: cellSize,
          height: cellSize,
          padding: inset,
        },
        animatedStyle,
      ]}
    >
      <Animated.View
        pointerEvents="none"
        style={[
          styles.trail,
          {
            backgroundColor: palette.shine,
            width: blockSize * 0.82,
            height: blockSize * 0.32,
          },
          trailStyle,
        ]}
      />
      <View
        style={[
          styles.edge,
          {
            width: blockSize,
            height: blockSize,
            backgroundColor: palette.edge,
          },
        ]}
      >
        <View style={[styles.face, { backgroundColor: palette.face }]}>
          <View
            style={[
              styles.shine,
              { backgroundColor: palette.shine, height: blockSize * 0.12 },
            ]}
          />
          <Text
            allowFontScaling={false}
            style={[
              styles.arrow,
              {
                color: palette.ink,
                fontSize: blockSize * 0.59,
                lineHeight: blockSize * 0.68,
              },
            ]}
          >
            {ARROW[block.direction]}
          </Text>
        </View>
      </View>
    </AnimatedPressable>
  );
}, arePropsEqual);

function arePropsEqual(previous: Props, next: Props) {
  return (
    previous.block.id === next.block.id &&
    previous.block.row === next.block.row &&
    previous.block.column === next.block.column &&
    previous.block.color === next.block.color &&
    previous.block.direction === next.block.direction &&
    previous.cellSize === next.cellSize &&
    previous.command === next.command &&
    previous.onPress === next.onPress
  );
}

function directionVector(direction: Direction, distance: number) {
  switch (direction) {
    case 'up':
      return { x: 0, y: -distance };
    case 'right':
      return { x: distance, y: 0 };
    case 'down':
      return { x: 0, y: distance };
    case 'left':
      return { x: -distance, y: 0 };
  }
}

const styles = StyleSheet.create({
  positioner: {
    position: 'absolute',
    left: 0,
    top: 0,
    alignItems: 'center',
    justifyContent: 'center',
  },
  edge: {
    borderRadius: 10,
    paddingBottom: 5,
  },
  face: {
    flex: 1,
    borderRadius: 9,
    borderColor: 'rgba(255,255,255,0.24)',
    borderWidth: 2,
    overflow: 'hidden',
    alignItems: 'center',
    justifyContent: 'center',
  },
  shine: {
    position: 'absolute',
    top: 2,
    left: 4,
    right: 4,
    borderRadius: 5,
    opacity: 0.72,
  },
  arrow: {
    fontWeight: '900',
    textAlign: 'center',
    includeFontPadding: false,
  },
  trail: {
    position: 'absolute',
    borderRadius: 10,
  },
});
