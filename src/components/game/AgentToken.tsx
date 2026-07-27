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
  AgentBody,
  DirectionArrow,
} from '../art/ProductionArt';
import {
  colors,
  durations,
  layout,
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
  reducedMotion: boolean;
  onPress: () => void;
  onLaunchComplete: (personId: string, sessionId: number) => void;
  onRotationComplete: (personId: string, sessionId: number) => void;
};

export function cosmeticVariantForId(personId: string): number {
  const match = personId.match(/(\d+)$/);
  return Number(match?.[1] ?? 0) % 4;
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
        },
      ]}
    >
      <AgentBody size={size} variant={variant % 4} />
      <Animated.View style={[styles.arrow, { transform: [{ rotate: rotation }] }]}>
        <DirectionArrow size={size * 0.56} />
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
  reducedMotion,
  onPress,
  onLaunchComplete,
  onRotationComplete,
}: AgentTokenProps) {
  const tokenSize = cellSize * layout.agentCellRatio;
  const variant = useMemo(() => cosmeticVariantForId(person.id), [person.id]);
  const translateX = useRef(new Animated.Value(0)).current;
  const translateY = useRef(new Animated.Value(0)).current;
  const scale = useRef(new Animated.Value(1)).current;
  const opacityValue = useRef(new Animated.Value(1)).current;
  const blockedX = useRef(new Animated.Value(0)).current;
  const rotationProgress = useRef(new Animated.Value(0)).current;
  const haloProgress = useRef(new Animated.Value(0)).current;
  const hintProgress = useRef(new Animated.Value(0)).current;
  const launchAnimation = useRef<Animated.CompositeAnimation | null>(null);
  const rotationAnimation = useRef<Animated.CompositeAnimation | null>(null);
  const blockedAnimation = useRef<Animated.CompositeAnimation | null>(null);
  const hintAnimation = useRef<Animated.CompositeAnimation | null>(null);
  const pressAnimation = useRef<Animated.CompositeAnimation | null>(null);
  const interactionLockedRef = useRef(disabled || Boolean(launch));
  interactionLockedRef.current = disabled || Boolean(launch);

  useEffect(() => {
    if (blockedSequence === undefined) return;
    blockedAnimation.current?.stop();
    blockedX.setValue(0);
    if (reducedMotion) return;
    const animation = Animated.parallel([
      Animated.sequence([
        Animated.timing(blockedX, { toValue: -6, duration: 45, useNativeDriver: true }),
        Animated.timing(blockedX, { toValue: 6, duration: 55, useNativeDriver: true }),
        Animated.timing(blockedX, { toValue: -5, duration: 50, useNativeDriver: true }),
        Animated.timing(blockedX, { toValue: 4, duration: 50, useNativeDriver: true }),
        Animated.timing(blockedX, { toValue: 0, duration: 50, useNativeDriver: true }),
      ]),
      Animated.sequence([
        Animated.timing(scale, {
          toValue: 0.93,
          duration: 75,
          useNativeDriver: true,
        }),
        Animated.spring(scale, {
          toValue: 1,
          ...springs.token,
          useNativeDriver: true,
        }),
      ]),
    ]);
    blockedAnimation.current = animation;
    animation.start();
    return () => animation.stop();
  }, [blockedSequence, blockedX, reducedMotion, scale]);

  useEffect(() => {
    hintAnimation.current?.stop();
    hintProgress.setValue(0);
    if (!highlighted) return;
    if (reducedMotion) {
      hintProgress.setValue(1);
      return () => hintProgress.setValue(0);
    }
    const animation = Animated.sequence([
      Animated.timing(hintProgress, {
        toValue: 1,
        duration: 650,
        easing: Easing.inOut(Easing.quad),
        useNativeDriver: true,
      }),
      Animated.timing(hintProgress, {
        toValue: 0.45,
        duration: 650,
        easing: Easing.inOut(Easing.quad),
        useNativeDriver: true,
      }),
    ]);
    hintAnimation.current = animation;
    animation.start();
    return () => {
      animation.stop();
      hintProgress.stopAnimation();
    };
  }, [highlighted, hintProgress, reducedMotion]);

  useEffect(() => {
    if (!launch) return;
    launchAnimation.current?.stop();
    pressAnimation.current?.stop();
    translateX.setValue(0);
    translateY.setValue(0);
    opacityValue.setValue(1);
    scale.setValue(1);

    const launchDuration = reducedMotion ? 140 : durations.launch;
    const exitFadeDuration = reducedMotion ? 100 : durations.exitFade;
    const anticipation = reducedMotion
      ? Animated.delay(0)
      : Animated.timing(scale, {
          toValue: 0.92,
          duration: durations.press,
          easing: Easing.out(Easing.quad),
          useNativeDriver: true,
        });
    const animation = Animated.sequence([
      anticipation,
      Animated.parallel([
        Animated.timing(translateX, {
          toValue: launch.translateX,
          duration: launchDuration,
          easing: Easing.in(Easing.cubic),
          useNativeDriver: true,
        }),
        Animated.timing(translateY, {
          toValue: launch.translateY,
          duration: launchDuration,
          easing: Easing.in(Easing.cubic),
          useNativeDriver: true,
        }),
        Animated.sequence([
          Animated.delay(launchDuration - exitFadeDuration),
          Animated.timing(opacityValue, {
            toValue: 0,
            duration: exitFadeDuration,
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
    reducedMotion,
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
    const halo = Animated.sequence([
      Animated.timing(haloProgress, {
        toValue: 1,
        duration: reducedMotion ? 70 : 120,
        useNativeDriver: true,
      }),
      Animated.timing(haloProgress, {
        toValue: 0,
        duration: reducedMotion ? 110 : 160,
        useNativeDriver: true,
      }),
    ]);
    const turn = reducedMotion
      ? Animated.timing(rotationProgress, {
          toValue: 1,
          duration: 1,
          useNativeDriver: true,
        })
      : Animated.spring(rotationProgress, {
          toValue: 1,
          ...springs.rotation,
          useNativeDriver: true,
        });
    const animation = Animated.sequence([
      Animated.delay(
        rotation.staggerIndex *
          (reducedMotion ? 0 : durations.rotationStagger),
      ),
      Animated.parallel([turn, halo]),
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
    reducedMotion,
  ]);

  useEffect(
    () => () => {
      launchAnimation.current?.stop();
      rotationAnimation.current?.stop();
      blockedAnimation.current?.stop();
      hintAnimation.current?.stop();
      pressAnimation.current?.stop();
      translateX.stopAnimation();
      translateY.stopAnimation();
      scale.stopAnimation();
      opacityValue.stopAnimation();
      blockedX.stopAnimation();
      rotationProgress.stopAnimation();
      haloProgress.stopAnimation();
      hintProgress.stopAnimation();
    },
    [
      blockedX,
      haloProgress,
      hintProgress,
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
  const hintOpacity = hintProgress.interpolate({
    inputRange: [0, 1],
    outputRange: [0.48, 0.94],
  });
  const hintScale = hintProgress.interpolate({
    inputRange: [0, 1],
    outputRange: [1, 1.04],
  });
  const direction = rotation?.fromDirection ?? person.direction;

  const handlePressIn = () => {
    if (interactionLockedRef.current) return;
    pressAnimation.current?.stop();
    const animation = Animated.timing(scale, {
      toValue: 0.96,
      duration: durations.press,
      easing: Easing.out(Easing.quad),
      useNativeDriver: true,
    });
    pressAnimation.current = animation;
    animation.start();
  };

  const handlePressOut = () => {
    if (interactionLockedRef.current) return;
    pressAnimation.current?.stop();
    const animation = Animated.spring(scale, {
      toValue: 1,
      ...springs.token,
      useNativeDriver: true,
    });
    pressAnimation.current = animation;
    animation.start();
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
            opacity: highlighted ? hintOpacity : haloOpacity,
            transform: [{ scale: highlighted ? hintScale : emphasisScale }],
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
    overflow: 'visible',
  },
  arrow: {
    position: 'absolute',
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 2,
  },
  halo: {
    position: 'absolute',
    backgroundColor: colors.accentSoft,
    borderWidth: 2,
    borderColor: colors.accent,
  },
  blockerHalo: {
    backgroundColor: colors.dangerSoft,
    borderColor: colors.danger,
    opacity: 0.95,
  },
  blocked: {
    borderRadius: 20,
    borderWidth: 2,
    borderColor: colors.danger,
  },
});
