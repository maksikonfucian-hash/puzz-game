import AsyncStorage from '@react-native-async-storage/async-storage';
import { StatusBar } from 'expo-status-bar';
import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Animated,
  Easing,
  Image,
  ImageBackground,
  LayoutAnimation,
  Platform,
  Pressable,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  UIManager,
  useWindowDimensions,
  View,
} from 'react-native';

import levelsSource from './data/levels.json';
import {
  Cell,
  Direction,
  GameState,
  Person,
  createGameState,
  parseLevels,
  tryMove,
} from './game/engine';

if (Platform.OS === 'android' && UIManager.setLayoutAnimationEnabledExperimental) {
  UIManager.setLayoutAnimationEnabledExperimental(true);
}

const COLORS = {
  ink: '#09111F',
  navy: '#101A31',
  navy2: '#172441',
  blue: '#4C6FFF',
  blueSoft: '#8EA5FF',
  coral: '#FF725C',
  coralDark: '#D94B48',
  mint: '#C4F7D1',
  mintStrong: '#6EE7A0',
  cream: '#FFF4DE',
  white: '#FFFFFF',
  text: '#F8FAFF',
  muted: '#9BAAC7',
  mutedDark: '#53627E',
  tile: '#1B2A4A',
  tileAlt: '#203354',
  line: '#2B4270',
  danger: '#FFB557',
};

const STORAGE_KEY = 'ARROW_PUZZLE_PROGRESS_V1';
const levels = parseLevels(levelsSource);

const ASSETS = {
  hero: require('./assets/hero-map.png'),
  person: require('./assets/person.png'),
  wall: require('./assets/wall.png'),
  hazard: require('./assets/fire_hazard.png'),
  restart: require('./assets/restart.png'),
  home: require('./assets/home.png'),
  play: require('./assets/play.png'),
  next: require('./assets/next.png'),
  close: require('./assets/close.png'),
  arrowUp: require('./assets/arrow_up.png'),
  arrowRight: require('./assets/arrow_right.png'),
  arrowDown: require('./assets/arrow_down.png'),
  arrowLeft: require('./assets/arrow_left.png'),
};

const DIRECTION_ASSETS = [ASSETS.arrowUp, ASSETS.arrowRight, ASSETS.arrowDown, ASSETS.arrowLeft];

type Progress = {
  currentLevel: number;
  highestUnlocked: number;
  bestMoves: Record<string, number>;
  tutorialSeen: Record<string, boolean>;
};

type Screen = 'start' | 'game' | 'win';
type Feedback = { cell: Cell; text: string } | null;

const EMPTY_PROGRESS: Progress = {
  currentLevel: 1,
  highestUnlocked: 1,
  bestMoves: {},
  tutorialSeen: {},
};

export default function App() {
  const { width, height } = useWindowDimensions();
  const [progress, setProgress] = useState<Progress>(EMPTY_PROGRESS);
  const [hydrated, setHydrated] = useState(false);
  const [screen, setScreen] = useState<Screen>('start');
  const [currentLevelNumber, setCurrentLevelNumber] = useState(1);
  const [game, setGame] = useState<GameState | null>(null);
  const [moves, setMoves] = useState(0);
  const [busy, setBusy] = useState(false);
  const [feedback, setFeedback] = useState<Feedback>(null);
  const [travelPath, setTravelPath] = useState<Cell[]>([]);
  const [tutorial, setTutorial] = useState<string | null>(null);
  const [resetPrompt, setResetPrompt] = useState(false);

  const currentLevel = useMemo(
    () => levels.find((level) => level.level === currentLevelNumber) ?? levels[0],
    [currentLevelNumber],
  );

  useEffect(() => {
    AsyncStorage.getItem(STORAGE_KEY)
      .then((value) => {
        if (!value) return;
        try {
          setProgress({ ...EMPTY_PROGRESS, ...JSON.parse(value) });
        } catch {
          setProgress(EMPTY_PROGRESS);
        }
      })
      .finally(() => setHydrated(true));
  }, []);

  useEffect(() => {
    if (screen !== 'game' || !currentLevel) return;
    const tutorialForLevel: Record<number, [string, string]> = {
      1: ['tap', 'Tap an agent to send them along their arrow.'],
      3: ['blocked', 'Walls, fire and agents block the route.'],
      4: ['panic', 'Passing nearby agents rotates their arrows clockwise.'],
    };
    const entry = tutorialForLevel[currentLevel.level];
    if (!entry || progress.tutorialSeen[entry[0]]) return;
    setTutorial(entry[1]);
    const timer = setTimeout(() => markTutorialSeen(entry[0]), 4600);
    return () => clearTimeout(timer);
  }, [currentLevel, progress.tutorialSeen, screen]);

  function persist(next: Progress) {
    setProgress(next);
    void AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(next));
  }

  function updateProgress(updater: (value: Progress) => Progress) {
    setProgress((previous) => {
      const next = updater(previous);
      void AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(next));
      return next;
    });
  }

  function markTutorialSeen(id: string) {
    if (progress.tutorialSeen[id]) return;
    setTutorial(null);
    updateProgress((previous) => ({
      ...previous,
      tutorialSeen: { ...previous.tutorialSeen, [id]: true },
    }));
  }

  function loadLevel(levelNumber: number) {
    const level = levels.find((item) => item.level === levelNumber) ?? levels[0];
    if (!level) return;
    setCurrentLevelNumber(level.level);
    setGame(createGameState(level));
    setMoves(0);
    setBusy(false);
    setFeedback(null);
    setTravelPath([]);
    setResetPrompt(false);
    setScreen('game');
    updateProgress((previous) => ({ ...previous, currentLevel: level.level }));
  }

  function handlePersonPress(person: Person) {
    if (!game || screen !== 'game' || busy) return;
    markTutorialSeenForCurrentLevel();
    const nextMoveCount = moves + 1;
    setMoves(nextMoveCount);
    const outcome = tryMove(game, person.id);
    if (!outcome) return;

    if (outcome.kind === 'blocked') {
      setFeedback({
        cell: outcome.blockedCell,
        text:
          outcome.blocker === 'person'
            ? 'ROUTE BLOCKED · another agent'
            : outcome.blocker === 'wall'
              ? 'ROUTE BLOCKED · barrier'
              : 'ROUTE BLOCKED · fire hazard',
      });
      setTimeout(() => setFeedback(null), 900);
      return;
    }

    LayoutAnimation.configureNext({
      duration: 360,
      create: { type: LayoutAnimation.Types.easeInEaseOut, property: LayoutAnimation.Properties.opacity },
      update: { type: LayoutAnimation.Types.easeInEaseOut },
      delete: { type: LayoutAnimation.Types.easeInEaseOut, property: LayoutAnimation.Properties.opacity },
    });
    setTravelPath(outcome.path);
    setGame(outcome.state);
    setFeedback(null);
    setBusy(true);
    setTimeout(() => {
      setBusy(false);
      setTravelPath([]);
    }, 720);

    if (outcome.state.people.length === 0) {
      const level = game.level;
      updateProgress((previous) => {
        const key = String(level.level);
        const currentBest = previous.bestMoves[key];
        const bestMoves =
          currentBest === undefined || nextMoveCount < currentBest
            ? { ...previous.bestMoves, [key]: nextMoveCount }
            : previous.bestMoves;
        return {
          ...previous,
          currentLevel: Math.min(level.level + 1, levels.length),
          highestUnlocked: Math.max(previous.highestUnlocked, Math.min(level.level + 1, levels.length)),
          bestMoves,
        };
      });
      setTimeout(() => setScreen('win'), 420);
    } else {
      updateProgress((previous) => ({ ...previous, currentLevel: game.level.level }));
    }
  }

  function markTutorialSeenForCurrentLevel() {
    const ids: Record<number, string> = { 1: 'tap', 3: 'blocked', 4: 'panic' };
    const id = ids[currentLevelNumber];
    if (id) markTutorialSeen(id);
  }

  function resetProgress() {
    persist(EMPTY_PROGRESS);
    setResetPrompt(false);
    setScreen('start');
    setGame(null);
  }

  if (!hydrated) return <LoadingScreen />;

  return (
    <SafeAreaView style={styles.safeArea}>
      <StatusBar style="light" />
      {screen === 'start' && (
        <StartScreen
          progress={progress}
          levelCount={levels.length}
          onPlay={() => loadLevel(1)}
          onContinue={() => loadLevel(Math.max(progress.currentLevel, progress.highestUnlocked))}
          onSelectLevel={loadLevel}
          onReset={() => setResetPrompt(true)}
          resetPrompt={resetPrompt}
          onCancelReset={() => setResetPrompt(false)}
          onConfirmReset={resetProgress}
        />
      )}
      {(screen === 'game' || screen === 'win') && game && (
        <GameScreen
          game={game}
          moves={moves}
          width={width}
          height={height}
          feedback={feedback}
          travelPath={travelPath}
          tutorial={tutorial}
          onPersonPress={handlePersonPress}
          onRestart={() => loadLevel(currentLevelNumber)}
          onHome={() => setScreen('start')}
          onDismissTutorial={() => markTutorialSeenForCurrentLevel()}
          win={screen === 'win'}
          bestMoves={progress.bestMoves[String(currentLevelNumber)] ?? moves}
          hasNext={currentLevelNumber < levels.length}
          onNext={() => loadLevel(currentLevelNumber + 1)}
        />
      )}
    </SafeAreaView>
  );
}

function LoadingScreen() {
  return (
    <View style={[styles.screen, styles.centered]}>
      <View style={styles.loadingMark}><View style={styles.loadingMarkDot} /></View>
      <Text style={styles.loadingTitle}>ARROW PUZZLE</Text>
      <Text style={styles.loading}>CALIBRATING ROUTES…</Text>
    </View>
  );
}

function StartScreen({
  progress,
  levelCount,
  onPlay,
  onContinue,
  onSelectLevel,
  onReset,
  resetPrompt,
  onCancelReset,
  onConfirmReset,
}: {
  progress: Progress;
  levelCount: number;
  onPlay: () => void;
  onContinue: () => void;
  onSelectLevel: (level: number) => void;
  onReset: () => void;
  resetPrompt: boolean;
  onCancelReset: () => void;
  onConfirmReset: () => void;
}) {
  const cleared = Math.max(0, progress.highestUnlocked - 1);
  const continueLevel = Math.max(progress.currentLevel, progress.highestUnlocked);
  return (
    <ScrollView style={styles.screen} contentContainerStyle={styles.startContent} showsVerticalScrollIndicator={false}>
      <ImageBackground source={ASSETS.hero} style={styles.hero} imageStyle={styles.heroImage}>
        <View style={styles.heroShade} />
        <View style={styles.heroContent}>
          <View style={styles.topLine}>
            <Text style={styles.brandKicker}>CONTROL ROOM // 01</Text>
            <View style={styles.livePill}><View style={styles.liveDot} /><Text style={styles.liveText}>LIVE</Text></View>
          </View>
          <View style={styles.brandLockup}>
            <Text style={styles.brandTitle}>ARROW</Text>
            <Text style={styles.brandTitleAccent}>PUZZLE</Text>
            <Text style={styles.brandSubtitle}>Route every agent to safety.</Text>
          </View>
          <View style={styles.heroTag}><Text style={styles.heroTagText}>10 BOARDS · ONE PERFECT ROUTE</Text></View>
        </View>
      </ImageBackground>

      <View style={styles.startBody}>
        <View style={styles.statRow}>
          <Stat value={`${cleared}/${Math.max(1, levelCount - 1)}`} label="CLEARED" />
          <View style={styles.statDivider} />
          <Stat value={`${Object.keys(progress.bestMoves).length}`} label="BEST RUNS" />
          <View style={styles.statDivider} />
          <Stat value={`L${continueLevel}`} label="CURRENT" />
        </View>

        <View style={styles.startIntro}>
          <Text style={styles.sectionEyebrow}>MISSION BRIEF</Text>
          <Text style={styles.startHeading}>Find the clean line out.</Text>
          <Text style={styles.startCopy}>Tap an agent. Follow the arrow. Avoid the hazards. Every move changes the board.</Text>
        </View>

        <PrimaryButton label={cleared > 0 ? `CONTINUE · LEVEL ${continueLevel}` : 'START MISSION'} onPress={cleared > 0 ? onContinue : onPlay} icon={cleared > 0 ? ASSETS.next : ASSETS.play} />
        <SecondaryButton label="REPLAY FROM LEVEL 1" onPress={onPlay} />

        <View style={styles.levelHeader}>
          <View><Text style={styles.sectionEyebrow}>ROUTE INDEX</Text><Text style={styles.levelHeaderTitle}>Select a board</Text></View>
          <Text style={styles.levelHeaderCount}>{cleared} / {Math.max(1, levelCount - 1)}</Text>
        </View>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.levelRail}>
          {Array.from({ length: levelCount }).map((_, index) => {
            const level = index + 1;
            const unlocked = level <= progress.highestUnlocked;
            const best = progress.bestMoves[String(level)];
            return (
              <Pressable key={level} disabled={!unlocked} onPress={() => onSelectLevel(level)} style={({ pressed }) => [styles.levelChip, unlocked && styles.levelChipUnlocked, pressed && styles.pressed]}>
                <Text style={[styles.levelChipNumber, unlocked && styles.levelChipNumberUnlocked]}>{String(level).padStart(2, '0')}</Text>
                <Text style={[styles.levelChipLabel, unlocked && styles.levelChipLabelUnlocked]}>{best ? `${best} MOVES` : unlocked ? 'OPEN' : 'LOCKED'}</Text>
              </Pressable>
            );
          })}
        </ScrollView>

        <Pressable onPress={onReset} style={styles.resetLink}><Text style={styles.resetLinkText}>RESET ALL PROGRESS</Text></Pressable>
        {resetPrompt && (
          <View style={styles.confirmCard}>
            <Text style={styles.confirmTitle}>Reset the mission?</Text>
            <Text style={styles.confirmBody}>Unlocked boards and best runs will be cleared.</Text>
            <View style={styles.confirmActions}><SecondaryButton label="CANCEL" onPress={onCancelReset} compact /><Pressable style={styles.dangerButton} onPress={onConfirmReset}><Text style={styles.primaryButtonText}>RESET</Text></Pressable></View>
          </View>
        )}
        <Text style={styles.version}>ARROW PUZZLE // v1.0.0</Text>
      </View>
    </ScrollView>
  );
}

function Stat({ value, label }: { value: string; label: string }) {
  return <View style={styles.stat}><Text style={styles.statValue}>{value}</Text><Text style={styles.statLabel}>{label}</Text></View>;
}

function GameScreen({
  game,
  moves,
  width,
  height,
  feedback,
  travelPath,
  tutorial,
  onPersonPress,
  onRestart,
  onHome,
  onDismissTutorial,
  win,
  bestMoves,
  hasNext,
  onNext,
}: {
  game: GameState;
  moves: number;
  width: number;
  height: number;
  feedback: Feedback;
  travelPath: Cell[];
  tutorial: string | null;
  onPersonPress: (person: Person) => void;
  onRestart: () => void;
  onHome: () => void;
  onDismissTutorial: () => void;
  win: boolean;
  bestMoves: number;
  hasNext: boolean;
  onNext: () => void;
}) {
  const boardSize = Math.min(width - 28, Math.max(292, height * 0.46));
  return (
    <View style={styles.screen}>
      <View style={styles.gameHeader}>
        <Pressable style={({ pressed }) => [styles.iconButton, pressed && styles.pressed]} onPress={onHome}><Image source={ASSETS.home} style={styles.iconImage} /></Pressable>
        <View style={styles.gameTitleBlock}><Text style={styles.sectionEyebrow}>EVACUATION GRID</Text><Text style={styles.levelTitle}>LEVEL {String(game.level.level).padStart(2, '0')}</Text></View>
        <View style={styles.headerScore}><Text style={styles.headerScoreValue}>{moves}</Text><Text style={styles.headerScoreLabel}>MOVES</Text></View>
        <Pressable style={({ pressed }) => [styles.iconButton, pressed && styles.pressed]} onPress={onRestart}><Image source={ASSETS.restart} style={styles.iconImage} /></Pressable>
      </View>

      <View style={styles.objectiveStrip}><View style={styles.objectiveIcon}><Text style={styles.objectiveIconText}>↗</Text></View><View style={styles.objectiveCopy}><Text style={styles.objectiveTitle}>MISSION OBJECTIVE</Text><Text style={styles.objectiveText}>{game.level.teaches}</Text></View><View style={styles.perfectBadge}><Text style={styles.perfectLabel}>PERFECT</Text><Text style={styles.perfectValue}>{game.level.perfectMoves}</Text></View></View>

      <View style={styles.boardArea}>
        <Board game={game} size={boardSize} feedback={feedback} travelPath={travelPath} onPersonPress={onPersonPress} />
        {feedback && <View style={styles.feedbackPill}><Text style={styles.feedbackText}>{feedback.text}</Text></View>}
      </View>

      <View style={styles.bottomHint}><View style={styles.hintLine} /><Text style={styles.bottomHintText}>TAP AN AGENT TO EVACUATE</Text><View style={styles.hintLine} /></View>
      {tutorial && <Pressable style={styles.tutorialBanner} onPress={onDismissTutorial}><View style={styles.tutorialBadge}><Text style={styles.tutorialBadgeText}>TIP</Text></View><Text style={styles.tutorialText}>{tutorial}</Text><Image source={ASSETS.close} style={styles.tutorialClose} /></Pressable>}

      {win && <WinOverlay moves={moves} perfectMoves={game.level.perfectMoves} bestMoves={bestMoves} hasNext={hasNext} onNext={onNext} onHome={onHome} />}
    </View>
  );
}

function Board({ game, size, feedback, travelPath, onPersonPress }: { game: GameState; size: number; feedback: Feedback; travelPath: Cell[]; onPersonPress: (person: Person) => void }) {
  const { level, people } = game;
  const cellSize = size / Math.max(level.width, level.height);
  const offsetX = (size - level.width * cellSize) / 2;
  const offsetY = (size - level.height * cellSize) / 2;
  const intro = useRef(new Animated.Value(0)).current;
  const shake = useRef(new Animated.Value(0)).current;
  useEffect(() => { Animated.timing(intro, { toValue: 1, duration: 520, easing: Easing.out(Easing.cubic), useNativeDriver: true }).start(); }, [intro]);
  useEffect(() => { if (!feedback) return; Animated.sequence([Animated.timing(shake, { toValue: 1, duration: 55, useNativeDriver: true }), Animated.timing(shake, { toValue: -1, duration: 55, useNativeDriver: true }), Animated.timing(shake, { toValue: 1, duration: 55, useNativeDriver: true }), Animated.timing(shake, { toValue: 0, duration: 55, useNativeDriver: true })]).start(); }, [feedback, shake]);
  const translateX = shake.interpolate({ inputRange: [-1, 0, 1], outputRange: [-7, 0, 7] });
  const isFeedback = (x: number, y: number) => feedback?.cell.x === x && feedback.cell.y === y;
  const isTravel = (x: number, y: number) => travelPath.some((cell) => cell.x === x && cell.y === y);
  return (
    <Animated.View style={[styles.boardShell, { width: size + 18, height: size + 18, opacity: intro, transform: [{ translateY: intro.interpolate({ inputRange: [0, 1], outputRange: [18, 0] }) }, { scale: intro.interpolate({ inputRange: [0, 1], outputRange: [0.94, 1] }) }, { translateX }] }]}>
      <View style={[styles.boardGlow, { width: size + 18, height: size + 18 }]} />
      <View style={[styles.boardFrame, { width: size + 10, height: size + 10 }]}>
        <View style={[styles.boardInner, { width: size, height: size }]}>
          <ExitMarker side="top" /><ExitMarker side="bottom" /><ExitMarker side="left" /><ExitMarker side="right" />
          {Array.from({ length: level.width * level.height }).map((_, index) => {
            const x = index % level.width;
            const y = Math.floor(index / level.width);
            const wall = level.walls.some((cell) => cell.x === x && cell.y === y);
            const hazard = level.hazards.some((cell) => cell.x === x && cell.y === y);
            return <View key={`tile-${x}-${y}`} style={[styles.tile, { width: cellSize - 2, height: cellSize - 2, left: offsetX + x * cellSize + 1, top: offsetY + (level.height - 1 - y) * cellSize + 1, backgroundColor: wall ? COLORS.navy : hazard ? '#492C37' : (x + y) % 2 === 0 ? COLORS.tile : COLORS.tileAlt, borderColor: isFeedback(x, y) ? COLORS.danger : COLORS.line, borderWidth: isFeedback(x, y) ? 2 : 1 }]}>{wall && <Image source={ASSETS.wall} style={styles.tileAsset} />}{hazard && <Image source={ASSETS.hazard} style={styles.tileAsset} />}{isTravel(x, y) && <TravelDot size={cellSize} />}</View>;
          })}
          {people.map((person) => <PersonToken key={person.id} person={person} cellSize={cellSize} left={offsetX + person.x * cellSize} top={offsetY + (level.height - 1 - person.y) * cellSize} onPress={() => onPersonPress(person)} />)}
        </View>
      </View>
    </Animated.View>
  );
}

function ExitMarker({ side }: { side: 'top' | 'bottom' | 'left' | 'right' }) {
  return <View style={[styles.exitMarker, side === 'top' && styles.exitTop, side === 'bottom' && styles.exitBottom, side === 'left' && styles.exitLeft, side === 'right' && styles.exitRight]}><View style={styles.exitCore} /></View>;
}

function TravelDot({ size }: { size: number }) {
  const pulse = useRef(new Animated.Value(0)).current;
  useEffect(() => { Animated.loop(Animated.sequence([Animated.timing(pulse, { toValue: 1, duration: 500, useNativeDriver: true }), Animated.timing(pulse, { toValue: 0, duration: 500, useNativeDriver: true })])).start(); }, [pulse]);
  return <Animated.View style={[styles.travelDot, { width: size * 0.2, height: size * 0.2, borderRadius: size, opacity: pulse.interpolate({ inputRange: [0, 1], outputRange: [0.45, 1] }), transform: [{ scale: pulse.interpolate({ inputRange: [0, 1], outputRange: [0.8, 1.4] }) }] }]} />;
}

function PersonToken({ person, cellSize, left, top, onPress }: { person: Person; cellSize: number; left: number; top: number; onPress: () => void }) {
  const tokenSize = cellSize * 0.7;
  const pressScale = useRef(new Animated.Value(1)).current;
  const appear = useRef(new Animated.Value(0)).current;
  useEffect(() => { Animated.spring(appear, { toValue: 1, friction: 7, tension: 80, useNativeDriver: true }).start(); }, [appear]);
  function handlePress() { Animated.sequence([Animated.timing(pressScale, { toValue: 0.86, duration: 80, useNativeDriver: true }), Animated.spring(pressScale, { toValue: 1, friction: 4, useNativeDriver: true })]).start(); onPress(); }
  return <Pressable onPress={handlePress} hitSlop={8} style={{ position: 'absolute', zIndex: 5, left: left + (cellSize - tokenSize) / 2, top: top + (cellSize - tokenSize) / 2, width: tokenSize, height: tokenSize }}><Animated.View style={[styles.personToken, { width: tokenSize, height: tokenSize, transform: [{ scale: Animated.multiply(appear, pressScale) }] }]}><Image source={ASSETS.person} style={styles.personAsset} /><Image source={DIRECTION_ASSETS[person.direction]} style={styles.directionAsset} /></Animated.View></Pressable>;
}

function WinOverlay({ moves, perfectMoves, bestMoves, hasNext, onNext, onHome }: { moves: number; perfectMoves: number; bestMoves: number; hasNext: boolean; onNext: () => void; onHome: () => void }) {
  const fade = useRef(new Animated.Value(0)).current;
  useEffect(() => { Animated.spring(fade, { toValue: 1, friction: 8, tension: 55, useNativeDriver: true }).start(); }, [fade]);
  return <View style={styles.winOverlay}><Animated.View style={[styles.winCard, { opacity: fade, transform: [{ scale: fade.interpolate({ inputRange: [0, 1], outputRange: [0.88, 1] }) }] }]}><View style={styles.winIcon}><Text style={styles.winIconText}>✓</Text></View><Text style={styles.winKicker}>ROUTE COMPLETE</Text><Text style={styles.winTitle}>{hasNext ? 'Everyone is safe.' : 'Mission complete.'}</Text><Text style={styles.winBody}>{moves} moves used · target {perfectMoves}{'\n'}Best run: {bestMoves} moves</Text>{hasNext ? <PrimaryButton label="NEXT BOARD" onPress={onNext} icon={ASSETS.next} /> : <SecondaryButton label="BACK TO CONTROL ROOM" onPress={onHome} />}</Animated.View></View>;
}

function PrimaryButton({ label, onPress, icon }: { label: string; onPress: () => void; icon?: number }) {
  return <Pressable style={({ pressed }) => [styles.primaryButton, pressed && styles.pressed]} onPress={onPress}><Text style={styles.primaryButtonText}>{label}</Text>{icon && <Image source={icon} style={styles.buttonIcon} />}</Pressable>;
}

function SecondaryButton({ label, onPress, compact = false }: { label: string; onPress: () => void; compact?: boolean }) {
  return <Pressable style={({ pressed }) => [styles.secondaryButton, compact && styles.compactButton, pressed && styles.pressed]} onPress={onPress}><Text style={styles.secondaryButtonText}>{label}</Text></Pressable>;
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: COLORS.ink },
  screen: { flex: 1, backgroundColor: COLORS.ink },
  centered: { alignItems: 'center', justifyContent: 'center' },
  loadingMark: { width: 56, height: 56, borderRadius: 28, borderWidth: 2, borderColor: COLORS.coral, alignItems: 'center', justifyContent: 'center' },
  loadingMarkDot: { width: 18, height: 18, borderRadius: 9, backgroundColor: COLORS.mintStrong },
  loadingTitle: { color: COLORS.text, fontSize: 22, fontWeight: '900', letterSpacing: 2, marginTop: 18 },
  loading: { color: COLORS.muted, marginTop: 8, fontSize: 11, fontWeight: '800', letterSpacing: 1.6 },
  startContent: { flexGrow: 1, paddingBottom: 26, backgroundColor: COLORS.ink },
  hero: { height: 445, overflow: 'hidden' },
  heroImage: { opacity: 0.9 },
  heroShade: { ...StyleSheet.absoluteFillObject, backgroundColor: '#09111F75' },
  heroContent: { flex: 1, paddingHorizontal: 22, paddingTop: 40, paddingBottom: 26, justifyContent: 'space-between' },
  topLine: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  brandKicker: { color: COLORS.mintStrong, fontSize: 10, fontWeight: '900', letterSpacing: 1.5 },
  livePill: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 9, paddingVertical: 5, borderRadius: 12, backgroundColor: '#09111F90', borderWidth: 1, borderColor: '#6EE7A055' },
  liveDot: { width: 6, height: 6, borderRadius: 3, backgroundColor: COLORS.mintStrong, marginRight: 5 },
  liveText: { color: COLORS.mint, fontSize: 9, fontWeight: '900', letterSpacing: 1 },
  brandLockup: { alignItems: 'flex-start' },
  brandTitle: { color: COLORS.cream, fontSize: 52, lineHeight: 52, letterSpacing: 4, fontWeight: '900' },
  brandTitleAccent: { color: COLORS.coral, fontSize: 52, lineHeight: 52, letterSpacing: 4, fontWeight: '900' },
  brandSubtitle: { color: COLORS.cream, opacity: 0.8, fontSize: 15, marginTop: 10, letterSpacing: 0.3 },
  heroTag: { alignSelf: 'flex-start', borderRadius: 4, backgroundColor: COLORS.coral, paddingHorizontal: 10, paddingVertical: 7 },
  heroTagText: { color: COLORS.ink, fontSize: 9, fontWeight: '900', letterSpacing: 1.1 },
  startBody: { paddingHorizontal: 20, marginTop: -1 },
  statRow: { minHeight: 84, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-around', backgroundColor: COLORS.navy2, borderBottomLeftRadius: 16, borderBottomRightRadius: 16, borderWidth: 1, borderTopWidth: 0, borderColor: COLORS.line },
  stat: { alignItems: 'center', flex: 1 },
  statValue: { color: COLORS.cream, fontSize: 21, fontWeight: '900' },
  statLabel: { color: COLORS.muted, fontSize: 9, fontWeight: '900', letterSpacing: 1, marginTop: 4 },
  statDivider: { width: 1, height: 30, backgroundColor: COLORS.line },
  startIntro: { paddingTop: 27, paddingBottom: 17 },
  sectionEyebrow: { color: COLORS.mintStrong, fontSize: 10, fontWeight: '900', letterSpacing: 1.4 },
  startHeading: { color: COLORS.text, fontSize: 28, lineHeight: 32, fontWeight: '900', marginTop: 7 },
  startCopy: { color: COLORS.muted, fontSize: 14, lineHeight: 21, marginTop: 8 },
  primaryButton: { minHeight: 56, borderRadius: 13, backgroundColor: COLORS.coral, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', paddingHorizontal: 18, shadowColor: COLORS.coral, shadowOpacity: 0.28, shadowRadius: 14, shadowOffset: { width: 0, height: 7 }, elevation: 5 },
  primaryButtonText: { color: COLORS.ink, fontWeight: '900', fontSize: 13, letterSpacing: 0.8 },
  buttonIcon: { width: 23, height: 23, marginLeft: 10, tintColor: COLORS.ink },
  secondaryButton: { minHeight: 52, borderRadius: 13, borderWidth: 1, borderColor: COLORS.line, backgroundColor: COLORS.navy2, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 18, marginTop: 10 },
  secondaryButtonText: { color: COLORS.cream, fontWeight: '900', fontSize: 12, letterSpacing: 0.6 },
  compactButton: { minHeight: 44, flex: 1, marginTop: 0 },
  pressed: { opacity: 0.78 },
  levelHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-end', marginTop: 31 },
  levelHeaderTitle: { color: COLORS.text, fontSize: 19, fontWeight: '900', marginTop: 4 },
  levelHeaderCount: { color: COLORS.muted, fontSize: 12, fontWeight: '900' },
  levelRail: { paddingVertical: 13, paddingRight: 20 },
  levelChip: { width: 78, height: 68, borderRadius: 12, backgroundColor: '#121C31', borderWidth: 1, borderColor: '#1F2B45', alignItems: 'center', justifyContent: 'center', marginRight: 9 },
  levelChipUnlocked: { backgroundColor: COLORS.navy2, borderColor: COLORS.line },
  levelChipNumber: { color: COLORS.mutedDark, fontSize: 20, fontWeight: '900' },
  levelChipNumberUnlocked: { color: COLORS.cream },
  levelChipLabel: { color: COLORS.mutedDark, fontSize: 8, fontWeight: '900', letterSpacing: 0.7, marginTop: 4 },
  levelChipLabelUnlocked: { color: COLORS.mintStrong },
  resetLink: { alignSelf: 'center', paddingVertical: 13 },
  resetLinkText: { color: COLORS.mutedDark, fontSize: 9, fontWeight: '900', letterSpacing: 1.1 },
  confirmCard: { backgroundColor: COLORS.navy2, borderColor: COLORS.coralDark, borderWidth: 1, borderRadius: 14, padding: 16, marginTop: 4 },
  confirmTitle: { color: COLORS.cream, fontSize: 18, fontWeight: '900' },
  confirmBody: { color: COLORS.muted, fontSize: 13, lineHeight: 19, marginTop: 5 },
  confirmActions: { flexDirection: 'row', marginTop: 14 },
  dangerButton: { minHeight: 44, flex: 1, borderRadius: 13, backgroundColor: COLORS.coralDark, alignItems: 'center', justifyContent: 'center', marginLeft: 10 },
  version: { color: '#33425E', fontSize: 9, fontWeight: '800', letterSpacing: 1.2, textAlign: 'center', marginTop: 5 },
  gameHeader: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 15, paddingTop: 34, paddingBottom: 11 },
  iconButton: { width: 40, height: 40, borderRadius: 12, backgroundColor: COLORS.navy2, borderWidth: 1, borderColor: COLORS.line, alignItems: 'center', justifyContent: 'center' },
  iconImage: { width: 22, height: 22, tintColor: COLORS.cream },
  gameTitleBlock: { flex: 1, paddingLeft: 11 },
  levelTitle: { color: COLORS.text, fontSize: 25, fontWeight: '900', letterSpacing: 0.5, marginTop: 2 },
  headerScore: { alignItems: 'flex-end', paddingRight: 10 },
  headerScoreValue: { color: COLORS.coral, fontSize: 22, fontWeight: '900' },
  headerScoreLabel: { color: COLORS.muted, fontSize: 8, fontWeight: '900', letterSpacing: 1 },
  objectiveStrip: { marginHorizontal: 15, minHeight: 66, paddingHorizontal: 11, borderRadius: 13, backgroundColor: COLORS.navy2, borderWidth: 1, borderColor: COLORS.line, flexDirection: 'row', alignItems: 'center' },
  objectiveIcon: { width: 38, height: 38, borderRadius: 11, backgroundColor: COLORS.coral, alignItems: 'center', justifyContent: 'center' },
  objectiveIconText: { color: COLORS.ink, fontSize: 25, fontWeight: '900' },
  objectiveCopy: { flex: 1, paddingLeft: 10 },
  objectiveTitle: { color: COLORS.mintStrong, fontSize: 9, fontWeight: '900', letterSpacing: 1 },
  objectiveText: { color: COLORS.muted, fontSize: 11, marginTop: 3 },
  perfectBadge: { alignItems: 'flex-end', paddingLeft: 8 },
  perfectLabel: { color: COLORS.muted, fontSize: 8, fontWeight: '900', letterSpacing: 0.8 },
  perfectValue: { color: COLORS.cream, fontSize: 17, fontWeight: '900', marginTop: 2 },
  boardArea: { flex: 1, alignItems: 'center', justifyContent: 'center', paddingVertical: 8 },
  boardShell: { alignItems: 'center', justifyContent: 'center' },
  boardGlow: { position: 'absolute', borderRadius: 22, backgroundColor: '#4C6FFF20', shadowColor: COLORS.blue, shadowOpacity: 0.35, shadowRadius: 28, shadowOffset: { width: 0, height: 0 } },
  boardFrame: { borderRadius: 20, backgroundColor: '#09111F', borderWidth: 1, borderColor: '#4766A0', padding: 5, shadowColor: '#000', shadowOpacity: 0.35, shadowRadius: 14, shadowOffset: { width: 0, height: 8 }, elevation: 8 },
  boardInner: { position: 'relative', borderRadius: 15, overflow: 'hidden', backgroundColor: COLORS.navy },
  tile: { position: 'absolute', alignItems: 'center', justifyContent: 'center', borderRadius: 5 },
  tileAsset: { width: '76%', height: '76%', resizeMode: 'contain' },
  travelDot: { backgroundColor: COLORS.coral, shadowColor: COLORS.coral, shadowOpacity: 0.9, shadowRadius: 9, shadowOffset: { width: 0, height: 0 }, elevation: 4 },
  exitMarker: { position: 'absolute', zIndex: 2, backgroundColor: COLORS.mintStrong, alignItems: 'center', justifyContent: 'center', shadowColor: COLORS.mintStrong, shadowOpacity: 0.9, shadowRadius: 10, shadowOffset: { width: 0, height: 0 }, elevation: 4 },
  exitCore: { width: 6, height: 6, borderRadius: 3, backgroundColor: COLORS.ink },
  exitTop: { top: 0, left: '17%', right: '17%', height: 6, borderBottomLeftRadius: 5, borderBottomRightRadius: 5 },
  exitBottom: { bottom: 0, left: '17%', right: '17%', height: 6, borderTopLeftRadius: 5, borderTopRightRadius: 5 },
  exitLeft: { left: 0, top: '17%', bottom: '17%', width: 6, borderTopRightRadius: 5, borderBottomRightRadius: 5 },
  exitRight: { right: 0, top: '17%', bottom: '17%', width: 6, borderTopLeftRadius: 5, borderBottomLeftRadius: 5 },
  personToken: { borderRadius: 999, backgroundColor: COLORS.cream, borderWidth: 3, borderColor: COLORS.coral, alignItems: 'center', justifyContent: 'center', shadowColor: COLORS.coral, shadowOpacity: 0.45, shadowRadius: 8, shadowOffset: { width: 0, height: 3 }, elevation: 4 },
  personAsset: { width: '58%', height: '58%', resizeMode: 'contain', tintColor: COLORS.ink, position: 'absolute', bottom: '10%' },
  directionAsset: { width: '47%', height: '47%', resizeMode: 'contain', tintColor: COLORS.coral, position: 'absolute', top: '7%' },
  feedbackPill: { position: 'absolute', bottom: 6, borderRadius: 10, backgroundColor: COLORS.coral, paddingHorizontal: 12, paddingVertical: 7, shadowColor: COLORS.coral, shadowOpacity: 0.3, shadowRadius: 8, shadowOffset: { width: 0, height: 3 }, elevation: 4 },
  feedbackText: { color: COLORS.ink, fontSize: 10, fontWeight: '900', letterSpacing: 0.4 },
  bottomHint: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', paddingHorizontal: 22, paddingBottom: 16 },
  hintLine: { flex: 1, height: 1, backgroundColor: COLORS.line },
  bottomHintText: { color: COLORS.muted, fontSize: 9, fontWeight: '900', letterSpacing: 1, paddingHorizontal: 10 },
  tutorialBanner: { position: 'absolute', left: 15, right: 15, bottom: 59, minHeight: 54, borderRadius: 13, backgroundColor: COLORS.coral, paddingVertical: 9, paddingHorizontal: 11, flexDirection: 'row', alignItems: 'center', shadowColor: COLORS.coral, shadowOpacity: 0.34, shadowRadius: 13, shadowOffset: { width: 0, height: 5 }, elevation: 8 },
  tutorialBadge: { width: 32, height: 32, borderRadius: 9, backgroundColor: COLORS.ink, alignItems: 'center', justifyContent: 'center' },
  tutorialBadgeText: { color: COLORS.mintStrong, fontSize: 9, fontWeight: '900' },
  tutorialText: { flex: 1, color: COLORS.ink, fontSize: 12, lineHeight: 16, fontWeight: '800', paddingHorizontal: 10 },
  tutorialClose: { width: 16, height: 16, tintColor: COLORS.ink },
  winOverlay: { ...StyleSheet.absoluteFillObject, backgroundColor: '#09111FDD', alignItems: 'center', justifyContent: 'center', padding: 20, zIndex: 20 },
  winCard: { width: '100%', borderRadius: 20, backgroundColor: COLORS.navy2, borderWidth: 1, borderColor: COLORS.line, padding: 22, shadowColor: COLORS.blue, shadowOpacity: 0.24, shadowRadius: 22, shadowOffset: { width: 0, height: 8 }, elevation: 10 },
  winIcon: { width: 54, height: 54, borderRadius: 27, backgroundColor: COLORS.mintStrong, alignItems: 'center', justifyContent: 'center', marginBottom: 17 },
  winIconText: { color: COLORS.ink, fontSize: 32, fontWeight: '900' },
  winKicker: { color: COLORS.mintStrong, fontWeight: '900', letterSpacing: 1.5, fontSize: 10 },
  winTitle: { color: COLORS.cream, fontWeight: '900', fontSize: 29, lineHeight: 33, marginTop: 6 },
  winBody: { color: COLORS.muted, lineHeight: 22, fontSize: 15, marginTop: 10, marginBottom: 19 },
});
