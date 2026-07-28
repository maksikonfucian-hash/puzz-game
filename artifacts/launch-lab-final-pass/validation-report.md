# Final validation report

Final validated source HEAD:
`536ef85b97352e6dd3adf66f045159f53f691563`.

Date: 2026-07-28.

| Command | Result |
| --- | --- |
| `npm ci` | Pass; 1,253 packages installed from lockfile |
| `npm run typecheck` | Pass |
| `npm run lint` | Pass |
| `npm test -- --runInBand` | Pass; 9 suites, 48 tests |
| `npm run validate:levels` | Pass; legacy 20/20, zero warnings; arcade 10/10 |
| `npx expo export --platform android` | Pass; 1,037 modules, 4 original WAV assets |
| Native `app:assembleRelease` | Pass; 404 tasks, x86_64 APK generated locally |
| `git diff --check` | Pass |

Metro could not deserialize an old local cache during export, fell back to a
full crawl, and completed successfully. This is not a source or export
failure.

`npm ci` reported 50 known audit findings in the unchanged dependency graph
(8 moderate, 42 high). No `npm audit fix` command was run, and no dependency,
lockfile, Expo, React Native, Reanimated, or workflow version was changed.
Dependency remediation remains a separate release gate.

## Arcade level results

| Level | Solver minimum | Goal | Move limit | States | Average branching |
| --- | ---: | ---: | ---: | ---: | ---: |
| 1 | 5 | 5 | 7 | 5 | 15.00 |
| 2 | 6 | 6 | 8 | 6 | 14.50 |
| 3 | 6 | 6 | 9 | 6 | 14.50 |
| 4 | 7 | 7 | 10 | 7 | 14.00 |
| 5 | 7 | 7 | 10 | 7 | 14.00 |
| 6 | 8 | 8 | 11 | 8 | 13.50 |
| 7 | 8 | 8 | 12 | 8 | 14.50 |
| 8 | 9 | 9 | 12 | 9 | 14.00 |
| 9 | 9 | 9 | 13 | 9 | 15.11 |
| 10 | 10 | 10 | 14 | 10 | 14.70 |

Levels 1–3 each begin with five occupied rows and 30 modules, have no initial
match, and retain their validated minimum and move limit. All ten boards pass
bounds, overlap, duplicate-id, initial-match, solvability, and exact-minimum
checks. The legacy 20-level suite also remains structurally valid and solvable
with zero warnings.

## Test coverage exercised

- blocked/successful move accounting;
- launch, gravity, 3+ match, cascade, and combo;
- solver replay and minimums;
- level structure, bounds, overlaps, ids, and initial matches;
- stale session rejection and committed completion;
- pause/background/restart surface policy;
- once-only victory epoch;
- independent feedback preferences and serialization;
- existing legacy engine, solver, progress, chapter, and validator behavior.

No APK, generated `android/`, `dist/`, signing material, or temporary device
capture is included in the commit.

