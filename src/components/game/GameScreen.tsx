import { Ionicons } from '@expo/vector-icons';
import React, {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import {
  Animated,
  Pressable,
  StyleSheet,
  Text,
  useWindowDimensions,
  View,
} from 'react-native';

import {
  createGameState,
  tryMove,
  type Direction,
  type GameState,
  type LevelData,
  type Person,
} from '../../game/engine';
import {
  colors,
  durations,
  opacity,
  radii,
  shadows,
  spacing,
  springs,
  touchTargets,
  typography,
} from '../../theme/gameTheme';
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
};

export function GameScreen({
  level,
  savedBestMoves,
  tutorialSeen,
  onTutorialSeen,
  onLevelComplete,
  onHome,
  onNext,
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
    };
  }, [clearTimers]);

  useEffect(() => {
    hintCursorRef.current = 0;
    setHintAgentId(null);
  }, [game]);

  const hintCandidates = useMemo(
    () =>
      [...game.people]
        .sort((left, right) => left.id.localeCompare(right.id))
        .filter((person) => tryMove(game, person.id)?.kind === 'success'),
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
      if (activeMoveRef.current || winMoveCount !== null) return;
      const sessionId = gameSessionRef.current;
      const outcome = tryMove(game, person.id);
      if (!outcome) return;

      if (outcome.kind === 'blocked') {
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
        committedMoveCount: moves + 1,
        sessionId,
      };
      activeMoveRef.current = pending;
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
        !pending ||
        pending.person.id !== personId ||
        pending.sessionId !== sessionId ||
        gameSessionRef.current !== sessionId
      ) {
        return;
      }

      const transitionEntries: Array<[string, RotationTransition]> = [];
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
      setGame(pending.outcome.state);
      setMoves(committedMoveCount);
      setActiveMove(null);
      setRotationTransitions(transitions);

      if (level.level === 1 && tutorial === 'tap') finishTutorial('tap');
      if (level.level === 4 && transitionEntries.length > 0 && tutorial === 'panic') {
        finishTutorial('panic');
      }

      if (won) {
        onLevelComplete(level.level, committedMoveCount);
        const rotationWindow =
          transitionEntries.length > 0
            ? durations.rotation + (transitionEntries.length - 1) * 40
            : 0;
        scheduleGuarded(
          sessionId,
          rotationWindow + durations.winDelay,
          () => setWinMoveCount(committedMoveCount),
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
    scheduleGuarded(sessionId, durations.hint, () => setHintAgentId(null));
  }, [hintCandidates, scheduleGuarded, winMoveCount]);

  const handleRestart = useCallback(() => {
    invalidateSession();
    setGame(createGameState(level));
    setMoves(0);
    hintCursorRef.current = 0;
    setTutorial(initialTutorial(level.level, tutorialSeen));
  }, [invalidateSession, level, tutorialSeen]);

  const handleHome = useCallback(() => {
    invalidateSession();
    onHome();
  }, [invalidateSession, onHome]);

  const handleNext = useCallback(() => {
    invalidateSession();
    onNext(level.level + 1);
  }, [invalidateSession, level.level, onNext]);

  const maxBoardWidth = Math.max(280, width - spacing.xl);
  const maxBoardHeight = Math.max(260, height - 248);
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

  return (
    <View style={styles.screen}>
      <GameHeader
        level={level.level}
        moves={moves}
        onHome={handleHome}
        onRestart={handleRestart}
      />
      <Text style={styles.objective} numberOfLines={1}>
        Evacuate everyone
      </Text>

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
          onPersonPress={handlePersonPress}
          onLaunchComplete={handleLaunchComplete}
          onRotationComplete={handleRotationComplete}
        />
        {blockedFeedback && (
          <View style={styles.feedbackPill}>
            <Ionicons name="alert-circle" size={18} color={colors.danger} />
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
          <Ionicons name="bulb-outline" size={21} color={colors.primary} />
          <Text style={styles.hintButtonText}>Hint</Text>
        </Pressable>
        <Text style={styles.controlCaption} numberOfLines={1}>
          Follow each arrow to a clear edge
        </Text>
      </View>

      {tutorial && (
        <TutorialCard
          kind={tutorial}
          onDismiss={() => finishTutorial(tutorial)}
        />
      )}

      {winMoveCount !== null && (
        <WinOverlay
          moves={winMoveCount}
          perfectMoves={level.perfectMoves}
          bestMoves={bestMoves ?? winMoveCount}
          hasNext={level.level < 10}
          onNext={handleNext}
          onHome={handleHome}
        />
      )}
    </View>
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
        icon="home-outline"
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
          icon="refresh"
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
  icon: React.ComponentProps<typeof Ionicons>['name'];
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
      <Ionicons name={icon} size={23} color={colors.textPrimary} />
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
      <Ionicons name="sparkles" size={19} color={colors.primary} />
      <Text style={styles.tutorialText} numberOfLines={2}>
        {copy[kind]}
      </Text>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel="Close tutorial"
        onPress={onDismiss}
        style={styles.tutorialClose}
      >
        <Ionicons name="close" size={21} color={colors.textSecondary} />
      </Pressable>
    </View>
  );
}

function WinOverlay({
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
  const entrance = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    const animation = Animated.spring(entrance, {
      toValue: 1,
      ...springs.overlay,
      useNativeDriver: true,
    });
    animation.start();
    return () => {
      animation.stop();
      entrance.stopAnimation();
    };
  }, [entrance]);

  return (
    <View style={styles.winOverlay}>
      <Animated.View
        style={[
          styles.winCard,
          shadows.raised,
          {
            opacity: entrance,
            transform: [
              {
                scale: entrance.interpolate({
                  inputRange: [0, 1],
                  outputRange: [0.9, 1],
                }),
              },
            ],
          },
        ]}
      >
        <View style={styles.particles}>
          {Array.from({ length: 6 }, (_, index) => (
            <View
              key={index}
              style={[
                styles.particle,
                {
                  transform: [{ rotate: `${index * 30}deg` }],
                  backgroundColor: index % 2 === 0 ? colors.success : colors.primary,
                },
              ]}
            />
          ))}
        </View>
        <View style={styles.successIcon}>
          <Ionicons name="checkmark" size={32} color={colors.success} />
        </View>
        <Text style={styles.winTitle}>Level complete</Text>
        <Text style={styles.winSummary}>
          {moves} moves · best {bestMoves}
        </Text>
        <Text style={styles.perfectSummary}>
          {moves <= perfectMoves
            ? 'Perfect route!'
            : `Perfect route: ${perfectMoves} moves`}
        </Text>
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
          <Ionicons
            name={hasNext ? 'arrow-forward' : 'home-outline'}
            size={21}
            color={colors.surface}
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
      </Animated.View>
    </View>
  );
}

function initialTutorial(
  levelNumber: number,
  seen: Record<string, boolean>,
): TutorialKind | null {
  if (levelNumber === 1 && !seen.tap) return 'tap';
  if (levelNumber === 4 && !seen.panic) return 'panic';
  return null;
}

function blockedMessage(blocker: BlockedFeedback['blocker']): string {
  if (blocker === 'person') return 'Another agent blocks the path';
  if (blocker === 'wall') return 'A wall blocks the path';
  return 'A hazard blocks the path';
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: colors.background,
  },
  header: {
    minHeight: 66,
    paddingHorizontal: spacing.md,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  levelTitle: {
    ...typography.heading,
    color: colors.textPrimary,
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
    borderColor: colors.gridLine,
  },
  movesPill: {
    minHeight: touchTargets.minimum,
    minWidth: 68,
    paddingHorizontal: spacing.sm,
    borderRadius: radii.pill,
    backgroundColor: colors.primarySoft,
    flexDirection: 'row',
    gap: spacing.xxs,
    alignItems: 'center',
    justifyContent: 'center',
  },
  movesValue: {
    ...typography.heading,
    color: colors.primary,
  },
  movesLabel: {
    ...typography.caption,
    color: colors.textSecondary,
  },
  objective: {
    ...typography.body,
    color: colors.textSecondary,
    textAlign: 'center',
    maxHeight: 40,
    paddingHorizontal: spacing.md,
    paddingBottom: spacing.xs,
  },
  boardArea: {
    flex: 1,
    minHeight: 280,
    alignItems: 'center',
    justifyContent: 'center',
    paddingBottom: spacing.xs,
  },
  feedbackPill: {
    position: 'absolute',
    bottom: spacing.xxs,
    maxWidth: '90%',
    minHeight: 36,
    paddingHorizontal: spacing.sm,
    borderRadius: radii.pill,
    backgroundColor: colors.dangerSoft,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
  },
  feedbackText: {
    ...typography.caption,
    color: colors.danger,
    flexShrink: 1,
  },
  controls: {
    minHeight: 64,
    paddingHorizontal: spacing.md,
    paddingBottom: spacing.sm,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  hintButton: {
    minWidth: 96,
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
    ...typography.label,
    color: colors.primary,
  },
  controlCaption: {
    ...typography.caption,
    color: colors.textMuted,
    flex: 1,
    textAlign: 'right',
  },
  tutorialCard: {
    position: 'absolute',
    left: spacing.md,
    right: spacing.md,
    bottom: 76,
    minHeight: 58,
    paddingLeft: spacing.md,
    borderRadius: radii.md,
    backgroundColor: colors.surfaceRaised,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    zIndex: 10,
  },
  tutorialText: {
    ...typography.body,
    color: colors.textPrimary,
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
    alignItems: 'center',
    justifyContent: 'center',
    padding: spacing.lg,
    zIndex: 20,
  },
  winCard: {
    width: '100%',
    maxWidth: 360,
    padding: spacing.lg,
    borderRadius: radii.lg,
    backgroundColor: colors.surfaceRaised,
    alignItems: 'center',
    overflow: 'hidden',
  },
  successIcon: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: colors.successSoft,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: spacing.sm,
  },
  winTitle: {
    ...typography.title,
    color: colors.textPrimary,
    textAlign: 'center',
  },
  winSummary: {
    ...typography.body,
    color: colors.textSecondary,
    marginTop: spacing.xs,
  },
  perfectSummary: {
    ...typography.label,
    color: colors.success,
    marginTop: spacing.xxs,
    marginBottom: spacing.lg,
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
    ...typography.label,
    color: colors.surface,
    fontSize: 16,
  },
  secondaryButton: {
    minHeight: touchTargets.minimum,
    marginTop: spacing.xs,
    paddingHorizontal: spacing.lg,
    alignItems: 'center',
    justifyContent: 'center',
  },
  secondaryButtonText: {
    ...typography.label,
    color: colors.textSecondary,
  },
  particles: {
    ...StyleSheet.absoluteFillObject,
  },
  particle: {
    position: 'absolute',
    width: 7,
    height: 18,
    borderRadius: radii.pill,
    top: 18,
    left: '50%',
    marginLeft: -3,
    transformOrigin: 'center 100px',
    opacity: 0.55,
  },
});
