import React, { memo, useEffect } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import Animated, {
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withSequence,
  withTiming,
} from 'react-native-reanimated';
import Svg, { Circle, G, Path, Rect } from 'react-native-svg';

import { arcadeColors } from './theme';

export const LaunchLabBackdrop = memo(function LaunchLabBackdrop({
  reducedMotion,
}: Readonly<{ reducedMotion: boolean }>) {
  const drift = useSharedValue(0);

  useEffect(() => {
    if (reducedMotion) {
      drift.value = 0;
      return;
    }
    drift.value = withRepeat(
      withSequence(
        withTiming(1, {
          duration: 4600,
          easing: Easing.inOut(Easing.sin),
        }),
        withTiming(0, {
          duration: 4600,
          easing: Easing.inOut(Easing.sin),
        }),
      ),
      -1,
      false,
    );
  }, [drift, reducedMotion]);

  const driftStyle = useAnimatedStyle(() => ({
    transform: [
      { translateX: drift.value * 6 },
      { translateY: drift.value * -4 },
    ],
  }));

  return (
    <View pointerEvents="none" style={StyleSheet.absoluteFill}>
      <View style={styles.sky} />
      <View style={styles.sunwash} />
      <View style={styles.wallPanelLeft} />
      <View style={styles.wallPanelRight} />
      <View style={styles.pipe}>
        <View style={styles.pipeJoint} />
        <View style={[styles.pipeJoint, styles.pipeJointBottom]} />
      </View>
      <Animated.View style={[styles.orbitMobile, driftStyle]}>
        <View style={styles.orbitRing} />
        <View style={styles.orbitPlanet} />
      </Animated.View>
      <View style={styles.consoleShelf}>
        <View style={styles.consoleLight} />
        <View style={[styles.consoleLight, styles.consoleLightTwo]} />
        <View style={[styles.consoleLight, styles.consoleLightThree]} />
      </View>
      <View style={styles.floor} />
      <View style={styles.floorLine} />
    </View>
  );
});

export function GoalRocketIcon({
  size = 38,
}: Readonly<{ size?: number }>) {
  return (
    <Svg
      accessibilityLabel="Launch goal"
      height={size}
      viewBox="0 0 48 48"
      width={size}
    >
      <Path
        d="M24 4C31 8 35 15 35 24v8H13v-8C13 15 17 8 24 4Z"
        fill={arcadeColors.coral}
        stroke={arcadeColors.cream}
        strokeLinejoin="round"
        strokeWidth="3"
      />
      <Circle cx="24" cy="19" fill={arcadeColors.cyan} r="5" />
      <Path
        d="M13 26 7 34h6m22-8 6 8h-6M19 34l5 10 5-10"
        fill={arcadeColors.sun}
        stroke={arcadeColors.cream}
        strokeLinejoin="round"
        strokeWidth="3"
      />
    </Svg>
  );
}

export function MovesDialIcon({
  size = 38,
}: Readonly<{ size?: number }>) {
  return (
    <Svg
      accessibilityLabel="Moves remaining"
      height={size}
      viewBox="0 0 48 48"
      width={size}
    >
      <Circle
        cx="24"
        cy="25"
        fill={arcadeColors.ink}
        r="17"
        stroke={arcadeColors.cream}
        strokeWidth="3"
      />
      <Path
        d="M24 25V14m0 11 8 5M18 5h12"
        fill="none"
        stroke={arcadeColors.sun}
        strokeLinecap="round"
        strokeWidth="4"
      />
    </Svg>
  );
}

export type RobotState =
  | 'neutral'
  | 'teaching'
  | 'concerned'
  | 'excited'
  | 'overload'
  | 'victory'
  | 'failure';

export function LabRobot({
  state,
  size = 86,
}: Readonly<{
  state: RobotState;
  size?: number;
}>) {
  const mouth =
    state === 'victory' || state === 'excited'
      ? 'M22 42c4 5 12 5 16 0'
      : state === 'failure' || state === 'concerned'
        ? 'M24 45c3-3 9-3 12 0'
        : state === 'overload'
          ? 'M25 43h10'
          : 'M24 42c3 3 9 3 12 0';
  const eyeColor =
    state === 'overload'
      ? arcadeColors.danger
      : state === 'concerned'
        ? arcadeColors.sun
      : state === 'teaching'
        ? arcadeColors.sun
        : arcadeColors.electric;
  const armPath =
    state === 'teaching'
      ? 'M15 31 7 25m42 5 8 6'
      : state === 'concerned'
        ? 'M15 31 7 34m42-3 8 3'
      : state === 'victory' || state === 'excited'
        ? 'M15 31 7 22m42 9 8-9'
        : state === 'overload'
          ? 'M15 31 5 31m44 0h10'
          : state === 'failure'
            ? 'M15 32 8 42m41-10 7 10'
            : 'M15 31 7 37m42-6 8 6';

  return (
    <Svg
      accessibilityLabel={`Robot lab assistant, ${state}`}
      height={size}
      viewBox="0 0 64 72"
      width={size}
    >
      <Path
        d="M32 4v8"
        stroke={arcadeColors.ink}
        strokeLinecap="round"
        strokeWidth="4"
      />
      <Circle
        cx="32"
        cy="4"
        fill={
          state === 'overload'
            ? arcadeColors.danger
            : state === 'victory'
              ? arcadeColors.success
              : arcadeColors.sun
        }
        r="3"
      />
      <Path
        d="M15 19c0-5 4-8 9-8h16c5 0 9 3 9 8v31c0 6-5 10-10 10H25c-5 0-10-4-10-10Z"
        fill="#F5EFE0"
        stroke={arcadeColors.ink}
        strokeWidth="3"
      />
      <Rect
        fill={arcadeColors.ink}
        height="21"
        rx="7"
        width="31"
        x="16.5"
        y="21"
      />
      <Circle
        cx="25"
        cy="31"
        fill={eyeColor}
        r={state === 'overload' ? 4 : 3}
      />
      <Circle
        cx="39"
        cy="31"
        fill={eyeColor}
        r={state === 'overload' ? 4 : 3}
      />
      <Path
        d={mouth}
        fill="none"
        stroke={arcadeColors.ink}
        strokeLinecap="round"
        strokeWidth="2.5"
      />
      <Path
        d={`${armPath}M24 60l-4 8m20-8 4 8`}
        stroke={arcadeColors.ink}
        strokeLinecap="round"
        strokeWidth="4"
      />
      <Circle cx="10" cy="34" fill={arcadeColors.coral} r="4" />
      <Circle cx="54" cy="34" fill={arcadeColors.coral} r="4" />
      <Rect
        fill={arcadeColors.cyan}
        height="9"
        rx="3"
        stroke={arcadeColors.ink}
        strokeWidth="2"
        width="14"
        x="25"
        y="49"
      />
    </Svg>
  );
}

export function RobotMessage({
  message,
  state,
}: Readonly<{
  message: string;
  state: RobotState;
}>) {
  return (
    <View pointerEvents="none" style={styles.robotMessage}>
      <LabRobot size={68} state={state} />
      <View style={styles.speech}>
        <Text style={styles.speechText}>{message}</Text>
      </View>
    </View>
  );
}

export function BrandSplash({
  visible,
}: Readonly<{ visible: boolean }>) {
  const opacity = useSharedValue(visible ? 1 : 0);
  const lift = useSharedValue(visible ? 0 : 10);

  useEffect(() => {
    opacity.value = withTiming(visible ? 1 : 0, {
      duration: visible ? 140 : 240,
      easing: Easing.out(Easing.cubic),
    });
    lift.value = withTiming(visible ? 0 : -10, {
      duration: 240,
      easing: Easing.out(Easing.cubic),
    });
  }, [lift, opacity, visible]);

  const animatedStyle = useAnimatedStyle(() => ({
    opacity: opacity.value,
    transform: [{ translateY: lift.value }],
  }));

  return (
    <Animated.View
      accessibilityLabel="Launch Lab"
      pointerEvents={visible ? 'auto' : 'none'}
      style={[styles.brandSplash, animatedStyle]}
    >
      <View style={styles.brandOrbit}>
        <View style={styles.brandOrbitRing} />
        <View style={styles.brandRobot}>
          <LabRobot size={142} state="excited" />
        </View>
      </View>
      <Text style={styles.brandLaunch}>LAUNCH</Text>
      <Text style={styles.brandLab}>LAB</Text>
      <View style={styles.brandUnderline}>
        <View style={styles.brandUnderlineDot} />
        <View style={styles.brandUnderlineBar} />
        <View style={styles.brandUnderlineDot} />
      </View>
    </Animated.View>
  );
}

export function LabSeal({ size = 54 }: Readonly<{ size?: number }>) {
  return (
    <Svg height={size} viewBox="0 0 64 64" width={size}>
      <Circle
        cx="32"
        cy="32"
        fill={arcadeColors.ink}
        r="27"
        stroke={arcadeColors.sun}
        strokeWidth="4"
      />
      <G fill={arcadeColors.cream}>
        <Path d="M30 13h4v10h-4zM30 41h4v10h-4zM13 30h10v4H13zM41 30h10v4H41z" />
        <Path d="m21 18 3-3 7 8-3 3zm15 20 3-3 7 8-3 3zm2-15 7-8 3 3-7 8zM16 43l7-8 3 3-7 8z" />
      </G>
      <Circle cx="32" cy="32" fill={arcadeColors.coral} r="8" />
    </Svg>
  );
}

const styles = StyleSheet.create({
  brandSplash: {
    ...StyleSheet.absoluteFillObject,
    zIndex: 200,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: arcadeColors.labSky,
  },
  brandOrbit: {
    width: 198,
    height: 176,
    alignItems: 'center',
    justifyContent: 'center',
  },
  brandOrbitRing: {
    position: 'absolute',
    width: 190,
    height: 78,
    borderRadius: 50,
    borderWidth: 10,
    borderColor: arcadeColors.sun,
    transform: [{ rotate: '-12deg' }],
  },
  brandRobot: {
    paddingTop: 15,
  },
  brandLaunch: {
    marginTop: 8,
    color: arcadeColors.ink,
    fontSize: 47,
    lineHeight: 48,
    fontWeight: '900',
    letterSpacing: 1,
  },
  brandLab: {
    color: arcadeColors.coral,
    fontSize: 59,
    lineHeight: 60,
    fontWeight: '900',
    letterSpacing: 9,
  },
  brandUnderline: {
    marginTop: 13,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 9,
  },
  brandUnderlineBar: {
    width: 96,
    height: 8,
    borderRadius: 4,
    backgroundColor: arcadeColors.ink,
  },
  brandUnderlineDot: {
    width: 12,
    height: 12,
    borderRadius: 6,
    backgroundColor: arcadeColors.sun,
  },
  sky: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: arcadeColors.labSky,
  },
  sunwash: {
    position: 'absolute',
    top: -80,
    right: -50,
    width: 260,
    height: 260,
    borderRadius: 130,
    backgroundColor: '#B9F1E8',
    opacity: 0.55,
  },
  wallPanelLeft: {
    position: 'absolute',
    left: -44,
    top: 132,
    width: 128,
    height: 300,
    borderRadius: 30,
    borderWidth: 10,
    borderColor: '#3EA5B9',
    backgroundColor: '#72D9E4',
    transform: [{ rotate: '-7deg' }],
  },
  wallPanelRight: {
    position: 'absolute',
    right: -55,
    top: 214,
    width: 130,
    height: 260,
    borderRadius: 28,
    borderWidth: 10,
    borderColor: '#E79B43',
    backgroundColor: '#FFD476',
    transform: [{ rotate: '8deg' }],
  },
  pipe: {
    position: 'absolute',
    right: 20,
    top: 88,
    width: 18,
    height: 150,
    borderRadius: 9,
    backgroundColor: '#E9EEE5',
    borderWidth: 4,
    borderColor: '#52788A',
  },
  pipeJoint: {
    position: 'absolute',
    left: -8,
    top: 20,
    width: 26,
    height: 12,
    borderRadius: 5,
    backgroundColor: '#F07B38',
  },
  pipeJointBottom: {
    top: 112,
  },
  orbitMobile: {
    position: 'absolute',
    left: 17,
    top: 85,
    width: 94,
    height: 68,
  },
  orbitRing: {
    position: 'absolute',
    left: 4,
    top: 22,
    width: 84,
    height: 30,
    borderRadius: 30,
    borderWidth: 5,
    borderColor: '#FFF2CD',
    transform: [{ rotate: '-14deg' }],
  },
  orbitPlanet: {
    position: 'absolute',
    left: 35,
    top: 17,
    width: 30,
    height: 30,
    borderRadius: 15,
    backgroundColor: '#FF6A64',
    borderWidth: 4,
    borderColor: '#A9442C',
  },
  consoleShelf: {
    position: 'absolute',
    left: 18,
    right: 18,
    bottom: 32,
    height: 32,
    borderRadius: 12,
    borderWidth: 5,
    borderColor: '#B85B31',
    backgroundColor: arcadeColors.labOrange,
  },
  consoleLight: {
    position: 'absolute',
    left: 24,
    top: 7,
    width: 12,
    height: 12,
    borderRadius: 6,
    backgroundColor: arcadeColors.success,
  },
  consoleLightTwo: {
    left: 48,
    backgroundColor: arcadeColors.sun,
  },
  consoleLightThree: {
    left: 72,
    backgroundColor: arcadeColors.coral,
  },
  floor: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    height: 54,
    backgroundColor: '#E86E3A',
  },
  floorLine: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 47,
    height: 8,
    backgroundColor: '#FFF0C1',
  },
  robotMessage: {
    position: 'absolute',
    top: 82,
    left: 12,
    zIndex: 60,
    flexDirection: 'row',
    alignItems: 'center',
  },
  speech: {
    maxWidth: 190,
    marginLeft: -7,
    paddingHorizontal: 13,
    paddingVertical: 9,
    borderRadius: 15,
    borderBottomLeftRadius: 4,
    backgroundColor: arcadeColors.cream,
    borderWidth: 3,
    borderColor: arcadeColors.ink,
  },
  speechText: {
    color: arcadeColors.ink,
    fontSize: 13,
    lineHeight: 16,
    fontWeight: '900',
    letterSpacing: 0.2,
  },
});
