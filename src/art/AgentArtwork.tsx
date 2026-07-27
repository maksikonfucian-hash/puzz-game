import React from 'react';
import Svg, {
  Circle,
  Defs,
  Ellipse,
  LinearGradient,
  Rect,
  Stop,
} from 'react-native-svg';

const palettes = [
  ['#FF9A7C', '#FF7163', '#DB4D5B'],
  ['#FFA98C', '#FF8B68', '#E45F55'],
  ['#FF91A1', '#F4637A', '#CF455F'],
  ['#FFB078', '#FF9861', '#DD6549'],
] as const;

export function AgentArtwork({
  size,
  variant,
}: {
  size: number;
  variant: number;
}) {
  const palette = palettes[variant % palettes.length];
  return (
    <Svg width={size} height={size} viewBox="0 0 100 100">
      <Defs>
        <LinearGradient id="puckBody" x1="0.12" y1="0" x2="0.82" y2="1">
          <Stop offset="0" stopColor={palette[0]} />
          <Stop offset="0.58" stopColor={palette[1]} />
          <Stop offset="1" stopColor={palette[2]} />
        </LinearGradient>
        <LinearGradient id="puckEdge" x1="0" y1="0" x2="0" y2="1">
          <Stop offset="0" stopColor={palette[1]} />
          <Stop offset="1" stopColor={palette[2]} />
        </LinearGradient>
      </Defs>
      <Rect x="6" y="12" width="88" height="82" rx="29" fill="url(#puckEdge)" />
      <Rect
        x="5"
        y="4"
        width="90"
        height="82"
        rx="29"
        fill="url(#puckBody)"
        stroke="rgba(255,255,255,0.48)"
        strokeWidth="2"
      />
      <Ellipse
        cx="38"
        cy="20"
        rx="24"
        ry="10"
        fill="rgba(255,255,255,0.38)"
        transform="rotate(-12 38 20)"
      />
      <Ellipse
        cx="49"
        cy="75"
        rx="30"
        ry="6"
        fill="rgba(128,38,61,0.14)"
      />
      <Circle cx="38" cy="68" r="3.2" fill="#593348" />
      <Circle cx="62" cy="68" r="3.2" fill="#593348" />
      <Circle cx="37" cy="67" r="1.1" fill="#FFFFFF" />
      <Circle cx="61" cy="67" r="1.1" fill="#FFFFFF" />
    </Svg>
  );
}
