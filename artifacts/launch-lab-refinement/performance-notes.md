# Launch Lab art-refinement performance notes

Date: 2026-07-28

## Architecture and cost controls

- Launch, gravity, match, blocked compression, board reaction, light sweep,
  and local VFX remain Reanimated shared-value animations.
- React state commits orchestration steps; it is not updated every frame.
- `ArcadeBoard` and `ArcadeBlockSprite` remain memoized.
- There is no blur, gradient, animated large-area shadow, or continuous
  particle emitter.
- The environment has one restrained transform-only ambient object.
- Sounds remain preloaded and are disposed on unmount.
- Dependency versions are unchanged.

## Densest-cascade sample

An exhaustive check of every legal first move in all ten arcade levels found
the densest initial cascade at Level 1 block `l1-c1-d0`: two match stages
(`combo x2`) in one launch. It was profiled separately on the installed Pixel
8 AVD at 1080x2400 with Android screen recording disabled.

`dumpsys gfxinfo host.exp.exponent` reported:

| Metric | Result |
| --- | ---: |
| Total rendered frames in the sampled Expo host window(s) | 790 |
| Janky frames | 101 (12.78%) |
| CPU p50 | 34 ms |
| CPU p90 | 48 ms |
| CPU p95 | 53 ms |
| GPU p50 | 16 ms |
| GPU p90 | 19 ms |
| GPU p95 | 25 ms |
| Missed Vsync | 2 |
| Slow UI-thread events | 71 |
| Slow draw-command events | 100 |

This is an Expo Go development-host measurement. Expo Go contributes host
windows and debug overhead, so the absolute frame count and timings are not a
release acceptance result. The sample does not demonstrate stable 60 FPS:
both CPU median and GPU p95 exceed 16.7 ms. No performance improvement is
claimed from jank percentage alone. A release/profile build on physical
mid-range Android hardware remains a pre-production gate.

The 55-second Level 1 evidence video was recorded separately and was not used
for profiling because Android screen encoding materially changes frame pacing.
