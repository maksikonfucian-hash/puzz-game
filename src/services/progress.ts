export type TutorialKind = 'tap' | 'blocked' | 'panic';

export type Progress = {
  currentLevel: number;
  highestUnlocked: number;
  bestMoves: Record<string, number>;
  tutorialSeen: Record<string, boolean>;
};

export const EMPTY_PROGRESS: Progress = {
  currentLevel: 1,
  highestUnlocked: 1,
  bestMoves: {},
  tutorialSeen: {},
};

export function parseProgress(value: string | null): Progress {
  if (!value) return EMPTY_PROGRESS;
  try {
    const parsed = JSON.parse(value) as Partial<Progress>;
    return {
      currentLevel: positiveLevel(parsed.currentLevel),
      highestUnlocked: positiveLevel(parsed.highestUnlocked),
      bestMoves: isNumberRecord(parsed.bestMoves) ? parsed.bestMoves : {},
      tutorialSeen: isBooleanRecord(parsed.tutorialSeen)
        ? parsed.tutorialSeen
        : {},
    };
  } catch {
    return EMPTY_PROGRESS;
  }
}

export function serializeProgress(progress: Progress): string {
  return JSON.stringify(progress);
}

export function selectLevel(progress: Progress, levelNumber: number): Progress {
  return { ...progress, currentLevel: positiveLevel(levelNumber) };
}

export function completeProgressLevel(
  progress: Progress,
  levelNumber: number,
  committedMoveCount: number,
  levelCount: number,
): Progress {
  const key = String(levelNumber);
  const previousBest = progress.bestMoves[key];
  const bestMoves =
    previousBest === undefined || committedMoveCount < previousBest
      ? { ...progress.bestMoves, [key]: committedMoveCount }
      : progress.bestMoves;
  const nextLevel = Math.min(levelNumber + 1, levelCount);
  return {
    ...progress,
    currentLevel: nextLevel,
    highestUnlocked: Math.max(progress.highestUnlocked, nextLevel),
    bestMoves,
  };
}

export function markTutorialSeen(
  progress: Progress,
  kind: TutorialKind,
): Progress {
  if (progress.tutorialSeen[kind]) return progress;
  return {
    ...progress,
    tutorialSeen: { ...progress.tutorialSeen, [kind]: true },
  };
}

function positiveLevel(value: unknown): number {
  const parsed = Number(value);
  return Number.isInteger(parsed) && parsed > 0 ? parsed : 1;
}

function isNumberRecord(value: unknown): value is Record<string, number> {
  return (
    isRecord(value) &&
    Object.values(value).every(
      (entry) => typeof entry === 'number' && Number.isFinite(entry),
    )
  );
}

function isBooleanRecord(value: unknown): value is Record<string, boolean> {
  return (
    isRecord(value) &&
    Object.values(value).every((entry) => typeof entry === 'boolean')
  );
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}
