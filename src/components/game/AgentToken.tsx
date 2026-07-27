import React, { memo, useEffect, useMemo, useRef } from 'react';
import {
  Animated,
  Easing,
  Pressable,
  StyleSheet,
  View,
} from 'react-native';

import type { Direction, Person } from '../../game/engine';
import { AgentArtwork } from '../../art/AgentArtwork';
import { ArrowArtwork } from '../../art/ArrowArtwork';
import {
  colors,
  durations,
  opacity,
  shadows,
  springs,
} from '../../theme/gameTheme';

export type RotationTransition = {
  fromDirection: Direction;
  toDirection: Direction;
  staggerIndex: number;
  sessionId: number;
};

export type LaunchMotion = {
  sessionId: number;
  translateX: number;
  translateY: number;
};

type AgentTokenProps = {
  person: Person;
  cellSize: number;
  left: number;
  top: number;
  disabled: boolean;
  blockedSequence?: number;
  highlighted?: boolean;
  blockerHighlighted?: boolean;
  launch?: LaunchMotion;
  rotation?: RotationTransition;
  onPress: () => void;
  onLaunchComplete: (personId: string, sessionId: number) => void;
  onRotationComplete: (personId: string, sessionId: number) => void;
};

const cosmeticVariantCount = 4;

export function cosmeticVariantForId(personId: string): number {
  const match = personId.match(/(\d+)$/);
  return Number(match?.[1] ?? 0) % cosmeticVariantCount;
}

export function AgentTokenFace({
  direction,
  size,
  variant,
  arrowRotation,
}: {
  direction: Direction;
  size: number;
  variant: number;
  arrowRotation?: Animated.AnimatedInterpolation<string>;
}) {
  const rotation = arrowRotation ?? `${direction * 90}deg`;
  return (
    <View
      style={[
        styles.face,
        {
          width: size,
          height: size,
          borderRadius: size * 0.31,
        },
      ]}
    >
      <AgentArtwork size={size} variant={variant} />
      <Animated.View
        style={[
          styles.arrow,
          {
            width: size * 0.55,
            height: size * 0.55,
            transform: [{ rotate: rotation }],
          },
        ]}
      >
        <ArrowArtwork size={size * 0.55} />
      </Animated.View>
    </View>
  );
}

function AgentTokenComponent({
  person,
  cellSize,
  left,
  top,
  disabled,
  blockedSequence,
  highlighted,
  blockerHighlighted,
  launch,
  rotation,
  onPress,
  onLaunchComplete,
  onRotationComplete,
}: AgentTokenProps) {
  const tokenSize = cellSize * 0.82;
  const variant = useMemo(() => cosmeticVariantForId(person.id), [person.id]);
  const translateX = useRef(new Animated.Value(0)).current;
  const translateY = useRef(new Animated.Value(0)).current;
  const scale = useRef(new Animated.Value(1)).current;
  const pressScale = useRef(new Animated.Value(1)).current;
  const blockedScale = useRef(new Animated.Value(1)).current;
  const opacityValue = useRef(new Animated.Value(1)).current;
  const blockedX = useRef(new Animated.Value(0)).current;
  const impactProgress = useRef(new Animated.Value(0)).current;
  const rotationProgress = useRef(new Animated.Value(0)).current;
  const haloProgress = useRef(new Animated.Value(0)).current;
  const launchAnimation = useRef<Animated.CompositeAnimation | null>(null);
  const rotationAnimation = useRef<Animated.CompositeAnimation | null>(null);
  const blockedAnimation = useRef<Animated.CompositeAnimation | null>(null);

  useEffect(() => {
    if (blockedSequence === undefined) return;
    blockedAnimation.current?.stop();
    blockedX.setValue(0);
    blockedScale.setValue(1);
    impactProgress.setValue(0);
    const animation = Animated.parallel([
      Animated.sequence([
        Animated.timing(blockedX, { toValue: -6, duration: 45, useNativeDriver: true }),
        Animated.timing(blockedX, { toValue: 6, duration: 55, useNativeDriver: true }),
        Animated.timing(blockedX, { toValue: -5, duration: 50, useNativeDriver: true }),
        Animated.timing(blockedX, { toValue: 4, duration: 50, useNativeDriver: true }),
        Animated.timing(blockedX, { toValue: 0, duration: 50, useNativeDriver: true }),
      ]),
      Animated.sequence([
        Animated.timing(blockedScale, {
          toValue: 0.9,
          duration: 90,
          useNativeDriver: true,
        }),
        Animated.spring(blockedScale, {
          toValue: 1,
          ...springs.token,
          useNativeDriver: true,
        }),
      ]),
      Animated.sequence([
        Animated.timing(impactProgress, {
          toValue: 1,
          duration: 110,
          useNativeDriver: true,
        }),
        Animated.timing(impactProgress, {
          toValue: 0,
          duration: 140,
          useNativeDriver: true,
        }),
      ]),
    ]);
    blockedAnimation.current = animation;
    animation.start();
    return () => animation.stop();
  }, [blockedScale, blockedSequence, blockedX, impactProgress]);

  useEffect(() => {
    if (!launch) return;
    launchAnimation.current?.stop();
    translateX.setValue(0);
    translateY.setValue(0);
    opacityValue.setValue(1);
    scale.setValue(1);
    pressScale.setValue(1);

    const anticipationX = -Math.sign(launch.translateX) * 7;
    const anticipationY = -Math.sign(launch.translateY) * 7;
    const animation = Animated.sequence([
      Animated.parallel([
        Animated.timing(scale, {
          toValue: 0.92,
          duration: durations.press,
          easing: Easing.out(Easing.quad),
          useNativeDriver: true,
        }),
        Animated.timing(translateX, {
          toValue: anticipationX,
          duration: durations.press,
          easing: Easing.out(Easing.quad),
          useNativeDriver: true,
        }),
        Animated.timing(translateY, {
          toValue: anticipationY,
          duration: durations.press,
          easing: Easing.out(Easing.quad),
          useNativeDriver: true,
        }),
      ]),
      Animated.parallel([
        Animated.timing(translateX, {
          toValue: launch.translateX,
          duration: durations.launch,
          easing: Easing.inOut(Easing.cubic),
          useNativeDriver: true,
        }),
        Animated.timing(translateY, {
          toValue: launch.translateY,
          duration: durations.launch,
          easing: Easing.inOut(Easing.cubic),
          useNativeDriver: true,
        }),
        Animated.sequence([
          Animated.delay(durations.launch - durations.exitFade),
          Animated.timing(opacityValue, {
            toValue: 0,
            duration: durations.exitFade,
            useNativeDriver: true,
          }),
        ]),
        Animated.spring(scale, {
          toValue: 1,
          ...springs.token,
          useNativeDriver: true,
        }),
      ]),
    ]);
    launchAnimation.current = animation;
    animation.start(({ finished }) => {
      if (finished) onLaunchComplete(person.id, launch.sessionId);
    });
    return () => {
      animation.stop();
      translateX.stopAnimation();
      translateY.stopAnimation();
      opacityValue.stopAnimation();
      scale.stopAnimation();
    };
  }, [
    launch,
    onLaunchComplete,
    opacityValue,
    person.id,
    pressScale,
    scale,
    translateX,
    translateY,
  ]);

  useEffect(() => {
    if (!rotation) {
      rotationProgress.setValue(0);
      haloProgress.setValue(0);
      return;
    }
    rotationAnimation.current?.stop();
    rotationProgress.setValue(0);
    haloProgress.setValue(0);
    const animation = Animated.sequence([
      Animated.delay(rotation.staggerIndex * 40),
      Animated.parallel([
        Animated.spring(rotationProgress, {
          toValue: 1,
          ...springs.rotation,
          useNativeDriver: true,
        }),
        Animated.sequence([
          Animated.timing(haloProgress, {
            toValue: 1,
            duration: 120,
            useNativeDriver: true,
          }),
          Animated.timing(haloProgress, {
            toValue: 0,
            duration: 160,
            useNativeDriver: true,
          }),
        ]),
      ]),
    ]);
    rotationAnimation.current = animation;
    animation.start(({ finished }) => {
      if (finished) onRotationComplete(person.id, rotation.sessionId);
    });
    return () => {
      animation.stop();
      rotationProgress.stopAnimation();
      haloProgress.stopAnimation();
    };
  }, [
    haloProgress,
    onRotationComplete,
    person.id,
    rotation,
    rotationProgress,
  ]);

  useEffect(
    () => () => {
      launchAnimation.current?.stop();
      rotationAnimation.current?.stop();
      blockedAnimation.current?.stop();
      translateX.stopAnimation();
      translateY.stopAnimation();
      scale.stopAnimation();
      pressScale.stopAnimation();
      blockedScale.stopAnimation();
      opacityValue.stopAnimation();
      blockedX.stopAnimation();
      impactProgress.stopAnimation();
      rotationProgress.stopAnimation();
      haloProgress.stopAnimation();
    },
    [
      blockedX,
      blockedScale,
      haloProgress,
      impactProgress,
      opacityValue,
      pressScale,
      rotationProgress,
      scale,
      translateX,
      translateY,
    ],
  );

  const arrowRotation = rotation
    ? rotationProgress.interpolate({
        inputRange: [0, 1],
        outputRange: [
          `${rotation.fromDirection * 90}deg`,
          `${rotation.fromDirection * 90 + 90}deg`,
        ],
      })
    : undefined;
  const haloOpacity = haloProgress.interpolate({
    inputRange: [0, 1],
    outputRange: [0, 0.92],
  });
  const emphasisScale = haloProgress.interpolate({
    inputRange: [0, 1],
    outputRange: [1, 1.06],
  });
  const direction = rotation?.fromDirection ?? person.direction;
  const impactScale = impactProgress.interpolate({
    inputRange: [0, 1],
    outputRange: [0.78, 1.34],
  });
  const combinedScale = Animated.multiply(
    Animated.multiply(scale, pressScale),
    blockedScale,
  );

  const handlePressIn = () => {
    Animated.timing(pressScale, {
      toValue: 0.92,
      duration: durations.press,
      easing: Easing.out(Easing.quad),
      useNativeDriver: true,
    }).start();
  };

  const handlePressOut = () => {
    Animated.spring(pressScale, {
      toValue: 1,
      ...springs.token,
      useNativeDriver: true,
    }).start();
  };

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`Agent pointing ${directionLabel(person.direction)}`}
      accessibilityHint="Double tap to evacuate this agent if the path is clear"
      disabled={disabled}
      onPress={onPress}
      onPressIn={handlePressIn}
      onPressOut={handlePressOut}
      style={[
        styles.pressTarget,
        {
          left,
          top,
          width: cellSize,
          height: cellSize,
          opacity: disabled && !launch ? opacity.disabled : 1,
        },
      ]}
    >
      <Animated.View
        pointerEvents="none"
        style={[
          styles.halo,
          {
            width: tokenSize * 1.18,
            height: tokenSize * 1.18,
            borderRadius: tokenSize * 0.4,
            opacity: highlighted ? 0.9 : haloOpacity,
            transform: [{ scale: emphasisScale }],
          },
          blockerHighlighted && styles.blockerHalo,
        ]}
      />
      <Animated.View
        pointerEvents="none"
        style={[
          styles.impactRing,
          {
            width: tokenSize * 1.12,
            height: tokenSize * 1.12,
            borderRadius: tokenSize,
            opacity: impactProgress,
            transform: [{ scale: impactScale }],
          },
        ]}
      />
      <Animated.View
        style={[
          shadows.token,
          {
            opacity: opacityValue,
            transform: [
              { translateX: Animated.add(translateX, blockedX) },
              { translateY },
              { scale: combinedScale },
            ],
          },
          blockedSequence !== undefined && styles.blockedGlow,
        ]}
      >
        <AgentTokenFace
          direction={direction}
          size={tokenSize}
          variant={variant}
          arrowRotation={arrowRotation}
        />
        {rotation ? (
          <Animated.View
            pointerEvents="none"
            style={[
              styles.rotationFlash,
              {
                left: tokenSize * 0.19,
                top: tokenSize * 0.13,
                width: tokenSize * 0.52,
                height: tokenSize * 0.14,
                borderRadius: tokenSize,
                opacity: haloOpacity,
              },
            ]}
          />
        ) : null}
      </Animated.View>
    </Pressable>
  );
}

function directionLabel(direction: Direction): string {
  return ['up', 'right', 'down', 'left'][direction] ?? 'up';
}

export const AgentToken = memo(AgentTokenComponent);

const styles = StyleSheet.create({
  pressTarget: {
    position: 'absolute',
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 4,
  },
  face: {
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
  arrow: {
    position: 'absolute',
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 2,
  },
  halo: {
    position: 'absolute',
    backgroundColor: 'rgba(84,204,145,0.16)',
    borderWidth: 3,
    borderColor: colors.success,
  },
  blockerHalo: {
    backgroundColor: colors.dangerSoft,
    borderColor: colors.danger,
    opacity: 0.95,
  },
  impactRing: {
    position: 'absolute',
    borderWidth: 3,
    borderColor: colors.danger,
  },
  blockedGlow: {
    borderRadius: 24,
    shadowColor: colors.danger,
    shadowOpacity: 0.65,
    shadowRadius: 12,
    elevation: 10,
  },
  rotationFlash: {
    position: 'absolute',
    backgroundColor: 'rgba(255,255,255,0.86)',
    transform: [{ rotate: '-12deg' }],
  },
});
