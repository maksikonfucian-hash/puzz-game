import type { TextStyle, ViewStyle } from 'react-native';

export const colors = {
  background: '#F5F6FA',
  surface: '#FFFFFF',
  surfaceRaised: '#FFFFFF',
  boardSurface: '#E8EDF6',
  cellSurface: '#F3F6FA',
  cellSurfaceAlt: '#EEF2F8',
  gridLine: 'rgba(42, 56, 85, 0.10)',
  primary: '#5D68E8',
  primaryPressed: '#4B56D2',
  primarySoft: '#E9EBFF',
  accent: '#FF705D',
  accentPressed: '#E95C4C',
  accentSoft: '#FFF0ED',
  success: '#42C98A',
  successSoft: '#E6F8F0',
  warning: '#FFB547',
  warningSoft: '#FFF4DE',
  danger: '#EC5B5B',
  dangerSoft: '#FDEAEA',
  textPrimary: '#17213A',
  textSecondary: '#71809B',
  textMuted: '#A3ADBE',
  blocked: '#BAC3D2',
  blockedDark: '#778398',
  overlay: 'rgba(24, 33, 58, 0.48)',
  shadow: 'rgba(26, 38, 67, 0.16)',
} as const;

export const spacing = {
  xxs: 4,
  xs: 8,
  sm: 12,
  md: 16,
  lg: 24,
  xl: 32,
  xxl: 40,
} as const;

export const radii = {
  sm: 10,
  md: 16,
  lg: 24,
  board: 26,
  pill: 999,
} as const;

export const typography = {
  hero: { fontSize: 38, lineHeight: 42, fontWeight: '800' },
  title: { fontSize: 26, lineHeight: 32, fontWeight: '800' },
  heading: { fontSize: 20, lineHeight: 25, fontWeight: '700' },
  body: { fontSize: 16, lineHeight: 22, fontWeight: '500' },
  label: { fontSize: 14, lineHeight: 18, fontWeight: '700' },
  caption: { fontSize: 12, lineHeight: 16, fontWeight: '600' },
} satisfies Record<string, TextStyle>;

export const touchTargets = {
  minimum: 44,
  comfortable: 52,
} as const;

export const shadows = {
  soft: {
    shadowColor: colors.shadow,
    shadowOffset: { width: 0, height: 5 },
    shadowOpacity: 1,
    shadowRadius: 14,
    elevation: 4,
  },
  raised: {
    shadowColor: colors.shadow,
    shadowOffset: { width: 0, height: 9 },
    shadowOpacity: 1,
    shadowRadius: 22,
    elevation: 8,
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
  press: 95,
  blocked: 250,
  launch: 360,
  exitFade: 140,
  rotation: 280,
  hint: 1800,
  winDelay: 260,
} as const;

export const springs = {
  token: { damping: 12, stiffness: 170, mass: 0.7 },
  rotation: { damping: 13, stiffness: 155, mass: 0.75 },
  overlay: { damping: 14, stiffness: 150, mass: 0.8 },
} as const;

export const opacity = {
  pressed: 0.82,
  disabled: 0.42,
  muted: 0.62,
} as const;
