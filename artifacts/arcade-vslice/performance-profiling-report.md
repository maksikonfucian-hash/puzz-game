# Arcade Block Vertical Slice — performance profiling

Date: 2026-07-28

## Target

The product target is stable 60 FPS on Android. This report separates verified
architecture from measured runtime behavior and does not treat a debug result
as release acceptance.

## Architecture review

Verified in source:

- block motion, squash, trail, impact, collapse, match, combo, and particle
  animation use Reanimated shared values;
- animated styles are limited to transform and opacity;
- React state is not updated every animation frame;
- `ArcadeBoard` and `ArcadeBlockSprite` are memoized;
- block props use a value comparator and the tap callback is stable, so
  unchanged sprites skip React renders across lock and resolution phases;
- interaction locking is applied once at board level through `pointerEvents`;
- gameplay state is committed once after the resolution timeline completes;
- sounds are preloaded before interaction and released on unmount;
- the slice uses no blur or animated shadow;
- all visual assets are code-native and all four WAV cues are local.

## Runtime setup

- Pixel 8 Android Virtual Device;
- 1080x2400 physical viewport;
- density 420, approximately 412x915 dp;
- Expo Go / development bundle;
- Level 10 deterministic ten-move solver route;
- `dumpsys gfxinfo host.exp.exponent reset` immediately before replay;
- Android screen recording disabled for the measured pass.

## Measured debug result

`dumpsys gfxinfo` reported:

| Metric | Result |
| --- | ---: |
| Total frames rendered | 212 |
| Janky frames | 48 (22.64%) |
| 50th percentile | 24 ms |
| 90th percentile | 53 ms |
| 95th percentile | 61 ms |
| 99th percentile | 77 ms |
| Missed Vsync | 1 |
| Slow UI thread events | 22 |
| Slow draw-command events | 36 |

This does not pass the 60 FPS product target. It is also not a release-mode
measurement: Expo Go includes the development runtime, developer services, and
host application overhead, while the scripted ADB taps increase reported input
latency. The result is useful as a conservative development baseline only.

## Release profiling blocker

Android Metro export succeeds, but local native debug/release builds on this
Windows host fail before installation in the external NDK/CMake link stage.
Attempts from the Unicode workspace and an ASCII temporary copy reached native
linking but did not produce an installable app. No APK, signing material, or
native build output is included in the repository.

Consequently, this report does not claim stable 60 FPS. Release acceptance
requires:

1. build an installable release/profile binary on a clean supported Android
   build host;
2. profile Levels 1, 5, and 10 on a physical mid-range Android device;
3. capture Perfetto or release `gfxinfo` without screen recording;
4. verify frame pacing during the largest cascade and combo particle burst;
5. accept only if the 95th percentile is at or below 16.7 ms with no sustained
   jank cluster.

## Bundle validation

The Android Expo export completes successfully. The generated Hermes bundle was
approximately 2.85 MB during the validation pass and included only the four new
arcade WAV assets from the slice. Export output is intentionally excluded from
version control.
