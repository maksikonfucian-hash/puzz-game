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
import { ARCADE_LEVELS } from './levels';
import { arcadeColors } from './theme';
import type {
  ArcadeBlock,
  ArcadeGameState,
  ArcadeLevel,
  MatchStep,
  MoveResolution,
} from './types';

const LAUNCH_DURATION = 315;
const GRAVITY_DURATION = 245;
const MATCH_DURATION = 285;
const INITIAL_LEVEL_INDEX = getInitialLevelIndex();

export default function ArcadeSliceApp() {
  const { width, height } = useWindowDimensions();
  const [levelIndex, setLevelIndex] = useState(INITIAL_LEVEL_INDEX);
  const level = ARCADE_LEVELS[levelIndex];
  const [game, setGame] = useState(() => createGameState(level));
  const [visualBlocks, setVisualBlocks] = useState(game.blocks);
  const [commands, setCommands] = useState<Record<string, BlockCommand>>({});
  const [bursts, setBursts] = useState<readonly Burst[]>([]);
  const [combo, setCombo] = useState(0);
  const [paused, setPaused] = useState(false);
  const [locked, setLocked] = useState(false);
  const [epoch, setEpoch] = useState(0);
  const sequence = useRef(0);
  const run = useRef(0);
  const mounted = useRef(true);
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

  const cellSize = useMemo(() => {
    const byWidth = Math.floor((width - 24) / 7);
    const byHeight = Math.floor((height - 190) / 9);
    return Math.max(36, Math.min(byWidth, byHeight, 56));
  }, [height, width]);

  useEffect(() => {
    mounted.current = true;
    void preloadArcadeFeedback();
    return () => {
      mounted.current = false;
      run.current += 1;
      disposeArcadeFeedback();
    };
  }, []);

  const resetLevel = useCallback((nextLevel: ArcadeLevel, nextIndex: number) => {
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
    setEpoch((current) => current + 1);
  }, []);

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
      await wait(MATCH_DURATION);
      if (!isActive(activeRun)) return;
      setVisualBlocks(step.blocks);
      await wait(55);
      if (isActive(activeRun)) setBursts([]);
    },
    [isActive],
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
      await wait(LAUNCH_DURATION);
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
          await wait(GRAVITY_DURATION);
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
    [animateMatch, cellSize, isActive],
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
        setCommands((current) => ({
          ...current,
          [resolution.block.id]: {
            sequence: nextSequence,
            kind: 'blocked',
            direction: resolution.block.direction,
          },
        }));
        playArcadeFeedback('blocked');
        return;
      }
      void animateResolutionRef.current(resolution);
    },
    [],
  );

  function nextLevel() {
    const nextIndex = levelIndex === ARCADE_LEVELS.length - 1 ? 0 : levelIndex + 1;
    resetLevel(ARCADE_LEVELS[nextIndex], nextIndex);
  }

  return (
    <SafeAreaView style={styles.safeArea}>
      <StatusBar style="light" />
      <View style={styles.screen}>
        <Hud
          level={level}
          game={game}
          onPause={() => {
            if (!locked) setPaused(true);
          }}
        />
        <Profiler
          id="arcade-board"
          onRender={(_id, _phase, duration) => {
            profile.current.commits += 1;
            profile.current.totalDuration += duration;
          }}
        >
          <ArcadeBoard
            epoch={epoch}
            blocks={visualBlocks}
            cellSize={cellSize}
            commands={commands}
            bursts={bursts}
            disabled={locked || paused || game.status !== 'playing'}
            onBlockPress={handleBlockPress}
          />
        </Profiler>
        <View style={styles.levelStrip}>
          <Text style={styles.levelNumber}>
            LEVEL {String(level.id).padStart(2, '0')}
          </Text>
          <Text style={styles.levelName}>{level.name.toUpperCase()}</Text>
        </View>
        {combo > 0 && <ComboCallout combo={combo} />}
      </View>
      <PauseOverlay
        visible={paused}
        onResume={() => setPaused(false)}
        onRestart={() => resetLevel(level, levelIndex)}
      />
      {game.status !== 'playing' && (
        <ResultOverlay
          status={game.status}
          level={level}
          game={game}
          onRestart={() => resetLevel(level, levelIndex)}
          onNext={nextLevel}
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
      <View style={styles.hudStat}>
        <Text style={styles.hudLabel}>LAUNCH</Text>
        <Text style={styles.hudValue}>
          {game.goalProgress}/{level.goal.target}
        </Text>
      </View>
      <View style={styles.hudDivider} />
      <View style={styles.hudStat}>
        <Text style={styles.hudLabel}>MOVES</Text>
        <Text style={styles.hudValue}>{game.movesRemaining}</Text>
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
        <View style={styles.pauseBar} />
        <View style={styles.pauseBar} />
      </Pressable>
    </View>
  );
}

function ComboCallout({ combo }: Readonly<{ combo: number }>) {
  const scale = useSharedValue(0.7);
  const opacity = useSharedValue(0);

  useEffect(() => {
    opacity.value = withSequence(
      withTiming(1, { duration: 80 }),
      withTiming(1, { duration: 260 }),
      withTiming(0, { duration: 180 }),
    );
    scale.value = withSequence(
      withSpring(1.18 + Math.min(combo, 4) * 0.04, {
        damping: 8,
        stiffness: 320,
      }),
      withTiming(1, { duration: 180, easing: Easing.out(Easing.cubic) }),
    );
  }, [combo, opacity, scale]);

  const animatedStyle = useAnimatedStyle(() => ({
    opacity: opacity.value,
    transform: [{ scale: scale.value }, { rotate: '-3deg' }],
  }));

  return (
    <Animated.View pointerEvents="none" style={[styles.combo, animatedStyle]}>
      <Text style={styles.comboText}>
        {combo > 1 ? `COMBO ×${combo}` : 'MATCH!'}
      </Text>
    </Animated.View>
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
          <Text accessibilityRole="header" style={styles.modalTitle}>
            PAUSED
          </Text>
          <ArcadeButton label="RESUME" onPress={onResume} primary />
          <ArcadeButton label="RESTART LEVEL" onPress={onRestart} />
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
  status: 'won' | 'lost';
  level: ArcadeLevel;
  game: ArcadeGameState;
  onRestart: () => void;
  onNext: () => void;
}>) {
  return (
    <View style={styles.modalBackdrop}>
      <View style={styles.modalPanel}>
        <Text accessibilityRole="header" style={styles.modalTitle}>
          {status === 'won' ? 'LEVEL CRUSHED!' : 'OUT OF MOVES'}
        </Text>
        <Text style={styles.resultScore}>
          {game.removed} BLOCKS ·{' '}
          {game.combo > 0 ? `LAST COMBO ×${game.combo}` : 'NO COMBO'}
        </Text>
        <ArcadeButton
          label={
            status === 'won'
              ? level.id === ARCADE_LEVELS.length
                ? 'PLAY LEVEL 1'
                : 'NEXT LEVEL'
              : 'TRY AGAIN'
          }
          onPress={status === 'won' ? onNext : onRestart}
          primary
        />
        {status === 'won' && (
          <ArcadeButton label="REPLAY" onPress={onRestart} />
        )}
      </View>
    </View>
  );
}

function ArcadeButton({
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
        styles.arcadeButton,
        primary && styles.arcadeButtonPrimary,
        pressed && styles.controlPressed,
      ]}
    >
      <Text
        style={[
          styles.arcadeButtonText,
          primary && styles.arcadeButtonTextPrimary,
        ]}
      >
        {label}
      </Text>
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
      (blocks.reduce((sum, block) => sum + block.row, 0) / blocks.length + 0.5) *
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

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: arcadeColors.ink,
  },
  screen: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 8,
    paddingTop: 8,
    paddingBottom: 12,
    backgroundColor: arcadeColors.ink,
  },
  hud: {
    width: '100%',
    minHeight: 72,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    borderBottomWidth: 3,
    borderBottomColor: '#243C50',
  },
  hudStat: {
    minWidth: 88,
  },
  hudLabel: {
    color: '#7FA0B8',
    fontSize: 12,
    fontWeight: '900',
    letterSpacing: 1.4,
  },
  hudValue: {
    color: arcadeColors.cream,
    fontSize: 25,
    lineHeight: 30,
    fontWeight: '900',
    letterSpacing: 0.5,
  },
  hudDivider: {
    width: 3,
    height: 36,
    marginHorizontal: 14,
    backgroundColor: '#243C50',
  },
  pauseButton: {
    width: 52,
    height: 52,
    marginLeft: 'auto',
    flexDirection: 'row',
    gap: 6,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#20384C',
    borderWidth: 2,
    borderColor: '#385972',
    borderRadius: 8,
  },
  pauseBar: {
    width: 6,
    height: 22,
    backgroundColor: arcadeColors.cream,
    borderRadius: 2,
  },
  controlPressed: {
    opacity: 0.72,
    transform: [{ translateY: 2 }],
  },
  levelStrip: {
    width: '100%',
    minHeight: 46,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 10,
  },
  levelNumber: {
    color: arcadeColors.sun,
    fontSize: 13,
    fontWeight: '900',
    letterSpacing: 1.1,
  },
  levelName: {
    color: '#7FA0B8',
    fontSize: 12,
    fontWeight: '800',
    letterSpacing: 0.7,
  },
  combo: {
    position: 'absolute',
    top: '42%',
    paddingHorizontal: 17,
    paddingVertical: 8,
    backgroundColor: arcadeColors.sun,
    borderWidth: 4,
    borderColor: arcadeColors.cream,
    zIndex: 50,
  },
  comboText: {
    color: '#4B2D00',
    fontSize: 25,
    fontWeight: '900',
    letterSpacing: 0.8,
  },
  modalBackdrop: {
    ...StyleSheet.absoluteFillObject,
    zIndex: 100,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 24,
    backgroundColor: arcadeColors.overlay,
  },
  modalPanel: {
    width: '100%',
    maxWidth: 360,
    padding: 24,
    gap: 14,
    backgroundColor: '#102538',
    borderWidth: 4,
    borderColor: '#34556D',
  },
  modalTitle: {
    marginBottom: 8,
    color: arcadeColors.cream,
    fontSize: 29,
    fontWeight: '900',
    textAlign: 'center',
    letterSpacing: 0.8,
  },
  resultScore: {
    marginBottom: 8,
    color: '#9EB8CA',
    fontSize: 13,
    fontWeight: '800',
    textAlign: 'center',
    letterSpacing: 0.6,
  },
  arcadeButton: {
    minHeight: 54,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#1E3A50',
    borderWidth: 3,
    borderColor: '#41647C',
  },
  arcadeButtonPrimary: {
    backgroundColor: arcadeColors.sun,
    borderColor: '#FFE58D',
    borderBottomColor: arcadeColors.sunDark,
    borderBottomWidth: 7,
  },
  arcadeButtonText: {
    color: arcadeColors.cream,
    fontSize: 16,
    fontWeight: '900',
    letterSpacing: 0.8,
  },
  arcadeButtonTextPrimary: {
    color: '#4B2D00',
  },
});
