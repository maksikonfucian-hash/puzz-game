# Arrow Puzzle — Arcade Vertical Slice

The default app is a separate playable vertical slice built around a new 7x9
arcade loop. The previous pastel/glass Arrow Puzzle is retained in the
repository as a technical prototype only; it is not the visual or mechanical
foundation for this slice.

## Vertical slice

- Tap a colored arrow block to launch it when its path to the edge is clear.
- Every successful launch removes one block and spends one move.
- Remaining blocks collapse under gravity.
- Orthogonally connected groups of 3+ matching colors clear automatically.
- Consecutive clears increase the combo chain.
- Ten handcrafted levels have explicit launch goals and move limits.
- The default build opens directly into one gameplay screen with a minimal
  goal/moves/pause HUD. There is no Home redesign, level map, monetization, or
  production signing.

The visual system uses saturated, beveled toy blocks on solid surfaces. The
slice does not use blur, glassmorphism, pastel gradients, decorative cards, or
pill-heavy UI.

## Launch Lab visual production

The arcade slice now uses the Launch Lab production system: a warm toy-rocket
laboratory, physical magnetic launch chamber, five marked rocket-module
families, large integrated direction plates, local exhaust and energy effects,
an in-world combo reactor, and a small robot assistant for milestone moments.
The focused art-refinement pass turns Level 1 into the hero composition:
Levels 1–3 now open with five populated rows, the frame and HUD are lighter,
the display name and startup are branded as Launch Lab, module silhouettes are
more authored, and victory unfolds in four in-world stages. Core launch,
gravity, match, and cascade rules remain unchanged; every edited level is
solver validated.

The visual system and accessibility rules are documented in
[`artifacts/launch-lab/visual-bible.md`](artifacts/launch-lab/visual-bible.md).
Asset provenance and performance constraints are documented in
[`artifacts/launch-lab/asset-provenance.md`](artifacts/launch-lab/asset-provenance.md)
and
[`artifacts/launch-lab/performance-notes.md`](artifacts/launch-lab/performance-notes.md).
Refinement screenshots, the unedited Level 1 video, before/after comparison,
performance sample, and full validation are indexed in
[`artifacts/launch-lab-refinement/README.md`](artifacts/launch-lab-refinement/README.md).
The final native/runtime, bug, accessibility, code, performance, validation,
and provenance review is indexed in
[`artifacts/launch-lab-final-pass/README.md`](artifacts/launch-lab-final-pass/README.md).

## Run locally

Node.js 20 is used in CI.

```bash
npm install
npm start
```

For an Android device or emulator:

```bash
npm run android
```

Capture automation can start directly on one of the ten levels without adding
debug navigation to the UI:

```bash
EXPO_PUBLIC_ARCADE_CAPTURE_LEVEL=10 npm start
```

The Launch Lab evidence harness can stage short visual states or replay the
solver-validated Level 1/10 routes through the normal interaction handler:

```bash
EXPO_PUBLIC_ARCADE_CAPTURE_LEVEL=10 \
EXPO_PUBLIC_ARCADE_CAPTURE_SCENE=combo4 npm start

EXPO_PUBLIC_ARCADE_CAPTURE_LEVEL=10 \
EXPO_PUBLIC_ARCADE_CAPTURE_AUTOPLAY=1 npm start
```

These environment switches require both an explicit capture flag and
`__DEV__`; they are inactive in release builds and do not modify gameplay data
or engine transitions.

## Validate

```bash
npm run typecheck
npm run lint
npm test
npm run validate:levels
npx expo export --platform android
```

The arcade validator checks all ten 7x9 boards for bounds, overlaps, initial
matches, uniqueness, solvability, exact solver minimum, visited states, and
branching. Jest covers blocked and successful launches, move accounting,
gravity, 3+ matching, cascades, combos, level structure, and solver playback.
The legacy 20-level validator and tests remain in the same pipeline.

GitHub Actions runs `npm ci`, typecheck, lint, tests, level validation, and an
Android Expo export.

## Architecture

- `src/arcade/engine.ts`: pure launch, gravity, match, combo, and move-limit
  transitions.
- `src/arcade/solver.ts`: deterministic minimum-move solver and traversal
  metrics.
- `src/arcade/levels.ts`: ten explicit handcrafted 7x9 boards.
- `src/arcade/ArcadeBoard.tsx`: memoized board surface and block composition.
- `src/arcade/ArcadeBlockSprite.tsx`: Reanimated launch, blocked-impact,
  gravity, and match feedback.
- `src/arcade/feedback.ts`: preloaded original sound cues and haptics.

Legacy technical-prototype modules remain under the existing paths:

- `src/game/engine.ts`: gameplay transitions and invariant enforcement.
- `src/game/solver.ts`: deterministic breadth-first solver and traversal stats.
- `src/game/levelAnalysis.ts`: density, branching, and difficulty metrics.
- `src/game/levelValidation.ts`: pure structural and solver validation.
- `src/game/session.ts`: pure session and committed-move helpers.
- `src/services/progress.ts`: pure progress parsing/serialization plus storage
  orchestration.
- `src/components/game`: board, token animation, feedback, tutorials, and Win.
- `src/components/home`: Home and level selection.
- `src/components/settings`: accessible settings and protected reset.

## Evidence and assets

The vertical-slice implementation report is in
[`artifacts/arcade-vslice/vertical-slice-report.md`](artifacts/arcade-vslice/vertical-slice-report.md).
The profiling evidence and limitations are in
[`artifacts/arcade-vslice/performance-profiling-report.md`](artifacts/arcade-vslice/performance-profiling-report.md).
Unedited Android videos for Levels 1, 5, and 10 are under
[`artifacts/arcade-vslice/android`](artifacts/arcade-vslice/android).

Vertical-slice artwork is code-native and all sound cues are original to this
repository. See
[`THIRD_PARTY_ASSETS.md`](THIRD_PARTY_ASSETS.md) and the
legacy [`asset audit`](artifacts/production-v3/asset-audit.md). APKs, signing
material, native build output, and temporary captures are excluded from
commits.
