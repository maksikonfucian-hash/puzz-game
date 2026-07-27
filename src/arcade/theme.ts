import type { BlockColor } from './types';

export const arcadeColors = {
  ink: '#08121F',
  board: '#132538',
  boardEdge: '#07101B',
  boardRidge: '#203B52',
  cream: '#FFF4D2',
  white: '#FFFFFF',
  coral: '#FF4E58',
  coralDark: '#B91F36',
  cyan: '#22C7E8',
  cyanDark: '#087A9A',
  lime: '#80D83E',
  limeDark: '#397E18',
  sun: '#FFC52D',
  sunDark: '#B87700',
  violet: '#A96CFF',
  violetDark: '#6035AD',
  overlay: 'rgba(3, 10, 18, 0.88)',
} as const;

export const blockPalette: Record<
  BlockColor,
  Readonly<{ face: string; edge: string; shine: string; ink: string }>
> = {
  coral: {
    face: arcadeColors.coral,
    edge: arcadeColors.coralDark,
    shine: '#FF9399',
    ink: '#681221',
  },
  cyan: {
    face: arcadeColors.cyan,
    edge: arcadeColors.cyanDark,
    shine: '#83E9F8',
    ink: '#06465B',
  },
  lime: {
    face: arcadeColors.lime,
    edge: arcadeColors.limeDark,
    shine: '#C3F58E',
    ink: '#24530E',
  },
  sun: {
    face: arcadeColors.sun,
    edge: arcadeColors.sunDark,
    shine: '#FFE27C',
    ink: '#704500',
  },
  violet: {
    face: arcadeColors.violet,
    edge: arcadeColors.violetDark,
    shine: '#D6B6FF',
    ink: '#3D2077',
  },
};
