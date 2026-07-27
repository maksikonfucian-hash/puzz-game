import * as Haptics from 'expo-haptics';

function ignoreUnsupported(effect: Promise<void>) {
  void effect.catch(() => undefined);
}

export function hapticTap() {
  ignoreUnsupported(Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light));
}

export function hapticEvacuation() {
  ignoreUnsupported(Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium));
}

export function hapticBlocked() {
  ignoreUnsupported(
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning),
  );
}

export function hapticVictory() {
  ignoreUnsupported(
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success),
  );
}
