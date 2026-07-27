import React from 'react';
import {
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';

import { ProductionIcon } from '../art/ProductionArt';
import {
  colors,
  opacity,
  radii,
  spacing,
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
        <Text style={styles.heading}>Levels</Text>
        <Text style={styles.progress}>
          {Object.keys(bestMoves).length} of {levelCount}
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
                completed && styles.levelCompleted,
                !unlocked && styles.levelLocked,
                pressed && styles.levelPressed,
              ]}
            >
              <View style={styles.levelStatus}>
                {completed ? (
                  <View style={styles.checkDot}>
                    <ProductionIcon
                      name="check"
                      size={13}
                      color={colors.surface}
                    />
                  </View>
                ) : !unlocked ? (
                  <ProductionIcon
                    name="lock"
                    size={16}
                    color={colors.textMuted}
                  />
                ) : (
                  <View style={styles.readyDot} />
                )}
              </View>
              <Text
                style={[
                  styles.levelNumber,
                  !unlocked && styles.levelNumberLocked,
                  completed && styles.levelNumberCompleted,
                ]}
              >
                {levelNumber}
              </Text>
              <Text style={styles.levelMeta}>
                {completed ? `Best ${best}` : unlocked ? 'Next' : 'Locked'}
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
    ...typography.title,
    color: colors.ink,
  },
  progress: {
    ...typography.body,
    color: colors.inkMuted,
  },
  rail: {
    gap: spacing.sm,
    paddingBottom: spacing.xs,
    paddingRight: spacing.md,
  },
  level: {
    width: 82,
    height: 92,
    padding: spacing.sm,
    borderRadius: radii.md,
    borderWidth: 1.25,
    borderColor: colors.boardEdge,
    backgroundColor: colors.surface,
    justifyContent: 'flex-end',
  },
  levelCompleted: {
    borderColor: colors.success,
  },
  levelLocked: {
    backgroundColor: colors.surfaceMuted,
    opacity: opacity.muted,
  },
  levelPressed: {
    opacity: opacity.pressed,
    transform: [{ scale: 0.97 }],
  },
  levelStatus: {
    position: 'absolute',
    right: spacing.xs,
    top: spacing.xs,
    width: 20,
    height: 20,
    alignItems: 'center',
    justifyContent: 'center',
  },
  checkDot: {
    width: 20,
    height: 20,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.success,
  },
  readyDot: {
    width: 7,
    height: 7,
    borderRadius: 4,
    backgroundColor: colors.primary,
  },
  levelNumber: {
    ...typography.title,
    color: colors.ink,
  },
  levelNumberCompleted: {
    color: colors.success,
  },
  levelNumberLocked: {
    color: colors.textMuted,
  },
  levelMeta: {
    ...typography.caption,
    color: colors.inkMuted,
    marginTop: 2,
  },
});
