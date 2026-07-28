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
  reducedMotion: boolean;
}>;

const PARTICLES = Array.from({ length: 10 }, (_, index) => index);

export function ParticleBurst({
  sequence,
  x,
  y,
  color,
  combo,
  reducedMotion,
}: Props) {
  return (
    <View pointerEvents="none" style={[styles.origin, { left: x, top: y }]}>
      <EnergyRing
        color={blockPalette[color].highlight}
        combo={combo}
        reducedMotion={reducedMotion}
      />
      {PARTICLES.map((index) => (
        <Particle
          key={`${sequence}-${index}`}
          color={blockPalette[color].highlight}
          combo={combo}
          index={index}
          reducedMotion={reducedMotion}
        />
      ))}
    </View>
  );
}

function Particle({
  color,
  combo,
  index,
  reducedMotion,
}: Readonly<{
  color: string;
  combo: number;
  index: number;
  reducedMotion: boolean;
}>) {
  const progress = useSharedValue(0);
  const angle = (Math.PI * 2 * index) / PARTICLES.length;
  const distance = 22 + (index % 3) * 7 + combo * 3;

  useEffect(() => {
    progress.value = withTiming(1, {
      duration: reducedMotion ? 0 : 250 + combo * 22,
      easing: Easing.out(Easing.cubic),
    });
  }, [combo, progress, reducedMotion]);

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

function EnergyRing({
  color,
  combo,
  reducedMotion,
}: Readonly<{ color: string; combo: number; reducedMotion: boolean }>) {
  const progress = useSharedValue(0);

  useEffect(() => {
    progress.value = withTiming(1, {
      duration: reducedMotion ? 0 : 220,
      easing: Easing.out(Easing.cubic),
    });
  }, [progress, reducedMotion]);

  const animatedStyle = useAnimatedStyle(() => ({
    opacity: 1 - progress.value,
    transform: [{ scale: 0.35 + progress.value * (1.2 + combo * 0.08) }],
  }));

  return (
    <Animated.View
      style={[
        styles.energyRing,
        { borderColor: color },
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
  energyRing: {
    position: 'absolute',
    left: -23,
    top: -23,
    width: 46,
    height: 46,
    borderRadius: 23,
    borderWidth: 5,
    backgroundColor: 'rgba(255,255,255,0.12)',
  },
});
