import type { AppStateStatus } from 'react-native';

import type { GameStatus } from './types';

export type FeedbackPreferences = Readonly<{
  soundEnabled: boolean;
  hapticsEnabled: boolean;
}>;

export type BackAction = 'pause' | 'resume' | 'consume';

export type SessionSurface = Readonly<{
  startupVisible: boolean;
  introVisible: boolean;
  paused: boolean;
  status: GameStatus;
}>;

export const DEFAULT_FEEDBACK_PREFERENCES: FeedbackPreferences = {
  soundEnabled: true,
  hapticsEnabled: true,
};

export function getBackAction(surface: SessionSurface): BackAction {
  if (surface.paused) return 'resume';
  if (
    surface.startupVisible ||
    surface.introVisible ||
    surface.status !== 'playing'
  ) {
    return 'consume';
  }
  return 'pause';
}

export function shouldPauseForAppState(
  nextState: AppStateStatus,
  surface: SessionSurface,
): boolean {
  return (
    nextState !== 'active' &&
    !surface.startupVisible &&
    !surface.introVisible &&
    !surface.paused &&
    surface.status === 'playing'
  );
}

export function isSessionCurrent(
  activeRun: number,
  currentRun: number,
  mounted: boolean,
): boolean {
  return mounted && activeRun === currentRun;
}

export function shouldStartVictory(
  status: GameStatus,
  epoch: number,
  completedEpoch: number | null,
): boolean {
  return status === 'won' && epoch !== completedEpoch;
}

export function remainingGoal(target: number, progress: number): number {
  return Math.max(0, target - progress);
}

export function toggleFeedbackPreference(
  preferences: FeedbackPreferences,
  key: keyof FeedbackPreferences,
): FeedbackPreferences {
  return { ...preferences, [key]: !preferences[key] };
}
