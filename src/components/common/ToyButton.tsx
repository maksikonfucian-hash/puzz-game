import { LinearGradient } from 'expo-linear-gradient';
import React, { type ReactNode } from 'react';
import {
  Pressable,
  StyleSheet,
  Text,
  View,
  type ViewStyle,
} from 'react-native';

import {
  colors,
  gradients,
  opacity,
  radii,
  shadows,
  spacing,
  typography,
} from '../../theme/gameTheme';

export function ToyButton({
  label,
  onPress,
  icon,
  accessibilityLabel,
  disabled = false,
  tone = 'primary',
  compact = false,
  style,
}: {
  label: string;
  onPress: () => void;
  icon?: ReactNode;
  accessibilityLabel?: string;
  disabled?: boolean;
  tone?: 'primary' | 'coral' | 'success';
  compact?: boolean;
  style?: ViewStyle;
}) {
  const palette =
    tone === 'coral'
      ? gradients.coral
      : tone === 'success'
        ? gradients.success
        : gradients.purple;
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel ?? label}
      disabled={disabled}
      onPress={onPress}
      style={({ pressed }) => [
        styles.pressable,
        compact && styles.compact,
        shadows.toyButton,
        style,
        pressed && styles.pressed,
        disabled && styles.disabled,
      ]}
    >
      <View style={styles.depth} />
      <LinearGradient
        colors={palette}
        start={{ x: 0.15, y: 0 }}
        end={{ x: 0.85, y: 1 }}
        style={styles.face}
      >
        <View style={styles.highlight} />
        <Text style={[styles.label, compact && styles.compactLabel]}>
          {label}
        </Text>
        {icon}
      </LinearGradient>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  pressable: {
    minHeight: 62,
    borderRadius: radii.toy,
    position: 'relative',
  },
  compact: {
    minHeight: 50,
  },
  depth: {
    ...StyleSheet.absoluteFillObject,
    top: 5,
    borderRadius: radii.toy,
    backgroundColor: colors.primaryPressed,
  },
  face: {
    flex: 1,
    minHeight: 62,
    paddingHorizontal: spacing.lg,
    borderRadius: radii.toy,
    borderWidth: 2,
    borderColor: 'rgba(255,255,255,0.44)',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.sm,
    overflow: 'hidden',
  },
  highlight: {
    position: 'absolute',
    top: 4,
    left: 18,
    right: 38,
    height: 7,
    borderRadius: radii.pill,
    backgroundColor: colors.highlight,
    opacity: 0.42,
  },
  label: {
    ...typography.heading,
    color: '#FFFDF8',
    fontSize: 18,
  },
  compactLabel: {
    ...typography.label,
    color: '#FFFDF8',
  },
  pressed: {
    transform: [{ translateY: 4 }, { scale: 0.985 }],
    shadowOpacity: 0.4,
    elevation: 3,
  },
  disabled: {
    opacity: opacity.disabled,
  },
});
