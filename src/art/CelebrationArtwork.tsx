import React from 'react';
import Svg, {
  Circle,
  Defs,
  G,
  LinearGradient,
  Path,
  Stop,
} from 'react-native-svg';

export function SuccessBadgeArtwork({ size }: { size: number }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 100 100">
      <Defs>
        <LinearGradient id="successBadge" x1="0.1" y1="0" x2="0.8" y2="1">
          <Stop offset="0" stopColor="#91E8BE" />
          <Stop offset="0.55" stopColor="#54CC91" />
          <Stop offset="1" stopColor="#2E9C6B" />
        </LinearGradient>
      </Defs>
      <Circle cx="50" cy="55" r="41" fill="#28885F" />
      <Circle
        cx="50"
        cy="48"
        r="41"
        fill="url(#successBadge)"
        stroke="rgba(255,255,255,0.64)"
        strokeWidth="3"
      />
      <Path
        d="M25 30 Q35 13 57 13"
        fill="none"
        stroke="rgba(255,255,255,0.48)"
        strokeLinecap="round"
        strokeWidth="7"
      />
      <Path
        d="M30 49 L44 63 L72 34"
        fill="none"
        stroke="#FFF9ED"
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth="11"
      />
    </Svg>
  );
}

export function ParticleArtwork({
  size,
  kind,
  color,
}: {
  size: number;
  kind: 'arrow' | 'star' | 'disc';
  color: string;
}) {
  return (
    <Svg width={size} height={size} viewBox="0 0 40 40">
      {kind === 'arrow' && (
        <Path d="M20 4 L36 20 H28 V36 H12 V20 H4 Z" fill={color} />
      )}
      {kind === 'star' && (
        <Path
          d="M20 2 L25 14 L38 15 L28 24 L31 37 L20 30 L9 37 L12 24 L2 15 L15 14 Z"
          fill={color}
        />
      )}
      {kind === 'disc' && (
        <G>
          <Circle cx="20" cy="23" r="14" fill="rgba(42,35,90,0.2)" />
          <Circle cx="20" cy="18" r="14" fill={color} />
          <Path
            d="M10 13 Q15 7 23 8"
            fill="none"
            stroke="rgba(255,255,255,0.52)"
            strokeLinecap="round"
            strokeWidth="4"
          />
        </G>
      )}
    </Svg>
  );
}

export function LockArtwork({ size, color }: { size: number; color: string }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 40 40">
      <Path
        d="M12 18 V13 C12 8 15 5 20 5 C25 5 28 8 28 13 V18"
        fill="none"
        stroke={color}
        strokeLinecap="round"
        strokeWidth="5"
      />
      <Path d="M8 17 H32 V35 H8 Z" fill={color} />
      <Circle cx="20" cy="25" r="3" fill="#E7E4EF" />
    </Svg>
  );
}

export function StarArtwork({ size, color }: { size: number; color: string }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 40 40">
      <Path
        d="M20 3 L25 14 L37 15 L28 23 L31 35 L20 29 L9 35 L12 23 L3 15 L15 14 Z"
        fill={color}
        stroke="rgba(255,255,255,0.55)"
        strokeWidth="2"
      />
    </Svg>
  );
}
