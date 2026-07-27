# Arrow Puzzle

A compact tactical puzzle for React Native and Expo. Tap an agent to launch it
in its arrow direction. A clear path removes the agent; agents crossed by the
path rotate 90 degrees clockwise. Blocked taps give feedback but do not count
as moves.

## Production v3

- 20 unique, solver-validated levels with a measured progression from 3x3
  onboarding boards to a dense 6x6 finale.
- Panic Chain is introduced at Level 7 after the base launch/blocking rules.
- Deterministic move accounting, stale-session guards, single-token launch,
  safe Home/Restart interruption, and non-mutating Hint.
- Persisted progress, unlocked level, tutorial state, and best move count.
- Independent Sound, Haptics, and Reduced Motion settings.
- Original Premium Soft Minimal vector system and eight original WAV cues.
- Responsive Android presentation verified at 360x800 dp and about 412x915 dp.

The level wire format remains the JSON structure in `src/data/levels.json`.
There is no Undo and no special exit-cell mechanic.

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

## Validate

```bash
npm run typecheck
npm run lint
npm test
npm run validate:levels
npx expo export --platform android
```

The level validator checks schema integrity, bounds, overlaps, duplicates,
solvability, solver limits, exact `perfectMoves`, density, branching, visited
states, and difficulty classification for all 20 levels. Jest covers the
engine, solver, validator, session orchestration, and progress serialization.

GitHub Actions runs `npm ci`, typecheck, lint, tests, level validation, and an
Android Expo export.

## Architecture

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

The current market gap analysis and release roadmap are in
[`docs/MOBILE_MARKET_RELEASE_PLAN.md`](docs/MOBILE_MARKET_RELEASE_PLAN.md).

The production completion report is in
[`artifacts/production-v3/production-completion-report.md`](artifacts/production-v3/production-completion-report.md).
Unedited Android captures and accessibility hierarchies are under
[`artifacts/production-v3/android`](artifacts/production-v3/android).

Production artwork and sound are original to this repository. See
[`THIRD_PARTY_ASSETS.md`](THIRD_PARTY_ASSETS.md) and the
[`asset audit`](artifacts/production-v3/asset-audit.md). APKs, signing material,
native build output, and temporary captures are excluded from commits.
