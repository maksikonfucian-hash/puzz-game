import { Ionicons } from '@expo/vector-icons';
import React from 'react';
import {
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';

import { AgentTokenFace } from '../game/AgentToken';
import type { Direction } from '../../game/engine';
import {
  colors,
  opacity,
  radii,
  shadows,
  spacing,
  touchTargets,
  typography,
} from '../../theme/gameTheme';
import { LevelSelector } from './LevelSelector';

export type HomeProgress = {
  currentLevel: number;
  highestUnlocked: number;
  bestMoves: Record<string, number>;
};

export function HomeScreen({
  progress,
  levelCount,
  resetPrompt,
  onPlay,
  onContinue,
  onSelectLevel,
  onReset,
  onCancelReset,
  onConfirmReset,
}: {
  progress: HomeProgress;
  levelCount: number;
  resetPrompt: boolean;
  onPlay: () => void;
  onContinue: () => void;
  onSelectLevel: (levelNumber: number) => void;
  onReset: () => void;
  onCancelReset: () => void;
  onConfirmReset: () => void;
}) {
  const completed = Object.keys(progress.bestMoves).length;
  const continueLevel = Math.max(progress.currentLevel, progress.highestUnlocked);
  const hasProgress = completed > 0 || progress.highestUnlocked > 1;
  return (
    <ScrollView
      style={styles.screen}
      contentContainerStyle={styles.content}
      showsVerticalScrollIndicator={false}
    >
      <View style={styles.brandRow}>
        <View style={styles.logoMark}>
          <Ionicons name="arrow-forward" size={25} color={colors.surface} />
        </View>
        <Text style={styles.brand}>Arrow Puzzle</Text>
      </View>

      <View style={[styles.hero, shadows.soft]}>
        <View style={styles.preview}>
          {([
            { direction: 1 as Direction, variant: 0, style: styles.previewOne },
            { direction: 0 as Direction, variant: 1, style: styles.previewTwo },
            { direction: 3 as Direction, variant: 2, style: styles.previewThree },
          ]).map((item, index) => (
            <View key={index} style={[styles.previewToken, item.style]}>
              <AgentTokenFace
                direction={item.direction}
                size={66}
                variant={item.variant}
              />
            </View>
          ))}
          <View style={styles.previewGrid}>
            {Array.from({ length: 12 }, (_, index) => (
              <View key={index} style={styles.previewCell} />
            ))}
          </View>
        </View>
        <Text style={styles.heroTitle}>Point everyone to safety.</Text>
        <Text style={styles.heroCopy}>
          Tap a clear arrow. Watch nearby agents turn.
        </Text>
      </View>

      <View style={styles.progressRow}>
        <ProgressStat value={`${completed}/${levelCount}`} label="Completed" />
        <ProgressStat value={`${continueLevel}`} label="Current level" />
        <ProgressStat
          value={`${Object.values(progress.bestMoves).filter((moves) => moves > 0).length}`}
          label="Best runs"
        />
      </View>

      <Pressable
        accessibilityRole="button"
        accessibilityLabel={hasProgress ? `Continue level ${continueLevel}` : 'Play'}
        onPress={hasProgress ? onContinue : onPlay}
        style={({ pressed }) => [
          styles.primaryButton,
          pressed && styles.primaryPressed,
        ]}
      >
        <Text style={styles.primaryText}>
          {hasProgress ? `Continue · Level ${continueLevel}` : 'Play'}
        </Text>
        <Ionicons name="arrow-forward" size={22} color={colors.surface} />
      </Pressable>
      {hasProgress && (
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Replay from level 1"
          onPress={onPlay}
          style={({ pressed }) => [
            styles.secondaryButton,
            pressed && styles.pressed,
          ]}
        >
          <Ionicons name="refresh-outline" size={20} color={colors.primary} />
          <Text style={styles.secondaryText}>Replay level 1</Text>
        </Pressable>
      )}

      <View style={styles.selector}>
        <LevelSelector
          levelCount={levelCount}
          highestUnlocked={progress.highestUnlocked}
          bestMoves={progress.bestMoves}
          onSelectLevel={onSelectLevel}
        />
      </View>

      {!resetPrompt ? (
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Reset progress"
          onPress={onReset}
          style={styles.resetLink}
        >
          <Text style={styles.resetLinkText}>Reset progress</Text>
        </Pressable>
      ) : (
        <View style={[styles.confirmCard, shadows.soft]}>
          <View style={styles.confirmHeading}>
            <Ionicons name="alert-circle-outline" size={24} color={colors.danger} />
            <View style={styles.confirmCopy}>
              <Text style={styles.confirmTitle}>Start over?</Text>
              <Text style={styles.confirmBody}>
                Completed levels and best results will be cleared.
              </Text>
            </View>
          </View>
          <View style={styles.confirmActions}>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Cancel reset"
              onPress={onCancelReset}
              style={styles.cancelButton}
            >
              <Text style={styles.cancelText}>Cancel</Text>
            </Pressable>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Confirm reset progress"
              onPress={onConfirmReset}
              style={styles.dangerButton}
            >
              <Text style={styles.dangerText}>Reset</Text>
            </Pressable>
          </View>
        </View>
      )}
    </ScrollView>
  );
}

function ProgressStat({ value, label }: { value: string; label: string }) {
  return (
    <View style={styles.stat}>
      <Text style={styles.statValue}>{value}</Text>
      <Text style={styles.statLabel} numberOfLines={1}>
        {label}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: colors.background,
  },
  content: {
    paddingHorizontal: spacing.md,
    paddingTop: spacing.sm,
    paddingBottom: spacing.xl,
  },
  brandRow: {
    minHeight: touchTargets.comfortable,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    marginBottom: spacing.sm,
  },
  logoMark: {
    width: 42,
    height: 42,
    borderRadius: 14,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
    transform: [{ rotate: '-18deg' }],
  },
  brand: {
    ...typography.heading,
    color: colors.textPrimary,
  },
  hero: {
    borderRadius: radii.lg,
    backgroundColor: colors.surface,
    padding: spacing.lg,
    overflow: 'hidden',
  },
  preview: {
    height: 176,
    borderRadius: radii.lg,
    backgroundColor: colors.boardSurface,
    overflow: 'hidden',
    marginBottom: spacing.md,
  },
  previewGrid: {
    ...StyleSheet.absoluteFillObject,
    flexDirection: 'row',
    flexWrap: 'wrap',
    opacity: 0.58,
  },
  previewCell: {
    width: '25%',
    height: '33.333%',
    borderWidth: 0.75,
    borderColor: colors.gridLine,
  },
  previewToken: {
    position: 'absolute',
    zIndex: 2,
  },
  previewOne: {
    left: '9%',
    top: 26,
  },
  previewTwo: {
    left: '40%',
    top: 82,
  },
  previewThree: {
    right: '8%',
    top: 30,
  },
  heroTitle: {
    ...typography.title,
    color: colors.textPrimary,
  },
  heroCopy: {
    ...typography.body,
    color: colors.textSecondary,
    marginTop: spacing.xs,
  },
  progressRow: {
    flexDirection: 'row',
    gap: spacing.xs,
    marginVertical: spacing.md,
  },
  stat: {
    flex: 1,
    minHeight: 68,
    padding: spacing.sm,
    borderRadius: radii.md,
    backgroundColor: colors.surface,
    alignItems: 'center',
    justifyContent: 'center',
  },
  statValue: {
    ...typography.heading,
    color: colors.textPrimary,
  },
  statLabel: {
    ...typography.caption,
    color: colors.textSecondary,
  },
  primaryButton: {
    minHeight: 58,
    borderRadius: radii.md,
    paddingHorizontal: spacing.lg,
    backgroundColor: colors.primary,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.sm,
    ...shadows.soft,
  },
  primaryPressed: {
    backgroundColor: colors.primaryPressed,
    transform: [{ scale: 0.98 }],
  },
  primaryText: {
    ...typography.heading,
    fontSize: 17,
    color: colors.surface,
  },
  secondaryButton: {
    minHeight: touchTargets.comfortable,
    marginTop: spacing.xs,
    borderRadius: radii.md,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.xs,
  },
  secondaryText: {
    ...typography.label,
    color: colors.primary,
  },
  pressed: {
    opacity: opacity.pressed,
  },
  selector: {
    marginTop: spacing.lg,
  },
  resetLink: {
    minHeight: touchTargets.minimum,
    marginTop: spacing.lg,
    alignItems: 'center',
    justifyContent: 'center',
  },
  resetLinkText: {
    ...typography.label,
    color: colors.textSecondary,
  },
  confirmCard: {
    marginTop: spacing.lg,
    padding: spacing.md,
    borderRadius: radii.md,
    backgroundColor: colors.surface,
  },
  confirmHeading: {
    flexDirection: 'row',
    gap: spacing.sm,
  },
  confirmCopy: {
    flex: 1,
  },
  confirmTitle: {
    ...typography.heading,
    color: colors.textPrimary,
  },
  confirmBody: {
    ...typography.body,
    color: colors.textSecondary,
    marginTop: spacing.xxs,
  },
  confirmActions: {
    marginTop: spacing.md,
    flexDirection: 'row',
    justifyContent: 'flex-end',
    gap: spacing.xs,
  },
  cancelButton: {
    minWidth: 90,
    minHeight: touchTargets.minimum,
    borderRadius: radii.md,
    alignItems: 'center',
    justifyContent: 'center',
  },
  cancelText: {
    ...typography.label,
    color: colors.textSecondary,
  },
  dangerButton: {
    minWidth: 96,
    minHeight: touchTargets.minimum,
    borderRadius: radii.md,
    backgroundColor: colors.danger,
    alignItems: 'center',
    justifyContent: 'center',
  },
  dangerText: {
    ...typography.label,
    color: colors.surface,
  },
});
