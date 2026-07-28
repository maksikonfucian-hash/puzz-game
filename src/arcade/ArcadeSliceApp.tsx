import { StatusBar } from 'expo-status-bar';
import React, {
  Profiler,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import {
  AccessibilityInfo,
  AppState,
  BackHandler,
  Modal,
  Pressable,
  StyleSheet,
  Text,
  useWindowDimensions,
  View,
} from 'react-native';
import Animated, {
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withSequence,
  withSpring,
  withTiming,
} from 'react-native-reanimated';
import { SafeAreaView } from 'react-native-safe-area-context';

import { ArcadeBoard, type Burst } from './ArcadeBoard';
import type { BlockCommand } from './ArcadeBlockSprite';
import { createGameState, resolveMove } from './engine';
import {
  disposeArcadeFeedback,
  playArcadeFeedback,
  preloadArcadeFeedback,
  setArcadeFeedbackPreferences,
} from './feedback';
import {
  BrandSplash,
  GoalRocketIcon,
  LabRobot,
  LaunchLabBackdrop,
  RobotMessage,
  type RobotState,
} from './LaunchLabArt';
import { ARCADE_LEVELS } from './levels';
import {
  DEFAULT_FEEDBACK_PREFERENCES,
  getBackAction,
  isSessionCurrent,
  remainingGoal,
  shouldStartVictory,
  shouldPauseForAppState,
  toggleFeedbackPreference,
} from './session';
import {
  arcadeColors,
  launchLabMotion,
  launchLabSpacing,
} from './theme';
import type {
  ArcadeBlock,
  ArcadeGameState,
  ArcadeLevel,
  GameStatus,
  MatchStep,
  MoveResolution,
} from './types';

const LAUNCH_SEQUENCE_DURATION =
  launchLabMotion.press + launchLabMotion.launch;
const INITIAL_LEVEL_INDEX = getInitialLevelIndex();
const CAPTURE_ENABLED =
  __DEV__ && process.env.EXPO_PUBLIC_ARCADE_CAPTURE_MODE === '1';
const CAPTURE_SCENE = CAPTURE_ENABLED
  ? (process.env.EXPO_PUBLIC_ARCADE_CAPTURE_SCENE ?? '')
  : '';
const CAPTURE_AUTOPLAY =
  CAPTURE_ENABLED &&
  process.env.EXPO_PUBLIC_ARCADE_CAPTURE_AUTOPLAY === '1';
const CAPTURE_ROUTES: Readonly<Record<number, readonly string[]>> = {
  1: [
    'l1-c1-d0',
    'l1-c4-d4',
    'l1-c5-d4',
    'l1-c6-d4',
    'l1-c0-d4',
  ],
  10: [
    'l10-c0-d0',
    'l10-c1-d6',
    'l10-c2-d6',
    'l10-c3-d6',
    'l10-c4-d6',
    'l10-c5-d6',
    'l10-c6-d6',
    'l10-c0-d6',
    'l10-c1-d5',
    'l10-c6-d5',
  ],
};

type AssistantMoment = Readonly<{
  message: string;
  state: RobotState;
}>;

type CelebrationStage = 'idle' | 'react' | 'sweep' | 'robot' | 'result';

export default function ArcadeSliceApp() {
  const { width, height } = useWindowDimensions();
  const [reducedMotion, setReducedMotion] = useState(false);
  const [feedbackPreferences, setFeedbackPreferences] = useState(
    DEFAULT_FEEDBACK_PREFERENCES,
  );
  const [levelIndex, setLevelIndex] = useState(INITIAL_LEVEL_INDEX);
  const level = ARCADE_LEVELS[levelIndex];
  const [game, setGame] = useState(() => createInitialGame(level));
  const [visualBlocks, setVisualBlocks] = useState(game.blocks);
  const [commands, setCommands] = useState<Record<string, BlockCommand>>({});
  const [bursts, setBursts] = useState<readonly Burst[]>([]);
  const [combo, setCombo] = useState(getCaptureCombo);
  const [paused, setPaused] = useState(CAPTURE_SCENE === 'pause');
  const [introVisible, setIntroVisible] = useState(
    CAPTURE_SCENE ? CAPTURE_SCENE === 'intro' : true,
  );
  const [celebration, setCelebration] = useState<CelebrationStage>(
    getInitialCelebration,
  );
  const [startupVisible, setStartupVisible] = useState(
    CAPTURE_SCENE === 'splash' || CAPTURE_SCENE === '',
  );
  const [assistant, setAssistant] = useState<AssistantMoment | null>(
    getCaptureAssistant,
  );
  const [locked, setLocked] = useState(false);
  const [epoch, setEpoch] = useState(0);
  const sequence = useRef(0);
  const run = useRef(0);
  const mounted = useRef(true);
  const tutorialShown = useRef(false);
  const autoplayStarted = useRef(false);
  const reducedMotionRef = useRef(reducedMotion);
  const victoryEpoch = useRef<number | null>(null);
  const assistantTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const profile = useRef({ commits: 0, totalDuration: 0 });
  const interaction = useRef({
    game,
    goalTarget: level.goal.target,
    locked,
    paused,
  });
  const animateResolutionRef = useRef<
    (resolution: MoveResolution) => Promise<void>
  >(async () => {});
  const handleBlockPressRef = useRef<(blockId: string) => void>(() => {});

  const cellSize = useMemo(() => {
    const byWidth = Math.floor((width - 44) / 7);
    const byHeight = Math.floor((height - 200) / 9);
    return Math.max(38, Math.min(byWidth, byHeight, 54));
  }, [height, width]);

  useEffect(() => {
    mounted.current = true;
    void preloadArcadeFeedback();
    void AccessibilityInfo.isReduceMotionEnabled().then((enabled) => {
      if (mounted.current) setReducedMotion(enabled);
    });
    const subscription = AccessibilityInfo.addEventListener(
      'reduceMotionChanged',
      setReducedMotion,
    );
    return () => {
      mounted.current = false;
      run.current += 1;
      subscription.remove();
      if (assistantTimer.current) clearTimeout(assistantTimer.current);
      disposeArcadeFeedback();
    };
  }, []);

  useEffect(() => {
    reducedMotionRef.current = reducedMotion;
  }, [reducedMotion]);

  useEffect(() => {
    setArcadeFeedbackPreferences(feedbackPreferences);
  }, [feedbackPreferences]);

  useEffect(() => {
    if (!startupVisible || CAPTURE_SCENE === 'splash') return;
    const startupTimer = setTimeout(
      () => setStartupVisible(false),
      reducedMotion ? 420 : 980,
    );
    return () => clearTimeout(startupTimer);
  }, [reducedMotion, startupVisible]);

  useEffect(() => {
    if (CAPTURE_SCENE.startsWith('victory')) return;
    if (game.status !== 'won') {
      setCelebration('idle');
      return;
    }
    if (!shouldStartVictory(game.status, epoch, victoryEpoch.current)) return;
    victoryEpoch.current = epoch;
    const prefersReducedMotion = reducedMotionRef.current;
    const reactionDuration = prefersReducedMotion ? 0 : 480;
    const sweepDuration = prefersReducedMotion ? 0 : 400;
    const robotDuration = prefersReducedMotion ? 0 : 450;
    let robotTimer: ReturnType<typeof setTimeout> | undefined;
    let resultTimer: ReturnType<typeof setTimeout> | undefined;
    setCelebration('react');
    const sweepTimer = setTimeout(
      () => {
        setCelebration('sweep');
        robotTimer = setTimeout(() => {
          setCelebration('robot');
          resultTimer = setTimeout(
            () => setCelebration('result'),
            robotDuration,
          );
        }, sweepDuration);
      },
      reactionDuration,
    );
    return () => {
      clearTimeout(sweepTimer);
      if (robotTimer) clearTimeout(robotTimer);
      if (resultTimer) clearTimeout(resultTimer);
    };
  }, [epoch, game.status]);

  const showAssistant = useCallback(
    (moment: AssistantMoment, duration = 1200) => {
      if (assistantTimer.current) clearTimeout(assistantTimer.current);
      setAssistant(moment);
      assistantTimer.current = setTimeout(() => {
        if (mounted.current) setAssistant(null);
      }, reducedMotion ? Math.min(duration, 900) : duration);
    },
    [reducedMotion],
  );

  const resetLevel = useCallback(
    (nextLevel: ArcadeLevel, nextIndex: number, showIntro = true) => {
      run.current += 1;
      const nextGame = createGameState(nextLevel);
      setLevelIndex(nextIndex);
      setGame(nextGame);
      setVisualBlocks(nextGame.blocks);
      setCommands({});
      setBursts([]);
      setCombo(0);
      setPaused(false);
      setLocked(false);
      setAssistant(null);
      setCelebration('idle');
      setIntroVisible(showIntro);
      setEpoch((current) => current + 1);
    },
    [],
  );

  const isActive = useCallback((activeRun: number) => {
    return isSessionCurrent(activeRun, run.current, mounted.current);
  }, []);

  const pauseSession = useCallback(() => {
    const currentGame = interaction.current.game;
    if (currentGame.status !== 'playing') return;
    run.current += 1;
    setVisualBlocks(currentGame.blocks);
    setCommands({});
    setBursts([]);
    setCombo(0);
    setLocked(false);
    setPaused(true);
  }, []);

  useEffect(() => {
    const appStateSubscription = AppState.addEventListener(
      'change',
      (nextState) => {
        const current = interaction.current;
        if (
          shouldPauseForAppState(nextState, {
            startupVisible,
            introVisible,
            paused: current.paused,
            status: current.game.status,
          })
        ) {
          pauseSession();
        }
      },
    );
    const backSubscription = BackHandler.addEventListener(
      'hardwareBackPress',
      () => {
        const current = interaction.current;
        const action = getBackAction({
          startupVisible,
          introVisible,
          paused: current.paused,
          status: current.game.status,
        });
        if (action === 'resume') setPaused(false);
        if (action === 'pause') pauseSession();
        return true;
      },
    );
    return () => {
      appStateSubscription.remove();
      backSubscription.remove();
    };
  }, [introVisible, pauseSession, startupVisible]);

  const animateMatch = useCallback(
    async (
      step: MatchStep,
      activeRun: number,
      currentCellSize: number,
    ) => {
      const commandSequence = ++sequence.current;
      setCommands((current) => {
        const next = { ...current };
        step.removed.forEach((block) => {
          next[block.id] = {
            sequence: commandSequence,
            kind: 'match',
            combo: step.combo,
          };
        });
        return next;
      });
      setCombo(step.combo);
      setBursts(
        createBursts(
          step.removed,
          commandSequence,
          step.combo,
          currentCellSize,
        ),
      );
      playArcadeFeedback(step.combo > 1 ? 'combo' : 'match', step.combo);
      if (step.combo >= 4) {
        showAssistant(
          { message: 'OVERLOAD!', state: 'overload' },
          900,
        );
      }
      await wait(reducedMotion ? 0 : launchLabMotion.match);
      if (!isActive(activeRun)) return;
      setVisualBlocks(step.blocks);
      await wait(reducedMotion ? 0 : launchLabMotion.cascadeDelay);
      if (isActive(activeRun)) setBursts([]);
    },
    [isActive, reducedMotion, showAssistant],
  );

  const animateResolution = useCallback(
    async (resolution: MoveResolution) => {
      if (resolution.kind !== 'success') return;
      const activeRun = ++run.current;
      setLocked(true);
      setCombo(0);
      const launchSequence = ++sequence.current;
      setCommands((current) => ({
        ...current,
        [resolution.block.id]: {
          sequence: launchSequence,
          kind: 'launch',
          direction: resolution.block.direction,
        },
      }));
      playArcadeFeedback('launch');
      if (level.id === 1 && !tutorialShown.current) {
        tutorialShown.current = true;
        showAssistant({
          message: 'NICE LAUNCH!',
          state: 'teaching',
        });
      }
      await wait(reducedMotion ? 0 : LAUNCH_SEQUENCE_DURATION);
      if (!isActive(activeRun)) return;
      setVisualBlocks((current) =>
        current.filter((block) => block.id !== resolution.block.id),
      );

      for (const step of resolution.steps.slice(1)) {
        if (!isActive(activeRun)) return;
        if (step.type === 'gravity') {
          const moved = new Set(step.moves.map((move) => move.id));
          const commandSequence = ++sequence.current;
          setVisualBlocks(step.blocks);
          setCommands((current) => {
            const next = { ...current };
            moved.forEach((id) => {
              next[id] = { sequence: commandSequence, kind: 'gravity' };
            });
            return next;
          });
          await wait(reducedMotion ? 0 : launchLabMotion.gravity);
        } else if (step.type === 'match') {
          await animateMatch(step, activeRun, cellSize);
        }
      }

      if (!isActive(activeRun)) return;
      setGame(resolution.nextState);
      setVisualBlocks(resolution.nextState.blocks);
      setCommands({});
      setLocked(false);
    },
    [
      animateMatch,
      cellSize,
      isActive,
      level.id,
      reducedMotion,
      showAssistant,
    ],
  );
  animateResolutionRef.current = animateResolution;
  interaction.current = {
    game,
    goalTarget: level.goal.target,
    locked,
    paused,
  };

  const handleBlockPress = useCallback(
    (blockId: string) => {
      const current = interaction.current;
      const {
        game: currentGame,
        goalTarget,
        locked: isLocked,
        paused: isPaused,
      } = current;
      if (isLocked || isPaused || currentGame.status !== 'playing') return;
      const resolution = resolveMove(currentGame, blockId, goalTarget);
      if (resolution.kind === 'blocked') {
        const nextSequence = ++sequence.current;
        setCommands((currentCommands) => ({
          ...currentCommands,
          [resolution.block.id]: {
            sequence: nextSequence,
            kind: 'blocked',
            direction: resolution.block.direction,
          },
        }));
        playArcadeFeedback('blocked');
        if (level.id === 1 && !tutorialShown.current) {
          tutorialShown.current = true;
          showAssistant({
            message: 'PATH BLOCKED!',
            state: 'concerned',
          });
        }
        return;
      }
      void animateResolutionRef.current(resolution);
    },
    [level.id, showAssistant],
  );
  handleBlockPressRef.current = handleBlockPress;

  useEffect(() => {
    const route = CAPTURE_ROUTES[level.id];
    if (!CAPTURE_AUTOPLAY || !route || autoplayStarted.current) return;
    autoplayStarted.current = true;
    let cancelled = false;

    void (async () => {
      await wait(3500);
      if (cancelled) return;
      setIntroVisible(false);
      await wait(800);
      for (const blockId of route) {
        if (cancelled) return;
        handleBlockPressRef.current(blockId);
        await wait(180);
        while (!cancelled && interaction.current.locked) {
          await wait(100);
        }
        await wait(280);
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [level.id]);

  function nextLevel() {
    const nextIndex =
      levelIndex === ARCADE_LEVELS.length - 1 ? 0 : levelIndex + 1;
    resetLevel(ARCADE_LEVELS[nextIndex], nextIndex);
  }

  const captureStatus = getCaptureStatus();
  const visibleStatus = captureStatus ?? game.status;

  return (
    <SafeAreaView style={styles.safeArea}>
      <StatusBar style="dark" />
      <View style={styles.screen}>
        <LaunchLabBackdrop reducedMotion={reducedMotion} />
        <Hud
          game={game}
          level={level}
          onPause={pauseSession}
        />
        <View style={styles.boardStage}>
          <Profiler
            id="arcade-board"
            onRender={(_id, _phase, duration) => {
              profile.current.commits += 1;
              profile.current.totalDuration += duration;
            }}
          >
            <ArcadeBoard
              blocks={visualBlocks}
              bursts={bursts}
              cellSize={cellSize}
              commands={commands}
              combo={combo}
              celebration={celebration}
              disabled={
                locked ||
                paused ||
                introVisible ||
                startupVisible ||
                visibleStatus !== 'playing'
              }
              epoch={epoch}
              onBlockPress={handleBlockPress}
              reducedMotion={reducedMotion}
              staticCelebration={CAPTURE_SCENE === 'victory-sweep'}
            />
          </Profiler>
          {combo > 0 && (
            <ReactorCallout
              combo={combo}
              reducedMotion={reducedMotion}
              staticCapture={
                CAPTURE_SCENE === 'combo2' || CAPTURE_SCENE === 'combo4'
              }
            />
          )}
        </View>
        {assistant && (
          <RobotMessage message={assistant.message} state={assistant.state} />
        )}
        {!assistant && celebration === 'robot' && (
          <RobotMessage message="COMPLETE!" state="victory" />
        )}
      </View>
      <LevelIntro
        level={level}
        onStart={() => setIntroVisible(false)}
        visible={introVisible}
      />
      <PauseOverlay
        feedbackPreferences={feedbackPreferences}
        onExit={() => resetLevel(level, levelIndex)}
        onRestart={() => resetLevel(level, levelIndex)}
        onResume={() => setPaused(false)}
        onToggleHaptics={() =>
          setFeedbackPreferences((current) =>
            toggleFeedbackPreference(current, 'hapticsEnabled'),
          )
        }
        onToggleReducedMotion={() => setReducedMotion((current) => !current)}
        onToggleSound={() =>
          setFeedbackPreferences((current) =>
            toggleFeedbackPreference(current, 'soundEnabled'),
          )
        }
        reducedMotion={reducedMotion}
        visible={paused}
      />
      {visibleStatus === 'lost' && (
        <ResultOverlay
          game={game}
          level={level}
          onExit={() => resetLevel(level, levelIndex)}
          onRestart={() => resetLevel(level, levelIndex)}
        />
      )}
      {visibleStatus === 'won' && celebration === 'result' && (
        <VictoryReveal
          game={game}
          level={level}
          onNext={nextLevel}
          onReplay={() => resetLevel(level, levelIndex)}
        />
      )}
      <BrandSplash visible={startupVisible} />
    </SafeAreaView>
  );
}

function Hud({
  level,
  game,
  onPause,
}: Readonly<{
  level: ArcadeLevel;
  game: ArcadeGameState;
  onPause: () => void;
}>) {
  return (
    <View style={styles.hud}>
      <View
        accessibilityLabel={`${game.goalProgress} of ${level.goal.target} launches`}
        style={styles.goalModule}
      >
        <GoalRocketIcon />
        <Text
          adjustsFontSizeToFit
          maxFontSizeMultiplier={1.2}
          numberOfLines={1}
          style={styles.hudValue}
        >
          {game.goalProgress}
          <Text style={styles.hudValueTarget}>/{level.goal.target}</Text>
        </Text>
      </View>
      <View
        accessibilityLabel={`${game.movesRemaining} moves remaining`}
        style={styles.movesModule}
      >
        <Text
          adjustsFontSizeToFit
          maxFontSizeMultiplier={1.2}
          numberOfLines={1}
          style={styles.movesValue}
        >
          {game.movesRemaining}
        </Text>
      </View>
      <Pressable
        accessibilityLabel="Pause game"
        accessibilityRole="button"
        onPress={onPause}
        style={({ pressed }) => [
          styles.pauseButton,
          pressed && styles.controlPressed,
        ]}
      >
        <View style={styles.pauseInset}>
          <View style={styles.pauseBar} />
          <View style={styles.pauseBar} />
        </View>
      </Pressable>
    </View>
  );
}

function ReactorCallout({
  combo,
  reducedMotion,
  staticCapture,
}: Readonly<{
  combo: number;
  reducedMotion: boolean;
  staticCapture: boolean;
}>) {
  const scale = useSharedValue(0.72);
  const opacity = useSharedValue(0);

  useEffect(() => {
    if (staticCapture) {
      opacity.value = 1;
      scale.value = 1;
      return;
    }
    opacity.value = withSequence(
      withTiming(1, { duration: reducedMotion ? 0 : 60 }),
      withTiming(1, { duration: reducedMotion ? 260 : 200 }),
      withTiming(0, { duration: reducedMotion ? 0 : 100 }),
    );
    scale.value = withSequence(
      withSpring(1.08 + Math.min(combo, 4) * 0.035, {
        damping: 10,
        stiffness: 360,
      }),
      withTiming(1, {
        duration: reducedMotion ? 0 : 140,
        easing: Easing.out(Easing.cubic),
      }),
    );
  }, [combo, opacity, reducedMotion, scale, staticCapture]);

  const animatedStyle = useAnimatedStyle(() => ({
    opacity: opacity.value,
    transform: [{ scale: scale.value }],
  }));
  const label =
    combo === 1
      ? 'ENERGY!'
      : combo === 2
        ? 'COMBO x2'
        : combo === 3
          ? 'COMBO x3'
          : `OVERLOAD x${combo}`;

  return (
    <Animated.View
      pointerEvents="none"
      style={[
        styles.reactorCallout,
        combo >= 4 && styles.reactorCalloutOverload,
        animatedStyle,
      ]}
    >
      <View style={styles.reactorDot} />
      <Text
        adjustsFontSizeToFit
        maxFontSizeMultiplier={1.15}
        numberOfLines={1}
        style={styles.reactorText}
      >
        {label}
      </Text>
      <View style={styles.reactorDot} />
    </Animated.View>
  );
}

function LevelIntro({
  visible,
  level,
  onStart,
}: Readonly<{
  visible: boolean;
  level: ArcadeLevel;
  onStart: () => void;
}>) {
  return (
    <Modal
      animationType="fade"
      onRequestClose={() => {}}
      transparent
      visible={visible}
    >
      <View style={styles.modalBackdrop}>
        <View style={styles.introPanel}>
          <Text
            maxFontSizeMultiplier={1.2}
            numberOfLines={1}
            style={styles.eyebrow}
          >
            LEVEL {level.id}
          </Text>
          <Text
            accessibilityRole="header"
            adjustsFontSizeToFit
            maxFontSizeMultiplier={1.2}
            numberOfLines={1}
            style={styles.introTitle}
          >
            {level.name.toUpperCase()}
          </Text>
          {level.id === 1 && (
            <View style={styles.introRobot}>
              <LabRobot state="teaching" size={88} />
              <Text maxFontSizeMultiplier={1.3} style={styles.introHint}>
                Launch a clear module.
              </Text>
            </View>
          )}
          <View style={styles.missionPlate}>
            <GoalRocketIcon size={34} />
            <Text
              maxFontSizeMultiplier={1.2}
              numberOfLines={1}
              style={styles.missionText}
            >
              {level.goal.target}
            </Text>
          </View>
          <LabButton label="PLAY" onPress={onStart} primary />
        </View>
      </View>
    </Modal>
  );
}

function PauseOverlay({
  visible,
  onResume,
  onRestart,
  onExit,
  feedbackPreferences,
  reducedMotion,
  onToggleSound,
  onToggleHaptics,
  onToggleReducedMotion,
}: Readonly<{
  visible: boolean;
  onResume: () => void;
  onRestart: () => void;
  onExit: () => void;
  feedbackPreferences: typeof DEFAULT_FEEDBACK_PREFERENCES;
  reducedMotion: boolean;
  onToggleSound: () => void;
  onToggleHaptics: () => void;
  onToggleReducedMotion: () => void;
}>) {
  return (
    <Modal
      animationType="fade"
      onRequestClose={onResume}
      transparent
      visible={visible}
    >
      <View style={styles.modalBackdrop}>
        <View style={styles.modalPanel}>
          <View style={styles.panelRivetLeft} />
          <View style={styles.panelRivetRight} />
          <LabRobot state="neutral" size={82} />
          <Text
            accessibilityRole="header"
            adjustsFontSizeToFit
            maxFontSizeMultiplier={1.2}
            numberOfLines={1}
            style={styles.modalTitle}
          >
            PAUSED
          </Text>
          <Text maxFontSizeMultiplier={1.3} style={styles.modalSubtitle}>
            Ready when you are.
          </Text>
          <View style={styles.settingsGrid}>
            <SettingButton
              label="SOUND"
              onPress={onToggleSound}
              value={feedbackPreferences.soundEnabled}
            />
            <SettingButton
              label="HAPTICS"
              onPress={onToggleHaptics}
              value={feedbackPreferences.hapticsEnabled}
            />
            <SettingButton
              label="REDUCED MOTION"
              onPress={onToggleReducedMotion}
              value={reducedMotion}
            />
          </View>
          <LabButton label="RESUME" onPress={onResume} primary />
          <LabButton label="RESTART" onPress={onRestart} />
          <LabButton label="EXIT" onPress={onExit} />
        </View>
      </View>
    </Modal>
  );
}

function ResultOverlay({
  level,
  game,
  onRestart,
  onExit,
}: Readonly<{
  level: ArcadeLevel;
  game: ArcadeGameState;
  onRestart: () => void;
  onExit: () => void;
}>) {
  const remaining = remainingGoal(level.goal.target, game.goalProgress);
  return (
    <Modal
      animationType="fade"
      onRequestClose={onExit}
      transparent
      visible
    >
      <View style={[styles.modalBackdrop, styles.resultBackdrop]}>
        <View style={[styles.modalPanel, styles.failurePanel]}>
          <View style={styles.panelRivetLeft} />
          <View style={styles.panelRivetRight} />
          <LabRobot state="failure" size={82} />
          <Text
            accessibilityRole="header"
            adjustsFontSizeToFit
            maxFontSizeMultiplier={1.2}
            numberOfLines={1}
            style={styles.modalTitle}
          >
            OUT OF MOVES
          </Text>
          <Text maxFontSizeMultiplier={1.3} style={styles.modalSubtitle}>
            Almost there.
          </Text>
          <Text
            accessibilityLabel={`${remaining} launches remaining`}
            adjustsFontSizeToFit
            maxFontSizeMultiplier={1.2}
            numberOfLines={1}
            style={styles.failureGoal}
          >
            {remaining} TO GO
          </Text>
          <LabButton label="RETRY" onPress={onRestart} primary />
          <LabButton label="EXIT" onPress={onExit} />
        </View>
      </View>
    </Modal>
  );
}

function VictoryReveal({
  level,
  game,
  onNext,
  onReplay,
}: Readonly<{
  level: ArcadeLevel;
  game: ArcadeGameState;
  onNext: () => void;
  onReplay: () => void;
}>) {
  return (
    <View pointerEvents="auto" style={styles.victoryLayer}>
      <View style={styles.victoryDock}>
        <View style={styles.victoryRobot}>
          <LabRobot state="victory" size={88} />
        </View>
        <View style={styles.victoryCopy}>
          <Text
            accessibilityRole="header"
            adjustsFontSizeToFit
            maxFontSizeMultiplier={1.2}
            numberOfLines={1}
            style={styles.victoryTitle}
          >
            COMPLETE!
          </Text>
          <Text
            adjustsFontSizeToFit
            maxFontSizeMultiplier={1.2}
            numberOfLines={1}
            style={styles.victorySubtitle}
          >
            {level.goal.target}/{level.goal.target} · {game.movesRemaining}{' '}
            MOVES LEFT
          </Text>
          <Pressable
            accessibilityLabel="Replay level"
            accessibilityRole="button"
            onPress={onReplay}
            style={({ pressed }) => [
              styles.replayButton,
              pressed && styles.controlPressed,
            ]}
          >
            <Text
              adjustsFontSizeToFit
              maxFontSizeMultiplier={1.2}
              numberOfLines={1}
              style={styles.replayButtonText}
            >
              REPLAY
            </Text>
          </Pressable>
        </View>
        <Pressable
          accessibilityLabel="Next level"
          accessibilityRole="button"
          onPress={onNext}
          style={({ pressed }) => [
            styles.nextButton,
            pressed && styles.controlPressed,
          ]}
        >
          <Text
            adjustsFontSizeToFit
            maxFontSizeMultiplier={1.2}
            numberOfLines={1}
            style={styles.nextButtonText}
          >
            NEXT
          </Text>
          <Text style={styles.nextButtonArrow}>›</Text>
        </Pressable>
      </View>
    </View>
  );
}

function SettingButton({
  label,
  value,
  onPress,
}: Readonly<{ label: string; value: boolean; onPress: () => void }>) {
  return (
    <Pressable
      accessibilityLabel={`${label}, ${value ? 'on' : 'off'}`}
      accessibilityRole="switch"
      accessibilityState={{ checked: value }}
      onPress={onPress}
      style={({ pressed }) => [
        styles.settingButton,
        pressed && styles.controlPressed,
      ]}
    >
      <Text
        adjustsFontSizeToFit
        maxFontSizeMultiplier={1.2}
        numberOfLines={1}
        style={styles.settingLabel}
      >
        {label}
      </Text>
      <View style={[styles.settingStatus, value && styles.settingStatusOn]}>
        <Text
          maxFontSizeMultiplier={1.2}
          numberOfLines={1}
          style={styles.settingStatusText}
        >
          {value ? 'ON' : 'OFF'}
        </Text>
      </View>
    </Pressable>
  );
}

function LabButton({
  label,
  onPress,
  primary = false,
}: Readonly<{ label: string; onPress: () => void; primary?: boolean }>) {
  return (
    <Pressable
      accessibilityLabel={label}
      accessibilityRole="button"
      onPress={onPress}
      style={({ pressed }) => [
        styles.labButton,
        primary && styles.labButtonPrimary,
        pressed && styles.controlPressed,
      ]}
    >
      <View
        style={[
          styles.labButtonFace,
          primary && styles.labButtonFacePrimary,
        ]}
      >
        <Text
          adjustsFontSizeToFit
          maxFontSizeMultiplier={1.2}
          numberOfLines={1}
          style={[
            styles.labButtonText,
            primary && styles.labButtonTextPrimary,
          ]}
        >
          {label}
        </Text>
      </View>
    </Pressable>
  );
}

function createBursts(
  removed: readonly ArcadeBlock[],
  commandSequence: number,
  combo: number,
  cellSize: number,
): readonly Burst[] {
  const byColor = new Map<string, ArcadeBlock[]>();
  removed.forEach((block) => {
    byColor.set(block.color, [...(byColor.get(block.color) ?? []), block]);
  });
  return [...byColor.values()].map((blocks, index) => ({
    sequence: commandSequence * 10 + index,
    x:
      (blocks.reduce((sum, block) => sum + block.column, 0) / blocks.length +
        0.5) *
      cellSize,
    y:
      (blocks.reduce((sum, block) => sum + block.row, 0) / blocks.length +
        0.5) *
      cellSize,
    color: blocks[0].color,
    combo,
  }));
}

function wait(duration: number) {
  return new Promise<void>((resolve) => {
    setTimeout(resolve, duration);
  });
}

function getInitialLevelIndex() {
  const requestedLevel = CAPTURE_ENABLED
    ? Number(process.env.EXPO_PUBLIC_ARCADE_CAPTURE_LEVEL ?? '1')
    : 1;
  if (!Number.isInteger(requestedLevel)) return 0;
  return Math.max(0, Math.min(ARCADE_LEVELS.length - 1, requestedLevel - 1));
}

function createInitialGame(level: ArcadeLevel): ArcadeGameState {
  const state = createGameState(level);
  if (CAPTURE_SCENE.startsWith('victory')) {
    return {
      ...state,
      goalProgress: level.goal.target,
      status: 'won',
    };
  }
  if (CAPTURE_SCENE === 'failure') {
    return {
      ...state,
      movesRemaining: 0,
      status: 'lost',
    };
  }
  return state;
}

function getCaptureCombo() {
  if (CAPTURE_SCENE === 'combo2') return 2;
  if (CAPTURE_SCENE === 'combo4') return 4;
  return 0;
}

function getCaptureStatus(): GameStatus | null {
  if (CAPTURE_SCENE.startsWith('victory')) return 'won';
  if (CAPTURE_SCENE === 'failure') return 'lost';
  return null;
}

function getInitialCelebration(): CelebrationStage {
  if (CAPTURE_SCENE === 'victory-react') return 'react';
  if (CAPTURE_SCENE === 'victory-sweep') return 'sweep';
  if (CAPTURE_SCENE === 'victory-robot') return 'robot';
  if (
    CAPTURE_SCENE === 'victory' ||
    CAPTURE_SCENE === 'victory-result'
  ) {
    return 'result';
  }
  return 'idle';
}

function getCaptureAssistant(): AssistantMoment | null {
  if (CAPTURE_SCENE === 'combo4') {
    return { message: 'REACTOR OVERLOAD!', state: 'overload' };
  }
  return null;
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: arcadeColors.labSky,
  },
  screen: {
    flex: 1,
    alignItems: 'center',
    paddingHorizontal: 8,
    paddingTop: 6,
    paddingBottom: 8,
    backgroundColor: arcadeColors.labSky,
  },
  hud: {
    zIndex: 20,
    width: '100%',
    minHeight: 60,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingHorizontal: 10,
    paddingVertical: 6,
  },
  goalModule: {
    minWidth: 108,
    height: 48,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 10,
    borderRadius: 12,
    backgroundColor: arcadeColors.ink,
  },
  hudValue: {
    color: arcadeColors.cream,
    fontSize: 26,
    lineHeight: 31,
    fontWeight: '900',
    letterSpacing: -0.8,
  },
  hudValueTarget: {
    color: '#9CCDD3',
    fontSize: 18,
  },
  movesModule: {
    minWidth: 72,
    height: 48,
    alignItems: 'center',
    justifyContent: 'center',
  },
  movesValue: {
    color: arcadeColors.ink,
    fontSize: 34,
    lineHeight: 36,
    fontWeight: '900',
  },
  pauseButton: {
    width: 48,
    height: 48,
    marginLeft: 'auto',
    paddingBottom: 4,
    borderRadius: 13,
    backgroundColor: arcadeColors.labOrangeDark,
  },
  pauseInset: {
    flex: 1,
    flexDirection: 'row',
    gap: 6,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 12,
    backgroundColor: arcadeColors.labOrange,
  },
  pauseBar: {
    width: 6,
    height: 22,
    borderRadius: 3,
    backgroundColor: arcadeColors.cream,
  },
  controlPressed: {
    opacity: 0.88,
    transform: [{ translateY: 3 }, { scale: 0.98 }],
  },
  boardStage: {
    flex: 1,
    width: '100%',
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 10,
  },
  reactorCallout: {
    position: 'absolute',
    top: 48,
    minWidth: 154,
    height: 42,
    zIndex: 50,
    flexDirection: 'row',
    gap: 8,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 14,
    borderRadius: 21,
    borderWidth: 3,
    borderColor: arcadeColors.electric,
    backgroundColor: arcadeColors.ink,
  },
  reactorCalloutOverload: {
    borderColor: arcadeColors.sun,
    backgroundColor: arcadeColors.labOrangeDark,
  },
  reactorDot: {
    width: 7,
    height: 7,
    borderRadius: 4,
    backgroundColor: arcadeColors.electric,
  },
  reactorText: {
    color: arcadeColors.cream,
    fontSize: 15,
    lineHeight: 19,
    fontWeight: '900',
    letterSpacing: 0.7,
  },
  modalBackdrop: {
    ...StyleSheet.absoluteFillObject,
    zIndex: 100,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 22,
    backgroundColor: arcadeColors.overlay,
  },
  introPanel: {
    width: '100%',
    maxWidth: 330,
    alignItems: 'center',
    gap: launchLabSpacing.md,
    paddingHorizontal: 18,
    paddingVertical: 18,
  },
  eyebrow: {
    color: arcadeColors.ink,
    fontSize: 12,
    lineHeight: 15,
    fontWeight: '900',
    letterSpacing: 2,
  },
  introTitle: {
    color: arcadeColors.cream,
    fontSize: 34,
    lineHeight: 38,
    fontWeight: '900',
    textAlign: 'center',
    letterSpacing: 0.2,
    textShadowColor: arcadeColors.ink,
    textShadowOffset: { width: 0, height: 3 },
    textShadowRadius: 0,
  },
  introRobot: {
    minHeight: 116,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 4,
  },
  introHint: {
    color: arcadeColors.cream,
    fontSize: 15,
    lineHeight: 20,
    fontWeight: '900',
    textAlign: 'center',
  },
  missionPlate: {
    minWidth: 104,
    minHeight: 64,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
    paddingHorizontal: 18,
    borderRadius: 18,
    backgroundColor: arcadeColors.ink,
  },
  missionText: {
    color: arcadeColors.cream,
    fontSize: 28,
    lineHeight: 32,
    fontWeight: '900',
  },
  modalPanel: {
    width: '100%',
    maxWidth: 360,
    alignItems: 'center',
    gap: 11,
    padding: 22,
    borderRadius: 24,
    borderWidth: 6,
    borderColor: arcadeColors.cream,
    backgroundColor: '#347A8C',
  },
  failurePanel: {
    maxWidth: 420,
    paddingBottom: 28,
    borderBottomLeftRadius: 0,
    borderBottomRightRadius: 0,
    borderBottomWidth: 0,
    backgroundColor: arcadeColors.labOrangeDark,
  },
  resultBackdrop: {
    justifyContent: 'flex-end',
    paddingHorizontal: 0,
    paddingBottom: 0,
    backgroundColor: 'rgba(8, 24, 34, 0.48)',
  },
  failureGoal: {
    marginBottom: 4,
    color: arcadeColors.sun,
    fontSize: 18,
    lineHeight: 22,
    fontWeight: '900',
  },
  settingsGrid: {
    width: '100%',
    gap: 8,
    marginBottom: 2,
  },
  settingButton: {
    width: '100%',
    minHeight: 48,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 14,
    borderRadius: 12,
    backgroundColor: arcadeColors.ink,
  },
  settingLabel: {
    flexShrink: 1,
    color: arcadeColors.cream,
    fontSize: 13,
    lineHeight: 17,
    fontWeight: '900',
  },
  settingStatus: {
    minWidth: 46,
    minHeight: 28,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 8,
    backgroundColor: '#526873',
  },
  settingStatusOn: {
    backgroundColor: arcadeColors.success,
  },
  settingStatusText: {
    color: arcadeColors.cream,
    fontSize: 12,
    lineHeight: 15,
    fontWeight: '900',
  },
  panelRivetLeft: {
    position: 'absolute',
    left: 13,
    top: 13,
    width: 11,
    height: 11,
    borderRadius: 6,
    backgroundColor: arcadeColors.sun,
    borderWidth: 2,
    borderColor: arcadeColors.ink,
  },
  panelRivetRight: {
    position: 'absolute',
    right: 13,
    top: 13,
    width: 11,
    height: 11,
    borderRadius: 6,
    backgroundColor: arcadeColors.sun,
    borderWidth: 2,
    borderColor: arcadeColors.ink,
  },
  modalTitle: {
    color: arcadeColors.cream,
    fontSize: 27,
    lineHeight: 31,
    fontWeight: '900',
    textAlign: 'center',
    letterSpacing: 0.5,
  },
  modalSubtitle: {
    marginBottom: 4,
    color: arcadeColors.cream,
    fontSize: 14,
    lineHeight: 19,
    fontWeight: '800',
    textAlign: 'center',
  },
  victoryLayer: {
    ...StyleSheet.absoluteFillObject,
    zIndex: 110,
  },
  victoryDock: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    minHeight: 154,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingHorizontal: 16,
    paddingTop: 13,
    paddingBottom: 20,
    borderTopWidth: 6,
    borderTopColor: arcadeColors.sun,
    backgroundColor: arcadeColors.ink,
  },
  victoryRobot: {
    width: 78,
    height: 90,
    alignItems: 'center',
    justifyContent: 'center',
  },
  victoryCopy: {
    flex: 1,
  },
  victoryTitle: {
    color: arcadeColors.cream,
    fontSize: 27,
    lineHeight: 30,
    fontWeight: '900',
    letterSpacing: 0.2,
  },
  victorySubtitle: {
    color: arcadeColors.electric,
    fontSize: 15,
    lineHeight: 19,
    fontWeight: '900',
  },
  replayButton: {
    minWidth: 66,
    minHeight: 34,
    alignSelf: 'flex-start',
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 3,
    paddingHorizontal: 8,
    borderRadius: 8,
    borderWidth: 2,
    borderColor: '#5B7C88',
  },
  replayButtonText: {
    color: arcadeColors.cream,
    fontSize: 11,
    lineHeight: 14,
    fontWeight: '900',
  },
  nextButton: {
    minWidth: 104,
    minHeight: 54,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 7,
    paddingHorizontal: 14,
    paddingBottom: 3,
    borderRadius: 14,
    backgroundColor: arcadeColors.sun,
    borderBottomWidth: 5,
    borderBottomColor: arcadeColors.labOrangeDark,
  },
  nextButtonText: {
    color: arcadeColors.ink,
    fontSize: 17,
    lineHeight: 21,
    fontWeight: '900',
  },
  nextButtonArrow: {
    color: arcadeColors.ink,
    fontSize: 30,
    lineHeight: 30,
    fontWeight: '900',
  },
  labButton: {
    width: '100%',
    minHeight: 57,
    paddingBottom: 6,
    borderRadius: 14,
    backgroundColor: arcadeColors.inkDeep,
  },
  labButtonPrimary: {
    backgroundColor: arcadeColors.labOrangeDark,
  },
  labButtonFace: {
    flex: 1,
    minHeight: 51,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 13,
    borderWidth: 3,
    borderColor: '#6A93A1',
    backgroundColor: arcadeColors.ink,
  },
  labButtonFacePrimary: {
    borderColor: '#FFF0A8',
    backgroundColor: arcadeColors.sun,
  },
  labButtonText: {
    color: arcadeColors.cream,
    fontSize: 15,
    lineHeight: 19,
    fontWeight: '900',
    letterSpacing: 0.8,
  },
  labButtonTextPrimary: {
    color: arcadeColors.ink,
  },
});
