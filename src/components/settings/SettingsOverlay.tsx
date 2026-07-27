import React, { useState } from 'react';
import {
  Modal,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';

import {
  ProductionIcon,
  type ProductionIconName,
} from '../art/ProductionArt';
import {
  colors,
  opacity,
  radii,
  shadows,
  spacing,
  touchTargets,
  typography,
} from '../../theme/gameTheme';
import { playFeedback } from '../../services/feedback';

export type UserPreferences = {
  sound: boolean;
  haptics: boolean;
  reducedMotion: boolean;
};

export const DEFAULT_PREFERENCES: UserPreferences = {
  sound: true,
  haptics: true,
  reducedMotion: false,
};

export function SettingsOverlay({
  visible,
  preferences,
  onChange,
  onResetProgress,
  onClose,
}: {
  visible: boolean;
  preferences: UserPreferences;
  onChange: (next: UserPreferences) => void;
  onResetProgress: () => void;
  onClose: () => void;
}) {
  const [confirmingReset, setConfirmingReset] = useState(false);

  const close = () => {
    playFeedback('button');
    setConfirmingReset(false);
    onClose();
  };

  return (
    <Modal
      animationType="fade"
      onRequestClose={close}
      statusBarTranslucent
      transparent
      visible={visible}
    >
      <View style={styles.overlay}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Close settings"
          onPress={close}
          style={StyleSheet.absoluteFill}
        />
        <View
          accessibilityRole="menu"
          accessibilityLabel="Settings"
          style={[styles.card, shadows.raised]}
        >
          <View style={styles.headingRow}>
            <View>
              <Text style={styles.eyebrow}>Arrow Puzzle</Text>
              <Text style={styles.title}>Settings</Text>
            </View>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Close settings"
              onPress={close}
              style={({ pressed }) => [
                styles.closeButton,
                pressed && styles.pressed,
              ]}
            >
              <ProductionIcon name="close" size={23} />
            </Pressable>
          </View>

          <SettingToggle
            icon="sound"
            label="Sound"
            value={preferences.sound}
            onPress={() => {
              playFeedback('button');
              onChange({ ...preferences, sound: !preferences.sound });
            }}
          />
          <SettingToggle
            icon="haptics"
            label="Haptics"
            value={preferences.haptics}
            onPress={() => {
              playFeedback('button');
              onChange({ ...preferences, haptics: !preferences.haptics });
            }}
          />
          <SettingToggle
            icon="motion"
            label="Reduced motion"
            value={preferences.reducedMotion}
            onPress={() => {
              playFeedback('button');
              onChange({
                ...preferences,
                reducedMotion: !preferences.reducedMotion,
              });
            }}
          />

          {!confirmingReset ? (
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Reset progress"
              onPress={() => {
                playFeedback('button');
                setConfirmingReset(true);
              }}
              style={({ pressed }) => [
                styles.resetRow,
                pressed && styles.pressed,
              ]}
            >
              <View style={styles.settingLabel}>
                <ProductionIcon name="reset" size={22} color={colors.inkMuted} />
                <Text style={styles.resetText}>Reset progress</Text>
              </View>
            </Pressable>
          ) : (
            <View style={styles.confirm}>
              <View style={styles.confirmCopy}>
                <Text style={styles.confirmTitle}>Start over?</Text>
                <Text style={styles.confirmBody}>
                  Best moves and unlocked levels will be cleared.
                </Text>
              </View>
              <View style={styles.confirmActions}>
                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel="Cancel reset"
                  onPress={() => {
                    playFeedback('button');
                    setConfirmingReset(false);
                  }}
                  style={styles.cancelButton}
                >
                  <Text style={styles.cancelText}>Cancel</Text>
                </Pressable>
                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel="Confirm reset progress"
                  onPress={() => {
                    playFeedback('button');
                    setConfirmingReset(false);
                    onResetProgress();
                    onClose();
                  }}
                  style={styles.resetButton}
                >
                  <Text style={styles.resetButtonText}>Reset</Text>
                </Pressable>
              </View>
            </View>
          )}
        </View>
      </View>
    </Modal>
  );
}

function SettingToggle({
  icon,
  label,
  value,
  onPress,
}: {
  icon: ProductionIconName;
  label: string;
  value: boolean;
  onPress: () => void;
}) {
  return (
    <Pressable
      accessibilityRole="switch"
      accessibilityLabel={label}
      accessibilityState={{ checked: value }}
      onPress={onPress}
      style={({ pressed }) => [
        styles.settingRow,
        pressed && styles.pressed,
      ]}
    >
      <View style={styles.settingLabel}>
        <ProductionIcon name={icon} size={22} color={colors.ink} />
        <Text style={styles.settingText}>{label}</Text>
      </View>
      <View style={[styles.switchTrack, value && styles.switchTrackOn]}>
        <View style={[styles.switchThumb, value && styles.switchThumbOn]} />
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: colors.overlay,
    justifyContent: 'flex-end',
  },
  card: {
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.lg,
    paddingBottom: spacing.xl,
    borderTopLeftRadius: 28,
    borderTopRightRadius: 28,
    backgroundColor: colors.surface,
  },
  headingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: spacing.md,
  },
  eyebrow: {
    ...typography.label,
    color: colors.primary,
  },
  title: {
    ...typography.title,
    color: colors.ink,
    marginTop: 2,
  },
  closeButton: {
    width: touchTargets.minimum,
    height: touchTargets.minimum,
    borderRadius: radii.md,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.surfaceMuted,
  },
  settingRow: {
    minHeight: 58,
    borderTopWidth: 1,
    borderTopColor: colors.gridLine,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  settingLabel: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  settingText: {
    ...typography.body,
    color: colors.ink,
  },
  switchTrack: {
    width: 46,
    height: 28,
    padding: 3,
    borderRadius: 14,
    backgroundColor: colors.boardEdge,
  },
  switchTrackOn: {
    backgroundColor: colors.primary,
  },
  switchThumb: {
    width: 22,
    height: 22,
    borderRadius: 11,
    backgroundColor: colors.surface,
  },
  switchThumbOn: {
    transform: [{ translateX: 18 }],
  },
  resetRow: {
    minHeight: 58,
    borderTopWidth: 1,
    borderTopColor: colors.gridLine,
    justifyContent: 'center',
  },
  resetText: {
    ...typography.body,
    color: colors.inkMuted,
  },
  confirm: {
    marginTop: spacing.sm,
    padding: spacing.md,
    borderRadius: radii.md,
    backgroundColor: colors.dangerSoft,
  },
  confirmCopy: {
    marginBottom: spacing.sm,
  },
  confirmTitle: {
    ...typography.body,
    color: colors.ink,
  },
  confirmBody: {
    ...typography.caption,
    color: colors.inkMuted,
    marginTop: 2,
  },
  confirmActions: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    gap: spacing.xs,
  },
  cancelButton: {
    minWidth: 88,
    minHeight: touchTargets.minimum,
    alignItems: 'center',
    justifyContent: 'center',
  },
  cancelText: {
    ...typography.body,
    color: colors.inkMuted,
  },
  resetButton: {
    minWidth: 94,
    minHeight: touchTargets.minimum,
    borderRadius: radii.md,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.danger,
  },
  resetButtonText: {
    ...typography.body,
    color: colors.surface,
  },
  pressed: {
    opacity: opacity.pressed,
  },
});
