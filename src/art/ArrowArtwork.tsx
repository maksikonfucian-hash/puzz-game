import React from 'react';
import Svg, {
  Defs,
  LinearGradient,
  Path,
  Stop,
} from 'react-native-svg';

export function ArrowArtwork({
  size,
  color = '#FFF9ED',
}: {
  size: number;
  color?: string;
}) {
  return (
    <Svg width={size} height={size} viewBox="0 0 100 100">
      <Defs>
        <LinearGradient id="arrowGloss" x1="0" y1="0" x2="0" y2="1">
          <Stop offset="0" stopColor="#FFFFFF" />
          <Stop offset="1" stopColor={color} />
        </LinearGradient>
      </Defs>
      <Path
        d="M50 14 L81 45 C83 47 82 51 78 51 H65 V79 C65 84 61 87 57 87 H43 C39 87 35 84 35 79 V51 H22 C18 51 17 47 19 45 Z"
        fill="rgba(117,44,64,0.32)"
        transform="translate(0 4)"
      />
      <Path
        d="M50 10 L81 41 C83 43 82 47 78 47 H65 V75 C65 80 61 83 57 83 H43 C39 83 35 80 35 75 V47 H22 C18 47 17 43 19 41 Z"
        fill="url(#arrowGloss)"
        stroke="rgba(255,255,255,0.82)"
        strokeWidth="2"
        strokeLinejoin="round"
      />
      <Path
        d="M30 41 L50 21 L70 41"
        fill="none"
        stroke="rgba(255,255,255,0.74)"
        strokeLinecap="round"
        strokeWidth="4"
      />
    </Svg>
  );
}
