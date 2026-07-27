import React, { useEffect } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, {
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from 'react-native-reanimated';

import { blockPalette } from './theme';
import type { BlockColor } from './types';

type Props = Readonly<{
  sequence: number;
  x: number;
  y: number;
  color: BlockColor;
  combo: number;
}>;

const PARTICLES = Array.from({ length: 12 }, (_, index) => index);

export function ParticleBurst({ sequence, x, y, color, combo }: Props) {
  return (
    <View pointerEvents="none" style={[styles.origin, { left: x, top: y }]}>
      {PARTICLES.map((index) => (
        <Particle
          key={`${sequence}-${index}`}
          color={blockPalette[color].shine}
          combo={combo}
          index={index}
        />
      ))}
    </View>
  );
}

function Particle({
  color,
  combo,
  index,
}: Readonly<{ color: string; combo: number; index: number }>) {
  const progress = useSharedValue(0);
  const angle = (Math.PI * 2 * index) / PARTICLES.length;
  const distance = 24 + (index % 3) * 8 + combo * 3;

  useEffect(() => {
    progress.value = withTiming(1, {
      duration: 380 + combo * 30,
      easing: Easing.out(Easing.cubic),
    });
  }, [combo, progress]);

  const animatedStyle = useAnimatedStyle(() => ({
    opacity: 1 - progress.value,
    transform: [
      { translateX: Math.cos(angle) * distance * progress.value },
      { translateY: Math.sin(angle) * distance * progress.value },
      { scale: 1 - progress.value * 0.55 },
      { rotate: `${progress.value * 180}deg` },
    ],
  }));

  return (
    <Animated.View
      style={[
        styles.particle,
        {
          backgroundColor: color,
          width: index % 2 === 0 ? 7 : 5,
          height: index % 2 === 0 ? 7 : 10,
        },
        animatedStyle,
      ]}
    />
  );
}

const styles = StyleSheet.create({
  origin: {
    position: 'absolute',
    width: 1,
    height: 1,
    zIndex: 30,
  },
  particle: {
    position: 'absolute',
    left: -3,
    top: -3,
    borderRadius: 2,
  },
});
