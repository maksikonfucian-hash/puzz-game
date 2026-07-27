import React from 'react';
import Svg, {
  Circle,
  Line,
  Path,
  Rect,
} from 'react-native-svg';

import { colors } from '../../theme/gameTheme';

export type ProductionIconName =
  | 'check'
  | 'close'
  | 'haptics'
  | 'hint'
  | 'home'
  | 'lock'
  | 'motion'
  | 'next'
  | 'reset'
  | 'restart'
  | 'settings'
  | 'sound';

export function ProductionIcon({
  name,
  size = 24,
  color = colors.ink,
}: {
  name: ProductionIconName;
  size?: number;
  color?: string;
}) {
  const common = {
    fill: 'none',
    stroke: color,
    strokeWidth: 2.2,
    strokeLinecap: 'round' as const,
    strokeLinejoin: 'round' as const,
  };

  return (
    <Svg width={size} height={size} viewBox="0 0 24 24">
      {name === 'home' && (
        <Path d="M3.5 10.5 12 3.7l8.5 6.8v9.2H14v-5.8h-4v5.8H3.5z" {...common} />
      )}
      {name === 'restart' && (
        <Path d="M5.2 8.1A8 8 0 1 1 4.5 15M5.2 8.1V3.8M5.2 8.1h4.3" {...common} />
      )}
      {name === 'settings' && (
        <>
          <Path d="M4 6h16M4 12h16M4 18h16" {...common} />
          <Circle cx="9" cy="6" r="2" fill={colors.surface} stroke={color} strokeWidth="2" />
          <Circle cx="15" cy="12" r="2" fill={colors.surface} stroke={color} strokeWidth="2" />
          <Circle cx="8" cy="18" r="2" fill={colors.surface} stroke={color} strokeWidth="2" />
        </>
      )}
      {name === 'hint' && (
        <Path
          d="M8.3 15.5c-1.3-1-2.1-2.6-2.1-4.4a5.8 5.8 0 1 1 9.5 4.4c-.9.7-1.3 1.4-1.3 2.2H9.6c0-.8-.4-1.5-1.3-2.2zM9.5 21h5"
          {...common}
        />
      )}
      {name === 'close' && <Path d="M6 6l12 12M18 6 6 18" {...common} />}
      {name === 'next' && <Path d="M5 12h13M13 6l6 6-6 6" {...common} />}
      {name === 'check' && (
        <Path
          d="m4.5 12.5 4.7 4.6L19.8 6.8"
          {...common}
          strokeWidth={2.6}
        />
      )}
      {name === 'sound' && (
        <>
          <Path d="M4 9h4l5-4v14l-5-4H4zM16 9.1a4 4 0 0 1 0 5.8M18.5 6.5a7.5 7.5 0 0 1 0 11" {...common} />
        </>
      )}
      {name === 'haptics' && (
        <>
          <Rect x="7" y="3" width="10" height="18" rx="2.5" {...common} />
          <Path d="M4.2 8.2a5.4 5.4 0 0 0 0 7.6M19.8 8.2a5.4 5.4 0 0 1 0 7.6" {...common} />
          <Line x1="10" y1="17.5" x2="14" y2="17.5" {...common} />
        </>
      )}
      {name === 'motion' && (
        <>
          <Path d="M4 8h10M2.5 12h14M5 16h9" {...common} />
          <Path d="m14 6 4 6-4 6" {...common} />
        </>
      )}
      {name === 'reset' && (
        <>
          <Path d="M8 7h9M9 7l.7 13h4.6L15 7M10 4h4M6 7h12" {...common} />
        </>
      )}
      {name === 'lock' && (
        <>
          <Rect x="5" y="10" width="14" height="10" rx="2.5" {...common} />
          <Path d="M8.5 10V7.5a3.5 3.5 0 0 1 7 0V10" {...common} />
        </>
      )}
    </Svg>
  );
}

export function BrandMark({ size = 56 }: { size?: number }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 64 64">
      <Rect x="4" y="6" width="56" height="54" rx="17" fill={colors.agentEdge} />
      <Rect x="4" y="3" width="56" height="54" rx="17" fill={colors.agent} />
      <DirectionArrowPath fill={colors.arrow} />
      <Path
        d="M12 12h20"
        stroke={colors.agentHighlight}
        strokeWidth="5"
        strokeLinecap="round"
        opacity=".72"
      />
    </Svg>
  );
}

export function DirectionArrow({
  size,
  color = colors.arrow,
}: {
  size: number;
  color?: string;
}) {
  return (
    <Svg width={size} height={size} viewBox="0 0 64 64">
      <DirectionArrowPath fill={color} />
    </Svg>
  );
}

function DirectionArrowPath({ fill }: { fill: string }) {
  return (
    <Path
      d="M30 9c1.2-1.4 3.4-1.4 4.7 0l15.2 16.1c2 2.1.5 5.6-2.4 5.6h-8.7v17.7c0 2.2-1.8 4-4 4h-5.6c-2.2 0-4-1.8-4-4V30.7h-8.7c-2.9 0-4.4-3.5-2.4-5.6L30 9z"
      fill={fill}
    />
  );
}

export function AgentBody({
  size,
  variant,
}: {
  size: number;
  variant: number;
}) {
  return (
    <Svg width={size} height={size} viewBox="0 0 64 64">
      <Rect x="4" y="7" width="56" height="53" rx="16" fill={colors.agentEdge} />
      <Rect x="4" y="3" width="56" height="53" rx="16" fill={colors.agent} />
      {variant === 0 && (
        <Path
          d="M12 12h20"
          stroke={colors.agentHighlight}
          strokeWidth="5"
          strokeLinecap="round"
          opacity=".76"
        />
      )}
      {variant === 1 && (
        <>
          <Path
            d="M12 12h15"
            stroke={colors.agentHighlight}
            strokeWidth="5"
            strokeLinecap="round"
            opacity=".76"
          />
          <Circle cx="34" cy="12" r="2.5" fill={colors.agentHighlight} opacity=".76" />
        </>
      )}
      {variant === 2 && (
        <Path
          d="M12 12h8m5 0h8"
          stroke={colors.agentHighlight}
          strokeWidth="5"
          strokeLinecap="round"
          opacity=".76"
        />
      )}
      {variant === 3 && (
        <Path
          d="M13 13c5-2 11-3 18-2"
          stroke={colors.agentHighlight}
          strokeWidth="5"
          strokeLinecap="round"
          opacity=".76"
        />
      )}
    </Svg>
  );
}

export function WallArtwork({ size }: { size: number }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 64 64">
      <Rect x="5" y="7" width="54" height="52" rx="14" fill={colors.wallDepth} />
      <Rect
        x="5"
        y="4"
        width="54"
        height="51"
        rx="14"
        fill={colors.wall}
        stroke={colors.wallLine}
        strokeWidth="2"
      />
      <Path
        d="M16 17h23M17 32h30M17 41h30"
        stroke={colors.wallGroove}
        strokeWidth="4"
        strokeLinecap="round"
      />
      <Path
        d="m46 13 5 5"
        stroke={colors.wallHighlight}
        strokeWidth="3"
        strokeLinecap="round"
        opacity=".65"
      />
    </Svg>
  );
}

export function HazardArtwork({ size }: { size: number }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 64 64">
      <Rect x="5" y="7" width="54" height="52" rx="16" fill={colors.hazardDepth} />
      <Rect
        x="5"
        y="4"
        width="54"
        height="51"
        rx="16"
        fill={colors.hazard}
        stroke={colors.hazardInk}
        strokeWidth="2"
      />
      <Path
        d="M13 35h9l5-13 8 24 6-16 4 5h6"
        fill="none"
        stroke={colors.hazardInk}
        strokeWidth="4.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <Circle cx="32" cy="17" r="3" fill={colors.hazardHighlight} />
    </Svg>
  );
}

export function SuccessBadge({ size = 64 }: { size?: number }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 64 64">
      <Circle cx="32" cy="34" r="27" fill={colors.successDepth} opacity=".34" />
      <Circle cx="32" cy="31" r="27" fill={colors.success} />
      <Path
        d="m18 31 9 9 19-20"
        fill="none"
        stroke={colors.arrow}
        strokeWidth="6"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </Svg>
  );
}
