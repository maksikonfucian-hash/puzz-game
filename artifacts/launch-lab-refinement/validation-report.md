# Launch Lab art-refinement validation

Date: 2026-07-28

Branch: `codex/launch-lab-art-refinement`

Base ancestry: Launch Lab visual-production commit
`e74800ccbe998063a2adb489126a27a658ba434b`, a direct descendant of latest
`main` (`3e7b844a1deb48312e199d472c39b7f804776f3c`) when the branch was created.

## Scope

- Presentation code and Levels 1–3 changed.
- Core launch, gravity, match, cascade, goal, and move-limit rules did not
  change.
- Android package identity remains `com.arrowpuzzlegame.app`.
- No dependency, lockfile, workflow, persistence, Home, map, shop,
  monetization, signing, or release work was added.

## Level validation

Levels 1–3 each begin with five populated rows and no initial match.

| Level | Goal | Move limit | Solver minimum | Result |
| --- | ---: | ---: | ---: | --- |
| 1 — First Drop | 5 | 7 | 5 | PASS |
| 2 — Color Lock | 6 | 8 | 6 | PASS |
| 3 — Heavy Fall | 6 | 9 | 6 | PASS |

Level 1 additionally validates a deliberate onboarding action:
`l1-c1-d0` produces launch → gravity → match x1 → gravity → match x2 →
gravity without completing or corrupting the level. The remaining state has a
four-move solver solution.

The existing validator also passed all ten arcade levels and all twenty legacy
levels with zero warnings.

## Full local validation

| Command | Result |
| --- | --- |
| `npm ci` | PASS — 1253 packages installed from the existing lockfile |
| `npm run typecheck` | PASS |
| `npm run lint` | PASS |
| `npm test` | PASS — 8 suites, 42 tests |
| `npm run validate:levels` | PASS — legacy 20/20, arcade 10/10 |
| `npx expo export --platform android` | PASS — Hermes bundle 3.09 MB, four existing local WAV assets |
| `git diff --check` | PASS |

`npm ci` reported the existing advisory state (8 moderate, 42 high).
No `npm audit fix`, dependency upgrade, or lockfile change was made.

## Android review

Device: installed Pixel 8 AVD

Physical viewport: 1080x2400 (360x800 dp)

Runtime: Expo Go development host

Verified:

- branded splash to level-intro transition with no user-facing update/debug
  copy;
- five-row Level 1 initial composition;
- goal, large move count, and 48 dp pause target;
- physical blocked compression, displacement, impact spark, robot response,
  and unchanged move count;
- launch, gravity, two-stage match cascade, bounded VFX, and audio/haptic
  paths;
- staged victory: board reaction, light sweep, robot response, bottom result
  reveal, one `NEXT` action;
- neutral, teaching, excited, overload, victory, and failure robot states share
  one chassis and stay outside active cells;
- final 55-second unedited Level 1 video reaches 5/5 and the result reveal.

Release/profile Android frame pacing, production signing, retention, and store
readiness remain separate pre-production gates.
