# Commercial Vertical Slice v1 — validation report

Date: 2026-07-27  
Branch: `feat/commercial-vertical-slice-v1`  
Baseline/main: `e2d29695486540cd5f03c5a305c4516b3bc56123`  
Runtime source commit (`git rev-parse HEAD` before the Android validation build): `32c368e4d96c80eec3aaac4bdf9f9c65a0d7d255`  
Automation/solver commit validated before documentation: `b67e01f57bbe59fa17c110d6dacf6fca8e967597`

The final documentation commit cannot truthfully contain its own resulting hash. It is reported separately in the pull request and final handoff.

## Scope and baseline

The vertical slice replaces the former dark control-room presentation with one light, clean-tactile visual language for loading, home, selector, gameplay, tutorial, feedback, and win flow. The implementation uses React Native shapes and `@expo/vector-icons`; legacy PNG assets remain in the repository but are no longer used by gameplay/UI.

Baseline captures are preserved as:

- `artifacts/ui-redesign-before.png`
- `artifacts/ui-redesign-before-game.png`

The root `emu-*.png` files were preserved locally and ignored, not deleted.

## Architecture and gameplay

- `src/App.tsx` now owns screen orchestration, AsyncStorage progress, level selection, and completion persistence.
- `GameScreen` owns transient game state, move/session state, feedback, hint, tutorial, rotations, timers, and animations.
- `GameBoard` computes a single shared board geometry. `gridWidth` and `gridHeight` are always exact products of `cellSize` and level dimensions.
- `AgentToken` is the only visible representation of an evacuating agent. The real token animates from its cell center and leaves the board; no overlay copy is rendered.
- A successful move captures `committedMoveCount = moves + 1`. State, moves, best result, and win visibility remain unchanged until the guarded launch completion.
- Restart and Home invalidate the session, stop animations, clear timers/transient state, and only then reload or navigate.
- Every delayed gameplay callback captures the current session generation. Stale callbacks cannot commit a move or change progress/tutorial/feedback.
- Panic Chain transitions are built only for `rotatedPersonIds` and animate one clockwise quarter-turn from the old direction, including left → up as 270° → 360°.
- Hint invokes pure `tryMove` for analysis only, uses stable ID order, and is recalculated whenever the real `GameState` changes.
- Cosmetic variants are derived from the numeric part of `person.id` modulo four and never enter level data or mechanics.

## Solver and validator

The BFS solver imports only engine types, `createGameState`, and `tryMove`. It sorts IDs with a locale-independent lexical comparator, serializes people in that order, considers successful outcomes only, avoids repeated states, and enforces a 100,000-state limit.

`npm run validate:levels` result:

| Level | Minimum | Perfect | Visited | Deterministic solution |
|---:|---:|---:|---:|---|
| 1 | 1 | 1 | 2 | `person-0` |
| 2 | 2 | 2 | 4 | `person-0 → person-1` |
| 3 | 2 | 2 | 3 | `person-1 → person-0` |
| 4 | 2 | 2 | 3 | `person-1 → person-0` |
| 5 | 2 | 2 | 3 | `person-1 → person-0` |
| 6 | 3 | 3 | 7 | `person-1 → person-0 → person-2` |
| 7 | 3 | 3 | 4 | `person-1 → person-0 → person-2` |
| 8 | 4 | 4 | 5 | `person-1 → person-0 → person-2 → person-3` |
| 9 | 5 | 5 | 6 | `person-1 → person-0 → person-2 → person-3 → person-4` |
| 10 | 6 | 6 | 9 | `person-1 → person-2 → person-0 → person-3 → person-4 → person-5` |

All ten levels were structurally valid and solvable. There were zero perfect-move warnings. The validator did not edit `perfectMoves` or `levels.json`.

## Automated checks

All commands below completed with exit code 0:

```text
npm install
npm run typecheck
npm run validate:levels
npx expo export --platform android
git diff --check
```

`npm install` reported the lockfile up to date and audited 723 packages. It also reported 27 inherited audit findings: 8 moderate and 19 high. No automatic audit fix was applied because that could change production dependencies or introduce breaking upgrades.

TypeScript completed with no diagnostics. The level validator completed with 10/10 valid and solvable levels. Expo Android export bundled 661 modules and produced the Android Hermes bundle successfully.

Lint and a standalone unit/integration test suite are not configured in the repository. GitHub Actions runs Node 20, `npm ci`, typecheck, level validation, and Android Expo export on push and pull requests.

## Android build and installation

- Disposable ASCII-only build directory: `C:\Users\Public\arrow-vslice-build-20260727\source`
- Runtime contents matched commit: `32c368e4d96c80eec3aaac4bdf9f9c65a0d7d255`
- Build method: Expo prebuild followed by Gradle `assembleRelease` using the installed Android Studio JBR and Android SDK.
- APK used only for validation: `android\app\build\outputs\apk\release\app-release.apk`
- Validation APK SHA-256: `BC0C89C7E92D1850A52B82A883436D11448A36A34BF2391812AB70C269F5F669`
- Installation method: `adb install -r <validation-apk>`
- Installation result: success; existing emulator data was not uninstalled or erased.
- Package: `com.arrowpuzzlegame.app`
- Emulator/AVD: Android Emulator `emulator-5554`, AVD `Pixel_8`
- Reported model: `sdk_gphone16k_x86_64`

The separately tracked root `ArrowPuzzleGame-release.apk` was not overwritten.

## Device geometry and responsive capture

Normal emulator state:

```text
adb shell wm size
Physical size: 1080x2400

adb shell wm density
Physical density: 420
```

For the 360×800 logical viewport, density was temporarily set to 480. Android recreated the Activity, so navigation was repeated before each real capture. After capture, the command `adb shell wm density reset` was run. A final `adb shell wm density` returned `Physical density: 420`, confirming restoration.

At density 480 the 360×800 home and game layouts remained usable. At restored density 420 the approximately 412×915 game layout remained centered and did not require a GameScreen `ScrollView`.

## Manual Android sequences and results

All steps below were performed against the installed release build.

1. Level 1:
   - Home → `Play`/Level 1.
   - Tap `person-0` at `(1,1)`.
   - During launch, one token was visible and the move count remained 0.
   - After launch completion, the move count became exactly 1 and the win modal appeared with 1 move/best 1.
2. Level 3:
   - Home → selector → Level 3.
   - Tap `person-0` at `(1,1)`.
   - The selected token shook with a danger border, `person-1` was highlighted as the actual blocker, and moves remained 0.
   - Tap `person-1`; it evacuated successfully and moves became 1.
   - Tap `person-0`; it evacuated successfully and the level completed in 2 moves.
3. Level 4 Panic Chain:
   - Home → selector → Level 4.
   - Tap `person-1` at `(0,2)`.
   - `person-1` evacuated and `person-0` rotated once clockwise from right to down.
   - Tap `person-0`; it evacuated and the level completed in 2 moves.
   - Tap Restart on a fresh Level 4 run; both agents returned to their initial right-facing directions and moves returned to 0.
4. Hint:
   - Open Level 4 and tap Hint.
   - One successful candidate received the temporary halo; moves remained 0 and no outcome was committed.
5. Restart during movement:
   - Open Level 4, tap `person-1`, then tap Restart before launch completion.
   - The level immediately restored two right-facing agents and 0 moves. The old animation callback did not remove an agent from the restarted state.
6. Home during movement:
   - Open Level 4, tap `person-1`, then tap Home before launch completion.
   - Home opened and the pending outcome never committed.
7. Rapid taps:
   - Repeated taps during active launch were ignored without double-counting or a stuck busy state.
8. Continue/selector/Next Level:
   - Complete Level 1, tap Next Level, return Home, use Continue, and select previously unlocked levels.
   - Navigation and unlocked-state presentation remained consistent.
9. Persistence:
   - Complete levels, force-stop/relaunch the app, and use Continue/selector.
   - Unlocked progress and best moves persisted through AsyncStorage.

## Screenshot evidence

Every listed image is an actual `adb shell screencap` followed by `adb pull`; none was fabricated:

- `home-360x800.png` — home at the temporary 480 density.
- `game-360x800.png` — live gameplay at 360×800 logical size.
- `game-412x915.png` — live gameplay after density restoration.
- `tutorial-level-4.png` — real Level 4 tutorial state.
- `blocked-feedback.png` — real Level 3 blocked state with moves at 0.
- `win-overlay.png` — real Level 1 completion modal showing 1 move.
- `current-emulator.png` — final current-emulator gameplay evidence.

## Logcat

Logcat was cleared immediately before the final cold launch and then inspected for the app process.

- No `FATAL EXCEPTION`.
- No Android crash and no React Native JavaScript exception.
- No stuck-state symptom during the manual flows.
- Warnings were present and are not hidden: Android Emulator reported a missing optional `android.xr` flag package and EGL configuration fallbacks; React Native new-architecture startup emitted generated-setter/Bridgeless warnings; core `SafeAreaView` emitted its deprecation warning; edge-to-edge mode ignored StatusBar color changes.

`react-native-safe-area-context` was not added because the approved dependency constraint permits no new production dependency. These warnings did not cause a visible failure, but should be revisited during a future dependency/platform upgrade.

## Integrity checks

The following four commands produced empty diffs against `main`:

```text
git diff main...HEAD -- src/game/engine.ts
git diff main...HEAD -- src/data/levels.json
git diff main...HEAD -- app.json
git diff main...HEAD -- ArrowPuzzleGame-release.apk
```

Therefore engine logic, level data, Expo/app identity and versioning, and the existing APK remain byte-for-byte unchanged on this branch.

## Changed areas

- screen orchestration and progress persistence;
- light tactile theme and procedural component library;
- responsive home, selector, board, tutorial, feedback, and win flow;
- guarded launch/rotation/tutorial animation lifecycle;
- deterministic solver and raw level validator;
- Node 20 GitHub Actions workflow;
- README and genuine Android evidence.

## Known limitations and next steps

- Dependency audit findings remain and require a separately scoped upgrade review.
- Framework/emulator startup warnings remain as documented above.
- No lint command or standalone test suite existed; CI currently uses typecheck, deterministic validation, and Expo export.
- The validation release build uses local validation signing and is not a Google Play production artifact.
- Store signing, privacy policy, store listing, accessibility testing with TalkBack, and a wider physical-device matrix remain future release work.
