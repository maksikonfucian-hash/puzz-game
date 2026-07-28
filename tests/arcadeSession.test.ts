import {
  DEFAULT_FEEDBACK_PREFERENCES,
  getBackAction,
  isSessionCurrent,
  remainingGoal,
  shouldStartVictory,
  shouldPauseForAppState,
  toggleFeedbackPreference,
} from '../src/arcade/session';

describe('arcade session policy', () => {
  const playing = {
    startupVisible: false,
    introVisible: false,
    paused: false,
    status: 'playing' as const,
  };

  test('Android Back pauses play, resumes pause, and is consumed by modal states', () => {
    expect(getBackAction(playing)).toBe('pause');
    expect(getBackAction({ ...playing, paused: true })).toBe('resume');
    expect(getBackAction({ ...playing, introVisible: true })).toBe('consume');
    expect(getBackAction({ ...playing, status: 'won' })).toBe('consume');
    expect(getBackAction({ ...playing, status: 'lost' })).toBe('consume');
  });

  test('backgrounding pauses only active gameplay', () => {
    expect(shouldPauseForAppState('background', playing)).toBe(true);
    expect(
      shouldPauseForAppState('inactive', { ...playing, paused: true }),
    ).toBe(false);
    expect(
      shouldPauseForAppState('background', {
        ...playing,
        introVisible: true,
      }),
    ).toBe(false);
    expect(
      shouldPauseForAppState('background', { ...playing, status: 'won' }),
    ).toBe(false);
    expect(shouldPauseForAppState('active', playing)).toBe(false);
  });

  test('stale and unmounted animation sessions are rejected', () => {
    expect(isSessionCurrent(4, 4, true)).toBe(true);
    expect(isSessionCurrent(4, 5, true)).toBe(false);
    expect(isSessionCurrent(4, 4, false)).toBe(false);
  });

  test('victory orchestration starts once for each completed session', () => {
    expect(shouldStartVictory('playing', 4, null)).toBe(false);
    expect(shouldStartVictory('won', 4, null)).toBe(true);
    expect(shouldStartVictory('won', 4, 4)).toBe(false);
    expect(shouldStartVictory('won', 5, 4)).toBe(true);
    expect(shouldStartVictory('lost', 5, 4)).toBe(false);
  });

  test('sound and haptics toggle independently without mutating the source', () => {
    const soundOff = toggleFeedbackPreference(
      DEFAULT_FEEDBACK_PREFERENCES,
      'soundEnabled',
    );
    const bothOff = toggleFeedbackPreference(soundOff, 'hapticsEnabled');

    expect(DEFAULT_FEEDBACK_PREFERENCES).toEqual({
      soundEnabled: true,
      hapticsEnabled: true,
    });
    expect(soundOff).toEqual({
      soundEnabled: false,
      hapticsEnabled: true,
    });
    expect(bothOff).toEqual({
      soundEnabled: false,
      hapticsEnabled: false,
    });
  });

  test('failure copy reports only the remaining goal', () => {
    expect(remainingGoal(7, 4)).toBe(3);
    expect(remainingGoal(7, 9)).toBe(0);
  });
});
