import AsyncStorage from '@react-native-async-storage/async-storage';
import { StatusBar } from 'expo-status-bar';
import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Animated,
  Easing,
  Platform,
  SafeAreaView,
  StatusBar as NativeStatusBar,
  StyleSheet,
  Text,
  View,
} from 'react-native';

import { LogoArtwork } from './art/LogoArtwork';
import { ToyBackground } from './art/ToyBackground';
import { GameScreen } from './components/game/GameScreen';
import { HomeScreen } from './components/home/HomeScreen';
import levelsSource from './data/levels.json';
import { parseLevels } from './game/engine';
import {
  colors,
  radii,
  spacing,
  typography,
} from './theme/gameTheme';

const STORAGE_KEY = 'ARROW_PUZZLE_PROGRESS_V1';
const levels = parseLevels(levelsSource);

type Progress = {
  currentLevel: number;
  highestUnlocked: number;
  bestMoves: Record<string, number>;
  tutorialSeen: Record<string, boolean>;
};

type Screen = 'home' | 'game';

const EMPTY_PROGRESS: Progress = {
  currentLevel: 1,
  highestUnlocked: 1,
  bestMoves: {},
  tutorialSeen: {},
};

export default function App() {
  const [progress, setProgress] = useState<Progress>(EMPTY_PROGRESS);
  const [hydrated, setHydrated] = useState(false);
  const [screen, setScreen] = useState<Screen>('home');
  const [currentLevelNumber, setCurrentLevelNumber] = useState(1);
  const [resetPrompt, setResetPrompt] = useState(false);

  const currentLevel = useMemo(
    () =>
      levels.find((level) => level.level === currentLevelNumber) ?? levels[0],
    [currentLevelNumber],
  );

  useEffect(() => {
    let active = true;
    AsyncStorage.getItem(STORAGE_KEY)
      .then((stored) => {
        if (!active || !stored) return;
        try {
          const parsed = JSON.parse(stored) as Partial<Progress>;
          setProgress({
            currentLevel: positiveLevel(parsed.currentLevel),
            highestUnlocked: positiveLevel(parsed.highestUnlocked),
            bestMoves: parsed.bestMoves ?? {},
            tutorialSeen: parsed.tutorialSeen ?? {},
          });
        } catch {
          setProgress(EMPTY_PROGRESS);
        }
      })
      .finally(() => {
        if (active) setHydrated(true);
      });
    return () => {
      active = false;
    };
  }, []);

  function updateProgress(updater: (previous: Progress) => Progress) {
    setProgress((previous) => {
      const next = updater(previous);
      void AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(next));
      return next;
    });
  }

  function loadLevel(levelNumber: number) {
    const level = levels.find((candidate) => candidate.level === levelNumber);
    if (!level) return;
    setCurrentLevelNumber(level.level);
    setResetPrompt(false);
    setScreen('game');
    updateProgress((previous) => ({
      ...previous,
      currentLevel: level.level,
    }));
  }

  function completeLevel(levelNumber: number, committedMoveCount: number) {
    updateProgress((previous) => {
      const key = String(levelNumber);
      const previousBest = previous.bestMoves[key];
      const bestMoves =
        previousBest === undefined || committedMoveCount < previousBest
          ? { ...previous.bestMoves, [key]: committedMoveCount }
          : previous.bestMoves;
      const nextLevel = Math.min(levelNumber + 1, levels.length);
      return {
        ...previous,
        currentLevel: nextLevel,
        highestUnlocked: Math.max(previous.highestUnlocked, nextLevel),
        bestMoves,
      };
    });
  }

  function markTutorialSeen(kind: 'tap' | 'blocked' | 'panic') {
    updateProgress((previous) => {
      if (previous.tutorialSeen[kind]) return previous;
      return {
        ...previous,
        tutorialSeen: { ...previous.tutorialSeen, [kind]: true },
      };
    });
  }

  function resetProgress() {
    setProgress(EMPTY_PROGRESS);
    void AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(EMPTY_PROGRESS));
    setCurrentLevelNumber(1);
    setResetPrompt(false);
    setScreen('home');
  }

  if (!hydrated) return <LoadingScreen />;

  return (
    <SafeAreaView style={styles.safeArea}>
      <StatusBar style="dark" backgroundColor={colors.background} />
      {screen === 'home' && (
        <HomeScreen
          progress={progress}
          levelCount={levels.length}
          resetPrompt={resetPrompt}
          onPlay={() => loadLevel(1)}
          onContinue={() =>
            loadLevel(Math.max(progress.currentLevel, progress.highestUnlocked))
          }
          onSelectLevel={loadLevel}
          onReset={() => setResetPrompt(true)}
          onCancelReset={() => setResetPrompt(false)}
          onConfirmReset={resetProgress}
        />
      )}
      {screen === 'game' && currentLevel && (
        <GameScreen
          key={`level-${currentLevel.level}`}
          level={currentLevel}
          savedBestMoves={progress.bestMoves[String(currentLevel.level)]}
          tutorialSeen={progress.tutorialSeen}
          onTutorialSeen={markTutorialSeen}
          onLevelComplete={completeLevel}
          onHome={() => setScreen('home')}
          onNext={loadLevel}
        />
      )}
    </SafeAreaView>
  );
}

function LoadingScreen() {
  const progress = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    const animation = Animated.loop(
      Animated.sequence([
        Animated.timing(progress, {
          toValue: 1,
          duration: 620,
          easing: Easing.inOut(Easing.quad),
          useNativeDriver: true,
        }),
        Animated.timing(progress, {
          toValue: 0,
          duration: 620,
          easing: Easing.inOut(Easing.quad),
          useNativeDriver: true,
        }),
      ]),
    );
    animation.start();
    return () => {
      animation.stop();
      progress.stopAnimation();
    };
  }, [progress]);

  return (
    <SafeAreaView style={[styles.safeArea, styles.loadingScreen]}>
      <ToyBackground />
      <StatusBar style="dark" backgroundColor={colors.background} />
      <Animated.View
        style={[
          styles.loadingMark,
          {
            transform: [
              {
                translateX: progress.interpolate({
                  inputRange: [0, 1],
                  outputRange: [-5, 5],
                }),
              },
              {
                rotate: progress.interpolate({
                  inputRange: [0, 1],
                  outputRange: ['-12deg', '8deg'],
                }),
              },
            ],
          },
        ]}
      >
        <LogoArtwork width={188} />
      </Animated.View>
      <Text style={styles.loadingTitle}>Polishing the toy box…</Text>
    </SafeAreaView>
  );
}

function positiveLevel(value: unknown): number {
  const parsed = Number(value);
  return Number.isInteger(parsed) && parsed > 0 ? parsed : 1;
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    paddingTop: Platform.OS === 'android' ? NativeStatusBar.currentHeight ?? 0 : 0,
    backgroundColor: colors.background,
  },
  loadingScreen: {
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.md,
  },
  loadingMark: {
    width: 208,
    height: 82,
    borderRadius: radii.lg,
    backgroundColor: 'rgba(255,255,255,0.48)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  loadingTitle: {
    ...typography.caption,
    color: colors.textSecondary,
    letterSpacing: 0.8,
  },
});
