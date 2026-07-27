import React, { useEffect, useRef } from 'react';
import { Animated, StyleSheet, View } from 'react-native';
import Svg, {
  Defs,
  LinearGradient,
  Path,
  Rect,
  Stop,
} from 'react-native-svg';

export function HazardArtwork({ size }: { size: number }) {
  const heat = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    const animation = Animated.loop(
      Animated.sequence([
        Animated.timing(heat, {
          toValue: 1,
          duration: 720,
          useNativeDriver: true,
        }),
        Animated.timing(heat, {
          toValue: 0,
          duration: 720,
          useNativeDriver: true,
        }),
      ]),
    );
    animation.start();
    return () => {
      animation.stop();
      heat.stopAnimation();
    };
  }, [heat]);

  return (
    <View style={[styles.wrap, { width: size, height: size }]}>
      <Animated.View
        style={[
          styles.glow,
          {
            borderRadius: size * 0.3,
            transform: [
              {
                scale: heat.interpolate({
                  inputRange: [0, 1],
                  outputRange: [0.9, 1.08],
                }),
              },
            ],
            opacity: heat.interpolate({
              inputRange: [0, 1],
              outputRange: [0.2, 0.42],
            }),
          },
        ]}
      />
      <Svg width={size} height={size} viewBox="0 0 100 100">
        <Defs>
          <LinearGradient id="hazardBody" x1="0.1" y1="0" x2="0.8" y2="1">
            <Stop offset="0" stopColor="#FFE184" />
            <Stop offset="0.55" stopColor="#FFB343" />
            <Stop offset="1" stopColor="#E27A2D" />
          </LinearGradient>
          <LinearGradient id="flameBody" x1="0" y1="0" x2="0" y2="1">
            <Stop offset="0" stopColor="#FFF8D0" />
            <Stop offset="1" stopColor="#FF6F3D" />
          </LinearGradient>
        </Defs>
        <Rect x="8" y="14" width="84" height="78" rx="20" fill="#C85E27" />
        <Rect
          x="7"
          y="7"
          width="86"
          height="78"
          rx="20"
          fill="url(#hazardBody)"
          stroke="#FFE6A0"
          strokeWidth="2"
        />
        <Path
          d="M19 21 Q26 13 39 14 H73"
          fill="none"
          stroke="rgba(255,255,255,0.55)"
          strokeLinecap="round"
          strokeWidth="5"
        />
        <Path
          d="M52 22 C62 38 72 41 68 57 C66 70 58 78 48 78 C36 78 28 69 30 57 C31 48 38 44 38 34 C45 38 48 31 52 22 Z"
          fill="rgba(185,68,32,0.28)"
          transform="translate(0 3)"
        />
        <Path
          d="M52 20 C62 36 72 39 68 55 C66 68 58 76 48 76 C36 76 28 67 30 55 C31 46 38 42 38 32 C45 36 48 29 52 20 Z"
          fill="url(#flameBody)"
          stroke="rgba(255,255,255,0.5)"
          strokeWidth="2"
        />
        <Path
          d="M49 44 C55 52 58 56 56 62 C55 68 51 71 47 70 C41 69 39 64 41 59 C42 55 46 52 49 44 Z"
          fill="#FFF7C1"
        />
      </Svg>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  glow: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: '#FFB343',
  },
});
