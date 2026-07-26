import { Ionicons } from '@expo/vector-icons';
import React, { memo, useEffect, useMemo, useRef } from 'react';
import {
  Animated,
  Easing,
  Pressable,
  StyleSheet,
  View,
} from 'react-native';

import type { Direction, Person } from '../../game/engine';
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

const variants = [
  { border: colors.primary, soft: colors.primarySoft, detail: colors.primary },
  { border: colors.accent, soft: colors.accentSoft, detail: colors.accent },
  { border: colors.success, soft: colors.successSoft, detail: colors.success },
  { border: colors.warning, soft: colors.warningSoft, detail: colors.warning },
] as const;

export function cosmeticVariantForId(personId: string): number {
  const match = personId.match(/(\d+)$/);
  return Number(match?.[1] ?? 0) % variants.length;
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
  const palette = variants[variant % variants.length];
  const rotation = arrowRotation ?? `${direction * 90}deg`;
  return (
    <View
      style={[
        styles.face,
        {
          width: size,
          height: size,
          borderRadius: size * 0.32,
          borderColor: palette.border,
          backgroundColor: colors.surfaceRaised,
        },
      ]}
    >
      <View
        style={[
          styles.highlight,
          {
            width: size * 0.66,
            height: size * 0.24,
            borderRadius: size,
            backgroundColor: palette.soft,
          },
        ]}
      />
      <Animated.View style={[styles.arrow, { transform: [{ rotate: rotation }] }]}>
        <Ionicons
          name="arrow-up"
          size={size * 0.48}
          color={palette.border}
        />
      </Animated.View>
      <View
        style={[
          styles.personMark,
          {
            width: size * 0.27,
            height: size * 0.27,
            borderRadius: size,
            backgroundColor: palette.soft,
          },
        ]}
      >
        <Ionicons name="person" size={size * 0.16} color={palette.detail} />
      </View>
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
  const tokenSize = cellSize * 0.74;
  const variant = useMemo(() => cosmeticVariantForId(person.id), [person.id]);
  const translateX = useRef(new Animated.Value(0)).current;
  const translateY = useRef(new Animated.Value(0)).current;
  const scale = useRef(new Animated.Value(1)).current;
  const opacityValue = useRef(new Animated.Value(1)).current;
  const blockedX = useRef(new Animated.Value(0)).current;
  const rotationProgress = useRef(new Animated.Value(0)).current;
  const haloProgress = useRef(new Animated.Value(0)).current;
  const launchAnimation = useRef<Animated.CompositeAnimation | null>(null);
  const rotationAnimation = useRef<Animated.CompositeAnimation | null>(null);
  const blockedAnimation = useRef<Animated.CompositeAnimation | null>(null);

  useEffect(() => {
    if (blockedSequence === undefined) return;
    blockedAnimation.current?.stop();
    blockedX.setValue(0);
    const animation = Animated.sequence([
      Animated.timing(blockedX, { toValue: -6, duration: 45, useNativeDriver: true }),
      Animated.timing(blockedX, { toValue: 6, duration: 55, useNativeDriver: true }),
      Animated.timing(blockedX, { toValue: -5, duration: 50, useNativeDriver: true }),
      Animated.timing(blockedX, { toValue: 4, duration: 50, useNativeDriver: true }),
      Animated.timing(blockedX, { toValue: 0, duration: 50, useNativeDriver: true }),
    ]);
    blockedAnimation.current = animation;
    animation.start();
    return () => animation.stop();
  }, [blockedSequence, blockedX]);

  useEffect(() => {
    if (!launch) return;
    launchAnimation.current?.stop();
    translateX.setValue(0);
    translateY.setValue(0);
    opacityValue.setValue(1);
    scale.setValue(1);

    const animation = Animated.sequence([
      Animated.timing(scale, {
        toValue: 0.9,
        duration: durations.press,
        easing: Easing.out(Easing.quad),
        useNativeDriver: true,
      }),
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
      opacityValue.stopAnimation();
      blockedX.stopAnimation();
      rotationProgress.stopAnimation();
      haloProgress.stopAnimation();
    },
    [
      blockedX,
      haloProgress,
      opacityValue,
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

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`Agent pointing ${directionLabel(person.direction)}`}
      accessibilityHint="Double tap to evacuate this agent if the path is clear"
      disabled={disabled}
      onPress={onPress}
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
        style={[
          shadows.token,
          {
            opacity: opacityValue,
            transform: [
              { translateX: Animated.add(translateX, blockedX) },
              { translateY },
              { scale },
            ],
          },
          blockedSequence !== undefined && styles.blocked,
        ]}
      >
        <AgentTokenFace
          direction={direction}
          size={tokenSize}
          variant={variant}
          arrowRotation={arrowRotation}
        />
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
    borderWidth: 3,
    overflow: 'hidden',
  },
  highlight: {
    position: 'absolute',
    top: '7%',
    opacity: 0.76,
  },
  arrow: {
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 2,
  },
  personMark: {
    position: 'absolute',
    right: '7%',
    bottom: '7%',
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 3,
  },
  halo: {
    position: 'absolute',
    backgroundColor: colors.primarySoft,
    borderWidth: 2,
    borderColor: colors.primary,
  },
  blockerHalo: {
    backgroundColor: colors.dangerSoft,
    borderColor: colors.danger,
    opacity: 0.95,
  },
  blocked: {
    borderRadius: 18,
    borderWidth: 2,
    borderColor: colors.danger,
  },
});
