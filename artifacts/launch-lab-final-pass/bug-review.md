# Runtime bug review

## Exercised matrix

| Scenario | Result | Verification |
| --- | --- | --- |
| Rapid taps during a committed launch | Pass; one command is accepted while the session is locked | engine/session tests and robustness video |
| Blocked tap | Pass; no goal or move mutation | `arcadeEngine.test.ts`, blocked capture |
| Pause during active play | Pass; interaction is intercepted by the modal | release-runtime video |
| Background and resume | Pass; app returns paused rather than advancing off-screen | `background-resume-paused.png` |
| Android Back from pause | Pass; resumes the same session | release-runtime video |
| Restart | Pass; invalidates outstanding work and returns to a clean intro | session tests, `restart-intro.png` |
| Stale completion callback | Pass; session generation rejects it | `arcadeSession.test.ts` |
| Victory repeated after settings/lifecycle changes | Pass; once-per-session epoch latch | `shouldStartVictory` regression test |
| Victory sequencing | Pass after fix; result follows reaction, sweep, and robot | release-runtime videos/screenshots |
| Sound/Haptics independence | Pass | settings capture and pure preference tests |
| Reduced Motion completion | Pass; transitions collapse without skipping committed state | two consecutive unedited recordings |
| Level 10 completion | Pass | unedited Level 10 recording and result capture |

## Fixed defects

1. Backgrounding or pausing during an async resolution had no explicit
   cancellation policy. Session commands now invalidate pending visual work
   before a new session can commit.
2. Android Back behavior was undefined across intro, gameplay, pause, and
   result surfaces. It now routes through the same explicit session policy.
3. Victory timers could race and leave the app permanently on the robot stage.
   The stages now execute sequentially and clean up as a unit.
4. The Reduced Motion system query could resolve after unmount. Its lifecycle
   is guarded.
5. Capture environment switches could conceptually leak into production.
   They now require `__DEV__` as well as the explicit environment flag.
6. Late audio preload/disposal and settings changes are generation guarded.

## Open product-rule limitation

Failure is unreachable in ordinary play. A successful launch always advances
the only goal by one and spends one move; every current level provides more
moves than its goal, while blocked taps spend none. The player therefore wins
before reaching zero moves.

Changing that relationship would alter the core rules/level economy, which
this visual-production task explicitly preserves. The failure UI remains
implemented and unit-testable, but genuine failure runtime evidence requires a
separate approved gameplay-rule change. This is a pre-production product gate,
not hidden or represented by a debug capture.

