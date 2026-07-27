import React from 'react';
import { StyleSheet, View } from 'react-native';
import Svg, { Circle, Path } from 'react-native-svg';

import type { ChapterTheme } from '../../theme/chapterTheme';

export function WorldBackdrop({
  chapter,
  compact = false,
}: {
  chapter: ChapterTheme;
  compact?: boolean;
}) {
  return (
    <View pointerEvents="none" style={StyleSheet.absoluteFill}>
      <View
        style={[
          styles.glow,
          compact ? styles.compactGlow : styles.fullGlow,
          { backgroundColor: chapter.glow },
        ]}
      />
      <Svg
        width="100%"
        height={compact ? 230 : '100%'}
        viewBox="0 0 420 720"
        preserveAspectRatio="xMidYMin slice"
        style={styles.routes}
      >
        <Path
          d="M-28 168 C72 92 138 244 234 157 S381 78 462 152"
          fill="none"
          stroke={chapter.accent}
          strokeWidth="2"
          strokeDasharray="2 13"
          strokeLinecap="round"
          opacity=".18"
        />
        <Path
          d="M28 554 C88 476 158 618 226 530 S348 426 448 516"
          fill="none"
          stroke={chapter.accent}
          strokeWidth="1.5"
          strokeDasharray="1 15"
          strokeLinecap="round"
          opacity=".12"
        />
        <Circle cx="48" cy="151" r="5" fill={chapter.accent} opacity=".16" />
        <Circle cx="236" cy="156" r="4" fill={chapter.accent} opacity=".14" />
        <Circle cx="386" cy="111" r="6" fill={chapter.accent} opacity=".12" />
      </Svg>
    </View>
  );
}

const styles = StyleSheet.create({
  glow: {
    position: 'absolute',
    borderRadius: 999,
  },
  fullGlow: {
    width: 310,
    height: 310,
    right: -120,
    top: -80,
  },
  compactGlow: {
    width: 220,
    height: 220,
    right: -90,
    top: -92,
  },
  routes: {
    ...StyleSheet.absoluteFillObject,
  },
});
