import { Ionicons } from '@expo/vector-icons';
import React from 'react';
import {
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  useWindowDimensions,
  View,
} from 'react-native';

import { HeroBoardArtwork } from '../../art/HeroBoardArtwork';
import { LogoArtwork } from '../../art/LogoArtwork';
import { ToyBackground } from '../../art/ToyBackground';
import {
  colors,
  radii,
  shadows,
  spacing,
  touchTargets,
  typography,
} from '../../theme/gameTheme';
import { hapticTap } from '../../utils/haptics';
import { ToyButton } from '../common/ToyButton';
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
  const { width } = useWindowDimensions();
  const completed = Object.keys(progress.bestMoves).length;
  const continueLevel = Math.max(progress.currentLevel, progress.highestUnlocked);
  const hasProgress = completed > 0 || progress.highestUnlocked > 1;
  const artWidth = Math.min(344, width - spacing.lg);

  const play = () => {
    hapticTap();
    (hasProgress ? onContinue : onPlay)();
  };

  return (
    <View style={styles.screen}>
      <ToyBackground />
      <ScrollView
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.logo}>
          <LogoArtwork width={Math.min(248, width - 72)} />
          <Text style={styles.tagline}>GLOSSY TOY ESCAPE</Text>
        </View>

        <View style={styles.hero}>
          <View style={styles.heroShadow} />
          <HeroBoardArtwork width={artWidth} />
          <View style={styles.heroCopy}>
            <Text style={styles.heroTitle}>Point. Tap. Escape!</Text>
            <Text style={styles.heroSubtitle}>
              Free every toy in the perfect order.
            </Text>
          </View>
        </View>

        <View style={styles.playRow}>
          <ToyButton
            label={hasProgress ? `Continue · Level ${continueLevel}` : 'Play now'}
            accessibilityLabel={
              hasProgress ? `Continue level ${continueLevel}` : 'Play'
            }
            onPress={play}
            tone="coral"
            style={styles.playButton}
            icon={
              <Ionicons name="arrow-forward" size={23} color="#FFFDF8" />
            }
          />
          <View style={[styles.progressPill, shadows.soft]}>
            <Text style={styles.progressValue}>{completed}</Text>
            <Text style={styles.progressLabel}>of {levelCount}</Text>
          </View>
        </View>

        {hasProgress && (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Replay from level 1"
            onPress={() => {
              hapticTap();
              onPlay();
            }}
            style={({ pressed }) => [
              styles.replay,
              pressed && styles.pressed,
            ]}
          >
            <Ionicons name="refresh" size={18} color={colors.primaryPressed} />
            <Text style={styles.replayText}>Replay level 1</Text>
          </Pressable>
        )}

        <View style={styles.selector}>
          <LevelSelector
            levelCount={levelCount}
            highestUnlocked={progress.highestUnlocked}
            bestMoves={progress.bestMoves}
            onSelectLevel={(levelNumber) => {
              hapticTap();
              onSelectLevel(levelNumber);
            }}
          />
        </View>

        {!resetPrompt ? (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Reset progress"
            onPress={onReset}
            style={({ pressed }) => [
              styles.resetLink,
              pressed && styles.pressed,
            ]}
          >
            <Text style={styles.resetLinkText}>Reset progress</Text>
          </Pressable>
        ) : (
          <View style={[styles.confirm, shadows.soft]}>
            <View style={styles.confirmTop}>
              <View style={styles.alertToy}>
                <Text style={styles.alertText}>!</Text>
              </View>
              <View style={styles.confirmCopy}>
                <Text style={styles.confirmTitle}>Start over?</Text>
                <Text style={styles.confirmBody}>
                  Best moves and unlocked levels will be cleared.
                </Text>
              </View>
            </View>
            <View style={styles.confirmActions}>
              <Pressable
                accessibilityRole="button"
                accessibilityLabel="Cancel reset"
                onPress={onCancelReset}
                style={styles.cancel}
              >
                <Text style={styles.cancelText}>Cancel</Text>
              </Pressable>
              <Pressable
                accessibilityRole="button"
                accessibilityLabel="Confirm reset progress"
                onPress={onConfirmReset}
                style={({ pressed }) => [
                  styles.resetButton,
                  pressed && styles.resetPressed,
                ]}
              >
                <Text style={styles.resetText}>Reset</Text>
              </Pressable>
            </View>
          </View>
        )}
      </ScrollView>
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
    paddingTop: spacing.xs,
    paddingBottom: spacing.xl,
  },
  logo: {
    alignItems: 'center',
    minHeight: 82,
  },
  tagline: {
    ...typography.caption,
    color: colors.primary,
    letterSpacing: 2.1,
    fontSize: 9,
    marginTop: -2,
  },
  hero: {
    minHeight: 236,
    alignItems: 'center',
    justifyContent: 'flex-start',
  },
  heroShadow: {
    position: 'absolute',
    top: 26,
    width: '92%',
    height: 176,
    borderRadius: 48,
    backgroundColor: 'rgba(108,99,240,0.09)',
    transform: [{ rotate: '-2deg' }],
  },
  heroCopy: {
    alignItems: 'center',
    marginTop: -3,
  },
  heroTitle: {
    ...typography.title,
    color: colors.textPrimary,
    fontSize: 25,
    lineHeight: 29,
  },
  heroSubtitle: {
    ...typography.caption,
    color: colors.textSecondary,
    marginTop: spacing.xxs,
  },
  playRow: {
    flexDirection: 'row',
    gap: spacing.xs,
    marginTop: spacing.sm,
  },
  playButton: {
    flex: 1,
  },
  progressPill: {
    width: 64,
    minHeight: 62,
    borderRadius: radii.toy,
    backgroundColor: 'rgba(255,255,255,0.78)',
    borderWidth: 2,
    borderColor: 'rgba(255,255,255,0.9)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  progressValue: {
    ...typography.heading,
    color: colors.primaryPressed,
    lineHeight: 22,
  },
  progressLabel: {
    ...typography.caption,
    color: colors.textSecondary,
    fontSize: 9,
  },
  replay: {
    minHeight: 38,
    alignSelf: 'center',
    paddingHorizontal: spacing.md,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
  },
  replayText: {
    ...typography.caption,
    color: colors.primaryPressed,
  },
  pressed: {
    transform: [{ scale: 0.96 }],
    opacity: 0.8,
  },
  selector: {
    marginTop: spacing.sm,
  },
  resetLink: {
    minHeight: touchTargets.minimum,
    marginTop: spacing.md,
    alignItems: 'center',
    justifyContent: 'center',
  },
  resetLinkText: {
    ...typography.caption,
    color: colors.textSecondary,
  },
  confirm: {
    marginTop: spacing.md,
    padding: spacing.md,
    borderRadius: radii.toy,
    backgroundColor: 'rgba(255,255,255,0.88)',
    borderWidth: 2,
    borderColor: 'rgba(255,255,255,0.92)',
  },
  confirmTop: {
    flexDirection: 'row',
    gap: spacing.sm,
  },
  alertToy: {
    width: 42,
    height: 42,
    borderRadius: 15,
    backgroundColor: colors.danger,
    alignItems: 'center',
    justifyContent: 'center',
  },
  alertText: {
    ...typography.heading,
    color: '#FFFDF8',
  },
  confirmCopy: {
    flex: 1,
  },
  confirmTitle: {
    ...typography.heading,
    color: colors.textPrimary,
  },
  confirmBody: {
    ...typography.caption,
    color: colors.textSecondary,
    marginTop: 2,
  },
  confirmActions: {
    marginTop: spacing.md,
    flexDirection: 'row',
    justifyContent: 'flex-end',
    gap: spacing.xs,
  },
  cancel: {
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
  resetButton: {
    minWidth: 96,
    minHeight: touchTargets.minimum,
    borderRadius: radii.md,
    backgroundColor: colors.danger,
    alignItems: 'center',
    justifyContent: 'center',
  },
  resetPressed: {
    transform: [{ translateY: 3 }, { scale: 0.97 }],
  },
  resetText: {
    ...typography.label,
    color: '#FFFDF8',
  },
});
