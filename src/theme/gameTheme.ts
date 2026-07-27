import type { TextStyle, ViewStyle } from 'react-native';

export const colors = {
  background: '#F4F1FF',
  backgroundMiddle: '#EEF5FF',
  backgroundWarm: '#FFF4EC',
  surface: '#FFFDFB',
  surfaceRaised: '#FFFFFF',
  surfaceTranslucent: 'rgba(255,255,255,0.74)',
  boardShell: '#736BE7',
  boardShellDark: '#4940C8',
  boardRim: '#A9A4FF',
  boardSurface: '#DDE5F5',
  boardSurfaceDark: '#C8D3E8',
  cellSurface: '#E6EDF8',
  cellSurfaceAlt: '#E6EDF8',
  gridLine: 'rgba(61, 70, 105, 0.12)',
  primary: '#6C63F0',
  primaryPressed: '#4940C8',
  primarySoft: '#E5E2FF',
  accent: '#FF6F61',
  accentPressed: '#E75452',
  accentSoft: '#FFE1DC',
  success: '#54CC91',
  successDark: '#2E9C6B',
  successSoft: '#DDF8EA',
  warning: '#FFB343',
  warningDark: '#E27A2D',
  warningSoft: '#FFE8B5',
  danger: '#F04E62',
  dangerSoft: '#FFDDE3',
  textPrimary: '#2A235A',
  textSecondary: '#665F87',
  textMuted: '#9A94B3',
  blocked: '#445370',
  blockedDark: '#29354F',
  overlay: 'rgba(42,35,90,0.48)',
  highlight: 'rgba(255,255,255,0.75)',
  shadow: 'rgba(42,35,90,0.22)',
} as const;

export const gradients = {
  background: [
    colors.background,
    colors.backgroundMiddle,
    colors.backgroundWarm,
  ] as const,
  purple: ['#8A83FF', colors.primary, colors.primaryPressed] as const,
  coral: ['#FF9A7C', '#FF7163', '#E95864'] as const,
  success: ['#82E1B4', colors.success, colors.successDark] as const,
  warm: ['#FFD56F', colors.warning, colors.warningDark] as const,
  slate: ['#667691', colors.blocked, colors.blockedDark] as const,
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
  board: 30,
  toy: 22,
  pill: 999,
} as const;

export const typography = {
  hero: { fontSize: 40, lineHeight: 43, fontWeight: '900' },
  title: { fontSize: 28, lineHeight: 32, fontWeight: '900' },
  heading: { fontSize: 20, lineHeight: 25, fontWeight: '800' },
  body: { fontSize: 16, lineHeight: 22, fontWeight: '600' },
  label: { fontSize: 14, lineHeight: 18, fontWeight: '800' },
  caption: { fontSize: 12, lineHeight: 16, fontWeight: '700' },
} satisfies Record<string, TextStyle>;

export const touchTargets = {
  minimum: 44,
  comfortable: 54,
} as const;

export const shadows = {
  soft: {
    shadowColor: colors.shadow,
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 1,
    shadowRadius: 14,
    elevation: 5,
  },
  raised: {
    shadowColor: colors.shadow,
    shadowOffset: { width: 0, height: 12 },
    shadowOpacity: 1,
    shadowRadius: 24,
    elevation: 10,
  },
  token: {
    shadowColor: 'rgba(91,36,68,0.28)',
    shadowOffset: { width: 0, height: 5 },
    shadowOpacity: 1,
    shadowRadius: 7,
    elevation: 7,
  },
  toyButton: {
    shadowColor: 'rgba(73,64,200,0.34)',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 1,
    shadowRadius: 9,
    elevation: 7,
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
  pressed: 0.84,
  disabled: 0.42,
  muted: 0.62,
} as const;
