# Arcade Block Vertical Slice — implementation report

Date: 2026-07-28

## Status

The repository default app now opens a separate arcade vertical slice. The
previous pastel/glass product remains available only as technical-prototype
source and was not iterated as the visual foundation.

Delivered:

- one playable screen with a 7x9 field;
- three core mechanics: directional launch, gravity, and 3+ color matching;
- cascade combo resolution;
- goal and move-limit state;
- ten handcrafted, unique, solver-validated levels;
- chunky saturated toy-block presentation;
- launch squash/acceleration/trail, blocked impact, collapse, match particles,
  escalating combo callout, four distinct original sound cues, and haptics;
- Reanimated transform/opacity choreography on the UI thread;
- Android videos for Levels 1, 5, and 10.

Explicitly not added:

- Home redesign;
- level map;
- monetization;
- production signing;
- new content for the legacy mechanic.

## Mechanics and state model

A launch is legal only when every cell between the tapped block and the board
edge is empty. A blocked tap does not spend a move or advance the goal. A
successful launch removes exactly one block, advances the launch goal once, and
spends exactly one move.

After a successful launch, each column compacts to the bottom. All
orthogonally-connected groups of at least three blocks with the same color are
removed simultaneously. Gravity and match detection repeat until stable; each
additional match pass increments the combo.

The pure engine returns a resolution timeline (`launch`, `gravity`, `match`)
that the view animates without mutating gameplay state per frame.

## Level validation

All ten boards are explicit 7x9 layouts with no overlaps, duplicate IDs,
out-of-bounds blocks, or initial matches. Solver minimums form this progression:

| Level | Goal | Move limit | Solver minimum |
| ---: | ---: | ---: | ---: |
| 1 | 5 | 7 | 5 |
| 2 | 6 | 8 | 6 |
| 3 | 6 | 9 | 6 |
| 4 | 7 | 10 | 7 |
| 5 | 7 | 10 | 7 |
| 6 | 8 | 11 | 8 |
| 7 | 8 | 12 | 8 |
| 8 | 9 | 12 | 9 |
| 9 | 9 | 13 | 9 |
| 10 | 10 | 14 | 10 |

The validator also reports visited states and average branching for every level.

The requested 60–120 second average remains a design target, not a measured
claim. Deterministic capture runs are intentionally faster than human
exploration and do not constitute a retention or playtime study.

## Rendering and feedback

- `ArcadeBoard` and every block sprite are memoized.
- React state changes only at resolution phase boundaries.
- Per-frame movement, scale, rotation, and opacity live in Reanimated shared
  values and worklets.
- No frame callback writes React state.
- The board does not use blur, animated shadows, image textures, or gradients.
- Sound players are created during preload and released on unmount.
- Haptics distinguish successful launch, collision, match, and large combo.

## Android evidence

Device: installed Pixel 8 AVD, 1080x2400 physical viewport at density 420
(approximately 412x915 dp).

Unedited runtime evidence:

- `android/level-1-gameplay.mp4`
- `android/level-5-gameplay.mp4`
- `android/level-10-gameplay.mp4`
- `android/level-1-initial-1080x2400.png`
- `android/level-1-win.png`

The three MP4 files were recorded with Android `screenrecord`. Each file has an
MP4 `ftypmp42` header, and the final runtime state was separately inspected:
Level 1 reached 5/5, Level 5 reached 7/7, and Level 10 reached 10/10.

## Remaining qualification

Release-mode frame pacing is not proven. The current Windows native build path
failed in the Android NDK/CMake link environment before an installable release
binary could be produced. See `performance-profiling-report.md` for the measured
Expo Go result and the exact acceptance boundary.

`npm ci` succeeds, but the current 2026 advisory database reports 28 findings
in the production dependency tree (8 moderate, 20 high). The available
automatic fixes require major Expo/React Native upgrades, so no force-fix was
applied inside this vertical-slice change. Dependency remediation remains a
separate release gate.
