import { Ionicons } from '@expo/vector-icons';
import React, {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import {
  StyleSheet,
  Text,
  useWindowDimensions,
  View,
} from 'react-native';

import { ToyBackground } from '../../art/ToyBackground';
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
  touchTargets,
  typography,
} from '../../theme/gameTheme';
import {
  hapticBlocked,
  hapticEvacuation,
  hapticTap,
  hapticVictory,
} from '../../utils/haptics';
import type { RotationTransition } from './AgentToken';
import { BottomActionDock } from './BottomActionDock';
import {
  GameBoard,
  type ActiveMove,
  type BlockedFeedback,
} from './GameBoard';
import { GameHeader } from './GameHeader';
import {
  TutorialBubble,
  type TutorialKind,
} from './TutorialBubble';
import { WinOverlay } from './WinOverlay';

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
      hapticTap();
      const sessionId = gameSessionRef.current;
      const outcome = tryMove(game, person.id);
      if (!outcome) return;

      if (outcome.kind === 'blocked') {
        hapticBlocked();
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

      hapticEvacuation();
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
          () => {
            hapticVictory();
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
    hapticTap();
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
  const maxBoardHeight = Math.max(260, height - 218);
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
      <ToyBackground />
      <GameHeader
        level={level.level}
        moves={moves}
        onHome={handleHome}
        onRestart={handleRestart}
      />
      <View style={styles.objectiveWrap}>
        <View style={styles.objectiveDot} />
        <Text style={styles.objective} numberOfLines={1}>
          Evacuate everyone
        </Text>
      </View>

      <View style={styles.playArea}>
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

        <BottomActionDock
          disabled={
            activeMove !== null ||
            winMoveCount !== null ||
            hintCandidates.length === 0
          }
          onHint={handleHint}
        />
        {tutorial && (
          <TutorialBubble
            kind={tutorial}
            onDismiss={() => finishTutorial(tutorial)}
          />
        )}
      </View>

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
  objectiveWrap: {
    height: 30,
    alignSelf: 'center',
    paddingHorizontal: spacing.sm,
    borderRadius: radii.pill,
    backgroundColor: 'rgba(255,255,255,0.52)',
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
  },
  objectiveDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: colors.accent,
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
    ...typography.label,
    color: colors.textSecondary,
    textAlign: 'center',
  },
  playArea: {
    flex: 1,
    justifyContent: 'center',
    gap: spacing.lg,
  },
  boardArea: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  feedbackPill: {
    position: 'absolute',
    bottom: -18,
    maxWidth: '90%',
    minHeight: 36,
    paddingHorizontal: spacing.sm,
    borderRadius: radii.pill,
    backgroundColor: 'rgba(255,221,227,0.94)',
    borderWidth: 2,
    borderColor: 'rgba(255,255,255,0.84)',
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
    opacity: 0.55,
  },
});
