import { Ionicons } from '@expo/vector-icons';
import React from 'react';
import {
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';

import {
  colors,
  opacity,
  radii,
  shadows,
  spacing,
  touchTargets,
  typography,
} from '../../theme/gameTheme';

export function LevelSelector({
  levelCount,
  highestUnlocked,
  bestMoves,
  onSelectLevel,
}: {
  levelCount: number;
  highestUnlocked: number;
  bestMoves: Record<string, number>;
  onSelectLevel: (levelNumber: number) => void;
}) {
  return (
    <View>
      <View style={styles.headingRow}>
        <Text style={styles.heading}>Choose a level</Text>
        <Text style={styles.progress}>
          {Object.keys(bestMoves).length}/{levelCount}
        </Text>
      </View>
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.rail}
      >
        {Array.from({ length: levelCount }, (_, index) => {
          const levelNumber = index + 1;
          const unlocked = levelNumber <= highestUnlocked;
          const best = bestMoves[String(levelNumber)];
          const completed = best !== undefined;
          return (
            <Pressable
              key={levelNumber}
              accessibilityRole="button"
              accessibilityLabel={
                completed
                  ? `Level ${levelNumber}, completed in ${best} moves`
                  : unlocked
                    ? `Level ${levelNumber}, unlocked`
                    : `Level ${levelNumber}, locked`
              }
              disabled={!unlocked}
              onPress={() => onSelectLevel(levelNumber)}
              style={({ pressed }) => [
                styles.level,
                unlocked && styles.levelUnlocked,
                completed && styles.levelCompleted,
                pressed && styles.levelPressed,
                !unlocked && styles.levelLocked,
              ]}
            >
              <View style={styles.levelTop}>
                <Text
                  style={[
                    styles.levelNumber,
                    unlocked && styles.levelNumberUnlocked,
                  ]}
                >
                  {levelNumber}
                </Text>
                <Ionicons
                  name={completed ? 'checkmark-circle' : unlocked ? 'play-circle' : 'lock-closed'}
                  size={19}
                  color={
                    completed
                      ? colors.success
                      : unlocked
                        ? colors.primary
                        : colors.textMuted
                  }
                />
              </View>
              <Text style={styles.levelMeta}>
                {completed ? `Best ${best}` : unlocked ? 'Ready' : 'Locked'}
              </Text>
            </Pressable>
          );
        })}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  headingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: spacing.sm,
  },
  heading: {
    ...typography.heading,
    color: colors.textPrimary,
  },
  progress: {
    ...typography.label,
    color: colors.textSecondary,
  },
  rail: {
    gap: spacing.sm,
    paddingBottom: spacing.xs,
  },
  level: {
    width: 94,
    minHeight: 82,
    padding: spacing.sm,
    borderRadius: radii.md,
    borderWidth: 1,
    borderColor: colors.gridLine,
    backgroundColor: colors.cellSurface,
    justifyContent: 'space-between',
  },
  levelUnlocked: {
    backgroundColor: colors.surface,
    ...shadows.soft,
  },
  levelCompleted: {
    borderColor: colors.success,
    backgroundColor: colors.successSoft,
  },
  levelLocked: {
    opacity: opacity.disabled,
  },
  levelPressed: {
    opacity: opacity.pressed,
    transform: [{ scale: 0.97 }],
  },
  levelTop: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    minHeight: touchTargets.minimum,
  },
  levelNumber: {
    ...typography.heading,
    color: colors.textMuted,
  },
  levelNumberUnlocked: {
    color: colors.textPrimary,
  },
  levelMeta: {
    ...typography.caption,
    color: colors.textSecondary,
  },
});
