# Code review

Review scope: the complete `main...536ef85` Launch Lab diff, with emphasis on
the final-pass changes in `ArcadeSliceApp.tsx`, `ArcadeBoard.tsx`,
`ArcadeBlockSprite.tsx`, `feedback.ts`, `session.ts`, the splash plugin, level
data, and tests.

| Severity | File / area | Problem and risk | Fix / verification | Status |
| --- | --- | --- | --- | --- |
| High | `ArcadeSliceApp.tsx` victory effect | Independent timers could be recreated or cleaned up in an order that stranded `victoryStage` at `robot` | One sequential timer chain plus a once-per-session epoch; regression helper test and release video | Fixed |
| High | async resolution orchestration | Pause/restart/background could permit stale visual callbacks | Session generation, explicit cancel/pause commands, and stale-completion tests | Fixed |
| High | native Android startup | Expo config alone did not cover the Android 12/bridge window | Local deterministic config plugin creates branded system and app-window resources; release cold-start recording | Fixed |
| Medium | Back/AppState policy | Platform lifecycle behavior was implicit | Centralized session surface policy with BackHandler/AppState wiring and runtime checks | Fixed |
| Medium | feedback lifecycle | Sound and haptics were coupled; async preload could outlive disposal | Serializable independent preferences and generation-guarded player lifecycle | Fixed |
| Medium | capture harness | Environment-driven states were mixed into rendering without a hard production gate | Capture mode now requires `__DEV__` | Fixed |
| Medium | fixed display typography | Android 130% font scale clipped CTA text | Fitted single-line display labels with bounded multipliers; release 360x800 capture | Fixed |
| Low | component render churn | Board parent state changes still reconsider memoized children after each committed step | Stable block ids and memoized sprites retained; no per-frame React updates | Accepted; profile on physical hardware |
| Product gate | goal/move relationship | Failure state is unreachable under existing core rules | Documented; no out-of-scope gameplay change | Open |

## Architecture conclusions

- Per-frame transforms and opacity remain on Reanimated shared values.
- React state changes at discrete resolution boundaries only.
- Block keys remain stable ids, not array positions.
- Resolution and session helpers are pure and covered by Jest.
- Capture paths are development-only; release runtime uses ordinary engine
  transitions.
- The local splash plugin changes generated native resources only and does not
  alter package identity, dependency versions, signing, or workflow behavior.

No unresolved critical correctness defect was found in the reachable launch,
gravity, match, cascade, pause, restart, or victory paths. The open failure
reachability issue remains an explicit product-rule gate.

