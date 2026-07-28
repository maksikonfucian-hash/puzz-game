import {
  createAudioPlayer,
  setAudioModeAsync,
  type AudioPlayer,
} from 'expo-audio';
import * as Haptics from 'expo-haptics';

import {
  DEFAULT_FEEDBACK_PREFERENCES,
  type FeedbackPreferences,
} from './session';

export type ArcadeCue = 'launch' | 'blocked' | 'match' | 'combo';

const SOURCES: Record<ArcadeCue, number> = {
  launch: require('./assets/audio/toy-launch.wav'),
  blocked: require('./assets/audio/toy-blocked.wav'),
  match: require('./assets/audio/toy-match.wav'),
  combo: require('./assets/audio/toy-combo.wav'),
};

const players = new Map<ArcadeCue, AudioPlayer>();
let initialized = false;
let generation = 0;
let preferences = DEFAULT_FEEDBACK_PREFERENCES;

export function setArcadeFeedbackPreferences(
  nextPreferences: FeedbackPreferences,
) {
  preferences = nextPreferences;
  if (!preferences.soundEnabled) {
    for (const player of players.values()) {
      try {
        player.pause();
      } catch {
        // A native player can be released while settings are changing.
      }
    }
  }
}

export async function preloadArcadeFeedback() {
  if (initialized) return;
  initialized = true;
  const expectedGeneration = generation;
  try {
    await setAudioModeAsync({
      playsInSilentMode: false,
      interruptionMode: 'mixWithOthers',
      shouldPlayInBackground: false,
      shouldRouteThroughEarpiece: false,
    });
    if (!initialized || expectedGeneration !== generation) return;

    for (const cue of Object.keys(SOURCES) as ArcadeCue[]) {
      const player = createAudioPlayer(SOURCES[cue], {
        downloadFirst: true,
        keepAudioSessionActive: false,
      });
      player.volume = cue === 'combo' ? 0.62 : 0.52;
      players.set(cue, player);
    }
  } catch {
    // Feedback is additive; unsupported audio must never block gameplay.
  }
}

export function playArcadeFeedback(cue: ArcadeCue, combo = 1) {
  const expectedGeneration = generation;
  if (preferences.soundEnabled) {
    replay(players.get(cue), expectedGeneration);
    if (cue === 'combo' && combo >= 3) {
      replay(players.get('match'), expectedGeneration);
    }
  }
  if (preferences.hapticsEnabled) void playHaptic(cue, combo);
}

export function disposeArcadeFeedback() {
  generation += 1;
  for (const player of players.values()) {
    try {
      player.pause();
      player.release();
    } catch {
      // Native shared objects may already be released during app teardown.
    }
  }
  players.clear();
  initialized = false;
}

async function playHaptic(cue: ArcadeCue, combo: number) {
  try {
    if (cue === 'blocked') {
      await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning);
    } else if (cue === 'combo' && combo >= 3) {
      await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy);
    } else if (cue === 'match' || cue === 'combo') {
      await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    } else {
      await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    }
  } catch {
    // Haptics are best-effort on unsupported hardware.
  }
}

function replay(player: AudioPlayer | undefined, expectedGeneration: number) {
  if (!player) return;
  player.pause();
  void player
    .seekTo(0)
    .then(() => {
      if (expectedGeneration === generation) player.play();
    })
    .catch(() => {});
}
