import { Ionicons } from '@expo/vector-icons';
import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { ArrowArtwork } from '../../art/ArrowArtwork';
import {
  colors,
  radii,
  shadows,
  spacing,
  touchTargets,
  typography,
} from '../../theme/gameTheme';

export type TutorialKind = 'tap' | 'blocked' | 'panic';

export function TutorialBubble({
  kind,
  onDismiss,
}: {
  kind: TutorialKind;
  onDismiss: () => void;
}) {
  const copy: Record<TutorialKind, string> = {
    tap: 'Tap the glowing toy.',
    blocked: 'Oops — clear the path first.',
    panic: 'This runner will turn the glowing arrow.',
  };
  return (
    <View style={[styles.bubble, shadows.soft]}>
      <View style={styles.pointer} />
      <View style={styles.motif}>
        <ArrowArtwork size={28} />
      </View>
      <Text style={styles.text} numberOfLines={2}>
        {copy[kind]}
      </Text>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel="Close tutorial"
        onPress={onDismiss}
        style={({ pressed }) => [
          styles.close,
          pressed && styles.closePressed,
        ]}
      >
        <Ionicons name="close" size={20} color={colors.textSecondary} />
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  bubble: {
    position: 'absolute',
    left: spacing.md,
    right: spacing.md,
    bottom: 82,
    minHeight: 62,
    paddingLeft: spacing.xs,
    paddingRight: spacing.xxs,
    borderRadius: radii.toy,
    backgroundColor: 'rgba(255,255,255,0.94)',
    borderWidth: 2,
    borderColor: 'rgba(255,255,255,0.98)',
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    zIndex: 12,
  },
  pointer: {
    position: 'absolute',
    top: -10,
    left: 58,
    width: 20,
    height: 20,
    backgroundColor: 'rgba(255,255,255,0.94)',
    transform: [{ rotate: '45deg' }],
  },
  motif: {
    width: 44,
    height: 44,
    borderRadius: 15,
    backgroundColor: colors.accent,
    alignItems: 'center',
    justifyContent: 'center',
  },
  text: {
    ...typography.body,
    color: colors.textPrimary,
    flex: 1,
  },
  close: {
    width: touchTargets.minimum,
    height: touchTargets.minimum,
    alignItems: 'center',
    justifyContent: 'center',
  },
  closePressed: {
    transform: [{ scale: 0.9 }],
  },
});
