# Arrow Puzzle production art bible

Status: approved implementation direction for Production v3.

Selected direction: **Premium Soft Minimal**.

## Product expression

Arrow Puzzle should feel like a small, well-made physical logic object: calm at
rest, crisp on touch, and satisfying in motion. The board is always the hero.
Interface chrome supports the next decision and then gets out of the way.

Three words: **clear, tactile, composed**.

Avoid:

- control-room, sci-fi, HUD, neon, glow, and route-map language;
- character faces, eyes, badges, random token colors, or person-like avatars;
- giant slogans, stacked marketing cards, shelf labels, and oversized replay
  controls;
- casino celebration, full-screen confetti, large trophy circles, and persistent
  particles;
- a border, shadow, gradient, and fill all competing on the same element.

## Color system

| Role | Token | Value | Use |
| --- | --- | --- | --- |
| Canvas warm | `canvasWarm` | `#F5F3EE` | top of app background |
| Canvas cool | `canvasCool` | `#EAEEF4` | lower background and depth separation |
| Surface | `surface` | `#FCFBF8` | controls, result card, settings sheet |
| Surface muted | `surfaceMuted` | `#E9EDF3` | cells and disabled controls |
| Board | `board` | `#DDE3EC` | board field |
| Board edge | `boardEdge` | `#C8D0DE` | board rim and grid |
| Ink | `ink` | `#263149` | primary text and icons |
| Ink muted | `inkMuted` | `#748096` | secondary text |
| Agent | `agent` | `#596CD0` | every normal agent body |
| Agent edge | `agentEdge` | `#4355B8` | lower tactile edge |
| Arrow | `arrow` | `#FFF9EA` | agent arrow and light icon details |
| Accent | `accent` | `#E9826F` | selected/hint accent only |
| Success | `success` | `#4AA77A` | completion and solved levels |
| Hazard | `hazard` | `#E8A24C` | hazard body |
| Hazard ink | `hazardInk` | `#7F4A22` | hazard glyph |
| Wall | `wall` | `#455066` | wall body |
| Wall line | `wallLine` | `#6A758A` | wall grooves |
| Danger | `danger` | `#D85D62` | blocked border and destructive action |

Gradients are low-contrast atmosphere, never information. The app canvas may
blend `canvasWarm` to `canvasCool`. Agents, walls, hazards, and buttons use
solid fills so their states remain unambiguous.

## Typography

Use the platform sans-serif in the first production pass; do not add a font
dependency merely to create novelty.

| Style | Size / line | Weight | Tracking |
| --- | --- | --- | --- |
| Display | 32 / 36 | 800 | -0.5 |
| Screen title | 24 / 29 | 800 | -0.25 |
| Level number | 26 / 30 | 800 | 0 |
| Body | 16 / 22 | 600 | 0 |
| Button | 17 / 21 | 800 | 0 |
| Label | 12 / 16 | 800 | 1.6, uppercase |
| Caption | 12 / 17 | 600 | 0 |

Numerals use tabular alignment where the platform supports it. Keep labels
short; no line of gameplay instruction should exceed 38 characters at 360 dp.

## Spacing, shape, and depth

Base spacing unit: 4 dp. Primary steps: 4, 8, 12, 16, 20, 24, 32.

- Minimum touch target: 48x48 dp.
- Compact icon control: 52x52 dp.
- Standard corner radius: 16 dp.
- Large control/result radius: 22 dp.
- Board radius: `min(22 dp, cellSize * 0.24)`.
- Agent radius: `cellSize * 0.22`.
- Standard outline: 1 dp; selected/blocked outline: 2 dp.
- Interactive elevation: one short, soft shadow only
  (`y=5`, blur-equivalent 10–14, 12–16% opacity).
- Static cards do not receive independent shadows unless they overlap another
  plane.

The tactile agent edge is a 5–7% darker lower layer offset by at most 4% of the
token size. It must not resemble a 3D extruded game block.

## Board composition

- Board width: 92–96% of available screen width.
- A single shared geometry object owns cell size, grid width/height, origin,
  centers, and exit distance.
- Rectangular boards are centered.
- Agent body: 80–90% of cell size.
- Arrow glyph: 52–56% of agent body; it must remain readable at the smallest
  supported cell.
- Cell lines are quiet and never stronger than the board rim.
- Empty cells remain visually empty; do not add dots, route traces, or ambient
  travel loops.
- Walls and hazards occupy the same 80–90% cell envelope as agents.

GameScreen has no `ScrollView`. Its vertical stack is: safe area, compact header,
one-line guidance/feedback, flexible board stage, compact action row. Flexible
space belongs around the board, not between unrelated cards.

## Production vector language

All gameplay art is authored SVG rendered with `react-native-svg`. Source SVG
files live under `src/assets/production`; React Native wrappers may expose size,
color, and accessibility props.

- Viewbox: 64x64 for token art, 24x24 for interface glyphs.
- Stroke caps and joins: round.
- UI stroke: 2–2.25 units in a 24-unit viewbox.
- Gameplay stroke: 3–4 units in a 64-unit viewbox.
- Do not mix filled Ionicons with authored outline glyphs on the same control
  row.
- The directional arrow uses one original path rotated around the exact center.
- Cosmetic variants may alter only the small top highlight/notch treatment;
  body color, silhouette, arrow, hit box, and mechanics remain identical.

### Agent

One rounded-square body, darker lower edge, cream arrow, and a restrained
top-left highlight. No face, badge, number, or per-agent color. Four deterministic
cosmetic variants are selected from the numeric portion of `person.id` modulo
four and are stable across movement and rotation.

### Wall

Charcoal rounded square with a slightly lighter inset edge and three short
horizontal grooves. It reads as immovable mass without brick texture.

### Hazard

Amber rounded square with dark amber original warning/impact glyph. It must be
distinguishable by both color and silhouette/detail.

## Screen rules

### Home

Use a compact brand row, settings control, one live board preview, a direct
Continue button, and an efficient level selector. The preview demonstrates the
mechanic; it is not a hero bitmap. Progress is shown once. Reset is subordinate
and protected by confirmation.

### Game

Home, level number, move count, and Restart fit in one compact header. The board
gets visual priority. Hint is a single compact action, not a wide explanatory
card after the player understands the mechanic. During movement there is exactly
one visible token representation.

### Win

Keep the cleared board context visible. Present an opaque surface anchored to
the lower part of the screen with “Level clear”, moves/best/perfect, primary
Next, and a secondary Home action. Use 4–8 brief particles at most. Never place
critical text over a translucent board.

### Settings

Use one surface with Sound, Haptics, Reduced motion, and Reset progress. Switches
and rows share 48 dp minimum height. Destructive reset uses `danger` only after
the user opens its confirmation.

## Motion behavior

| Event | Normal motion | Reduced motion |
| --- | --- | --- |
| Button press | 90 ms to 0.97 scale, 120 ms return | opacity only, 80 ms |
| Token press | 80 ms to 0.96, 140 ms spring return | 70 ms opacity |
| Blocked | 250 ms, 5–7 dp horizontal shake | border flash, 180 ms |
| Hint | 1.8 s restrained accent ring | same ring, no pulse |
| Launch | distance-based 260–420 ms | 120 ms fade/translate |
| Panic rotation | one clockwise 90° turn, staggered 70 ms | instant direction with 180 ms halo |
| Win | result card 260 ms rise + 4–8 particles | 140 ms fade, no particles |

Motion never changes mechanics or callback order. Session guards remain the
authority for every completion and delay.

## Sound and haptics

Sound is short, dry, and low-pitched enough to avoid arcade harshness. Required
cues: button tap, token press, blocked, launch, exit, rotation, hint, and win.
Avoid musical loops and long tails.

Haptics:

- selection: light;
- blocked: notification warning;
- exit/rotation: light;
- win: notification success.

Sound and haptics obey their settings independently. Reduced motion does not
silence feedback.

## Accessibility and QA

- Primary text contrast target: WCAG AA against its surface.
- State is never color-only: hazards have a glyph, walls have grooves, selected
  tokens have a ring, blocked tokens shake/flash a border.
- Every control has an accessibility label and role.
- Verify 360x800 and approximately 412x915 without clipped controls.
- Verify dense 5x5 boards at the smallest resulting token and arrow sizes.
- Capture store/evidence screenshots from the running Android app only.
