import { LinearGradient } from 'expo-linear-gradient';
import React from 'react';
import { StyleSheet, View } from 'react-native';
import Svg, {
  Defs,
  RadialGradient,
  Rect,
  Stop,
} from 'react-native-svg';

import { gradients } from '../theme/gameTheme';

export function ToyBackground() {
  return (
    <View pointerEvents="none" style={StyleSheet.absoluteFill}>
      <LinearGradient
        colors={gradients.background}
        locations={[0, 0.52, 1]}
        style={StyleSheet.absoluteFill}
      />
      <Svg width="100%" height="100%" style={StyleSheet.absoluteFill}>
        <Defs>
          <RadialGradient id="blobPurple">
            <Stop offset="0" stopColor="#B7B1FF" stopOpacity="0.26" />
            <Stop offset="1" stopColor="#B7B1FF" stopOpacity="0" />
          </RadialGradient>
          <RadialGradient id="blobCoral">
            <Stop offset="0" stopColor="#FFC5B8" stopOpacity="0.24" />
            <Stop offset="1" stopColor="#FFC5B8" stopOpacity="0" />
          </RadialGradient>
          <RadialGradient id="blobBlue">
            <Stop offset="0" stopColor="#AFCBFF" stopOpacity="0.18" />
            <Stop offset="1" stopColor="#AFCBFF" stopOpacity="0" />
          </RadialGradient>
        </Defs>
        <Rect x="-18%" y="-8%" width="72%" height="46%" fill="url(#blobPurple)" />
        <Rect x="48%" y="7%" width="68%" height="44%" fill="url(#blobBlue)" />
        <Rect x="36%" y="65%" width="78%" height="42%" fill="url(#blobCoral)" />
      </Svg>
    </View>
  );
}
