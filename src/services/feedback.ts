import {
  createAudioPlayer,
  setAudioModeAsync,
  type AudioPlayer,
} from 'expo-audio';
import * as Haptics from 'expo-haptics';

import type { UserPreferences } from '../components/settings/SettingsOverlay';

export type FeedbackCue =
  | 'blocked'
  | 'button'
  | 'exit'
  | 'hint'
  | 'launch'
  | 'rotation'
  | 'token'
  | 'win';

const sources: Record<FeedbackCue, number> = {
  blocked: require('../assets/production/audio/blocked.wav'),
  button: require('../assets/production/audio/button-tap.wav'),
  exit: require('../assets/production/audio/exit.wav'),
  hint: require('../assets/production/audio/hint.wav'),
  launch: require('../assets/production/audio/launch.wav'),
  rotation: require('../assets/production/audio/rotation.wav'),
  token: require('../assets/production/audio/token-press.wav'),
  win: require('../assets/production/audio/win.wav'),
};

let soundEnabled = true;
let hapticsEnabled = true;
let initialized = false;
let generation = 0;
let lifecycleGeneration = 0;
const players = new Map<FeedbackCue, AudioPlayer>();

export function configureFeedback(preferences: UserPreferences) {
  soundEnabled = preferences.sound;
  hapticsEnabled = preferences.haptics;
  if (!soundEnabled) stopAudio();
}

export async function initializeFeedback() {
  if (initialized) return;
  initialized = true;
  const lifecycle = lifecycleGeneration;
  try {
    await setAudioModeAsync({
      playsInSilentMode: false,
      interruptionMode: 'mixWithOthers',
      shouldPlayInBackground: false,
      shouldRouteThroughEarpiece: false,
    });
    if (!initialized || lifecycleGeneration !== lifecycle) return;
    for (const cue of Object.keys(sources) as FeedbackCue[]) {
      const player = createAudioPlayer(sources[cue], {
        downloadFirst: true,
        keepAudioSessionActive: false,
      });
      player.volume = cue === 'win' ? 0.62 : 0.52;
      players.set(cue, player);
    }
  } catch {
    // Audio feedback is intentionally best-effort.
  }
}

export function playFeedback(cue: FeedbackCue) {
  const requestGeneration = generation;
  if (soundEnabled) {
    const player = players.get(cue);
    if (player) {
      player.pause();
      void player
        .seekTo(0)
        .then(() => {
          if (generation === requestGeneration && soundEnabled) player.play();
        })
        .catch(() => {
          // A missing audio device or not-yet-loaded player must not affect play.
        });
    }
  }
  if (hapticsEnabled) void playHaptic(cue);
}

export function stopFeedback() {
  generation += 1;
  stopAudio();
}

export function disposeFeedback() {
  lifecycleGeneration += 1;
  stopFeedback();
  for (const player of players.values()) {
    try {
      player.release();
    } catch {
      // Native shared objects may already be released during app teardown.
    }
  }
  players.clear();
  initialized = false;
}

function stopAudio() {
  generation += 1;
  for (const player of players.values()) {
    try {
      player.pause();
      void player.seekTo(0).catch(() => {});
    } catch {
      // Best-effort cancellation.
    }
  }
}

async function playHaptic(cue: FeedbackCue) {
  try {
    if (cue === 'blocked') {
      await Haptics.notificationAsync(
        Haptics.NotificationFeedbackType.Warning,
      );
      return;
    }
    if (cue === 'win') {
      await Haptics.notificationAsync(
        Haptics.NotificationFeedbackType.Success,
      );
      return;
    }
    if (cue === 'button' || cue === 'hint') {
      await Haptics.selectionAsync();
      return;
    }
    await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
  } catch {
    // Unsupported hardware and disabled system haptics are non-fatal.
  }
}
