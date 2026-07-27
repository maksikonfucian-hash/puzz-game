import { LinearGradient } from 'expo-linear-gradient';
import { StatusBar } from 'expo-status-bar';
import React, { useMemo, useState } from 'react';
import {
  Platform,
  Pressable,
  StatusBar as NativeStatusBar,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import Svg, { Circle, Path, Rect } from 'react-native-svg';

type ConceptId = 'a' | 'b' | 'c';
type PreviewMode = 'home' | 'game' | 'win';

type Concept = {
  id: ConceptId;
  label: string;
  background: readonly [string, string];
  surface: string;
  board: string;
  boardEdge: string;
  slot: string;
  slotLine: string;
  ink: string;
  secondary: string;
  agent: string;
  agentEdge: string;
  arrow: string;
  accent: string;
  wall: string;
  wallLine: string;
  hazard: string;
  hazardInk: string;
  success: string;
  radius: number;
  outline: number;
};

const concepts: readonly Concept[] = [
  {
    id: 'a',
    label: 'Premium Soft Minimal',
    background: ['#F5F3EE', '#EAEEF4'],
    surface: '#FCFBF8',
    board: '#DDE3EC',
    boardEdge: '#C8D0DE',
    slot: '#E9EDF3',
    slotLine: '#CBD3DF',
    ink: '#263149',
    secondary: '#748096',
    agent: '#596CD0',
    agentEdge: '#4355B8',
    arrow: '#FFF9EA',
    accent: '#E9826F',
    wall: '#455066',
    wallLine: '#6A758A',
    hazard: '#E8A24C',
    hazardInk: '#7F4A22',
    success: '#4AA77A',
    radius: 20,
    outline: 1,
  },
  {
    id: 'b',
    label: 'Bold Casual Blocks',
    background: ['#EAF2FF', '#DDE8FF'],
    surface: '#F9FBFF',
    board: '#3457C8',
    boardEdge: '#223D99',
    slot: '#5573D8',
    slotLine: '#7991E5',
    ink: '#18223A',
    secondary: '#59657B',
    agent: '#F0B940',
    agentEdge: '#C88B19',
    arrow: '#19243D',
    accent: '#F06763',
    wall: '#26324A',
    wallLine: '#52607A',
    hazard: '#F16750',
    hazardInk: '#FFF4DC',
    success: '#38A975',
    radius: 10,
    outline: 2,
  },
  {
    id: 'c',
    label: 'Clean Paper-Cut Puzzle',
    background: ['#F7F0E5', '#EFE6D8'],
    surface: '#FFF9EE',
    board: '#D4DED5',
    boardEdge: '#B6C5BA',
    slot: '#E5ECE5',
    slotLine: '#C1CEC3',
    ink: '#32443F',
    secondary: '#77877F',
    agent: '#367F78',
    agentEdge: '#28645F',
    arrow: '#FFF5DE',
    accent: '#C96F58',
    wall: '#596762',
    wallLine: '#7B8A84',
    hazard: '#D5954C',
    hazardInk: '#66422B',
    success: '#478E6A',
    radius: 16,
    outline: 1,
  },
] as const;

const modes: readonly PreviewMode[] = ['home', 'game', 'win'];

export function ConceptPreview() {
  const [conceptIndex, setConceptIndex] = useState(0);
  const [modeIndex, setModeIndex] = useState(0);
  const concept = concepts[conceptIndex];
  const mode = modes[modeIndex];

  return (
    <LinearGradient colors={concept.background} style={styles.root}>
      <StatusBar style="dark" />
      <View style={styles.safe}>
        {mode === 'home' ? <ConceptHome concept={concept} /> : null}
        {mode === 'game' ? <ConceptGame concept={concept} won={false} /> : null}
        {mode === 'win' ? <ConceptGame concept={concept} won /> : null}
      </View>
      <Pressable
        accessibilityLabel="Next concept"
        onPress={() =>
          setConceptIndex((current) => (current + 1) % concepts.length)
        }
        style={styles.hiddenLeft}
      />
      <Pressable
        accessibilityLabel="Next preview state"
        onPress={() => setModeIndex((current) => (current + 1) % modes.length)}
        style={styles.hiddenRight}
      />
    </LinearGradient>
  );
}

function ConceptHome({ concept }: { concept: Concept }) {
  return (
    <View style={styles.home}>
      <View style={styles.logoRow}>
        <BrandMark concept={concept} />
        <View>
          <Text style={[styles.brand, { color: concept.ink }]}>ARROW</Text>
          <Text style={[styles.brandSmall, { color: concept.secondary }]}>
            PUZZLE
          </Text>
        </View>
        <View style={{ flex: 1 }} />
        <SoftIcon concept={concept} kind="settings" />
      </View>

      <View style={styles.homePreviewWrap}>
        <MiniBoard concept={concept} />
      </View>

      <View style={styles.homeCopy}>
        <Text style={[styles.levelEyebrow, { color: concept.secondary }]}>
          LEVEL 4
        </Text>
        <Text style={[styles.homeTitle, { color: concept.ink }]}>
          Clear the board
        </Text>
        <Text style={[styles.homeSub, { color: concept.secondary }]}>
          Choose the order. Follow the arrows.
        </Text>
      </View>

      <PrimaryButton concept={concept} label="Continue" meta="Level 4" />

      <View style={styles.selectorHeader}>
        <Text style={[styles.selectorTitle, { color: concept.ink }]}>Levels</Text>
        <Text style={[styles.selectorMeta, { color: concept.secondary }]}>
          3 of 20
        </Text>
      </View>
      <View style={styles.levelRow}>
        {[1, 2, 3, 4].map((level) => (
          <View
            key={level}
            style={[
              styles.levelTile,
              {
                borderRadius: concept.radius * 0.72,
                borderWidth: concept.outline,
                borderColor:
                  level < 4 ? concept.success : concept.boardEdge,
                backgroundColor:
                  level < 4 ? concept.surface : concept.board,
              },
            ]}
          >
            <Text
              style={[
                styles.levelNumber,
                { color: level < 4 ? concept.success : concept.ink },
              ]}
            >
              {level}
            </Text>
            <Text style={[styles.levelBest, { color: concept.secondary }]}>
              {level < 4 ? `BEST ${level === 1 ? 1 : 2}` : 'NEXT'}
            </Text>
          </View>
        ))}
      </View>
      <Text style={[styles.reset, { color: concept.secondary }]}>
        Reset progress
      </Text>
      <Text style={[styles.conceptStamp, { color: concept.secondary }]}>
        {concept.label}
      </Text>
    </View>
  );
}

function ConceptGame({
  concept,
  won,
}: {
  concept: Concept;
  won: boolean;
}) {
  return (
    <View style={styles.game}>
      <View style={styles.gameHeader}>
        <SoftIcon concept={concept} kind="home" />
        <View style={styles.gameLevel}>
          <Text style={[styles.gameLevelLabel, { color: concept.secondary }]}>
            LEVEL
          </Text>
          <Text style={[styles.gameLevelNumber, { color: concept.ink }]}>4</Text>
        </View>
        <View
          style={[
            styles.moveCapsule,
            {
              backgroundColor: concept.surface,
              borderColor: concept.boardEdge,
              borderWidth: concept.outline,
            },
          ]}
        >
          <Text style={[styles.moveNumber, { color: concept.ink }]}>
            {won ? 2 : 0}
          </Text>
          <Text style={[styles.moveLabel, { color: concept.secondary }]}>
            MOVES
          </Text>
        </View>
        <SoftIcon concept={concept} kind="restart" />
      </View>

      <Text style={[styles.gameInstruction, { color: concept.secondary }]}>
        Tap a clear arrow
      </Text>

      <View style={styles.boardSpace}>
        <PreviewBoard concept={concept} faded={won} />
        {won ? <WinState concept={concept} /> : null}
      </View>

      <View
        style={[
          styles.gameDock,
          {
            backgroundColor: concept.surface,
            borderColor: concept.boardEdge,
            borderWidth: concept.outline,
          },
        ]}
      >
        <View
          style={[
            styles.hintButton,
            {
              borderRadius: concept.radius * 0.72,
              backgroundColor: concept.agent,
            },
          ]}
        >
          <HintGlyph color={concept.arrow} />
          <Text style={[styles.hintText, { color: concept.arrow }]}>Hint</Text>
        </View>
        <Text style={[styles.dockText, { color: concept.secondary }]}>
          Find one clear path
        </Text>
      </View>
      <Text style={[styles.conceptStamp, { color: concept.secondary }]}>
        {concept.label}
      </Text>
    </View>
  );
}

function PreviewBoard({
  concept,
  faded = false,
}: {
  concept: Concept;
  faded?: boolean;
}) {
  const cell = 72;
  const boardSize = cell * 4 + 18;
  return (
    <View
      style={[
        styles.board,
        {
          width: boardSize,
          height: boardSize,
          borderRadius: concept.radius + 8,
          backgroundColor: concept.board,
          borderColor: concept.boardEdge,
          borderWidth: concept.outline + 1,
          opacity: faded ? 0.46 : 1,
          shadowColor: concept.ink,
        },
      ]}
    >
      <View style={styles.boardGrid}>
        {Array.from({ length: 16 }, (_, index) => (
          <View
            key={index}
            style={{
              width: cell,
              height: cell,
              borderColor: concept.slotLine,
              borderWidth: 0.7,
              backgroundColor: concept.slot,
            }}
          />
        ))}
      </View>
      <ConceptAgent concept={concept} x={9} y={81} size={64} direction={1} />
      <ConceptAgent concept={concept} x={81} y={153} size={64} direction={1} />
      <ConceptWall concept={concept} x={225} y={153} size={64} />
      <ConceptHazard concept={concept} x={225} y={9} size={64} />
    </View>
  );
}

function MiniBoard({ concept }: { concept: Concept }) {
  const positions = useMemo(
    () => [
      [12, 14, 1],
      [82, 14, 2],
      [152, 84, 0],
      [12, 84, 3],
    ],
    [],
  );
  return (
    <View
      style={[
        styles.miniBoard,
        {
          backgroundColor: concept.board,
          borderColor: concept.boardEdge,
          borderWidth: concept.outline + 1,
          borderRadius: concept.radius + 5,
          shadowColor: concept.ink,
        },
      ]}
    >
      {Array.from({ length: 9 }, (_, index) => (
        <View
          key={index}
          style={{
            position: 'absolute',
            left: 10 + (index % 3) * 70,
            top: 12 + Math.floor(index / 3) * 70,
            width: 68,
            height: 68,
            backgroundColor: concept.slot,
            borderColor: concept.slotLine,
            borderWidth: 0.7,
          }}
        />
      ))}
      {positions.map(([x, y, direction], index) => (
        <ConceptAgent
          key={index}
          concept={concept}
          x={x}
          y={y}
          size={58}
          direction={direction}
        />
      ))}
      <ConceptWall concept={concept} x={152} y={154} size={58} />
    </View>
  );
}

function ConceptAgent({
  concept,
  x,
  y,
  size,
  direction,
}: {
  concept: Concept;
  x: number;
  y: number;
  size: number;
  direction: number;
}) {
  const paper = concept.id === 'c';
  const blocky = concept.id === 'b';
  return (
    <View
      style={[
        styles.agent,
        {
          left: x + 3,
          top: y + 3,
          width: size,
          height: size,
          borderRadius: paper ? size * 0.22 : blocky ? 10 : size * 0.34,
          backgroundColor: concept.agentEdge,
        },
      ]}
    >
      <View
        style={{
          position: 'absolute',
          left: 0,
          right: 0,
          top: 0,
          height: size - (blocky ? 5 : 4),
          borderRadius: paper ? size * 0.22 : blocky ? 10 : size * 0.34,
          borderWidth: concept.outline,
          borderColor: concept.agentEdge,
          backgroundColor: concept.agent,
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        {concept.id === 'a' ? (
          <View
            style={{
              position: 'absolute',
              top: 7,
              left: 11,
              right: 11,
              height: 5,
              borderRadius: 4,
              backgroundColor: 'rgba(255,255,255,0.28)',
            }}
          />
        ) : null}
        {concept.id === 'c' ? (
          <View
            style={{
              position: 'absolute',
              top: 6,
              left: 8,
              width: size * 0.5,
              height: 7,
              borderRadius: 5,
              backgroundColor: 'rgba(255,249,238,0.28)',
              transform: [{ rotate: '-5deg' }],
            }}
          />
        ) : null}
        <View
          style={{
            transform: [{ rotate: `${direction * 90}deg` }],
          }}
        >
          <ArrowGlyph size={size * 0.56} color={concept.arrow} />
        </View>
      </View>
    </View>
  );
}

function ConceptWall({
  concept,
  x,
  y,
  size,
}: {
  concept: Concept;
  x: number;
  y: number;
  size: number;
}) {
  return (
    <View
      style={[
        styles.obstacle,
        {
          left: x + 5,
          top: y + 5,
          width: size - 4,
          height: size - 4,
          borderRadius: concept.id === 'b' ? 8 : concept.radius * 0.66,
          backgroundColor: concept.wall,
          borderColor: concept.wallLine,
          borderWidth: concept.outline + 1,
        },
      ]}
    >
      {[0, 1, 2].map((line) => (
        <View
          key={line}
          style={{
            width: '58%',
            height: concept.id === 'b' ? 4 : 2,
            marginVertical: 3,
            borderRadius: 4,
            backgroundColor: concept.wallLine,
          }}
        />
      ))}
    </View>
  );
}

function ConceptHazard({
  concept,
  x,
  y,
  size,
}: {
  concept: Concept;
  x: number;
  y: number;
  size: number;
}) {
  return (
    <View
      style={[
        styles.obstacle,
        {
          left: x + 5,
          top: y + 5,
          width: size - 4,
          height: size - 4,
          borderRadius: concept.id === 'b' ? 8 : concept.radius * 0.66,
          backgroundColor: concept.hazard,
          borderColor: concept.hazardInk,
          borderWidth: concept.outline + 1,
        },
      ]}
    >
      <HazardGlyph size={size * 0.52} color={concept.hazardInk} />
    </View>
  );
}

function WinState({ concept }: { concept: Concept }) {
  return (
    <View style={styles.win}>
      <View
        style={[
          styles.winBadge,
          {
            backgroundColor: concept.success,
            borderColor: concept.surface,
          },
        ]}
      >
        <CheckGlyph color={concept.surface} />
      </View>
      <Text style={[styles.winTitle, { color: concept.ink }]}>Level clear</Text>
      <View style={styles.winStats}>
        {[
          ['MOVES', '2'],
          ['BEST', '2'],
          ['PERFECT', '2'],
        ].map(([label, value]) => (
          <View
            key={label}
            style={[
              styles.winStat,
              {
                backgroundColor: concept.surface,
                borderColor: concept.boardEdge,
                borderWidth: concept.outline,
              },
            ]}
          >
            <Text style={[styles.winStatValue, { color: concept.ink }]}>
              {value}
            </Text>
            <Text style={[styles.winStatLabel, { color: concept.secondary }]}>
              {label}
            </Text>
          </View>
        ))}
      </View>
      <View
        style={[
          styles.nextButton,
          {
            borderRadius: concept.radius,
            backgroundColor: concept.success,
          },
        ]}
      >
        <Text style={[styles.nextText, { color: concept.surface }]}>Next</Text>
        <ArrowGlyph size={28} color={concept.surface} />
      </View>
      <View style={styles.homeSecondary}>
        <SoftIcon concept={concept} kind="home" />
      </View>
    </View>
  );
}

function PrimaryButton({
  concept,
  label,
  meta,
}: {
  concept: Concept;
  label: string;
  meta: string;
}) {
  return (
    <View
      style={[
        styles.primary,
        {
          borderRadius: concept.radius,
          backgroundColor: concept.agent,
          borderColor: concept.agentEdge,
          borderWidth: concept.outline,
        },
      ]}
    >
      <Text style={[styles.primaryText, { color: concept.arrow }]}>{label}</Text>
      <Text style={[styles.primaryMeta, { color: concept.arrow }]}>{meta}</Text>
      <ArrowGlyph size={28} color={concept.arrow} />
    </View>
  );
}

function BrandMark({ concept }: { concept: Concept }) {
  return (
    <View
      style={[
        styles.brandMark,
        {
          borderRadius: concept.id === 'b' ? 10 : concept.radius * 0.7,
          backgroundColor: concept.agent,
          borderColor: concept.agentEdge,
          borderWidth: concept.outline,
        },
      ]}
    >
      <ArrowGlyph size={31} color={concept.arrow} />
    </View>
  );
}

function SoftIcon({
  concept,
  kind,
}: {
  concept: Concept;
  kind: 'home' | 'restart' | 'settings';
}) {
  return (
    <View
      style={[
        styles.softIcon,
        {
          borderRadius: concept.id === 'b' ? 10 : concept.radius * 0.7,
          borderColor: concept.boardEdge,
          borderWidth: concept.outline,
          backgroundColor: concept.surface,
        },
      ]}
    >
      {kind === 'home' ? <HomeGlyph color={concept.ink} /> : null}
      {kind === 'restart' ? <RestartGlyph color={concept.ink} /> : null}
      {kind === 'settings' ? <SettingsGlyph color={concept.ink} /> : null}
    </View>
  );
}

function ArrowGlyph({ size, color }: { size: number; color: string }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 64 64">
      <Path
        d="M29 7a4 4 0 0 1 6 0l20 21c2 2 1 6-2 6H42v19c0 3-2 5-5 5H27c-3 0-5-2-5-5V34H11c-3 0-4-4-2-6L29 7Z"
        fill={color}
      />
    </Svg>
  );
}

function HazardGlyph({ size, color }: { size: number; color: string }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 64 64">
      <Path
        d="M31 7 56 51c2 4 0 7-5 7H13c-5 0-7-3-5-7L31 7Z"
        fill="none"
        stroke={color}
        strokeWidth="7"
        strokeLinejoin="round"
      />
      <Rect x="28" y="23" width="8" height="18" rx="4" fill={color} />
      <Circle cx="32" cy="49" r="4" fill={color} />
    </Svg>
  );
}

function CheckGlyph({ color }: { color: string }) {
  return (
    <Svg width={56} height={56} viewBox="0 0 64 64">
      <Path
        d="m14 33 12 12 24-27"
        fill="none"
        stroke={color}
        strokeWidth="9"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </Svg>
  );
}

function HintGlyph({ color }: { color: string }) {
  return (
    <Svg width={25} height={25} viewBox="0 0 32 32">
      <Path
        d="M16 4a9 9 0 0 0-5 16v3h10v-3a9 9 0 0 0-5-16Z"
        fill="none"
        stroke={color}
        strokeWidth="3"
        strokeLinejoin="round"
      />
      <Path d="M12 28h8" stroke={color} strokeWidth="3" strokeLinecap="round" />
    </Svg>
  );
}

function HomeGlyph({ color }: { color: string }) {
  return (
    <Svg width={27} height={27} viewBox="0 0 32 32">
      <Path
        d="m4 15 12-10 12 10v13h-8v-8h-8v8H4V15Z"
        fill="none"
        stroke={color}
        strokeWidth="3"
        strokeLinejoin="round"
      />
    </Svg>
  );
}

function RestartGlyph({ color }: { color: string }) {
  return (
    <Svg width={27} height={27} viewBox="0 0 32 32">
      <Path
        d="M7 10h7V3M8 8a12 12 0 1 1-3 12"
        fill="none"
        stroke={color}
        strokeWidth="3"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </Svg>
  );
}

function SettingsGlyph({ color }: { color: string }) {
  return (
    <Svg width={27} height={27} viewBox="0 0 32 32">
      <Path
        d="M7 8h18M7 16h18M7 24h18"
        stroke={color}
        strokeWidth="3"
        strokeLinecap="round"
      />
      <Circle cx="12" cy="8" r="3" fill={color} />
      <Circle cx="21" cy="16" r="3" fill={color} />
      <Circle cx="14" cy="24" r="3" fill={color} />
    </Svg>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  safe: {
    flex: 1,
    paddingTop:
      Platform.OS === 'android' ? NativeStatusBar.currentHeight ?? 0 : 0,
  },
  hiddenLeft: {
    position: 'absolute',
    left: 0,
    top: 72,
    width: 64,
    height: 64,
  },
  hiddenRight: {
    position: 'absolute',
    right: 0,
    top: 72,
    width: 64,
    height: 64,
  },
  home: {
    flex: 1,
    paddingHorizontal: 22,
    paddingTop: 18,
  },
  logoRow: {
    minHeight: 58,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  brandMark: {
    width: 52,
    height: 52,
    alignItems: 'center',
    justifyContent: 'center',
  },
  brand: {
    fontSize: 23,
    lineHeight: 26,
    fontWeight: '900',
    letterSpacing: 1,
  },
  brandSmall: {
    fontSize: 10,
    lineHeight: 14,
    fontWeight: '800',
    letterSpacing: 4.2,
  },
  homePreviewWrap: {
    marginTop: 18,
    minHeight: 240,
    alignItems: 'center',
    justifyContent: 'center',
  },
  miniBoard: {
    width: 230,
    height: 230,
    position: 'relative',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.14,
    shadowRadius: 18,
    elevation: 6,
  },
  homeCopy: {
    marginTop: 6,
    alignItems: 'center',
  },
  levelEyebrow: {
    fontSize: 11,
    lineHeight: 15,
    fontWeight: '800',
    letterSpacing: 2.4,
  },
  homeTitle: {
    marginTop: 3,
    fontSize: 29,
    lineHeight: 34,
    fontWeight: '900',
  },
  homeSub: {
    marginTop: 3,
    fontSize: 14,
    lineHeight: 19,
    fontWeight: '600',
  },
  primary: {
    marginTop: 18,
    minHeight: 62,
    paddingHorizontal: 22,
    flexDirection: 'row',
    alignItems: 'center',
  },
  primaryText: {
    fontSize: 20,
    fontWeight: '900',
  },
  primaryMeta: {
    marginLeft: 10,
    flex: 1,
    fontSize: 13,
    fontWeight: '700',
    opacity: 0.76,
  },
  selectorHeader: {
    marginTop: 20,
    flexDirection: 'row',
    alignItems: 'center',
  },
  selectorTitle: {
    flex: 1,
    fontSize: 21,
    lineHeight: 26,
    fontWeight: '900',
  },
  selectorMeta: {
    fontSize: 13,
    fontWeight: '700',
  },
  levelRow: {
    marginTop: 11,
    flexDirection: 'row',
    gap: 9,
  },
  levelTile: {
    flex: 1,
    aspectRatio: 0.86,
    alignItems: 'center',
    justifyContent: 'center',
  },
  levelNumber: {
    fontSize: 24,
    fontWeight: '900',
  },
  levelBest: {
    marginTop: 5,
    fontSize: 8,
    fontWeight: '800',
    letterSpacing: 0.6,
  },
  reset: {
    marginTop: 16,
    alignSelf: 'center',
    fontSize: 12,
    fontWeight: '700',
  },
  conceptStamp: {
    position: 'absolute',
    bottom: 6,
    alignSelf: 'center',
    fontSize: 9,
    fontWeight: '700',
    letterSpacing: 1.1,
    opacity: 0.58,
  },
  game: {
    flex: 1,
    paddingHorizontal: 18,
    paddingTop: 13,
  },
  gameHeader: {
    height: 58,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  softIcon: {
    width: 48,
    height: 48,
    alignItems: 'center',
    justifyContent: 'center',
  },
  gameLevel: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  gameLevelLabel: {
    fontSize: 9,
    lineHeight: 11,
    fontWeight: '800',
    letterSpacing: 2,
  },
  gameLevelNumber: {
    fontSize: 28,
    lineHeight: 31,
    fontWeight: '900',
  },
  moveCapsule: {
    height: 46,
    minWidth: 76,
    paddingHorizontal: 12,
    borderRadius: 16,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 5,
  },
  moveNumber: {
    fontSize: 21,
    fontWeight: '900',
  },
  moveLabel: {
    fontSize: 8,
    fontWeight: '800',
    letterSpacing: 0.7,
  },
  gameInstruction: {
    marginTop: 8,
    textAlign: 'center',
    fontSize: 12,
    fontWeight: '700',
  },
  boardSpace: {
    flex: 1,
    minHeight: 386,
    alignItems: 'center',
    justifyContent: 'center',
  },
  board: {
    padding: 9,
    position: 'relative',
    shadowOffset: { width: 0, height: 11 },
    shadowOpacity: 0.16,
    shadowRadius: 19,
    elevation: 7,
  },
  boardGrid: {
    width: 288,
    height: 288,
    flexDirection: 'row',
    flexWrap: 'wrap-reverse',
    overflow: 'hidden',
    borderRadius: 14,
  },
  agent: {
    position: 'absolute',
    zIndex: 3,
  },
  obstacle: {
    position: 'absolute',
    zIndex: 2,
    alignItems: 'center',
    justifyContent: 'center',
  },
  gameDock: {
    height: 68,
    marginBottom: 22,
    borderRadius: 22,
    padding: 8,
    flexDirection: 'row',
    alignItems: 'center',
  },
  hintButton: {
    height: 50,
    minWidth: 106,
    paddingHorizontal: 14,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  hintText: {
    fontSize: 15,
    fontWeight: '900',
  },
  dockText: {
    flex: 1,
    paddingHorizontal: 14,
    fontSize: 13,
    fontWeight: '700',
  },
  win: {
    position: 'absolute',
    left: 0,
    right: 0,
    top: 12,
    bottom: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  winBadge: {
    width: 82,
    height: 82,
    borderRadius: 41,
    borderWidth: 5,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#17213A',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.16,
    shadowRadius: 12,
    elevation: 8,
  },
  winTitle: {
    marginTop: 12,
    fontSize: 30,
    fontWeight: '900',
  },
  winStats: {
    marginTop: 16,
    flexDirection: 'row',
    gap: 8,
  },
  winStat: {
    width: 82,
    minHeight: 64,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
  },
  winStatValue: {
    fontSize: 22,
    fontWeight: '900',
  },
  winStatLabel: {
    marginTop: 1,
    fontSize: 8,
    fontWeight: '800',
    letterSpacing: 0.8,
  },
  nextButton: {
    marginTop: 17,
    width: 252,
    height: 58,
    paddingHorizontal: 24,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 14,
  },
  nextText: {
    fontSize: 20,
    fontWeight: '900',
  },
  homeSecondary: {
    marginTop: 8,
  },
});
