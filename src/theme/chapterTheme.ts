export type ChapterId = 'meadow' | 'sunset' | 'lagoon' | 'midnight';

export type ChapterTheme = {
  id: ChapterId;
  number: number;
  title: string;
  shortTitle: string;
  tagline: string;
  levelStart: number;
  levelEnd: number;
  canvasTop: string;
  canvasBottom: string;
  glow: string;
  accent: string;
  accentSoft: string;
  board: string;
  boardEdge: string;
  cell: string;
  cellAlt: string;
  grid: string;
};

export const chapterThemes: readonly ChapterTheme[] = [
  {
    id: 'meadow',
    number: 1,
    title: 'First Flight',
    shortTitle: 'First Flight',
    tagline: 'Find the open path',
    levelStart: 1,
    levelEnd: 5,
    canvasTop: '#FFF8E9',
    canvasBottom: '#E9F2EC',
    glow: 'rgba(246, 194, 107, 0.34)',
    accent: '#DB8C45',
    accentSoft: '#F9E5C8',
    board: '#E1EAE3',
    boardEdge: '#BDD0C2',
    cell: '#EEF4EE',
    cellAlt: '#E9F1EB',
    grid: 'rgba(60, 101, 75, 0.16)',
  },
  {
    id: 'sunset',
    number: 2,
    title: 'Crosswinds',
    shortTitle: 'Crosswinds',
    tagline: 'Read the whole board',
    levelStart: 6,
    levelEnd: 10,
    canvasTop: '#FFF2EA',
    canvasBottom: '#EFEAF5',
    glow: 'rgba(232, 130, 111, 0.28)',
    accent: '#D86F62',
    accentSoft: '#F8DEDA',
    board: '#E9E1E8',
    boardEdge: '#CFC0D1',
    cell: '#F4EDF3',
    cellAlt: '#F0E9F0',
    grid: 'rgba(110, 73, 111, 0.15)',
  },
  {
    id: 'lagoon',
    number: 3,
    title: 'Panic Current',
    shortTitle: 'Panic Current',
    tagline: 'Turn the chain your way',
    levelStart: 11,
    levelEnd: 15,
    canvasTop: '#EAF8F5',
    canvasBottom: '#E8EEF7',
    glow: 'rgba(70, 174, 160, 0.25)',
    accent: '#319C91',
    accentSoft: '#D7F1EC',
    board: '#DCEBEC',
    boardEdge: '#B7CED2',
    cell: '#EAF4F4',
    cellAlt: '#E5F0F1',
    grid: 'rgba(48, 104, 112, 0.16)',
  },
  {
    id: 'midnight',
    number: 4,
    title: 'Final Orbit',
    shortTitle: 'Final Orbit',
    tagline: 'Master every direction',
    levelStart: 16,
    levelEnd: 20,
    canvasTop: '#F0EEFA',
    canvasBottom: '#E6ECF7',
    glow: 'rgba(89, 108, 208, 0.28)',
    accent: '#596CD0',
    accentSoft: '#E1E5FB',
    board: '#DCE2F0',
    boardEdge: '#BAC4DD',
    cell: '#E9EDF7',
    cellAlt: '#E5EAF5',
    grid: 'rgba(65, 81, 133, 0.16)',
  },
] as const;

export function chapterForLevel(level: number): ChapterTheme {
  return (
    chapterThemes.find(
      (chapter) => level >= chapter.levelStart && level <= chapter.levelEnd,
    ) ?? chapterThemes[chapterThemes.length - 1]
  );
}

export function chapterProgress(level: number): number {
  const chapter = chapterForLevel(level);
  const span = chapter.levelEnd - chapter.levelStart + 1;
  return Math.min(1, Math.max(0, (level - chapter.levelStart + 1) / span));
}
