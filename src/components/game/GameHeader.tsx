import { Ionicons } from '@expo/vector-icons';
import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import {
  colors,
  radii,
  shadows,
  spacing,
  touchTargets,
  typography,
} from '../../theme/gameTheme';

export function GameHeader({
  level,
  moves,
  onHome,
  onRestart,
}: {
  level: number;
  moves: number;
  onHome: () => void;
  onRestart: () => void;
}) {
  return (
    <View style={styles.header}>
      <ToyIconButton icon="home" label="Home" onPress={onHome} />
      <View style={styles.levelBlock}>
        <Text style={styles.levelLabel}>LEVEL</Text>
        <Text style={styles.levelNumber}>{level}</Text>
      </View>
      <View style={styles.actions}>
        <View accessibilityLabel={`${moves} moves`} style={styles.movesPill}>
          <View style={styles.movesHighlight} />
          <Text style={styles.movesValue}>{moves}</Text>
          <Text style={styles.movesLabel}>moves</Text>
        </View>
        <ToyIconButton
          icon="refresh"
          label="Restart level"
          onPress={onRestart}
        />
      </View>
    </View>
  );
}

function ToyIconButton({
  icon,
  label,
  onPress,
}: {
  icon: React.ComponentProps<typeof Ionicons>['name'];
  label: string;
  onPress: () => void;
}) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      onPress={onPress}
      style={({ pressed }) => [
        styles.iconButton,
        shadows.soft,
        pressed && styles.pressed,
      ]}
    >
      <View style={styles.iconDepth} />
      <View style={styles.iconFace}>
        <View style={styles.iconHighlight} />
        <Ionicons name={icon} size={22} color={colors.primaryPressed} />
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  header: {
    height: 62,
    paddingHorizontal: spacing.sm,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  levelBlock: {
    position: 'absolute',
    left: '36%',
    right: '36%',
    alignItems: 'center',
    justifyContent: 'center',
  },
  levelLabel: {
    ...typography.caption,
    color: colors.textSecondary,
    fontSize: 9,
    lineHeight: 11,
    letterSpacing: 1.8,
  },
  levelNumber: {
    ...typography.title,
    color: colors.textPrimary,
    fontSize: 25,
    lineHeight: 28,
  },
  actions: {
    marginLeft: 'auto',
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
  },
  iconButton: {
    width: touchTargets.minimum,
    height: touchTargets.minimum + 2,
    borderRadius: 16,
    position: 'relative',
  },
  iconDepth: {
    ...StyleSheet.absoluteFillObject,
    top: 4,
    borderRadius: 16,
    backgroundColor: '#C9C5EE',
  },
  iconFace: {
    flex: 1,
    borderRadius: 16,
    backgroundColor: 'rgba(255,255,255,0.82)',
    borderWidth: 1.5,
    borderColor: 'rgba(255,255,255,0.9)',
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
  iconHighlight: {
    position: 'absolute',
    top: 3,
    left: 8,
    right: 14,
    height: 5,
    borderRadius: radii.pill,
    backgroundColor: colors.highlight,
  },
  pressed: {
    transform: [{ translateY: 3 }, { scale: 0.96 }],
    elevation: 2,
  },
  movesPill: {
    minHeight: touchTargets.minimum,
    minWidth: 67,
    paddingHorizontal: spacing.sm,
    borderRadius: radii.pill,
    backgroundColor: colors.primarySoft,
    borderWidth: 2,
    borderColor: 'rgba(255,255,255,0.82)',
    flexDirection: 'row',
    gap: spacing.xxs,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
  movesHighlight: {
    position: 'absolute',
    top: 3,
    left: 12,
    right: 20,
    height: 4,
    borderRadius: radii.pill,
    backgroundColor: colors.highlight,
  },
  movesValue: {
    ...typography.heading,
    color: colors.primaryPressed,
  },
  movesLabel: {
    ...typography.caption,
    color: colors.textSecondary,
    fontSize: 10,
  },
});
