import type { TextStyle, ViewStyle } from 'react-native';

export const colors = {
  canvasWarm: '#F5F3EE',
  canvasCool: '#EAEEF4',
  background: '#EAEEF4',
  surface: '#FCFBF8',
  surfaceRaised: '#FCFBF8',
  surfaceMuted: '#E9EDF3',
  boardSurface: '#DDE3EC',
  boardEdge: '#C8D0DE',
  cellSurface: '#E9EDF3',
  cellSurfaceAlt: '#E6EBF2',
  gridLine: 'rgba(80, 96, 125, 0.18)',
  ink: '#263149',
  inkMuted: '#748096',
  textPrimary: '#263149',
  textSecondary: '#748096',
  textMuted: '#9AA4B5',
  agent: '#596CD0',
  agentEdge: '#4355B8',
  agentHighlight: '#8D9AED',
  arrow: '#FFF9EA',
  primary: '#596CD0',
  primaryPressed: '#4355B8',
  primarySoft: '#E4E8FF',
  accent: '#E9826F',
  accentPressed: '#D66E5C',
  accentSoft: '#FBE8E3',
  success: '#4AA77A',
  successDepth: '#2F7E5A',
  successSoft: '#E3F3EB',
  hazard: '#E8A24C',
  hazardDepth: '#BD762C',
  hazardInk: '#7F4A22',
  hazardHighlight: '#F8CD84',
  warning: '#E8A24C',
  warningSoft: '#FAECD6',
  wall: '#455066',
  wallDepth: '#343E53',
  wallLine: '#6A758A',
  wallGroove: '#738097',
  wallHighlight: '#8994A8',
  blocked: '#455066',
  blockedDark: '#343E53',
  danger: '#D85D62',
  dangerSoft: '#FAE5E4',
  overlay: 'rgba(38, 49, 73, 0.34)',
  shadow: 'rgba(38, 49, 73, 0.15)',
  transparent: 'rgba(0, 0, 0, 0)',
} as const;

export const spacing = {
  xxs: 4,
  xs: 8,
  sm: 12,
  md: 16,
  ml: 20,
  lg: 24,
  xl: 32,
  xxl: 40,
} as const;

export const radii = {
  sm: 10,
  md: 16,
  lg: 22,
  board: 22,
  pill: 999,
} as const;

export const typography = {
  hero: {
    fontSize: 32,
    lineHeight: 36,
    fontWeight: '800',
    letterSpacing: -0.5,
  },
  title: {
    fontSize: 24,
    lineHeight: 29,
    fontWeight: '800',
    letterSpacing: -0.25,
  },
  heading: { fontSize: 20, lineHeight: 25, fontWeight: '800' },
  body: { fontSize: 16, lineHeight: 22, fontWeight: '600' },
  button: { fontSize: 17, lineHeight: 21, fontWeight: '800' },
  label: {
    fontSize: 12,
    lineHeight: 16,
    fontWeight: '800',
    letterSpacing: 1.6,
    textTransform: 'uppercase',
  },
  caption: { fontSize: 12, lineHeight: 17, fontWeight: '600' },
} satisfies Record<string, TextStyle>;

export const touchTargets = {
  minimum: 48,
  comfortable: 52,
} as const;

export const shadows = {
  soft: {
    shadowColor: colors.shadow,
    shadowOffset: { width: 0, height: 5 },
    shadowOpacity: 1,
    shadowRadius: 12,
    elevation: 4,
  },
  raised: {
    shadowColor: colors.shadow,
    shadowOffset: { width: 0, height: 7 },
    shadowOpacity: 1,
    shadowRadius: 16,
    elevation: 6,
  },
  token: {
    shadowColor: colors.shadow,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 1,
    shadowRadius: 7,
    elevation: 5,
  },
} satisfies Record<string, ViewStyle>;

export const durations = {
  press: 90,
  blocked: 250,
  launch: 350,
  exitFade: 120,
  rotation: 260,
  rotationStagger: 70,
  hint: 1800,
  tutorial: 220,
  winDelay: 180,
  winEnter: 260,
} as const;

export const springs = {
  token: { damping: 14, stiffness: 185, mass: 0.65 },
  rotation: { damping: 15, stiffness: 175, mass: 0.7 },
  overlay: { damping: 16, stiffness: 165, mass: 0.75 },
} as const;

export const opacity = {
  pressed: 0.82,
  disabled: 0.42,
  muted: 0.62,
} as const;

export const layout = {
  screenGutter: 16,
  boardWidthRatio: 0.94,
  agentCellRatio: 0.86,
  obstacleCellRatio: 0.86,
} as const;
