# Launch Lab visual-production validation

Date: 2026-07-28

Branch: `codex/launch-lab-visual-production`

Base: `3e7b844a1deb48312e199d472c39b7f804776f3c`

## Scope verification

`git diff origin/main` confirms no changes to:

- `package.json` or `package-lock.json`;
- `src/arcade/engine.ts`;
- `src/arcade/levels.ts`;
- `src/arcade/solver.ts`;
- `src/arcade/types.ts`;
- persistence modules;
- legacy or arcade tests;
- workflow files.

The pass changes presentation components, visual feedback orchestration,
documentation, and review evidence only.

## Automated validation

| Command | Result |
| --- | --- |
| `npm ci` | PASS — 1253 packages installed from the existing lockfile |
| `npm run typecheck` | PASS |
| `npm run lint` | PASS |
| `npm test` | PASS — 8 suites, 40 tests |
| `npm run validate:levels` | PASS — legacy 20/20 and arcade 10/10 |
| `npx expo export --platform android` | PASS — Hermes bundle 3.08 MB, four existing local WAV assets |
| `git diff --check` | PASS |

`npm ci` reported the existing advisory state (8 moderate, 42 high). No
dependency version, lockfile, audit remediation, or automatic upgrade was
performed because dependency remediation is outside this visual-production
scope.

## Android review

Device: installed Pixel 8 AVD

Physical viewport: 1080x2400

Logical viewport: approximately 412x915 dp

Runtime: Expo Go development build

Verified:

- Level 1 intro, initial chamber framing, first tutorial response, actual
  blocked collision, pause, five-launch completion, and victory;
- Level 10 density, all five module systems and markings, ten-launch solver
  route, and victory;
- combo x2 illuminated readout;
- combo x4 overload readout, stronger chamber state, and robot reaction;
- opaque victory, failure, pause, and intro surfaces;
- controls and robot remain outside active cells;
- cold load and repeated Expo activity launch;
- Reduced Motion subscription and zero-duration code path;
- no Android runtime exception in the reviewed passes.

All eight screenshots are raw 1080x2400 PNG captures:

- `android/screenshots/level-intro.png`;
- `android/screenshots/initial-board-level-1.png`;
- `android/screenshots/blocked-tap.png`;
- `android/screenshots/combo-x2.png`;
- `android/screenshots/combo-x4.png`;
- `android/screenshots/victory.png`;
- `android/screenshots/failure.png`;
- `android/screenshots/pause.png`.

The unedited Android videos are:

- `android/videos/level-1.mp4` — 00:33, final state verified at 5/5;
- `android/videos/level-10.mp4` — 00:50, final state verified at 10/10.

## Performance result

Level 10 debug replay without screen recording:

- 738 frames;
- 100 janky frames (13.55%);
- p50 32 ms;
- p90 48 ms;
- p95 65 ms;
- GPU p50 13 ms;
- GPU p95 21 ms.

This improves the previous Expo Go debug jank ratio of 22.64%, but it is not a
release-mode 60 FPS result. Release/profile hardware validation remains a
separate pre-production gate. Full interpretation is in
`performance-notes.md`.

## Acceptance summary

The Launch Lab pass replaces developer art with one coherent toy laboratory
system, keeps the 7x9 board and direction readability dominant, provides
production-quality level flow, and preserves gameplay/test invariants. No
Home, level map, shop, monetization, signing, dependency, or release work was
added.
