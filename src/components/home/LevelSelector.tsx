import { LinearGradient } from 'expo-linear-gradient';
import React from 'react';
import {
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';

import {
  LockArtwork,
  StarArtwork,
} from '../../art/CelebrationArtwork';
import {
  colors,
  gradients,
  radii,
  shadows,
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
        <View>
          <Text style={styles.eyebrow}>YOUR ESCAPE SHELF</Text>
          <Text style={styles.heading}>Choose a level</Text>
        </View>
        <View style={styles.counter}>
          <Text style={styles.counterText}>
            {Object.keys(bestMoves).length}/{levelCount}
          </Text>
        </View>
      </View>
      <View style={styles.shelf}>
        <View style={styles.shelfBack} />
        <View style={styles.shelfLip} />
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.track}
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
                  styles.tilePress,
                  pressed && styles.tilePressed,
                ]}
              >
                <View
                  style={[
                    styles.tileDepth,
                    completed && styles.tileDepthComplete,
                    !unlocked && styles.tileDepthLocked,
                  ]}
                />
                {unlocked ? (
                  <LinearGradient
                    colors={completed ? gradients.success : gradients.purple}
                    start={{ x: 0.12, y: 0 }}
                    end={{ x: 0.9, y: 1 }}
                    style={styles.tile}
                  >
                    <View style={styles.tileHighlight} />
                    <Text style={styles.levelNumber}>{levelNumber}</Text>
                    {completed ? (
                      <View style={styles.badge}>
                        <StarArtwork size={18} color="#FFCF59" />
                      </View>
                    ) : (
                      <Text style={styles.ready}>GO</Text>
                    )}
                    <Text style={styles.meta}>
                      {completed ? `BEST ${best}` : 'READY'}
                    </Text>
                  </LinearGradient>
                ) : (
                  <View style={[styles.tile, styles.lockedTile]}>
                    <View style={styles.tileHighlight} />
                    <LockArtwork size={24} color="#8F8AA8" />
                    <Text style={styles.lockedNumber}>{levelNumber}</Text>
                    <Text style={styles.lockedMeta}>LOCKED</Text>
                  </View>
                )}
              </Pressable>
            );
          })}
        </ScrollView>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  headingRow: {
    minHeight: 48,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: spacing.xs,
  },
  eyebrow: {
    ...typography.caption,
    color: colors.primary,
    fontSize: 8,
    lineHeight: 10,
    letterSpacing: 1.3,
  },
  heading: {
    ...typography.heading,
    color: colors.textPrimary,
  },
  counter: {
    minWidth: 52,
    minHeight: 32,
    paddingHorizontal: spacing.sm,
    borderRadius: radii.pill,
    backgroundColor: 'rgba(255,255,255,0.66)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  counterText: {
    ...typography.label,
    color: colors.textSecondary,
  },
  shelf: {
    minHeight: 116,
    borderRadius: radii.toy,
    position: 'relative',
    overflow: 'hidden',
    ...shadows.soft,
  },
  shelfBack: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(198,193,239,0.72)',
    borderWidth: 2,
    borderColor: 'rgba(255,255,255,0.7)',
    borderRadius: radii.toy,
  },
  shelfLip: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    height: 18,
    backgroundColor: '#A9A4D4',
    borderTopWidth: 4,
    borderTopColor: 'rgba(255,255,255,0.55)',
  },
  track: {
    minHeight: 112,
    paddingHorizontal: spacing.sm,
    paddingTop: spacing.sm,
    paddingBottom: 20,
    gap: spacing.xs,
  },
  tilePress: {
    width: 72,
    height: 80,
    position: 'relative',
  },
  tilePressed: {
    transform: [{ translateY: 4 }, { scale: 0.96 }],
  },
  tileDepth: {
    ...StyleSheet.absoluteFillObject,
    top: 5,
    borderRadius: 18,
    backgroundColor: colors.primaryPressed,
  },
  tileDepthComplete: {
    backgroundColor: colors.successDark,
  },
  tileDepthLocked: {
    backgroundColor: '#8F8AA8',
  },
  tile: {
    flex: 1,
    borderRadius: 18,
    borderWidth: 2,
    borderColor: 'rgba(255,255,255,0.48)',
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
  tileHighlight: {
    position: 'absolute',
    left: 9,
    right: 18,
    top: 4,
    height: 5,
    borderRadius: radii.pill,
    backgroundColor: colors.highlight,
    opacity: 0.52,
  },
  levelNumber: {
    ...typography.title,
    color: '#FFFDF8',
    fontSize: 24,
    lineHeight: 27,
  },
  ready: {
    position: 'absolute',
    top: 7,
    right: 7,
    ...typography.caption,
    color: 'rgba(255,255,255,0.68)',
    fontSize: 7,
  },
  badge: {
    position: 'absolute',
    right: 5,
    top: 5,
  },
  meta: {
    ...typography.caption,
    color: 'rgba(255,255,255,0.82)',
    fontSize: 7,
    lineHeight: 9,
    marginTop: 2,
  },
  lockedTile: {
    backgroundColor: '#D8D5E3',
    borderColor: 'rgba(255,255,255,0.5)',
  },
  lockedNumber: {
    position: 'absolute',
    left: 8,
    bottom: 7,
    ...typography.caption,
    color: '#8F8AA8',
  },
  lockedMeta: {
    ...typography.caption,
    color: '#8F8AA8',
    fontSize: 7,
    lineHeight: 9,
    marginTop: 2,
  },
});
