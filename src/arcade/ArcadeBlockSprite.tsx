import React, { memo, useEffect } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import Animated, {
  Easing,
  cancelAnimation,
  useAnimatedStyle,
  useSharedValue,
  withSequence,
  withSpring,
  withTiming,
} from 'react-native-reanimated';
import Svg, { Circle, G, Path, Rect } from 'react-native-svg';

import { blockPalette, launchLabMotion } from './theme';
import type { ArcadeBlock, BlockColor, Direction } from './types';

export type BlockCommand =
  | Readonly<{ sequence: number; kind: 'blocked'; direction: Direction }>
  | Readonly<{ sequence: number; kind: 'launch'; direction: Direction }>
  | Readonly<{ sequence: number; kind: 'gravity' }>
  | Readonly<{ sequence: number; kind: 'match'; combo: number }>;

type Props = Readonly<{
  block: ArcadeBlock;
  cellSize: number;
  command?: BlockCommand;
  disabled: boolean;
  launchAvailable: boolean;
  reducedMotion: boolean;
  onPress: (blockId: string) => void;
}>;

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

export const ArcadeBlockSprite = memo(function ArcadeBlockSprite({
  block,
  cellSize,
  command,
  disabled,
  launchAvailable,
  reducedMotion,
  onPress,
}: Props) {
  const x = useSharedValue(block.column * cellSize);
  const y = useSharedValue(block.row * cellSize);
  const scaleX = useSharedValue(1);
  const scaleY = useSharedValue(1);
  const opacity = useSharedValue(disabled ? 0.74 : 1);
  const pressScale = useSharedValue(1);
  const trailOpacity = useSharedValue(0);
  const impactOpacity = useSharedValue(0);
  const matchGlow = useSharedValue(0);
  const palette = blockPalette[block.color];

  useEffect(() => {
    opacity.value = withTiming(disabled ? 0.72 : 1, {
      duration: reducedMotion ? 0 : 120,
    });
  }, [disabled, opacity, reducedMotion]);

  useEffect(() => {
    if (!command) return;
    const targetX = block.column * cellSize;
    const targetY = block.row * cellSize;

    if (command.kind === 'gravity') {
      y.value = withTiming(targetY, {
        duration: reducedMotion ? 0 : launchLabMotion.gravity,
        easing: Easing.out(Easing.cubic),
      });
      x.value = targetX;
      return;
    }

    if (command.kind === 'blocked') {
      const vector = directionVector(command.direction, cellSize * 0.1);
      impactOpacity.value = withSequence(
        withTiming(1, { duration: reducedMotion ? 0 : 35 }),
        withTiming(0, { duration: reducedMotion ? 0 : 180 }),
      );
      scaleX.value = withSequence(
        withTiming(
          command.direction === 'left' || command.direction === 'right'
            ? 0.78
            : 1.08,
          { duration: reducedMotion ? 0 : 75 },
        ),
        withSpring(1, { damping: 10, stiffness: 400 }),
      );
      scaleY.value = withSequence(
        withTiming(
          command.direction === 'up' || command.direction === 'down'
            ? 0.78
            : 1.08,
          { duration: reducedMotion ? 0 : 75 },
        ),
        withSpring(1, { damping: 10, stiffness: 400 }),
      );
      x.value = withSequence(
        withTiming(targetX + vector.x, {
          duration: reducedMotion ? 0 : 65,
        }),
        withSpring(targetX, { damping: 9, stiffness: 470 }),
      );
      y.value = withSequence(
        withTiming(targetY + vector.y, {
          duration: reducedMotion ? 0 : 65,
        }),
        withSpring(targetY, { damping: 9, stiffness: 470 }),
      );
      return;
    }

    if (command.kind === 'launch') {
      const vector = directionVector(command.direction, cellSize * 10);
      trailOpacity.value = withSequence(
        withTiming(0.95, { duration: reducedMotion ? 0 : 55 }),
        withTiming(0, { duration: reducedMotion ? 0 : 190 }),
      );
      scaleX.value = withSequence(
        withTiming(
          command.direction === 'left' || command.direction === 'right'
            ? 0.82
            : 1.1,
          { duration: reducedMotion ? 0 : launchLabMotion.press },
        ),
        withTiming(1, { duration: reducedMotion ? 0 : 55 }),
      );
      scaleY.value = withSequence(
        withTiming(
          command.direction === 'up' || command.direction === 'down'
            ? 0.82
            : 1.1,
          { duration: reducedMotion ? 0 : launchLabMotion.press },
        ),
        withTiming(1, { duration: reducedMotion ? 0 : 55 }),
      );
      x.value = withSequence(
        withTiming(targetX, {
          duration: reducedMotion ? 0 : launchLabMotion.press,
        }),
        withTiming(targetX + vector.x, {
          duration: reducedMotion ? 0 : launchLabMotion.launch,
          easing: Easing.in(Easing.cubic),
        }),
      );
      y.value = withSequence(
        withTiming(targetY, {
          duration: reducedMotion ? 0 : launchLabMotion.press,
        }),
        withTiming(targetY + vector.y, {
          duration: reducedMotion ? 0 : launchLabMotion.launch,
          easing: Easing.in(Easing.cubic),
        }),
      );
      return;
    }

    const power = Math.min(1.3, 1.1 + command.combo * 0.05);
    matchGlow.value = withSequence(
      withTiming(1, { duration: reducedMotion ? 0 : 90 }),
      withTiming(0, { duration: reducedMotion ? 0 : 130 }),
    );
    scaleX.value = withSequence(
      withTiming(power, { duration: reducedMotion ? 0 : 90 }),
      withTiming(0, {
        duration: reducedMotion ? 0 : 130,
        easing: Easing.in(Easing.back(1.2)),
      }),
    );
    scaleY.value = withSequence(
      withTiming(power, { duration: reducedMotion ? 0 : 90 }),
      withTiming(0, {
        duration: reducedMotion ? 0 : 130,
        easing: Easing.in(Easing.back(1.2)),
      }),
    );
    opacity.value = withTiming(0, {
      duration: reducedMotion ? 0 : launchLabMotion.match,
    });
  }, [
    block.column,
    block.row,
    cellSize,
    command,
    impactOpacity,
    matchGlow,
    opacity,
    reducedMotion,
    scaleX,
    scaleY,
    trailOpacity,
    x,
    y,
  ]);

  useEffect(
    () => () => {
      [
        x,
        y,
        scaleX,
        scaleY,
        opacity,
        pressScale,
        trailOpacity,
        impactOpacity,
        matchGlow,
      ].forEach(cancelAnimation);
    },
    [
      impactOpacity,
      matchGlow,
      opacity,
      pressScale,
      scaleX,
      scaleY,
      trailOpacity,
      x,
      y,
    ],
  );

  const animatedStyle = useAnimatedStyle(() => ({
    opacity: opacity.value,
    transform: [
      { translateX: x.value },
      { translateY: y.value },
      { scaleX: scaleX.value * pressScale.value },
      { scaleY: scaleY.value * pressScale.value },
    ],
  }));
  const trailStyle = useAnimatedStyle(() => ({
    opacity: trailOpacity.value,
  }));
  const impactStyle = useAnimatedStyle(() => ({
    opacity: impactOpacity.value,
    transform: [{ scale: 0.8 + impactOpacity.value * 0.45 }],
  }));
  const matchStyle = useAnimatedStyle(() => ({
    opacity: matchGlow.value,
    transform: [{ scale: 0.7 + matchGlow.value * 0.65 }],
  }));
  const inset = Math.max(2, Math.round(cellSize * 0.045));
  const blockSize = cellSize - inset * 2;

  return (
    <AnimatedPressable
      accessibilityLabel={`${block.color} rocket module, pointing ${block.direction}, launch path ${launchAvailable ? 'available' : 'blocked'}`}
      accessibilityRole="button"
      accessibilityState={{ disabled }}
      disabled={disabled}
      hitSlop={2}
      onPress={() => onPress(block.id)}
      onPressIn={() => {
        pressScale.value = withTiming(0.91, {
          duration: reducedMotion ? 0 : launchLabMotion.press,
        });
      }}
      onPressOut={() => {
        pressScale.value = withSpring(1, { damping: 13, stiffness: 390 });
      }}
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
      <ExhaustTrail
        blockSize={blockSize}
        color={palette.highlight}
        direction={block.direction}
        style={trailStyle}
      />
      <View
        pointerEvents="none"
        style={[
          styles.contactShadow,
          {
            width: blockSize * 0.86,
            height: Math.max(4, blockSize * 0.13),
          },
        ]}
      />
      <View
        pointerEvents="none"
        style={[
          styles.moduleWing,
          styles.moduleWingLeft,
          {
            height: blockSize * 0.4,
            backgroundColor: palette.edge,
          },
        ]}
      />
      <View
        pointerEvents="none"
        style={[
          styles.moduleWing,
          styles.moduleWingRight,
          {
            height: blockSize * 0.4,
            backgroundColor: palette.edge,
          },
        ]}
      />
      <View
        style={[
          styles.shell,
          {
            width: blockSize,
            height: blockSize,
              backgroundColor: palette.edge,
              borderRadius: familyRadius(block.color, blockSize),
          },
        ]}
      >
        <View
          style={[
            styles.body,
            {
              backgroundColor: palette.face,
              borderColor: palette.highlight,
              borderRadius: blockSize * 0.14,
            },
          ]}
        >
          <View
            style={[
              styles.topBevel,
              {
                backgroundColor: palette.highlight,
                height: Math.max(4, blockSize * 0.09),
              },
            ]}
          />
          <View
            style={[
              styles.sideBevel,
              {
                backgroundColor: palette.bevel,
                width: Math.max(4, blockSize * 0.1),
              },
            ]}
          />
          <ModuleFace
            blockSize={blockSize}
            color={block.color}
            direction={block.direction}
          />
        </View>
      </View>
      <Animated.View
        pointerEvents="none"
        style={[
          styles.impact,
          impactPosition(block.direction, blockSize),
          impactStyle,
        ]}
      >
        <View style={styles.impactCore} />
        <View style={[styles.impactRay, { transform: [{ rotate: '35deg' }] }]} />
        <View style={[styles.impactRay, { transform: [{ rotate: '-35deg' }] }]} />
      </Animated.View>
      <Animated.View
        pointerEvents="none"
        style={[
          styles.matchRing,
          {
            width: blockSize * 1.16,
            height: blockSize * 1.16,
            borderRadius: blockSize,
          },
          matchStyle,
        ]}
      />
    </AnimatedPressable>
  );
}, arePropsEqual);

function ModuleFace({
  blockSize,
  color,
  direction,
}: Readonly<{
  blockSize: number;
  color: BlockColor;
  direction: Direction;
}>) {
  const palette = blockPalette[color];
  const rotation = {
    up: 0,
    right: 90,
    down: 180,
    left: 270,
  }[direction];

  return (
    <Svg
      height={blockSize}
      pointerEvents="none"
      style={StyleSheet.absoluteFill}
      viewBox="0 0 64 64"
      width={blockSize}
    >
      <SecondaryMarking color={palette.ink} kind={palette.marking} />
      <Path
        d="M18 13h28l8 9v19l-8 9H18l-8-9V22Z"
        fill="#FFF6D9"
        stroke={palette.ink}
        strokeLinejoin="round"
        strokeWidth="2.5"
      />
      <Path
        d="M18 17h27l5 6"
        fill="none"
        opacity="0.55"
        stroke="#FFFFFF"
        strokeLinecap="round"
        strokeWidth="3"
      />
      <G origin="32,30" rotation={rotation}>
        <Path
          d="M27 47V28H17l15-17 15 17H37v19Z"
          fill={palette.ink}
          stroke={palette.ink}
          strokeLinejoin="round"
          strokeWidth="2"
        />
        <Path
          d="m32 16 8 9h-6v15"
          fill="none"
          opacity="0.23"
          stroke="#FFFFFF"
          strokeLinecap="round"
          strokeWidth="2"
        />
      </G>
    </Svg>
  );
}

function familyRadius(color: BlockColor, blockSize: number): number {
  switch (color) {
    case 'coral':
      return blockSize * 0.11;
    case 'cyan':
      return blockSize * 0.21;
    case 'lime':
      return blockSize * 0.08;
    case 'sun':
      return blockSize * 0.15;
    case 'violet':
      return blockSize * 0.25;
  }
}

function SecondaryMarking({
  color,
  kind,
}: Readonly<{
  color: string;
  kind: 'bars' | 'dots' | 'cross' | 'chevron' | 'diamond';
}>) {
  if (kind === 'bars') {
    return (
      <G fill={color} opacity="0.75">
        <Rect height="3" rx="1.5" width="10" x="7" y="44" />
        <Rect height="3" rx="1.5" width="10" x="7" y="50" />
      </G>
    );
  }
  if (kind === 'dots') {
    return (
      <G fill={color} opacity="0.8">
        <Circle cx="10" cy="47" r="2.2" />
        <Circle cx="16" cy="47" r="2.2" />
        <Circle cx="13" cy="53" r="2.2" />
      </G>
    );
  }
  if (kind === 'cross') {
    return (
      <Path
        d="M11 43h4v6h6v4h-6v6h-4v-6H5v-4h6Z"
        fill={color}
        opacity="0.75"
      />
    );
  }
  if (kind === 'chevron') {
    return (
      <Path
        d="m7 47 6 6 6-6"
        fill="none"
        opacity="0.8"
        stroke={color}
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth="3.5"
      />
    );
  }
  return (
    <Path
      d="m13 43 7 7-7 7-7-7Z"
      fill="none"
      opacity="0.8"
      stroke={color}
      strokeWidth="3"
    />
  );
}

function ExhaustTrail({
  blockSize,
  color,
  direction,
  style,
}: Readonly<{
  blockSize: number;
  color: string;
  direction: Direction;
  style: object;
}>) {
  const rotation = {
    up: '0deg',
    right: '90deg',
    down: '180deg',
    left: '270deg',
  }[direction];
  return (
    <Animated.View
      pointerEvents="none"
      style={[
        styles.trail,
        {
          width: blockSize * 0.48,
          height: blockSize * 0.92,
          transform: [{ rotate: rotation }],
        },
        style,
      ]}
    >
      <View style={[styles.trailOuter, { backgroundColor: color }]} />
      <View style={styles.trailInner} />
    </Animated.View>
  );
}

function arePropsEqual(previous: Props, next: Props) {
  return (
    previous.block.id === next.block.id &&
    previous.block.row === next.block.row &&
    previous.block.column === next.block.column &&
    previous.block.color === next.block.color &&
    previous.block.direction === next.block.direction &&
    previous.cellSize === next.cellSize &&
    previous.command === next.command &&
    previous.disabled === next.disabled &&
    previous.launchAvailable === next.launchAvailable &&
    previous.reducedMotion === next.reducedMotion &&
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

function impactPosition(direction: Direction, blockSize: number) {
  const offset = -blockSize * 0.12;
  switch (direction) {
    case 'up':
      return { top: offset, left: blockSize * 0.34 };
    case 'right':
      return { top: blockSize * 0.34, right: offset };
    case 'down':
      return { bottom: offset, left: blockSize * 0.34 };
    case 'left':
      return { top: blockSize * 0.34, left: offset };
  }
}

const styles = StyleSheet.create({
  positioner: {
    position: 'absolute',
    left: 0,
    top: 0,
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 10,
  },
  contactShadow: {
    position: 'absolute',
    bottom: 0,
    borderRadius: 20,
    backgroundColor: 'rgba(2, 14, 22, 0.48)',
  },
  shell: {
    paddingBottom: 5,
    paddingHorizontal: 2,
    zIndex: 2,
  },
  moduleWing: {
    position: 'absolute',
    top: '31%',
    width: 7,
    borderRadius: 3,
    borderWidth: 2,
    borderColor: 'rgba(255,255,255,0.18)',
    zIndex: 1,
  },
  moduleWingLeft: {
    left: 0,
  },
  moduleWingRight: {
    right: 0,
  },
  body: {
    flex: 1,
    borderWidth: 2,
    overflow: 'hidden',
    alignItems: 'center',
    justifyContent: 'center',
  },
  topBevel: {
    position: 'absolute',
    top: 2,
    left: 7,
    right: 7,
    borderRadius: 6,
    opacity: 0.75,
  },
  sideBevel: {
    position: 'absolute',
    top: 8,
    right: 2,
    bottom: 8,
    borderRadius: 4,
    opacity: 0.7,
  },
  trail: {
    position: 'absolute',
    alignItems: 'center',
    justifyContent: 'flex-end',
    zIndex: -1,
  },
  trailOuter: {
    width: '72%',
    height: '67%',
    borderTopLeftRadius: 30,
    borderTopRightRadius: 30,
    borderBottomLeftRadius: 7,
    borderBottomRightRadius: 7,
    opacity: 0.85,
  },
  trailInner: {
    position: 'absolute',
    bottom: 0,
    width: '34%',
    height: '48%',
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    backgroundColor: '#FFFFFF',
    opacity: 0.9,
  },
  impact: {
    position: 'absolute',
    width: 18,
    height: 18,
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 20,
  },
  impactCore: {
    width: 11,
    height: 11,
    borderRadius: 6,
    backgroundColor: '#FFF4B2',
    borderWidth: 2,
    borderColor: '#FF643E',
  },
  impactRay: {
    position: 'absolute',
    width: 4,
    height: 25,
    borderRadius: 2,
    backgroundColor: '#FFF4B2',
  },
  matchRing: {
    position: 'absolute',
    borderWidth: 5,
    borderColor: '#D9FBFF',
    backgroundColor: 'rgba(122, 239, 255, 0.24)',
  },
});
