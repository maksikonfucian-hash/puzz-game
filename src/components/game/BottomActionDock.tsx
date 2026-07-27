import { Ionicons } from '@expo/vector-icons';
import React from 'react';
import { StyleSheet, Text, View } from 'react-native';

import {
  colors,
  radii,
  shadows,
  spacing,
  typography,
} from '../../theme/gameTheme';
import { ToyButton } from '../common/ToyButton';

export function BottomActionDock({
  disabled,
  onHint,
}: {
  disabled: boolean;
  onHint: () => void;
}) {
  return (
    <View style={[styles.dock, shadows.soft]}>
      <ToyButton
        label="Hint"
        accessibilityLabel="Hint"
        disabled={disabled}
        onPress={onHint}
        compact
        style={styles.hintButton}
        icon={<Ionicons name="bulb" size={19} color="#FFFDF8" />}
      />
      <View style={styles.copy}>
        <Text style={styles.copyTitle}>Find a clear path</Text>
        <Text style={styles.copyBody} numberOfLines={1}>
          Follow the arrow to the edge
        </Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  dock: {
    minHeight: 70,
    marginHorizontal: spacing.sm,
    marginBottom: spacing.xs,
    padding: spacing.xs,
    borderRadius: radii.toy,
    backgroundColor: 'rgba(255,255,255,0.7)',
    borderWidth: 1.5,
    borderColor: 'rgba(255,255,255,0.84)',
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  hintButton: {
    width: 104,
  },
  copy: {
    flex: 1,
  },
  copyTitle: {
    ...typography.label,
    color: colors.textPrimary,
  },
  copyBody: {
    ...typography.caption,
    color: colors.textSecondary,
    marginTop: 2,
  },
});
