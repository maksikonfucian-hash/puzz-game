import React from 'react';
import Svg, {
  Defs,
  LinearGradient,
  Path,
  Rect,
  Stop,
} from 'react-native-svg';

export function WallArtwork({ size }: { size: number }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 100 100">
      <Defs>
        <LinearGradient id="wallBody" x1="0.08" y1="0" x2="0.9" y2="1">
          <Stop offset="0" stopColor="#71819B" />
          <Stop offset="0.55" stopColor="#445370" />
          <Stop offset="1" stopColor="#29354F" />
        </LinearGradient>
      </Defs>
      <Rect x="8" y="14" width="84" height="78" rx="16" fill="#28344D" />
      <Rect
        x="7"
        y="7"
        width="86"
        height="78"
        rx="16"
        fill="url(#wallBody)"
        stroke="#8190A8"
        strokeWidth="2"
      />
      <Path
        d="M18 20 Q20 14 27 14 H73 Q82 14 84 22"
        fill="none"
        stroke="rgba(255,255,255,0.42)"
        strokeLinecap="round"
        strokeWidth="5"
      />
      <Rect x="20" y="37" width="60" height="5" rx="2.5" fill="#2E3B55" />
      <Rect x="15" y="52" width="70" height="5" rx="2.5" fill="#2E3B55" />
      <Rect x="23" y="67" width="54" height="5" rx="2.5" fill="#2E3B55" />
      <Path
        d="M22 39 H73 M17 54 H78 M25 69 H70"
        stroke="rgba(255,255,255,0.14)"
        strokeLinecap="round"
        strokeWidth="1.5"
      />
    </Svg>
  );
}
