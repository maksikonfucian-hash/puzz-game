import React from 'react';
import Svg, {
  Defs,
  LinearGradient,
  Path,
  Rect,
  Stop,
  Text as SvgText,
} from 'react-native-svg';

export function LogoArtwork({ width = 248 }: { width?: number }) {
  const height = width * 0.3;
  return (
    <Svg width={width} height={height} viewBox="0 0 248 74">
      <Defs>
        <LinearGradient id="logoPuck" x1="0" y1="0" x2="1" y2="1">
          <Stop offset="0" stopColor="#FF9A7C" />
          <Stop offset="1" stopColor="#FF5D62" />
        </LinearGradient>
      </Defs>
      <Rect x="2" y="8" width="58" height="58" rx="19" fill="#D84A59" />
      <Rect x="2" y="3" width="58" height="58" rx="19" fill="url(#logoPuck)" />
      <Path
        d="M31 12 L48 29 H39 V48 H23 V29 H14 Z"
        fill="#FFF9ED"
        stroke="rgba(255,255,255,0.72)"
        strokeLinejoin="round"
        strokeWidth="2"
      />
      <SvgText
        x="73"
        y="42"
        fill="#2A235A"
        fontFamily="sans-serif"
        fontSize="31"
        fontWeight="900"
        letterSpacing="1.2"
      >
        ARROW
      </SvgText>
      <SvgText
        x="76"
        y="60"
        fill="#6C63F0"
        fontFamily="sans-serif"
        fontSize="11"
        fontWeight="800"
        letterSpacing="5.5"
      >
        PUZZLE
      </SvgText>
      <Path
        d="M198 57 H240"
        stroke="#6C63F0"
        strokeLinecap="round"
        strokeWidth="3"
      />
    </Svg>
  );
}
