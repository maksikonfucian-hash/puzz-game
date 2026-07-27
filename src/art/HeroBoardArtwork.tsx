import React from 'react';
import Svg, {
  Circle,
  Defs,
  Ellipse,
  G,
  LinearGradient,
  Path,
  Rect,
  Stop,
} from 'react-native-svg';

const pieces = [
  { x: 56, y: 52, r: 0 },
  { x: 126, y: 52, r: 90 },
  { x: 196, y: 52, r: 180 },
  { x: 91, y: 118, r: 270 },
  { x: 164, y: 118, r: 0 },
] as const;

export function HeroBoardArtwork({
  width,
}: {
  width: number;
}) {
  const height = width * 0.57;
  return (
    <Svg width={width} height={height} viewBox="0 0 260 148">
      <Defs>
        <LinearGradient id="heroTray" x1="0" y1="0" x2="0.9" y2="1">
          <Stop offset="0" stopColor="#9993FF" />
          <Stop offset="1" stopColor="#564DD5" />
        </LinearGradient>
        <LinearGradient id="heroPuck" x1="0.1" y1="0" x2="0.8" y2="1">
          <Stop offset="0" stopColor="#FFA184" />
          <Stop offset="1" stopColor="#F05A68" />
        </LinearGradient>
      </Defs>
      <Ellipse cx="130" cy="135" rx="112" ry="12" fill="rgba(42,35,90,0.16)" />
      <Rect x="15" y="14" width="230" height="124" rx="25" fill="#4940C8" />
      <Rect
        x="15"
        y="6"
        width="230"
        height="124"
        rx="25"
        fill="url(#heroTray)"
        stroke="#C5C1FF"
        strokeWidth="3"
      />
      <Rect x="26" y="19" width="208" height="98" rx="17" fill="#DDE5F5" />
      {[0, 1, 2].map((row) =>
        [0, 1, 2, 3, 4, 5].map((column) => (
          <Rect
            key={`${row}-${column}`}
            x={29 + column * 34}
            y={22 + row * 31}
            width="31"
            height="28"
            rx="7"
            fill="#E8EFF9"
            stroke="rgba(61,70,105,0.12)"
          />
        )),
      )}
      {pieces.map((piece, index) => (
        <G key={index} transform={`translate(${piece.x} ${piece.y})`}>
          <Circle cy="3" r="19" fill="#CD4557" />
          <Circle r="19" fill="url(#heroPuck)" />
          <Ellipse cx="-5" cy="-7" rx="9" ry="4" fill="rgba(255,255,255,0.42)" />
          <G rotation={piece.r}>
            <Path d="M0 -12 L10 -2 H5 V11 H-5 V-2 H-10 Z" fill="#FFF9ED" />
          </G>
        </G>
      ))}
      <Path
        d="M31 20 Q38 10 54 10 H205"
        fill="none"
        stroke="rgba(255,255,255,0.52)"
        strokeLinecap="round"
        strokeWidth="5"
      />
    </Svg>
  );
}
