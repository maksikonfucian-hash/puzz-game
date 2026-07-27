# Arrow Puzzle - Production Completion Pass v3

Completion date: 2026-07-27

Branch: `feat/minimal-soft-puzzle-v3`
Actual completion baseline: `6c5326f`

## Outcome

Production v3 is complete with 20 unique solver-validated levels, preserved
gameplay invariants, automated engine/orchestration coverage, three Android
review passes, responsive release-runtime evidence, and a CI chain from clean
install through Android export.

The final acceptance score is **91/100** and every primary review category is
at least 85.

## Level production

`perfectMoves` equals the solver minimum for all 20 levels. Density grows from
11.1% to 41.7%; minimum solutions grow from 1 to 8 committed moves. Panic Chain
is intentionally introduced at Level 7.

| Level | Board | Occupied | Density | Minimum | Avg. branching | Visited | Class | Score |
| ---: | ---: | ---: | ---: | ---: | ---: | ---: | --- | ---: |
| 1 | 3x3 | 1 | 11.1% | 1 | 1.00 | 2 | gentle | 1.3 |
| 2 | 3x3 | 2 | 22.2% | 2 | 1.33 | 4 | gentle | 1.7 |
| 3 | 3x3 | 2 | 22.2% | 2 | 1.00 | 3 | gentle | 2.5 |
| 4 | 3x3 | 3 | 33.3% | 3 | 1.00 | 4 | developing | 3.8 |
| 5 | 4x3 | 3 | 25.0% | 3 | 1.40 | 6 | gentle | 2.9 |
| 6 | 4x3 | 4 | 33.3% | 4 | 1.43 | 8 | developing | 4.1 |
| 7 | 3x3 | 3 | 33.3% | 2 | 1.00 | 3 | gentle | 2.8 |
| 8 | 4x4 | 5 | 31.3% | 3 | 1.00 | 4 | developing | 4.3 |
| 9 | 4x4 | 6 | 37.5% | 4 | 1.00 | 5 | strategic | 5.6 |
| 10 | 5x5 | 8 | 32.0% | 5 | 1.00 | 6 | strategic | 7.1 |
| 11 | 4x4 | 6 | 37.5% | 3 | 1.00 | 6 | developing | 4.2 |
| 12 | 4x4 | 6 | 37.5% | 3 | 1.40 | 6 | developing | 3.7 |
| 13 | 5x4 | 7 | 35.0% | 4 | 1.43 | 8 | developing | 4.9 |
| 14 | 5x5 | 10 | 40.0% | 5 | 1.11 | 10 | strategic | 7.1 |
| 15 | 5x5 | 11 | 44.0% | 5 | 1.00 | 6 | strategic | 8.0 |
| 16 | 5x5 | 11 | 44.0% | 5 | 1.00 | 6 | strategic | 8.0 |
| 17 | 5x5 | 11 | 44.0% | 6 | 1.09 | 12 | expert | 8.4 |
| 18 | 6x5 | 12 | 40.0% | 6 | 1.45 | 12 | expert | 8.3 |
| 19 | 6x5 | 12 | 40.0% | 7 | 1.57 | 24 | expert | 8.8 |
| 20 | 6x6 | 15 | 41.7% | 8 | 1.56 | 28 | expert | 10.6 |

The curve includes short consolidation levels after complexity spikes instead
of forcing a strictly increasing numeric score. Late levels remain visibly
dense and increase solution depth/branching without introducing mechanics.

## Preserved gameplay invariants

- A blocked/null tap never increments moves.
- A successful move increments only after the launch animation commits.
- Only the real token launches; no duplicate evacuation overlay is rendered.
- Session generations reject stale animation callbacks.
- Home and Restart invalidate the current session before navigation/reset.
- Hint uses pure move analysis and does not mutate game state or progress.
- Panic Chain rotates every crossed agent clockwise in ordered callbacks.
- Progress, unlocked level, tutorial state, and best result serialize through
  pure helpers and persist in AsyncStorage.
- No Undo, new mechanic, or incompatible level field was added.

Android review found and corrected one callback-ordering race: token
`onPressOut` could compete with the launch scale animation and report an
unfinished launch. Press feedback is now locked as soon as launch/disabled
state changes.

## Product and accessibility completion

- Home uses a genuine gameplay preview, compact identity, Continue, progress,
  Settings, and level selection.
- Game keeps the field dominant at both target viewports.
- Win uses an opaque result surface with exact Moves/Best/Perfect, Next, and
  Home.
- Sound, Haptics, and Reduced Motion are independent and persisted.
- Reset is neutral until a protected confirmation flow is entered.
- Interactive targets are at least 48 dp and carry explicit accessibility
  labels/states; the board exposes its dimensions and agents expose direction.
- Safe areas use `react-native-safe-area-context` for modern edge-to-edge
  Android behavior.

## Assets and licensing

The completion audit validated 18 production SVGs and eight mono 16-bit
22,050 Hz WAV cues. WAV durations are 65-500 ms. Every cue is required by the
feedback service; SVG sources are mirrored by code-native vector components so
state can animate without rasterization.

No third-party visual, font, music, sample, or sound asset is used. No special
exit cell/asset exists. The existing package identity, version code, and signing
configuration were not changed. The previously tracked APK was removed; APK,
keystore, and build output are excluded by `.gitignore`.

See [`asset-audit.md`](asset-audit.md),
[`reference-audit.md`](reference-audit.md), and
[`../../THIRD_PARTY_ASSETS.md`](../../THIRD_PARTY_ASSETS.md).

## Automated validation

The project supplies:

- TypeScript typecheck;
- ESLint limited to project `src`, `scripts`, and `tests`;
- five Jest suites / 20 tests for engine, progress, solver, validation, and
  session orchestration;
- raw level validation with overlaps, duplicates, limits, solvability,
  traversal statistics, and exact `perfectMoves`;
- Android Expo export in GitHub Actions.

CI order is:
`npm ci -> typecheck -> lint -> tests -> validate:levels -> Android export`.

## Android runtime evidence

The final source was prebuilt and assembled as a release APK outside the
repository, installed on the Pixel_8 AVD, and exercised at:

- 1080x2400 px / 480 dpi = 360x800 dp;
- 1080x2400 px / 420 dpi = approximately 412x915 dp.

The runtime matrix covered Home, Game, Settings, Win, dense boards, Levels
1-20, blocked/successful taps, Hint, Panic Chain, rapid/session-interrupted
input, Restart, Home interruption, cold start, background/resume, independent
settings, persistence, and Next.

Final APK SHA-256:
`C9A254DDBBF73FC827C70782C0773598D63FB576A663D5823771F6B413DF6FF2`.
The APK is not committed.

See [`android/acceptance-review.md`](android/acceptance-review.md) and the three
[`review-pass-1`](review-pass-1/report.md),
[`review-pass-2`](review-pass-2/report.md), and
[`review-pass-3`](review-pass-3/report.md) reports.

## Acceptance score

| Category | Score |
| --- | ---: |
| Composition | 92 |
| Interaction | 93 |
| Feedback | 91 |
| Accessibility | 89 |
| Commercial polish | 90 |
| Responsive quality | 92 |
| **Overall** | **91** |

## Known limitations

- `npm audit` reports 49 transitive findings in the current Expo/development
  dependency graph (8 moderate, 41 high). No breaking `--force` upgrade was
  applied during this scoped completion pass.
- AVD logcat retains platform/toolchain warnings for its x86 CPU profile,
  optional Android XR flags, and edge-to-edge status-bar requests. It produced
  no app FATAL, AndroidRuntime crash, or ReactNativeJS error.
- Runtime review is Android-only; iOS was not exercised in this pass.
- Store signing, production keystore, listing, privacy policy, and release
  publication remain external release-management work.
