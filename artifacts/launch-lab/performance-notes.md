# Launch Lab performance notes

Date: 2026-07-28

## Scope

This pass changes visual production only. Engine rules, solver logic, level
layouts, goals, move limits, persistence, and dependency versions are
unchanged.

## Architecture preserved

- Block movement, squash, collision compression, exhaust, gravity, match
  collapse, board impulse, combo readout, and local energy particles use
  Reanimated shared values and animated styles.
- No React state update occurs on an animation frame.
- `ArcadeBoard` and `ArcadeBlockSprite` remain memoized.
- Stable block press callbacks and a value-based sprite comparator avoid
  rerendering unaffected modules.
- Gameplay state commits after each resolution timeline, as before.
- Audio assets preload once and release on unmount.
- Added SVG geometry is local and static; it does not allocate per frame.

## Cost controls

- No blur is used over gameplay.
- No animated large-area shadow is used.
- The ambient laboratory motion is one small transform-only decoration.
- Energy effects are bounded to ten particles and one ring per match group.
- There is no continuous full-screen particle system.
- Board lighting is an opacity-only local overlay.
- The x4 camera response transforms only the chamber wrapper and ends in
  180 ms.

## Reduced Motion

The app reads Android/iOS Reduced Motion through `AccessibilityInfo` and
subscribes to runtime changes. Travel, collapse, particles, ambient motion, and
camera impulse collapse to zero-duration or static feedback. Gameplay
orchestration, move accounting, and interaction guards remain unchanged.

## Runtime review

Runtime review uses the installed Pixel 8 AVD at 1080x2400 physical pixels,
approximately 412x915 dp. Evidence includes Levels 1 and 10, blocked feedback,
combo presentation, level intro, pause, victory, and failure.

Screen recording is intentionally treated as evidence rather than a frame-time
benchmark because encoder overhead changes frame pacing. A debug `gfxinfo`
sample is recorded separately in the final validation report. Release-mode
Android frame pacing remains a separate pre-production gate, consistent with
the merged vertical-slice limitation.

## Pixel 8 AVD debug sample

The densest Level 10 solver route was replayed through the same public block
handler with screen recording disabled. `dumpsys gfxinfo host.exp.exponent`
reported:

| Metric | Result |
| --- | ---: |
| Total frames | 738 |
| Janky frames | 100 (13.55%) |
| 50th percentile | 32 ms |
| 90th percentile | 48 ms |
| 95th percentile | 65 ms |
| 99th percentile | 109 ms |
| GPU 50th percentile | 13 ms |
| GPU 90th percentile | 20 ms |
| GPU 95th percentile | 21 ms |
| Missed Vsync | 15 |
| Slow UI-thread events | 82 |
| Slow draw-command events | 95 |

This is an Expo Go development measurement, not a release acceptance result.
It improves the prior debug baseline jank ratio of 22.64%, but it does not
prove stable 60 FPS: median UI frame time is still above 16.7 ms and the 95th
percentile remains 65 ms. The visual pass therefore makes no release-mode frame
pacing claim. A profile/release binary on physical mid-range Android hardware
remains the appropriate pre-production gate.
