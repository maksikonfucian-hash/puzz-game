import { LinearGradient } from 'expo-linear-gradient';
import React, {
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

import {
  ProductionIcon,
  type ProductionIconName,
  SuccessBadge,
} from '../art/ProductionArt';
import { WorldBackdrop } from '../art/WorldBackdrop';
import {
  createGameState,
  tryMove,
  type GameState,
  type LevelData,
  type Person,
} from '../../game/engine';
import {
  canBeginMove,
  committedMovesAfterOutcome,
  getHintCandidateIds,
  isCurrentMoveCompletion,
} from '../../game/session';
import {
  playFeedback,
  stopFeedback,
} from '../../services/feedback';
import {
  colors,
  durations,
  layout,
  opacity,
  radii,
  shadows,
  spacing,
  touchTargets,
  typography,
} from '../../theme/gameTheme';
import { chapterForLevel } from '../../theme/chapterTheme';
import type { RotationTransition } from './AgentToken';
import {
  GameBoard,
  type ActiveMove,
  type BlockedFeedback,
} from './GameBoard';

type TutorialKind = 'tap' | 'blocked' | 'panic';

type GameScreenProps = {
  level: LevelData;
  savedBestMoves?: number;
  tutorialSeen: Record<string, boolean>;
  onTutorialSeen: (kind: TutorialKind) => void;
  onLevelComplete: (levelNumber: number, moves: number) => void;
  onHome: () => void;
  onNext: (levelNumber: number) => void;
  hasNext: boolean;
  reducedMotion: boolean;
};

export function GameScreen({
  level,
  savedBestMoves,
  tutorialSeen,
  onTutorialSeen,
  onLevelComplete,
  onHome,
  onNext,
  hasNext,
  reducedMotion,
}: GameScreenProps) {
  const { width, height } = useWindowDimensions();
  const [game, setGame] = useState<GameState>(() => createGameState(level));
  const [moves, setMoves] = useState(0);
  const [activeMove, setActiveMove] = useState<ActiveMove | null>(null);
  const [blockedFeedback, setBlockedFeedback] = useState<BlockedFeedback | null>(null);
  const [hintAgentId, setHintAgentId] = useState<string | null>(null);
  const [rotationTransitions, setRotationTransitions] = useState<
    Record<string, RotationTransition>
  >({});
  const [tutorial, setTutorial] = useState<TutorialKind | null>(() =>
    initialTutorial(level.level, tutorialSeen),
  );
  const [winMoveCount, setWinMoveCount] = useState<number | null>(null);
  const gameSessionRef = useRef(1);
  const activeMoveRef = useRef<ActiveMove | null>(null);
  const timerRef = useRef<Set<ReturnType<typeof setTimeout>>>(new Set());
  const feedbackSequenceRef = useRef(0);
  const hintCursorRef = useRef(0);
  const mountedRef = useRef(true);

  const clearTimers = useCallback(() => {
    for (const timer of timerRef.current) clearTimeout(timer);
    timerRef.current.clear();
  }, []);

  const clearTransientState = useCallback(() => {
    activeMoveRef.current = null;
    setActiveMove(null);
    setBlockedFeedback(null);
    setHintAgentId(null);
    setRotationTransitions({});
    setWinMoveCount(null);
  }, []);

  const invalidateSession = useCallback(
    (clearState = true) => {
      gameSessionRef.current += 1;
      clearTimers();
      if (clearState && mountedRef.current) clearTransientState();
      return gameSessionRef.current;
    },
    [clearTimers, clearTransientState],
  );

  const scheduleGuarded = useCallback(
    (sessionId: number, delay: number, callback: () => void) => {
      const timer = setTimeout(() => {
        timerRef.current.delete(timer);
        if (!mountedRef.current || gameSessionRef.current !== sessionId) return;
        callback();
      }, delay);
      timerRef.current.add(timer);
      return timer;
    },
    [],
  );

  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
      gameSessionRef.current += 1;
      clearTimers();
      activeMoveRef.current = null;
      stopFeedback();
    };
  }, [clearTimers]);

  useEffect(() => {
    hintCursorRef.current = 0;
    setHintAgentId(null);
  }, [game]);

  const hintCandidates = useMemo(
    () =>
      getHintCandidateIds(game)
        .map((id) => game.people.find((person) => person.id === id))
        .filter((person): person is Person => person !== undefined),
    [game],
  );

  const finishTutorial = useCallback(
    (kind: TutorialKind) => {
      if (tutorialSeen[kind]) {
        setTutorial(null);
        return;
      }
      const sessionId = gameSessionRef.current;
      if (gameSessionRef.current !== sessionId) return;
      setTutorial(null);
      onTutorialSeen(kind);
    },
    [onTutorialSeen, tutorialSeen],
  );

  const handlePersonPress = useCallback(
    (person: Person) => {
      if (
        !canBeginMove(
          activeMoveRef.current !== null,
          winMoveCount !== null,
        )
      ) {
        return;
      }
      const sessionId = gameSessionRef.current;
      playFeedback('token');
      const outcome = tryMove(game, person.id);
      if (!outcome) return;

      if (outcome.kind === 'blocked') {
        playFeedback('blocked');
        feedbackSequenceRef.current += 1;
        const feedback: BlockedFeedback = {
          agentId: person.id,
          blockedCell: outcome.blockedCell,
          blocker: outcome.blocker,
          blockerId: outcome.blockerId,
          sequence: feedbackSequenceRef.current,
        };
        setBlockedFeedback(feedback);
        if (level.level === 3 && !tutorialSeen.blocked) setTutorial('blocked');
        scheduleGuarded(sessionId, 900, () => setBlockedFeedback(null));
        return;
      }

      const pending: ActiveMove = {
        person,
        outcome,
        committedMoveCount: committedMovesAfterOutcome(moves, outcome),
        sessionId,
      };
      activeMoveRef.current = pending;
      playFeedback('launch');
      setBlockedFeedback(null);
      setHintAgentId(null);
      setActiveMove(pending);
    },
    [game, level.level, moves, scheduleGuarded, tutorialSeen.blocked, winMoveCount],
  );

  const handleLaunchComplete = useCallback(
    (personId: string, sessionId: number) => {
      const pending = activeMoveRef.current;
      if (
        !isCurrentMoveCompletion(
          pending,
          personId,
          sessionId,
          gameSessionRef.current,
        )
      ) {
        return;
      }

      const transitionEntries: [string, RotationTransition][] = [];
      pending.outcome.rotatedPersonIds.forEach((rotatedId, staggerIndex) => {
        const before = game.people.find((person) => person.id === rotatedId);
        const after = pending.outcome.state.people.find(
          (person) => person.id === rotatedId,
        );
        if (!before || !after) return;
        transitionEntries.push([
          rotatedId,
          {
            fromDirection: before.direction,
            toDirection: after.direction,
            staggerIndex,
            sessionId,
          },
        ]);
      });
      const transitions = Object.fromEntries(transitionEntries);
      const committedMoveCount = pending.committedMoveCount;
      const won = pending.outcome.state.people.length === 0;

      activeMoveRef.current = null;
      playFeedback('exit');
      setGame(pending.outcome.state);
      setMoves(committedMoveCount);
      setActiveMove(null);
      setRotationTransitions(transitions);
      if (transitionEntries.length > 0) playFeedback('rotation');

      if (level.level === 1 && tutorial === 'tap') finishTutorial('tap');
      if (level.level === 7 && transitionEntries.length > 0 && tutorial === 'panic') {
        finishTutorial('panic');
      }

      if (won) {
        onLevelComplete(level.level, committedMoveCount);
        const rotationWindow =
          transitionEntries.length > 0
            ? durations.rotation +
              (transitionEntries.length - 1) * durations.rotationStagger
            : 0;
        scheduleGuarded(
          sessionId,
          rotationWindow + durations.winDelay,
          () => {
            playFeedback('win');
            setWinMoveCount(committedMoveCount);
          },
        );
      }
    },
    [
      finishTutorial,
      game.people,
      level.level,
      onLevelComplete,
      scheduleGuarded,
      tutorial,
    ],
  );

  const handleRotationComplete = useCallback((personId: string, sessionId: number) => {
    if (gameSessionRef.current !== sessionId) return;
    setRotationTransitions((current) => {
      if (!current[personId]) return current;
      const next = { ...current };
      delete next[personId];
      return next;
    });
  }, []);

  const handleHint = useCallback(() => {
    if (activeMoveRef.current || winMoveCount !== null || hintCandidates.length === 0) {
      return;
    }
    const sessionId = gameSessionRef.current;
    const selected = hintCandidates[hintCursorRef.current % hintCandidates.length];
    hintCursorRef.current = (hintCursorRef.current + 1) % hintCandidates.length;
    setHintAgentId(selected.id);
    playFeedback('hint');
    scheduleGuarded(sessionId, durations.hint, () => setHintAgentId(null));
  }, [hintCandidates, scheduleGuarded, winMoveCount]);

  const handleRestart = useCallback(() => {
    stopFeedback();
    invalidateSession();
    playFeedback('button');
    setGame(createGameState(level));
    setMoves(0);
    hintCursorRef.current = 0;
    setTutorial(initialTutorial(level.level, tutorialSeen));
  }, [invalidateSession, level, tutorialSeen]);

  const handleHome = useCallback(() => {
    stopFeedback();
    invalidateSession();
    playFeedback('button');
    onHome();
  }, [invalidateSession, onHome]);

  const handleNext = useCallback(() => {
    stopFeedback();
    invalidateSession();
    playFeedback('button');
    onNext(level.level + 1);
  }, [invalidateSession, level.level, onNext]);

  const maxBoardWidth = Math.max(280, width * layout.boardWidthRatio);
  const maxBoardHeight = Math.max(240, height - 198);
  const tutorialAgentId =
    tutorial === 'tap'
      ? hintCandidates[0]?.id ?? null
      : tutorial === 'panic'
        ? game.people.find((person) => person.id === 'person-1')?.id ?? null
        : null;
  const bestMoves =
    winMoveCount === null
      ? savedBestMoves
      : Math.min(savedBestMoves ?? winMoveCount, winMoveCount);

  const showsObjective = level.level <= 3 || tutorial !== null;
  const chapter = chapterForLevel(level.level);

  return (
    <LinearGradient
      colors={[chapter.canvasTop, chapter.canvasBottom]}
      style={styles.screen}
    >
      <WorldBackdrop chapter={chapter} compact />
      <GameHeader
        level={level.level}
        moves={moves}
        onHome={handleHome}
        onRestart={handleRestart}
      />
      <View style={styles.contextRow}>
        <View
          style={[
            styles.contextDot,
            { backgroundColor: chapter.accent },
          ]}
        />
        <Text
          style={[
            styles.objective,
            !showsObjective && { color: chapter.accent },
          ]}
          numberOfLines={1}
        >
          {showsObjective
            ? 'Tap a clear arrow'
            : `${chapter.title} · ${chapter.tagline}`}
        </Text>
      </View>

      <View style={styles.boardArea}>
        <GameBoard
          game={game}
          maxWidth={maxBoardWidth}
          maxHeight={maxBoardHeight}
          activeMove={activeMove}
          blockedFeedback={blockedFeedback}
          hintAgentId={hintAgentId}
          tutorialAgentId={tutorialAgentId}
          rotationTransitions={rotationTransitions}
          inputLocked={activeMove !== null || winMoveCount !== null}
          reducedMotion={reducedMotion}
          onPersonPress={handlePersonPress}
          onLaunchComplete={handleLaunchComplete}
          onRotationComplete={handleRotationComplete}
        />
        {blockedFeedback && (
          <View style={styles.feedbackPill}>
            <View style={styles.feedbackDot} />
            <Text style={styles.feedbackText} numberOfLines={1}>
              {blockedMessage(blockedFeedback.blocker)}
            </Text>
          </View>
        )}
      </View>

      <View style={styles.controls}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Hint"
          accessibilityHint="Highlights one agent with a clear path"
          disabled={
            activeMove !== null || winMoveCount !== null || hintCandidates.length === 0
          }
          onPress={handleHint}
          style={({ pressed }) => [
            styles.hintButton,
            pressed && styles.buttonPressed,
            (activeMove !== null ||
              winMoveCount !== null ||
              hintCandidates.length === 0) &&
              styles.buttonDisabled,
          ]}
        >
          <ProductionIcon name="hint" size={21} color={colors.primary} />
          <Text style={styles.hintButtonText}>Hint</Text>
        </Pressable>
        {hintAgentId !== null && (
          <Text style={styles.controlCaption} numberOfLines={1}>
            Clear path highlighted
          </Text>
        )}
      </View>

      {tutorial && (
        <TutorialCard
          kind={tutorial}
          onDismiss={() => {
            playFeedback('button');
            finishTutorial(tutorial);
          }}
        />
      )}

      {winMoveCount !== null && (
        <WinOverlay
          moves={winMoveCount}
          perfectMoves={level.perfectMoves}
          bestMoves={bestMoves ?? winMoveCount}
          hasNext={hasNext}
          reducedMotion={reducedMotion}
          onNext={handleNext}
          onHome={handleHome}
        />
      )}
    </LinearGradient>
  );
}

function GameHeader({
  level,
  moves,
  onHome,
  onRestart,
}: {
  level: number;
  moves: number;
  onHome: () => void;
  onRestart: () => void;
}) {
  return (
    <View style={styles.header}>
      <IconButton
        icon="home"
        label="Home"
        onPress={onHome}
      />
      <Text style={styles.levelTitle} numberOfLines={1}>
        Level {level}
      </Text>
      <View style={styles.headerActions}>
        <View accessibilityLabel={`${moves} moves`} style={styles.movesPill}>
          <Text style={styles.movesValue}>{moves}</Text>
          <Text style={styles.movesLabel}>moves</Text>
        </View>
        <IconButton
          icon="restart"
          label="Restart level"
          onPress={onRestart}
        />
      </View>
    </View>
  );
}

function IconButton({
  icon,
  label,
  onPress,
}: {
  icon: ProductionIconName;
  label: string;
  onPress: () => void;
}) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      onPress={onPress}
      style={({ pressed }) => [
        styles.iconButton,
        pressed && styles.buttonPressed,
      ]}
    >
      <ProductionIcon name={icon} size={23} color={colors.ink} />
    </Pressable>
  );
}

function TutorialCard({
  kind,
  onDismiss,
}: {
  kind: TutorialKind;
  onDismiss: () => void;
}) {
  const copy: Record<TutorialKind, string> = {
    tap: 'Tap the glowing agent.',
    blocked: 'The path must be clear.',
    panic: 'A passing agent can turn a nearby arrow.',
  };
  return (
    <View style={[styles.tutorialCard, shadows.soft]}>
      <ProductionIcon name="hint" size={19} color={colors.primary} />
      <Text style={styles.tutorialText} numberOfLines={2}>
        {copy[kind]}
      </Text>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel="Close tutorial"
        onPress={onDismiss}
        style={styles.tutorialClose}
      >
        <ProductionIcon name="close" size={21} color={colors.inkMuted} />
      </Pressable>
    </View>
  );
}

function WinOverlay({
  moves,
  perfectMoves,
  bestMoves,
  hasNext,
  reducedMotion,
  onNext,
  onHome,
}: {
  moves: number;
  perfectMoves: number;
  bestMoves: number;
  hasNext: boolean;
  reducedMotion: boolean;
  onNext: () => void;
  onHome: () => void;
}) {
  return (
    <Modal
      animationType={reducedMotion ? 'none' : 'fade'}
      onRequestClose={onHome}
      statusBarTranslucent
      transparent
      visible
    >
      <View style={styles.winOverlay}>
        <View style={[styles.winCard, shadows.raised]}>
        <View style={styles.particles}>
          {Array.from({ length: 6 }, (_, index) => (
            <View
              key={index}
              style={[
                styles.particle,
                particlePositions[index],
                {
                  transform: [{ rotate: `${index * 24 - 54}deg` }],
                  backgroundColor: index % 2 === 0 ? colors.success : colors.primary,
                },
              ]}
            />
          ))}
        </View>
        <View style={styles.successIcon}>
          <SuccessBadge size={68} />
        </View>
        <View style={styles.winHeading}>
          <View>
            <Text style={styles.winEyebrow}>Puzzle solved</Text>
            <Text style={styles.winTitle}>Level clear</Text>
          </View>
          <Text style={styles.perfectSummary}>
            {moves <= perfectMoves ? 'Perfect' : `Target ${perfectMoves}`}
          </Text>
        </View>
        <View style={styles.winStats}>
          <WinStat value={moves} label="Moves" />
          <WinStat value={bestMoves} label="Best" />
          <WinStat value={perfectMoves} label="Perfect" />
        </View>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={hasNext ? 'Next level' : 'Home'}
          onPress={hasNext ? onNext : onHome}
          style={({ pressed }) => [
            styles.primaryButton,
            pressed && styles.primaryButtonPressed,
          ]}
        >
          <Text style={styles.primaryButtonText}>
            {hasNext ? 'Next level' : 'Home'}
          </Text>
          <ProductionIcon
            name={hasNext ? 'next' : 'home'}
            size={21}
            color={colors.arrow}
          />
        </Pressable>
        {hasNext && (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Home"
            onPress={onHome}
            style={({ pressed }) => [
              styles.secondaryButton,
              pressed && styles.buttonPressed,
            ]}
          >
            <Text style={styles.secondaryButtonText}>Home</Text>
          </Pressable>
        )}
        </View>
      </View>
    </Modal>
  );
}

function WinStat({ value, label }: { value: number; label: string }) {
  return (
    <View style={styles.winStat}>
      <Text style={styles.winStatValue}>{value}</Text>
      <Text style={styles.winStatLabel}>{label}</Text>
    </View>
  );
}

function initialTutorial(
  levelNumber: number,
  seen: Record<string, boolean>,
): TutorialKind | null {
  if (levelNumber === 1 && !seen.tap) return 'tap';
  if (levelNumber === 7 && !seen.panic) return 'panic';
  return null;
}

function blockedMessage(blocker: BlockedFeedback['blocker']): string {
  if (blocker === 'person') return 'Another agent blocks the path';
  if (blocker === 'wall') return 'A wall blocks the path';
  return 'A hazard blocks the path';
}

const particlePositions = [
  { top: 22, left: 34 },
  { top: 56, left: 23 },
  { top: 24, right: 42 },
  { top: 66, right: 24 },
  { top: 134, left: 27 },
  { top: 142, right: 31 },
] as const;

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: colors.background,
  },
  header: {
    minHeight: 58,
    paddingHorizontal: spacing.md,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  levelTitle: {
    ...typography.title,
    fontSize: 21,
    color: colors.ink,
    flex: 1,
    textAlign: 'center',
    marginHorizontal: spacing.xs,
  },
  headerActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
  },
  iconButton: {
    width: touchTargets.minimum,
    height: touchTargets.minimum,
    borderRadius: radii.md,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.boardEdge,
  },
  movesPill: {
    minHeight: touchTargets.minimum,
    minWidth: 76,
    paddingHorizontal: spacing.sm,
    borderRadius: radii.pill,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.boardEdge,
    flexDirection: 'row',
    gap: spacing.xxs,
    alignItems: 'center',
    justifyContent: 'center',
  },
  movesValue: {
    ...typography.heading,
    color: colors.ink,
  },
  movesLabel: {
    ...typography.caption,
    color: colors.inkMuted,
  },
  contextRow: {
    minHeight: 28,
    paddingHorizontal: spacing.md,
    paddingBottom: spacing.xxs,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.xs,
  },
  contextDot: {
    width: 7,
    height: 7,
    borderRadius: 4,
  },
  objective: {
    ...typography.caption,
    color: colors.inkMuted,
    textAlign: 'center',
  },
  boardArea: {
    flexGrow: 0,
    alignItems: 'center',
    justifyContent: 'flex-start',
    paddingTop: spacing.xxs,
    paddingBottom: spacing.xxs,
  },
  feedbackPill: {
    position: 'absolute',
    bottom: spacing.sm,
    maxWidth: '90%',
    minHeight: 36,
    paddingHorizontal: spacing.sm,
    borderRadius: radii.pill,
    backgroundColor: colors.dangerSoft,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
  },
  feedbackDot: {
    width: 9,
    height: 9,
    borderRadius: 5,
    backgroundColor: colors.danger,
  },
  feedbackText: {
    ...typography.caption,
    color: colors.danger,
    flexShrink: 1,
  },
  controls: {
    minHeight: 58,
    paddingHorizontal: spacing.md,
    paddingTop: spacing.xxs,
    paddingBottom: spacing.xs,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  hintButton: {
    minWidth: 92,
    minHeight: touchTargets.minimum,
    paddingHorizontal: spacing.md,
    borderRadius: radii.pill,
    backgroundColor: colors.primarySoft,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.xs,
  },
  hintButtonText: {
    ...typography.body,
    color: colors.primary,
  },
  controlCaption: {
    ...typography.caption,
    color: colors.inkMuted,
    flex: 1,
    textAlign: 'right',
  },
  tutorialCard: {
    position: 'absolute',
    left: spacing.md,
    right: spacing.md,
    bottom: 66,
    minHeight: 58,
    paddingLeft: spacing.md,
    borderRadius: radii.md,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.boardEdge,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    zIndex: 10,
  },
  tutorialText: {
    ...typography.body,
    color: colors.ink,
    flex: 1,
  },
  tutorialClose: {
    width: touchTargets.minimum,
    height: touchTargets.minimum,
    alignItems: 'center',
    justifyContent: 'center',
  },
  buttonPressed: {
    opacity: opacity.pressed,
    transform: [{ scale: 0.97 }],
  },
  buttonDisabled: {
    opacity: opacity.disabled,
  },
  winOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: colors.overlay,
    justifyContent: 'flex-end',
    zIndex: 20,
  },
  winCard: {
    width: '100%',
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.lg,
    paddingBottom: spacing.lg,
    borderTopLeftRadius: 28,
    borderTopRightRadius: 28,
    backgroundColor: colors.surface,
    overflow: 'visible',
  },
  successIcon: {
    position: 'absolute',
    top: -35,
    alignSelf: 'center',
    width: 70,
    height: 70,
    alignItems: 'center',
    justifyContent: 'center',
  },
  winHeading: {
    marginTop: spacing.sm,
    flexDirection: 'row',
    alignItems: 'flex-end',
    justifyContent: 'space-between',
  },
  winEyebrow: {
    ...typography.label,
    color: colors.success,
    marginBottom: 2,
  },
  winTitle: {
    ...typography.title,
    fontSize: 28,
    lineHeight: 32,
    color: colors.ink,
  },
  perfectSummary: {
    ...typography.body,
    color: colors.success,
    marginBottom: 3,
  },
  winStats: {
    marginVertical: spacing.md,
    flexDirection: 'row',
    gap: spacing.xs,
  },
  winStat: {
    flex: 1,
    minHeight: 64,
    borderRadius: radii.md,
    backgroundColor: colors.surfaceMuted,
    alignItems: 'center',
    justifyContent: 'center',
  },
  winStatValue: {
    ...typography.title,
    color: colors.ink,
  },
  winStatLabel: {
    ...typography.label,
    color: colors.inkMuted,
    fontSize: 10,
    lineHeight: 13,
    marginTop: 2,
  },
  primaryButton: {
    width: '100%',
    minHeight: touchTargets.comfortable,
    paddingHorizontal: spacing.lg,
    borderRadius: radii.md,
    backgroundColor: colors.primary,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.xs,
  },
  primaryButtonPressed: {
    backgroundColor: colors.primaryPressed,
    transform: [{ scale: 0.98 }],
  },
  primaryButtonText: {
    ...typography.button,
    color: colors.arrow,
  },
  secondaryButton: {
    minHeight: touchTargets.minimum,
    marginTop: spacing.xs,
    paddingHorizontal: spacing.lg,
    alignItems: 'center',
    justifyContent: 'center',
  },
  secondaryButtonText: {
    ...typography.body,
    color: colors.inkMuted,
  },
  particles: {
    ...StyleSheet.absoluteFillObject,
    overflow: 'visible',
  },
  particle: {
    position: 'absolute',
    width: 7,
    height: 18,
    borderRadius: radii.pill,
    opacity: 0.55,
  },
});
