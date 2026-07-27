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
  BrandMark,
  ProductionIcon,
  WallArtwork,
} from '../art/ProductionArt';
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
  onSettings,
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
  onSettings: () => void;
  onReset: () => void;
  onCancelReset: () => void;
  onConfirmReset: () => void;
}) {
  const completed = Object.keys(progress.bestMoves).length;
  const continueLevel = Math.max(progress.currentLevel, progress.highestUnlocked);
  const hasProgress = completed > 0 || progress.highestUnlocked > 1;

  return (
    <LinearGradient
      colors={[colors.canvasWarm, colors.canvasCool]}
      style={styles.screen}
    >
      <ScrollView
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.brandRow}>
          <View style={styles.brandLockup}>
            <BrandMark size={48} />
            <View>
              <Text style={styles.brand}>ARROW</Text>
              <Text style={styles.brandSmall}>PUZZLE</Text>
            </View>
          </View>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Settings"
            onPress={onSettings}
            style={({ pressed }) => [
              styles.iconButton,
              pressed && styles.buttonPressed,
            ]}
          >
            <ProductionIcon name="settings" size={24} />
          </Pressable>
        </View>

        <View
          accessibilityLabel="Gameplay preview"
          style={[styles.preview, shadows.soft]}
        >
          <View style={styles.previewGrid}>
            {Array.from({ length: 12 }, (_, index) => (
              <View key={index} style={styles.previewCell} />
            ))}
          </View>
          {([
            { direction: 1 as Direction, variant: 0, style: styles.previewOne },
            { direction: 2 as Direction, variant: 1, style: styles.previewTwo },
            { direction: 3 as Direction, variant: 2, style: styles.previewThree },
            { direction: 0 as Direction, variant: 3, style: styles.previewFour },
          ]).map((item, index) => (
            <View key={index} style={[styles.previewToken, item.style]}>
              <AgentTokenFace
                direction={item.direction}
                size={66}
                variant={item.variant}
              />
            </View>
          ))}
          <View style={styles.previewWall}>
            <WallArtwork size={66} />
          </View>
        </View>

        <View style={styles.continueMeta}>
          <View>
            <Text style={styles.eyebrow}>
              {hasProgress ? `Level ${continueLevel}` : 'Ready'}
            </Text>
            <Text style={styles.continueTitle}>
              {hasProgress ? 'Continue puzzle' : 'Start playing'}
            </Text>
          </View>
          <Text style={styles.completed}>{completed}/{levelCount}</Text>
        </View>

        <Pressable
          accessibilityRole="button"
          accessibilityLabel={
            hasProgress ? `Continue level ${continueLevel}` : 'Play'
          }
          onPress={hasProgress ? onContinue : onPlay}
          style={({ pressed }) => [
            styles.primaryButton,
            pressed && styles.primaryPressed,
          ]}
        >
          <Text style={styles.primaryText}>
            {hasProgress ? 'Continue' : 'Play'}
          </Text>
          <View style={styles.primaryLevel}>
            <Text style={styles.primaryLevelText}>Level {continueLevel}</Text>
            <ProductionIcon
              name="next"
              size={22}
              color={colors.arrow}
            />
          </View>
        </Pressable>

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
          <View style={styles.confirmCard}>
            <View style={styles.confirmCopy}>
              <Text style={styles.confirmTitle}>Reset all progress?</Text>
              <Text style={styles.confirmBody}>
                Completed levels and best moves will be cleared.
              </Text>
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
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
  },
  content: {
    paddingHorizontal: spacing.md,
    paddingTop: spacing.xs,
    paddingBottom: spacing.xl,
  },
  brandRow: {
    minHeight: 58,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: spacing.sm,
  },
  brandLockup: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  brand: {
    fontSize: 20,
    lineHeight: 21,
    fontWeight: '900',
    letterSpacing: 1.3,
    color: colors.ink,
  },
  brandSmall: {
    ...typography.label,
    color: colors.inkMuted,
    letterSpacing: 4.5,
    marginTop: 2,
  },
  iconButton: {
    width: touchTargets.comfortable,
    height: touchTargets.comfortable,
    borderRadius: radii.md,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.boardEdge,
  },
  preview: {
    height: 226,
    borderRadius: radii.board,
    backgroundColor: colors.boardSurface,
    borderWidth: 1.25,
    borderColor: colors.boardEdge,
    overflow: 'hidden',
  },
  previewGrid: {
    ...StyleSheet.absoluteFillObject,
    flexDirection: 'row',
    flexWrap: 'wrap',
    padding: spacing.sm,
  },
  previewCell: {
    width: '25%',
    height: '33.333%',
    borderWidth: 0.65,
    borderColor: colors.gridLine,
  },
  previewToken: {
    position: 'absolute',
    zIndex: 2,
  },
  previewOne: {
    left: '8%',
    top: 24,
  },
  previewTwo: {
    left: '34%',
    top: 24,
  },
  previewThree: {
    left: '8%',
    top: 100,
  },
  previewFour: {
    right: '8%',
    top: 100,
  },
  previewWall: {
    position: 'absolute',
    right: '9%',
    top: 24,
    width: 66,
    height: 66,
    alignItems: 'center',
    justifyContent: 'center',
  },
  continueMeta: {
    minHeight: 68,
    paddingTop: spacing.md,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  eyebrow: {
    ...typography.label,
    color: colors.inkMuted,
  },
  continueTitle: {
    ...typography.title,
    color: colors.ink,
    marginTop: 1,
  },
  completed: {
    ...typography.body,
    color: colors.inkMuted,
  },
  primaryButton: {
    minHeight: 60,
    borderRadius: radii.lg,
    paddingHorizontal: spacing.ml,
    backgroundColor: colors.primary,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    ...shadows.soft,
  },
  primaryPressed: {
    backgroundColor: colors.primaryPressed,
    transform: [{ scale: 0.98 }],
  },
  primaryText: {
    ...typography.button,
    fontSize: 19,
    color: colors.arrow,
  },
  primaryLevel: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  primaryLevelText: {
    ...typography.body,
    color: colors.arrow,
    opacity: 0.82,
  },
  selector: {
    marginTop: spacing.lg,
  },
  resetLink: {
    minHeight: touchTargets.minimum,
    marginTop: spacing.sm,
    alignItems: 'center',
    justifyContent: 'center',
  },
  resetLinkText: {
    ...typography.caption,
    color: colors.inkMuted,
  },
  confirmCard: {
    marginTop: spacing.sm,
    padding: spacing.md,
    borderRadius: radii.md,
    borderWidth: 1,
    borderColor: colors.boardEdge,
    backgroundColor: colors.surface,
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
    marginTop: spacing.xxs,
  },
  confirmActions: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    gap: spacing.xs,
  },
  cancelButton: {
    minWidth: 88,
    minHeight: touchTargets.minimum,
    borderRadius: radii.md,
    alignItems: 'center',
    justifyContent: 'center',
  },
  cancelText: {
    ...typography.body,
    color: colors.inkMuted,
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
    ...typography.body,
    color: colors.surface,
  },
  buttonPressed: {
    opacity: opacity.pressed,
    transform: [{ scale: 0.97 }],
  },
});
