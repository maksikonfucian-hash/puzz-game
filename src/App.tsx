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

import { BrandMark } from './components/art/ProductionArt';
import { GameScreen } from './components/game/GameScreen';
import { HomeScreen } from './components/home/HomeScreen';
import {
  DEFAULT_PREFERENCES,
  SettingsOverlay,
  type UserPreferences,
} from './components/settings/SettingsOverlay';
import levelsSource from './data/levels.json';
import { parseLevels } from './game/engine';
import {
  configureFeedback,
  disposeFeedback,
  initializeFeedback,
  playFeedback,
} from './services/feedback';
import {
  colors,
  radii,
  spacing,
  typography,
} from './theme/gameTheme';

const STORAGE_KEY = 'ARROW_PUZZLE_PROGRESS_V1';
const PREFERENCES_KEY = 'ARROW_PUZZLE_PREFERENCES_V1';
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
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [preferences, setPreferences] =
    useState<UserPreferences>(DEFAULT_PREFERENCES);

  const currentLevel = useMemo(
    () =>
      levels.find((level) => level.level === currentLevelNumber) ?? levels[0],
    [currentLevelNumber],
  );

  useEffect(() => {
    let active = true;
    Promise.all([
      AsyncStorage.getItem(STORAGE_KEY),
      AsyncStorage.getItem(PREFERENCES_KEY),
    ])
      .then(([storedProgress, storedPreferences]) => {
        if (!active) return;
        if (storedProgress) {
          try {
            const parsed = JSON.parse(storedProgress) as Partial<Progress>;
            setProgress({
              currentLevel: positiveLevel(parsed.currentLevel),
              highestUnlocked: positiveLevel(parsed.highestUnlocked),
              bestMoves: parsed.bestMoves ?? {},
              tutorialSeen: parsed.tutorialSeen ?? {},
            });
          } catch {
            setProgress(EMPTY_PROGRESS);
          }
        }
        if (storedPreferences) {
          try {
            const parsed = JSON.parse(
              storedPreferences,
            ) as Partial<UserPreferences>;
            setPreferences({
              sound:
                typeof parsed.sound === 'boolean'
                  ? parsed.sound
                  : DEFAULT_PREFERENCES.sound,
              haptics:
                typeof parsed.haptics === 'boolean'
                  ? parsed.haptics
                  : DEFAULT_PREFERENCES.haptics,
              reducedMotion:
                typeof parsed.reducedMotion === 'boolean'
                  ? parsed.reducedMotion
                  : DEFAULT_PREFERENCES.reducedMotion,
            });
          } catch {
            setPreferences(DEFAULT_PREFERENCES);
          }
        }
      })
      .finally(() => {
        if (active) setHydrated(true);
      });
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    void initializeFeedback();
    return disposeFeedback;
  }, []);

  useEffect(() => {
    configureFeedback(preferences);
  }, [preferences]);

  function updateProgress(updater: (previous: Progress) => Progress) {
    setProgress((previous) => {
      const next = updater(previous);
      void AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(next));
      return next;
    });
  }

  function updatePreferences(next: UserPreferences) {
    setPreferences(next);
    void AsyncStorage.setItem(PREFERENCES_KEY, JSON.stringify(next));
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
    setSettingsOpen(false);
    setScreen('home');
  }

  if (!hydrated) return <LoadingScreen />;

  return (
    <SafeAreaView style={styles.safeArea}>
      <StatusBar style="dark" backgroundColor={colors.canvasWarm} />
      {screen === 'home' && (
        <ScreenEntrance
          key="home"
          reducedMotion={preferences.reducedMotion}
        >
          <HomeScreen
            progress={progress}
            levelCount={levels.length}
            resetPrompt={resetPrompt}
            onPlay={() => {
              playFeedback('button');
              loadLevel(1);
            }}
            onContinue={() => {
              playFeedback('button');
              loadLevel(
                Math.max(progress.currentLevel, progress.highestUnlocked),
              );
            }}
            onSelectLevel={(levelNumber) => {
              playFeedback('button');
              loadLevel(levelNumber);
            }}
            onSettings={() => {
              playFeedback('button');
              setSettingsOpen(true);
            }}
            onReset={() => {
              playFeedback('button');
              setResetPrompt(true);
            }}
            onCancelReset={() => {
              playFeedback('button');
              setResetPrompt(false);
            }}
            onConfirmReset={resetProgress}
          />
        </ScreenEntrance>
      )}
      {screen === 'game' && currentLevel && (
        <ScreenEntrance
          key={`game-${currentLevel.level}`}
          reducedMotion={preferences.reducedMotion}
        >
          <GameScreen
            level={currentLevel}
            savedBestMoves={progress.bestMoves[String(currentLevel.level)]}
            tutorialSeen={progress.tutorialSeen}
            onTutorialSeen={markTutorialSeen}
            onLevelComplete={completeLevel}
            onHome={() => setScreen('home')}
            onNext={loadLevel}
            hasNext={currentLevel.level < levels.length}
            reducedMotion={preferences.reducedMotion}
          />
        </ScreenEntrance>
      )}
      <SettingsOverlay
        visible={settingsOpen}
        preferences={preferences}
        onChange={updatePreferences}
        onResetProgress={resetProgress}
        onClose={() => setSettingsOpen(false)}
      />
    </SafeAreaView>
  );
}

function ScreenEntrance({
  children,
  reducedMotion,
}: {
  children: React.ReactNode;
  reducedMotion: boolean;
}) {
  const progress = useRef(new Animated.Value(reducedMotion ? 1 : 0)).current;

  useEffect(() => {
    if (reducedMotion) {
      progress.setValue(1);
      return;
    }
    const animation = Animated.timing(progress, {
      toValue: 1,
      duration: 180,
      easing: Easing.out(Easing.cubic),
      useNativeDriver: true,
    });
    animation.start();
    return () => {
      animation.stop();
      progress.stopAnimation();
    };
  }, [progress, reducedMotion]);

  return (
    <Animated.View
      style={{
        flex: 1,
        opacity: progress,
        transform: [
          {
            translateY: progress.interpolate({
              inputRange: [0, 1],
              outputRange: [reducedMotion ? 0 : 6, 0],
            }),
          },
        ],
      }}
    >
      {children}
    </Animated.View>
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
      <StatusBar style="dark" backgroundColor={colors.canvasWarm} />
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
        <BrandMark size={68} />
      </Animated.View>
      <Text style={styles.loadingTitle}>Arrow Puzzle</Text>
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
    backgroundColor: colors.canvasWarm,
  },
  loadingScreen: {
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.md,
    backgroundColor: colors.canvasWarm,
  },
  loadingMark: {
    width: 68,
    height: 68,
    alignItems: 'center',
    justifyContent: 'center',
  },
  loadingTitle: {
    ...typography.title,
    color: colors.textPrimary,
  },
});
