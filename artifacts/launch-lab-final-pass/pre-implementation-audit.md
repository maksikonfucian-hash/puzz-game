# Launch Lab final pass — pre-implementation audit

Date: 2026-07-28  
Branch: `codex/launch-lab-art-refinement`  
Audited HEAD: `50adf60e746bedd56052f8ae7accc6ca6b50f449`  
PR: https://github.com/maksikonfucian-hash/puzz-game/pull/6  
Base: `main` at `3e7b844`

## Audit scope and method

This audit was completed before changing presentation or gameplay code. The
review covered the complete PR #6 diff, all files under `src/arcade`, the
arcade engine/level validators and tests, app configuration, feedback
lifecycle, the current and historical evidence directories, all 17 existing
screenshots, and all three existing MP4 captures.

The MP4s were reviewed in Windows Media Player at normal playback speed.
Screenshots and videos were treated as runtime evidence, while the existing
reports were treated only as claims to verify. The current Pixel 8 AVD is
available as `emulator-5554`; a local Android SDK, API 36, build tools, NDK
27.1, and Android Studio JBR 21 are installed.

No source, level, asset, dependency, workflow, or lockfile change was made
before this audit.

## Executive finding

The current branch is a substantial visual improvement over the merged arcade
slice, but it is not yet an acceptance build. The current Level 1 composition
is populated and commercially closer, the module system is coherent, and the
fixed lower victory dock preserves board context. The remaining blockers are
native-branding proof, unsafe/incomplete lifecycle and modal orchestration,
and evidence that does not represent a native build from the current HEAD.

## Visual issues

### Blockers

- Native startup is unverified. The only current `branded-splash.png` is an
  in-app Expo Go capture, not the native Android splash required for
  acceptance.
- Both historical Level 1/10 videos show the old white startup, the old
  `Arrow Puzzle Game` name and icon, and in one capture an Expo update status
  line. They cannot be used as current branding evidence.
- No current Level 3 or Level 10 screenshot/video proves that the refined
  hierarchy survives dense boards.

### Major

- Match and cascade feedback is too subtle in the current unedited Level 1
  recording. The code contains charge/particles, but the visible grouping and
  collapse do not remain readable long enough at normal playback speed.
- The failure surface is a large centered panel that obscures most of the
  board. It reports the target rather than what remained and has no subordinate
  exit action.
- Victory staging is not yet acceptance-grade: the solved board reaction is
  scheduled for 360 ms rather than the required minimum 450 ms, the light
  sweep is visually close to a translucent band, and the result surface has no
  Replay action or clear performance/moves summary.
- The intro still reads as a modal form: large panel, oversized robot, and a
  sentence-style mission plate. It is longer and more technical than the
  required `LEVEL 1` + goal + `PLAY` hierarchy.
- The five module families share a strong material system, but their outer
  silhouettes are still highly similar. At reduced scale, family recognition
  depends more on color and small markings than intended.

### Moderate

- The refined board still has a large quiet upper region during later Level 1
  states after launches. This is mechanically truthful but needs stronger
  reaction lighting and motion focus so the frame does not feel inert.
- The robot has a consistent construction across existing states, but no
  distinct blocked/concerned state; blocked feedback currently reuses a
  teaching expression.
- Persistent HUD values are readable, but the goal container remains visually
  heavier than the moves value and competes with the board on a small screen.
- The pause presentation is visually cleaner than the old version but lacks
  the required settings and exit hierarchy.
- The old capture-only combo x2/x4 frames show effects that are not yet proven
  by ordinary gameplay on the refined branch.

### Minor

- The launcher icon configured by `app.json` is still the earlier Arrow Puzzle
  visual language even though the visible app name is `Launch Lab`.
- Some cream strokes and small machinery details remain redundant at 50%
  scale.
- Uppercase copy is improved, but a few status-style phrases remain in
  assistant messages and result/supporting copy.

## Runtime bugs and suspected race conditions

### High

- `ArcadeSliceApp` has no `AppState` integration. Backgrounding during launch,
  gravity, cascade, or victory does not establish an explicit pause/cancel
  policy, so a timed sequence may complete while the app is inactive.
- There is no `BackHandler` policy. Android Back is not defined for play,
  pause, intro, victory, failure, or animation transitions.
- Pause is rejected while `locked`. This makes pause/restart unavailable
  during launch/gravity/cascade even though those are required robustness
  paths.
- The victory effect depends on both `game.status` and `reducedMotion`.
  Changing Reduced Motion after a win can restart the staged effect. There is
  no explicit once-per-session victory latch.

### Medium

- Restart does increment the session token and async sequences check
  `isActive`, which is a good guard. However, restart cannot currently be
  requested through the UI while a sequence is locked, leaving the most
  important stale-callback path unexercised.
- `AccessibilityInfo.isReduceMotionEnabled().then(setReducedMotion)` is not
  protected by an unmount flag. A late promise can update after unmount.
- `playArcadeFeedback` always emits both sound and haptics. Independent Sound
  and Haptics states and their lifecycle behavior are absent.
- The intro Back behavior is undefined at the Android layer. A generic overlay
  dismissal could accidentally start or expose gameplay rather than return to
  an appropriate previous state.
- Capture scene environment switches can inject won/lost/static celebration
  states. They are inactive without environment variables, but the production
  boundary is implicit and needs a fail-closed guard.

### Verified safe baseline behavior

- Blocked launches do not mutate the board, spend a move, or advance the goal
  in the pure engine.
- A successful launch spends exactly one move and advances the launch goal
  once.
- Session generation checks exist around launch, gravity, match, and cascade
  waits.
- Assistant, startup, and victory timers have cleanup paths.
- Feedback disposal increments its generation and releases loaded audio
  players, preventing late preload completion from reviving a disposed set.
- Block keys use stable module ids rather than array position.

## Code-quality risks

- Gameplay orchestration, overlay state, capture routing, startup, victory,
  intro, HUD, and result presentation are concentrated in
  `ArcadeSliceApp.tsx`, increasing stale-closure and duplicated-state risk.
- `locked`, `paused`, `introVisible`, `startupVisible`, `victoryStage`, and
  engine status form an implicit state machine. Invalid combinations are not
  prevented by a single transition contract.
- Modal/back/background policy is distributed across view callbacks rather
  than a pure, testable session command layer.
- Sound, haptics, and Reduced Motion are not represented by one serializable
  feedback-settings model.
- Capture-only branches are mixed into production render/orchestration code and
  can drift from real gameplay.
- Existing tests cover pure engine and validator behavior well, but do not
  cover session completion, stale callbacks, once-only victory, modal
  interception, backgrounding, settings independence, or Back policy.
- The configured icon is not aligned with the new brand, while `slug` and
  package identity intentionally retain legacy values. Reports must
  distinguish harmless internal identity from visible branding.

## Performance risks

- All block motion uses Reanimated shared values and avoids per-frame React
  state, which is the correct baseline.
- The whole `game` object changes after every committed resolution, so all
  board children are reconsidered. `ArcadeBlockSprite` is memoized, but command
  and state-prop churn still needs profiling on Level 10.
- SVG-heavy modules are reusable but potentially expensive during a dense
  cascade. No profile/release measurement from the current HEAD exists.
- Match/combo effects layer multiple animated SVG/view elements; the bounded
  particle count is reasonable, but densest-cascade GPU percentiles are
  unknown.
- The chamber sweep spans a large area. It is short-lived, but slow draw events
  and GPU p95 must be measured in a native profile/release build.
- Existing performance notes are from Expo Go and do not establish stable
  60 FPS. Previous and current routes/build conditions are not comparable.

## Accessibility and responsive-layout risks

- Module labels expose color/family and direction but not whether the current
  path is available or blocked.
- Robot labels expose internal English state names rather than a concise
  player-facing reaction.
- No tested screen-reader order is documented for HUD, board, assistant, and
  overlays.
- Independent non-color identification exists visually, but the markings need
  a dedicated 50% comparison sheet and reduced-color review.
- Touch targets are generally 48 dp or larger, but visual size versus hit area
  has not been verified for every overlay action.
- The cell-size calculation clamps to 38–54 dp from width/height and may
  compress layout at 360x800 with increased system font scaling.
- Large fixed-height intro/failure/pause surfaces have no scrolling or explicit
  font-scale containment and can clip at increased font size.
- Only one final physical capture size (1080x2400, approximately 360x800 dp on
  the configured emulator) is represented. There is no current 412x915 proof.
- Gesture navigation is visible in captures; three-button navigation,
  increased font scaling, screen reader, and safe-area combinations are
  unverified.
- Reduced Motion currently changes durations, but its live toggle, static
  blocked/match feedback, and victory once-only behavior are unverified.

## Evidence reliability matrix

| Evidence | Status | Reason |
| --- | --- | --- |
| `artifacts/launch-lab/android/screenshots/*` | Stale | Pre-refinement HUD, frame, intro, pause, failure, victory, and Level 1 composition. |
| `artifacts/launch-lab/android/videos/level-1.mp4` | Stale / misleading | Shows old `Arrow Puzzle Game` native startup and old visual system. |
| `artifacts/launch-lab/android/videos/level-10.mp4` | Stale / misleading | Shows old branding, exposed update text, technical labels, BAY footer, and pre-refinement modules. |
| `artifacts/launch-lab-refinement/android/screenshots/branded-splash.png` | Supplemental only | In-app Expo Go capture, not native splash evidence. |
| Other refinement screenshots | Current visual-state evidence | Match audited HEAD visuals, but several use capture-only state injection and are not gameplay proof. |
| `level-1-unedited.mp4` | Current gameplay evidence with limitation | Shows ordinary Level 1 completion on the refined presentation, but runs in Expo Go and does not prove native startup or native performance. |
| Existing performance reports | Non-acceptance baseline | Expo Go measurements; no matching build/device/route comparison. |
| Existing validation reports | Reproducible claims only | Useful inventory, but they do not replace rerunning validation on the final HEAD. |

## Baseline level and validation facts

The current arcade validator passes all 10 arcade levels with no structural
failure. Current onboarding metrics:

| Level | Occupied rows | Modules | Solver minimum | Move limit | Average branching | Cascade required | Initial match |
| --- | ---: | ---: | ---: | ---: | ---: | --- | --- |
| 1 — First Drop | 5 | 30 | 5 | 7 | 15.00 | Yes | No |
| 2 — Color Lock | 5 | 30 | 6 | 8 | 14.50 | Yes | No |
| 3 — Heavy Fall | 5 | 30 | 6 | 9 | 14.50 | Yes | No |

The legacy 20-level validator also passes 20/20 with zero warnings. No level
change is justified before visual/session fixes; any later level adjustment
must rerun both validators and preserve the Level 1 exact five-move minimum and
deliberate tutorial cascade.

## Native-build feasibility

- Device: running Pixel 8 AVD, `emulator-5554`.
- SDK: explicit `C:\Android\sdk`, Android platform 36, build tools
  35.0.0/36.x, NDK 27.1.12297006.
- Java: Android Studio JBR OpenJDK 21.0.8 is available, but `JAVA_HOME` is not
  globally set and must be supplied explicitly for native commands.
- Expo config currently resolves visible name `Launch Lab`, package
  `com.arrowpuzzlegame.app`, splash
  `src/arcade/assets/launch-lab-splash.png`, and legacy icon
  `src/assets/app-icon.png`.
- There is no checked-in native `android/` project. A disposable/prebuild
  native project or equivalent Expo native build is required; generated build
  output must not be committed unless a proven configuration fix requires it.

## Implementation priorities established by this audit

1. Make session commands and lifecycle/modal policy explicit and testable;
   add once-only victory and safe pause/restart/background/Back handling.
2. Add independent Sound/Haptics/Reduced Motion settings with cleanup-safe
   persistence and feedback gating.
3. Refine match/cascade readability, victory timing/result hierarchy,
   failure/pause/intro, and the robot concerned state without changing core
   rules.
4. Complete module non-color/accessibility states and responsive QA at both
   required viewports and font scales.
5. Produce a fresh native Android build, remove the old app, cold launch from
   the launcher, and replace/mark stale evidence.
6. Profile the densest cascade in a native profile/release build and report
   exact percentiles and limitations without comparing unlike samples.

