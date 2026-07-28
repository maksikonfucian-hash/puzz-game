import type { BlockColor } from './types';

export const arcadeColors = {
  labSky: '#66CFE3',
  labSkyDark: '#2E8EA9',
  labCream: '#FFF2CD',
  labWarm: '#F8C969',
  labOrange: '#F07B38',
  labOrangeDark: '#A9442C',
  ink: '#172B3B',
  inkDeep: '#0C1B29',
  board: '#17394A',
  boardInner: '#0F2939',
  boardEdge: '#244E60',
  boardRidge: '#3D7180',
  boardGlow: '#76E3EE',
  cream: '#FFF5D7',
  white: '#FFFFFF',
  coral: '#FF5D62',
  coralDark: '#B52D42',
  cyan: '#19C3DB',
  cyanDark: '#08768F',
  lime: '#78D443',
  limeDark: '#3B811F',
  sun: '#FFC53D',
  sunDark: '#B76B10',
  violet: '#9B6CE8',
  violetDark: '#5B3BA6',
  overlay: 'rgba(8, 24, 34, 0.82)',
  success: '#79E08B',
  danger: '#FF6C66',
  electric: '#B7F7FF',
} as const;

export type BlockMaterial = Readonly<{
  face: string;
  edge: string;
  bevel: string;
  highlight: string;
  ink: string;
  marking: 'bars' | 'dots' | 'cross' | 'chevron' | 'diamond';
}>;

export const blockPalette: Record<BlockColor, BlockMaterial> = {
  coral: {
    face: arcadeColors.coral,
    edge: arcadeColors.coralDark,
    bevel: '#E84354',
    highlight: '#FFABB0',
    ink: '#681B2C',
    marking: 'bars',
  },
  cyan: {
    face: arcadeColors.cyan,
    edge: arcadeColors.cyanDark,
    bevel: '#10A6C0',
    highlight: '#9AF0F8',
    ink: '#08495E',
    marking: 'dots',
  },
  lime: {
    face: arcadeColors.lime,
    edge: arcadeColors.limeDark,
    bevel: '#5CB42E',
    highlight: '#C6F39A',
    ink: '#285A18',
    marking: 'cross',
  },
  sun: {
    face: arcadeColors.sun,
    edge: arcadeColors.sunDark,
    bevel: '#E4A526',
    highlight: '#FFE99D',
    ink: '#70420D',
    marking: 'chevron',
  },
  violet: {
    face: arcadeColors.violet,
    edge: arcadeColors.violetDark,
    bevel: '#7951C9',
    highlight: '#D9C1FF',
    ink: '#3E2776',
    marking: 'diamond',
  },
};

export const launchLabSpacing = {
  xxs: 4,
  xs: 8,
  sm: 12,
  md: 16,
  lg: 24,
  xl: 32,
} as const;

export const launchLabMotion = {
  press: 80,
  launch: 220,
  gravity: 270,
  match: 220,
  cascadeDelay: 90,
} as const;
