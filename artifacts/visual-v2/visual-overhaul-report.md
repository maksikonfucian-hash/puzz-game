# Visual Overhaul v2 — GLOSSY TOY ESCAPE

## Result

Visual Overhaul v2 replaces the vertical slice's generic card/UI-kit look with a
single glossy toy language while preserving the existing gameplay implementation.
The board is now the dominant physical object, agents are custom illustrated
plastic pucks, and Home, level selection, tutorials, feedback, and victory share
the same material, lighting, depth, and color system.

Validated runtime source commit:
`5aab6a5c5d96c2d3e7ef098456bcd25deb5fc073`.

The documentation/evidence commit is necessarily reported separately in the PR
history because a tracked report cannot contain its own resulting commit hash.

## Visual system

- Background: vertical `#F4F1FF` → `#EEF5FF` → `#FFF4EC` gradient with
  low-contrast procedural blobs.
- Primary materials: purple `#6C63F0` / `#4940C8`, coral `#FF6F61`,
  success `#54CC91`, hazard `#FFB343`, and slate `#33405F`.
- The custom SVG art system lives in `src/art` and covers agents, arrows, walls,
  hazards, logo, home hero, background shapes, and celebration particles.
- Every major toy object uses a top-left highlight, material gradient, lower
  edge/shadow, bevel/rim, and at least two shape layers.
- Ionicons remain limited to ordinary Home, Restart, Hint, and close controls.
  No standard icon is used for agent arrows, agents, walls, hazards, logo,
  hero art, or celebration art.
- Agent cosmetic variants are still deterministic from the numeric person ID;
  they are visual only and never enter level data or gameplay state.

## Screen composition

- The compact game header uses toy Home/Restart controls, a central level label,
  and a plastic move capsule.
- The objective sits directly above a centered physical board tray.
- The board and bottom action dock form one centered play group with a 24 dp gap.
- The board uses one shared geometry transform for slots, agents, walls, hazards,
  blocker highlights, and launch origins.
- Home uses a custom ARROW PUZZLE logo, a substantial toy-board hero, a dominant
  Continue button, compact progress, and a physical level shelf visible in the
  first viewport.
- Win is not a modal card: the live board remains visible under a soft dim layer,
  with a popping success badge, ten procedural toy particles, one dominant Next
  button, and a secondary Home control.

## Dependencies

Compatibility was checked against Expo SDK 54 before installation.

- `react-native-svg` `15.12.1`
- `expo-linear-gradient` `~15.0.8`
- `expo-haptics` `~15.0.8`

No Skia, Lottie, UI/CSS framework, game engine, or heavy animation dependency
was added. Expo SDK, React Native, package ID, and application version were not
changed.

## Preserved gameplay contract

The v2 diff from the previous PR head `a07e6bd` is empty for:

- `src/game/engine.ts`
- `src/data/levels.json`
- `src/game/solver.ts`
- `scripts/validate-levels.ts`
- `.github/workflows/validate.yml`
- `app.json`
- `ArrowPuzzleGame-release.apk`

The existing session generation guards, committed move count, single real-token
launch animation, Hint analysis, Panic Chain transition map, progress format,
and persistence flow remain intact. Haptics are best-effort and swallow
unsupported-platform failures.

## Automated validation

Commands run from the repository root on 2026-07-27:

| Command | Result |
| --- | --- |
| `npm install` | PASS; lockfile already current |
| `npm run typecheck` | PASS |
| `npm run validate:levels` | PASS; 10 valid and solvable, 0 warnings |
| `npx expo export --platform android` | PASS; 793 modules, 2.42 MB Hermes bundle |
| `git diff --check` | PASS |

Deterministic solver results:

| Level | Minimum / perfect | Visited | Stable solution |
| --- | ---: | ---: | --- |
| 1 | 1 / 1 | 2 | `person-0` |
| 2 | 2 / 2 | 4 | `person-0 → person-1` |
| 3 | 2 / 2 | 3 | `person-1 → person-0` |
| 4 | 2 / 2 | 3 | `person-1 → person-0` |
| 5 | 2 / 2 | 3 | `person-1 → person-0` |
| 6 | 3 / 3 | 7 | `person-1 → person-0 → person-2` |
| 7 | 3 / 3 | 4 | `person-1 → person-0 → person-2` |
| 8 | 4 / 4 | 5 | `person-1 → person-0 → person-2 → person-3` |
| 9 | 5 / 5 | 6 | `person-1 → person-0 → person-2 → person-3 → person-4` |
| 10 | 6 / 6 | 9 | `person-1 → person-2 → person-0 → person-3 → person-4 → person-5` |

## Android build and environment

- Source input: `git archive HEAD` at
  `5aab6a5c5d96c2d3e7ef098456bcd25deb5fc073`.
- Disposable ASCII-only build directory:
  `C:\Users\Public\arrow-v2-5aab6a5`.
- Native generation: `npx expo prebuild --platform android --no-install`.
- JDK: Android Studio JBR at
  `C:\Program Files\Android\Android Studio\jbr`.
- Android SDK / adb: `C:\AndroidUser`.
- Build: `android\gradlew.bat assembleRelease` — PASS.
- Install: `adb install -r ...\android\app\build\outputs\apk\release\app-release.apk`
  — `Success`.
- Package/version on device: `com.arrowpuzzlegame.app`, version name `1.0.0`,
  version code `1`.
- Emulator/AVD: `Pixel_8`.
- Device model: `sdk_gphone16k_x86_64`.
- `adb shell wm size`: `Physical size: 1080x2400`.
- Initial/final `adb shell wm density`: `Physical density: 420`.

For the 360×800 logical capture, density was temporarily overridden to 480.
At 1080×2400 physical pixels this maps to 360×800 logical dp. The override was
then explicitly restored with `adb shell wm density 420`; the final density
query returned only `Physical density: 420`, with no override.

At density 420, the same physical surface maps to approximately 411×914 dp,
which is the requested 412×915 current-emulator class.

## Manual runtime validation

Logcat was cleared immediately before launching the final APK.

1. **Home and persistence**
   - Force-stopped and relaunched the installed app.
   - Home loaded with ARROW PUZZLE hero, shelf, completed best scores, and
     `Continue level 5`.
   - Repeated after active-move cancellation and density restoration:
     `Continue level 5` remained present.
2. **Level 1**
   - Selected Level 1 from the shelf.
   - Tapped `person-0` at engine cell `(1,1)`.
   - The one visible real token launched, committed one move, and produced the
     win flow with `Next level`; the overlay displayed `1` for moves and best.
3. **Level 3 blocked**
   - Selected Level 3.
   - Tapped `person-0` at `(1,1)` while `person-1` occupied `(2,1)`.
   - Selected token shook/squashed with an impact ring; actual blocker received
     the danger outline; the message read `Oops — clear the path first.`
   - Move counter remained `0`.
4. **Level 4 Hint and Panic Chain**
   - Selected Level 4 and tapped Hint.
   - A single successful candidate received the green ring; move counter stayed
     `0`.
   - Tapped `person-1` at `(0,2)`: after launch completion, counter became `1`.
   - Remaining `person-0` changed from right to down through one clockwise
     quarter-turn with halo/emphasis and a short glossy flash.
   - Tapped `person-0` at `(1,1)`: win appeared with exact `2 moves / best 2`.
5. **Restart during launch**
   - On Level 3, tapped the clear `person-1`, then Restart about 60 ms later.
   - After waiting beyond the old animation duration, UI automation reported
     `0 moves` plus both original right-facing agents. No stale outcome landed.
6. **Home during launch**
   - Repeated the clear Level 3 launch and tapped Home about 60 ms later.
   - Home remained stable after the old callback window; relaunch still showed
     `Continue level 5`.
7. **Win**
   - Level 4 completed in the deterministic two-tap order.
   - Board remained visible under the success experience; badge, ten particles,
     Next, and secondary Home were present.

The generated UI-automation snapshots
`restart-during-launch.xml`, `persistence-after-relaunch.xml`,
`level-1-runtime.xml`, and `level-1-win-runtime.xml` are retained beside the
screenshots as machine-readable supporting evidence.

## Logcat

The final capture is `artifacts/visual-v2/android-logcat.txt`.

- `FATAL EXCEPTION`: 0
- app ANR: 0
- React Native errors: 0
- React Native warnings: 0
- invariant violations: 0
- unhandled JS exceptions: 0

An earlier validation pass exposed the React Native deprecation warning for its
legacy `SafeAreaView`. The source was replaced with the already-padded ordinary
root `View`, the APK was rebuilt from the new commit, screenshots were recaptured,
and the final log above is clean.

## Genuine Android screenshots

All files below were produced with device `screencap` and `adb pull` from the
final installed release APK:

- `artifacts/visual-v2/home-360x800.png`
- `artifacts/visual-v2/game-level-1-360x800.png`
- `artifacts/visual-v2/game-level-4-360x800.png`
- `artifacts/visual-v2/game-level-4-412x915.png`
- `artifacts/visual-v2/blocked-feedback.png`
- `artifacts/visual-v2/hint-state.png`
- `artifacts/visual-v2/win-overlay.png`
- `artifacts/visual-v2/current-emulator.png`

No screenshot was synthesized, mocked, resized, or substituted for a state that
could not be reproduced. Previous `artifacts/vertical-slice` evidence remains
unchanged.

## Integrity

The required main-baseline integrity commands are empty:

```text
git diff main...HEAD -- src/game/engine.ts
git diff main...HEAD -- src/data/levels.json
git diff main...HEAD -- app.json
git diff main...HEAD -- ArrowPuzzleGame-release.apk
```

The v2-specific forbidden-file diff from `a07e6bd` is also empty, including the
solver, validator, and CI workflow.

## Actual limitations

- Validation used the Pixel 8 Android emulator; no physical Android device or
  iOS runtime was available in this pass.
- Haptic calls complete without runtime errors, but an emulator cannot provide
  human-verifiable tactile evidence.
- `npm install` reports 27 audit findings (8 moderate, 19 high) in the current
  Expo dependency tree. Automatically forcing upgrades would violate the
  approved SDK/version/dependency scope, so no unrelated breaking audit rewrite
  was performed.
- Expo prebuild recommends React Native `0.81.5` while this repository is pinned
  to `0.81.4`. React Native was intentionally left unchanged under the explicit
  version-preservation constraint.
- Gradle emits third-party Expo/React Native deprecation notices during native
  compilation. The build succeeds, and these do not appear as application
  runtime warnings in the final logcat.
