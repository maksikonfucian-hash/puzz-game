import { Ionicons } from '@expo/vector-icons';
import React, { useEffect, useRef } from 'react';
import {
  Animated,
  Modal,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';

import {
  ParticleArtwork,
  SuccessBadgeArtwork,
} from '../../art/CelebrationArtwork';
import {
  colors,
  radii,
  shadows,
  spacing,
  springs,
  touchTargets,
  typography,
} from '../../theme/gameTheme';
import { ToyButton } from '../common/ToyButton';

const particles = [
  { top: '10%', left: '14%', rotate: -24, kind: 'star', color: '#FFB343' },
  { top: '18%', right: '12%', rotate: 20, kind: 'arrow', color: '#FF7163' },
  { top: '36%', left: '7%', rotate: -54, kind: 'disc', color: '#6C63F0' },
  { top: '43%', right: '8%', rotate: 42, kind: 'star', color: '#54CC91' },
  { bottom: '28%', left: '13%', rotate: 18, kind: 'arrow', color: '#54CC91' },
  { bottom: '20%', right: '13%', rotate: -32, kind: 'disc', color: '#FF7163' },
  { top: '6%', left: '44%', rotate: 18, kind: 'disc', color: '#54CC91' },
  { bottom: '9%', left: '30%', rotate: -18, kind: 'star', color: '#FFB343' },
  { bottom: '8%', right: '28%', rotate: 28, kind: 'arrow', color: '#6C63F0' },
  { top: '29%', right: '31%', rotate: 10, kind: 'disc', color: '#FFB343' },
] as const;

export function WinOverlay({
  moves,
  perfectMoves,
  bestMoves,
  hasNext,
  onNext,
  onHome,
}: {
  moves: number;
  perfectMoves: number;
  bestMoves: number;
  hasNext: boolean;
  onNext: () => void;
  onHome: () => void;
}) {
  const progress = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    const animation = Animated.spring(progress, {
      toValue: 1,
      ...springs.overlay,
      useNativeDriver: true,
    });
    animation.start();
    return () => {
      animation.stop();
      progress.stopAnimation();
    };
  }, [progress]);

  return (
    <Modal
      animationType="fade"
      onRequestClose={onHome}
      statusBarTranslucent
      transparent
      visible
    >
      <View style={styles.overlay}>
        <View style={styles.glow} />
        <CelebrationParticles progress={progress} />
        <Animated.View
          style={[
            styles.content,
            {
              opacity: progress,
              transform: [
                {
                  scale: progress.interpolate({
                    inputRange: [0, 1],
                    outputRange: [0.68, 1],
                  }),
                },
                {
                  translateY: progress.interpolate({
                    inputRange: [0, 1],
                    outputRange: [24, 0],
                  }),
                },
              ],
            },
          ]}
        >
          <SuccessBadgeArtwork size={112} />
          <Text style={styles.title}>Level complete</Text>
          <Text style={styles.perfect}>
            {moves <= perfectMoves
              ? 'Perfect escape!'
              : `Perfect target: ${perfectMoves}`}
          </Text>
          <View style={styles.stats}>
            <View style={styles.stat}>
              <Text style={styles.statValue}>{moves}</Text>
              <Text style={styles.statLabel}>MOVES</Text>
            </View>
            <View style={styles.stat}>
              <Text style={styles.statValue}>{bestMoves}</Text>
              <Text style={styles.statLabel}>BEST</Text>
            </View>
          </View>
          <ToyButton
            label={hasNext ? 'Next level' : 'Home'}
            accessibilityLabel={hasNext ? 'Next level' : 'Home'}
            tone="success"
            onPress={hasNext ? onNext : onHome}
            style={styles.next}
            icon={
              <Ionicons
                name={hasNext ? 'arrow-forward' : 'home'}
                size={22}
                color="#FFFDF8"
              />
            }
          />
          {hasNext && (
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Home"
              onPress={onHome}
              style={({ pressed }) => [
                styles.homeButton,
                pressed && styles.homePressed,
              ]}
            >
              <Ionicons name="home" size={21} color={colors.primaryPressed} />
            </Pressable>
          )}
        </Animated.View>
      </View>
    </Modal>
  );
}

function CelebrationParticles({
  progress,
}: {
  progress: Animated.Value;
}) {
  return (
    <View pointerEvents="none" style={StyleSheet.absoluteFill}>
      {particles.map((particle, index) => {
        const { kind, color, rotate, ...position } = particle;
        return (
          <Animated.View
            key={index}
            style={[
              styles.particle,
              position,
              {
                opacity: progress,
                transform: [
                  { rotate: `${rotate}deg` },
                  {
                    scale: progress.interpolate({
                      inputRange: [0, 1],
                      outputRange: [0, 1],
                    }),
                  },
                ],
              },
            ]}
          >
            <ParticleArtwork
              size={index % 3 === 0 ? 30 : 24}
              kind={kind}
              color={color}
            />
          </Animated.View>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(42,35,90,0.58)',
    alignItems: 'center',
    justifyContent: 'center',
    padding: spacing.lg,
    overflow: 'hidden',
  },
  glow: {
    position: 'absolute',
    width: 420,
    height: 420,
    borderRadius: 210,
    backgroundColor: 'rgba(255,255,255,0.2)',
  },
  content: {
    width: '100%',
    maxWidth: 330,
    alignItems: 'center',
  },
  title: {
    ...typography.hero,
    color: '#FFFDF8',
    textAlign: 'center',
    marginTop: spacing.xs,
    textShadowColor: 'rgba(42,35,90,0.32)',
    textShadowOffset: { width: 0, height: 3 },
    textShadowRadius: 6,
  },
  perfect: {
    ...typography.label,
    color: '#DDF8EA',
    marginTop: spacing.xs,
  },
  stats: {
    flexDirection: 'row',
    gap: spacing.sm,
    marginVertical: spacing.lg,
  },
  stat: {
    minWidth: 92,
    minHeight: 66,
    borderRadius: radii.toy,
    backgroundColor: 'rgba(255,255,255,0.88)',
    borderWidth: 2,
    borderColor: 'rgba(255,255,255,0.92)',
    alignItems: 'center',
    justifyContent: 'center',
    ...shadows.soft,
  },
  statValue: {
    ...typography.title,
    color: colors.textPrimary,
    lineHeight: 28,
  },
  statLabel: {
    ...typography.caption,
    color: colors.textSecondary,
    fontSize: 9,
    letterSpacing: 1.2,
  },
  next: {
    width: '100%',
  },
  homeButton: {
    width: touchTargets.comfortable,
    height: touchTargets.comfortable,
    borderRadius: radii.toy,
    marginTop: spacing.sm,
    backgroundColor: 'rgba(255,255,255,0.86)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  homePressed: {
    transform: [{ translateY: 3 }, { scale: 0.96 }],
  },
  particle: {
    position: 'absolute',
  },
});
