# Launch Lab visual bible

## Product statement

Launch Lab presents the 7x9 arcade puzzle as a playful toy-rocket laboratory.
Every surface belongs to one material family: warm molded plastic, cream safety
trim, dark teal machinery, and bright status lighting. Gameplay stays visually
dominant. Levels 1–3 use five populated rows so the launch chamber reads as a
toy playfield from the first store screenshot, while the remaining rows still
communicate launch distance.

## Palette

| Role | Color | Use |
| --- | --- | --- |
| Laboratory sky | `#66CFE3` | primary environment |
| Light atmosphere | `#B9F1E8` | restrained ambient shape |
| Warm machine | `#F07B38` | launch chamber and primary structure |
| Safety cream | `#FFF2CD` | thick trim, legibility, highlights |
| Machine ink | `#172B3B` | HUD, labels, module symbols |
| Chamber | `#17394A` | board surface |
| Electric light | `#B7F7FF` | match and reactor energy |
| Coral module | `#FF5D62` | module family 1 |
| Cyan module | `#19C3DB` | module family 2 |
| Lime module | `#78D443` | module family 3 |
| Sun module | `#FFC53D` | module family 4 |
| Violet module | `#9B6CE8` | module family 5 |

Color is never the only block identifier. Coral uses bars, cyan uses dots,
lime uses a cross, sun uses a chevron, and violet uses a diamond.

## Materials and lighting

- Toy modules use a saturated molded-plastic face, darker structural shell,
  light top bevel, shaded side bevel, and compact contact shadow.
- Direction symbols sit in cream physical instrument plates with dark,
  high-contrast arrows. They are not rendered as button labels.
- Machinery uses orange structural plastic, cream safety trim, dark teal
  insets, visible rivets, rails, and status lamps.
- The illustrated environment uses flat opaque shapes. There is no blur,
  glass, translucent card material, generic gradient, or animated large-area
  shadow.
- Lighting is functional: cyan indicates chamber energy, green indicates
  ready state, yellow indicates charge, and coral indicates collision/failure.

## Typography

The system uses the platform sans-serif in heavy weights only; no third-party
font is bundled.

- Display: 27–30, weight 900, tight tracking.
- HUD numerals: 26–34, weight 900.
- Control text: 15, weight 900, `0.8` tracking.
- Machine labels: 9–12, weight 900, wide tracking, used only when meaningful.
- Body/support copy: 13–15, weight 800–900.

Text is short, high-contrast, and sentence case only where the robot speaks.
Persistent `LEVEL 01` and level-name footer labels are not used.

## Spacing and shape

Base spacing units are 4, 8, 12, 16, 24, and 32.

- Interactive targets are at least 48 dp.
- The refined board frame is 16 dp wider than its 7-column interior.
- Modal surfaces use 20–25 dp corner radii; persistent HUD elements do not
  nest card surfaces.
- Module corners scale with the cell (`14–17%` radius), keeping the same toy
  construction from 38 through 54 dp cells.
- Capsules are reserved for in-world indicator hardware. Application-style
  rows of pills are prohibited.

## Board and level framing

- The 7x9 board is a magnetic launch chamber with restrained side rails, rivets,
  launch gate, seven guide rails, and a magnetic floor.
- Levels 1–3 begin with five visible module rows, no initial match, and short
  solver minima. Empty launch rows remain functional rather than decorative.
- The persistent chamber title plate and decorative bottom BAY panel are
  removed. A compact three-lamp cap carries the machinery tier without
  competing with modules.
- Level 10 uses the exact same geometry and material rules; its increased
  density is expressed through module mass, not a separate skin.

## Block states

| State | Visual behavior |
| --- | --- |
| Idle | authored side tabs, compact bevel stack, integrated octagonal arrow plate, unique marking |
| Pressed | 0.91 squash over 80 ms |
| Blocked impact | directional compression, short displacement, physical spark/bumper contact, spring return |
| Launch | directional squash followed by accelerated travel and compact exhaust |
| Match | electric ring, scale charge, collapse, local energy particles |
| Disabled | 72% opacity while retaining direction and marking contrast |

At 50% screenshot scale, the cream direction plate, dark arrow, silhouette,
and lower-left secondary mark remain separable.

## Motion timing

| Motion | Timing |
| --- | ---: |
| Press squash | 80 ms |
| Launch travel | 220 ms |
| Gravity / magnetic pull | 270 ms |
| Match collapse | 220 ms |
| Cascade delay | 90 ms |
| Combo readout occupancy | 360 ms |

Transform and opacity animation run through Reanimated shared values. React
state does not update every frame. Reduced Motion collapses travel and particle
durations to zero while preserving committed game-state changes and static
feedback.

## VFX rules

- Exhaust is local to the launched module and ends before the next resolution
  step.
- Matches use one local energy ring and ten bounded particles. There is no
  continuous full-screen emitter.
- Combo x2 uses an illuminated chamber readout.
- Combo x3 raises chamber-light energy and layers the existing local audio
  cues.
- Combo x4+ adds a controlled frame impulse and robot overload response.
- Combo feedback never blocks board input or covers active cells and occupies
  the board for no more than 400 ms.
- Blocked feedback must show directional compression and contact energy, never
  a shake alone.

## Robot usage

The original robot lab assistant uses one chassis and six authored states:
neutral, teaching, excited, overload, victory, and failure. Antenna light,
eyes, mouth, and arm pose change while its silhouette and materials stay
constant. It appears only for startup/intro, the first tutorial response,
major combo, victory, and failure. Runtime messages are anchored above the
chamber and do not overlap active cells.

## Startup and result flow

- The user-facing name is **Launch Lab**; Android package identity remains
  `com.arrowpuzzlegame.app`.
- Native and in-app splash surfaces use the same flat cyan, ink, coral, cream,
  and sun palette. They contain no update/debug status copy.
- Splash fades directly into the level intro. The primary intro action is
  `PLAY`.
- Victory is staged as board reaction, chamber-light sweep, robot response,
  then a fixed 136 dp bottom reveal.
- The first three victory stages keep the full board visible. The final reveal
  keeps most of the board visible and exposes one primary `NEXT` action.

## Accessibility

- Color is redundant with a unique marking and a consistent high-contrast
  direction plate.
- Every module exposes family/color, direction, and path availability through
  an accessibility label.
- HUD values expose complete spoken labels; icon-only controls expose button
  labels and roles.
- Direction arrows meet strong light/dark contrast and remain the largest
  feature on each module.
- Controls meet the 48 dp target minimum.
- Reduced Motion is observed from the operating system and avoids travel,
  camera impulse, and particle duration while retaining state feedback.
- Fixed-height display labels fit to one line and cap decorative scaling at
  120%; supporting copy may scale to 130%.
- No effect relies on flicker, color alone, or audio alone.
