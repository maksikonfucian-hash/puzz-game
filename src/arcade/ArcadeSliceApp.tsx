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
} from './feedback';
import {
  GoalRocketIcon,
  LabRobot,
  LabSeal,
  LaunchLabBackdrop,
  MovesDialIcon,
  RobotMessage,
} from './LaunchLabArt';
import { ARCADE_LEVELS } from './levels';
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
const CAPTURE_SCENE = process.env.EXPO_PUBLIC_ARCADE_CAPTURE_SCENE ?? '';
const CAPTURE_AUTOPLAY =
  process.env.EXPO_PUBLIC_ARCADE_CAPTURE_AUTOPLAY === '1';
const CAPTURE_ROUTES: Readonly<Record<number, readonly string[]>> = {
  1: [
    'l1-c0-d0',
    'l1-c1-d2',
    'l1-c2-d2',
    'l1-c3-d2',
    'l1-c4-d2',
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
  mood: 'ready' | 'cheer' | 'oops' | 'alert';
}>;

export default function ArcadeSliceApp() {
  const { width, height } = useWindowDimensions();
  const [reducedMotion, setReducedMotion] = useState(false);
  const [levelIndex, setLevelIndex] = useState(INITIAL_LEVEL_INDEX);
  const level = ARCADE_LEVELS[levelIndex];
  const [game, setGame] = useState(() => createGameState(level));
  const [visualBlocks, setVisualBlocks] = useState(game.blocks);
  const [commands, setCommands] = useState<Record<string, BlockCommand>>({});
  const [bursts, setBursts] = useState<readonly Burst[]>([]);
  const [combo, setCombo] = useState(getCaptureCombo);
  const [paused, setPaused] = useState(CAPTURE_SCENE === 'pause');
  const [introVisible, setIntroVisible] = useState(
    CAPTURE_SCENE ? CAPTURE_SCENE === 'intro' : true,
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
    void AccessibilityInfo.isReduceMotionEnabled().then(setReducedMotion);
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
      setIntroVisible(showIntro);
      setEpoch((current) => current + 1);
    },
    [],
  );

  const isActive = useCallback((activeRun: number) => {
    return mounted.current && run.current === activeRun;
  }, []);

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
          { message: 'REACTOR OVERLOAD!', mood: 'cheer' },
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
          message: 'NICE! CLEAR PATHS LAUNCH.',
          mood: 'cheer',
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
            message: 'BONK! THAT FLIGHT PATH IS BLOCKED.',
            mood: 'alert',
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
          onPause={() => {
            if (!locked) setPaused(true);
          }}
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
              disabled={
                locked ||
                paused ||
                introVisible ||
                visibleStatus !== 'playing'
              }
              epoch={epoch}
              onBlockPress={handleBlockPress}
              reducedMotion={reducedMotion}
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
        <View pointerEvents="none" style={styles.floorCaption}>
          <View style={styles.floorLight} />
          <Text style={styles.floorCaptionText}>LAUNCH LAB · BAY 07</Text>
          <View style={[styles.floorLight, styles.floorLightRight]} />
        </View>
        {assistant && (
          <RobotMessage message={assistant.message} mood={assistant.mood} />
        )}
      </View>
      <LevelIntro
        level={level}
        onStart={() => setIntroVisible(false)}
        visible={introVisible}
      />
      <PauseOverlay
        onRestart={() => resetLevel(level, levelIndex)}
        onResume={() => setPaused(false)}
        visible={paused}
      />
      {visibleStatus !== 'playing' && (
        <ResultOverlay
          game={game}
          level={level}
          onNext={nextLevel}
          onRestart={() => resetLevel(level, levelIndex)}
          status={visibleStatus}
        />
      )}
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
        <Text style={styles.hudValue}>
          {game.goalProgress}
          <Text style={styles.hudValueTarget}>/{level.goal.target}</Text>
        </Text>
      </View>
      <View
        accessibilityLabel={`${game.movesRemaining} moves remaining`}
        style={styles.movesModule}
      >
        <MovesDialIcon />
        <Text style={styles.movesValue}>{game.movesRemaining}</Text>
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
      ? 'ENERGY SYNC'
      : combo === 2
        ? 'CHARGE ×2'
        : combo === 3
          ? 'REACTOR ×3'
          : `OVERLOAD ×${combo}`;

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
      <Text style={styles.reactorText}>{label}</Text>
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
      onRequestClose={onStart}
      transparent
      visible={visible}
    >
      <View style={styles.modalBackdrop}>
        <View style={styles.introPanel}>
          <View style={styles.introSeal}>
            <LabSeal size={58} />
          </View>
          <Text style={styles.eyebrow}>
            BAY TEST {String(level.id).padStart(2, '0')}
          </Text>
          <Text accessibilityRole="header" style={styles.introTitle}>
            {level.name.toUpperCase()}
          </Text>
          <View style={styles.introRobot}>
            <LabRobot mood="ready" size={104} />
          </View>
          <View style={styles.missionPlate}>
            <GoalRocketIcon size={34} />
            <Text style={styles.missionText}>
              Launch {level.goal.target} modules in {level.moveLimit} moves
            </Text>
          </View>
          <LabButton label="POWER UP" onPress={onStart} primary />
        </View>
      </View>
    </Modal>
  );
}

function PauseOverlay({
  visible,
  onResume,
  onRestart,
}: Readonly<{
  visible: boolean;
  onResume: () => void;
  onRestart: () => void;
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
          <LabRobot mood="ready" size={82} />
          <Text accessibilityRole="header" style={styles.modalTitle}>
            LAB ON HOLD
          </Text>
          <Text style={styles.modalSubtitle}>
            The magnetic chamber is safely paused.
          </Text>
          <LabButton label="RESUME TEST" onPress={onResume} primary />
          <LabButton label="RESTART BAY" onPress={onRestart} />
        </View>
      </View>
    </Modal>
  );
}

function ResultOverlay({
  status,
  level,
  game,
  onRestart,
  onNext,
}: Readonly<{
  status: Exclude<GameStatus, 'playing'>;
  level: ArcadeLevel;
  game: ArcadeGameState;
  onRestart: () => void;
  onNext: () => void;
}>) {
  const won = status === 'won';
  return (
    <View style={styles.modalBackdrop}>
      <View
        style={[
          styles.modalPanel,
          won ? styles.winPanel : styles.failurePanel,
        ]}
      >
        <View style={styles.panelRivetLeft} />
        <View style={styles.panelRivetRight} />
        <LabRobot mood={won ? 'cheer' : 'oops'} size={96} />
        <Text accessibilityRole="header" style={styles.modalTitle}>
          {won ? 'LAB TEST COMPLETE!' : 'POWER DEPLETED'}
        </Text>
        <Text style={styles.modalSubtitle}>
          {won
            ? `${Math.max(game.goalProgress, level.goal.target)} launches calibrated`
            : 'The modules are ready for another run.'}
        </Text>
        <View style={styles.resultMeter}>
          <View
            style={[
              styles.resultMeterFill,
              {
                width: `${Math.min(
                  100,
                  (Math.max(game.goalProgress, won ? level.goal.target : 0) /
                    level.goal.target) *
                    100,
                )}%`,
              },
            ]}
          />
        </View>
        <LabButton
          label={
            won
              ? level.id === ARCADE_LEVELS.length
                ? 'RECALIBRATE LEVEL 1'
                : 'NEXT LAB TEST'
              : 'TRY AGAIN'
          }
          onPress={won ? onNext : onRestart}
          primary
        />
        {won && <LabButton label="REPLAY TEST" onPress={onRestart} />}
      </View>
    </View>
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
  const requestedLevel = Number(
    process.env.EXPO_PUBLIC_ARCADE_CAPTURE_LEVEL ?? '1',
  );
  if (!Number.isInteger(requestedLevel)) return 0;
  return Math.max(0, Math.min(ARCADE_LEVELS.length - 1, requestedLevel - 1));
}

function getCaptureCombo() {
  if (CAPTURE_SCENE === 'combo2') return 2;
  if (CAPTURE_SCENE === 'combo4') return 4;
  return 0;
}

function getCaptureStatus(): GameStatus | null {
  if (CAPTURE_SCENE === 'victory') return 'won';
  if (CAPTURE_SCENE === 'failure') return 'lost';
  return null;
}

function getCaptureAssistant(): AssistantMoment | null {
  if (CAPTURE_SCENE === 'combo4') {
    return { message: 'REACTOR OVERLOAD!', mood: 'cheer' };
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
    minHeight: 74,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingHorizontal: 9,
    paddingVertical: 8,
    borderRadius: 18,
    borderWidth: 4,
    borderColor: arcadeColors.cream,
    backgroundColor: arcadeColors.ink,
  },
  goalModule: {
    minWidth: 116,
    height: 54,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 7,
    paddingHorizontal: 9,
    borderRadius: 13,
    backgroundColor: '#26485A',
    borderWidth: 2,
    borderColor: '#4D7888',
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
    minWidth: 85,
    height: 54,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 7,
    borderRadius: 13,
    backgroundColor: '#26485A',
    borderWidth: 2,
    borderColor: '#4D7888',
  },
  movesValue: {
    color: arcadeColors.sun,
    fontSize: 29,
    lineHeight: 34,
    fontWeight: '900',
  },
  pauseButton: {
    width: 54,
    height: 54,
    marginLeft: 'auto',
    paddingBottom: 5,
    borderRadius: 15,
    backgroundColor: arcadeColors.labOrangeDark,
  },
  pauseInset: {
    flex: 1,
    flexDirection: 'row',
    gap: 6,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 14,
    backgroundColor: arcadeColors.labOrange,
    borderWidth: 3,
    borderColor: '#FFB768',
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
  floorCaption: {
    minWidth: 218,
    height: 28,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 9,
    paddingHorizontal: 14,
    borderRadius: 8,
    borderWidth: 3,
    borderColor: arcadeColors.cream,
    backgroundColor: arcadeColors.ink,
  },
  floorCaptionText: {
    color: arcadeColors.cream,
    fontSize: 10,
    lineHeight: 13,
    fontWeight: '900',
    letterSpacing: 1,
  },
  floorLight: {
    width: 7,
    height: 7,
    borderRadius: 4,
    backgroundColor: arcadeColors.success,
  },
  floorLightRight: {
    backgroundColor: arcadeColors.sun,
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
    maxWidth: 370,
    alignItems: 'center',
    gap: launchLabSpacing.sm,
    paddingHorizontal: 22,
    paddingTop: 28,
    paddingBottom: 22,
    borderRadius: 25,
    borderWidth: 6,
    borderColor: arcadeColors.cream,
    backgroundColor: arcadeColors.labOrange,
  },
  introSeal: {
    position: 'absolute',
    top: -30,
    right: 18,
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
    fontSize: 30,
    lineHeight: 34,
    fontWeight: '900',
    textAlign: 'center',
    letterSpacing: 0.4,
    textShadowColor: arcadeColors.labOrangeDark,
    textShadowOffset: { width: 0, height: 3 },
    textShadowRadius: 0,
  },
  introRobot: {
    height: 105,
    justifyContent: 'flex-end',
  },
  missionPlate: {
    width: '100%',
    minHeight: 58,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
    paddingHorizontal: 14,
    borderRadius: 14,
    borderWidth: 3,
    borderColor: '#4E7180',
    backgroundColor: arcadeColors.ink,
  },
  missionText: {
    flex: 1,
    color: arcadeColors.cream,
    fontSize: 15,
    lineHeight: 19,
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
  winPanel: {
    backgroundColor: '#3EA36B',
  },
  failurePanel: {
    backgroundColor: arcadeColors.labOrangeDark,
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
  resultMeter: {
    width: '100%',
    height: 16,
    marginBottom: 5,
    padding: 3,
    borderRadius: 8,
    backgroundColor: arcadeColors.ink,
  },
  resultMeterFill: {
    height: '100%',
    borderRadius: 5,
    backgroundColor: arcadeColors.sun,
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
