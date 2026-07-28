# Launch Lab final pass evidence

Final audited source HEAD: `536ef85b97352e6dd3adf66f045159f53f691563`.

The Android evidence was captured from a locally built release APK on the
Pixel 8 AVD (`emulator-5554`, Android 17/API 37, 1080x2400 at 420 dpi). The
APK, generated native project, signing material, and build output are not
committed.

## Acceptance evidence

### Startup and responsive layout

- `android/native-branded-splash.png` — native Android system/bridge splash.
- `android/brand-transition.png` — branded transition into the level intro.
- `android/level-1-intro.png` — Level 1 intro.
- `android/initial-level-1-412x915.png` — standard Pixel 8 gameplay viewport.
- `android/gameplay-360x800.png` — compact viewport override.
- `android/gameplay-360x800-font-130.png` — compact viewport at 130% system
  font scale; the previously clipped `PLAY` label is fully visible.
- `android/three-button-navigation.png` — system three-button navigation.
- `android/module-readability-50-percent.png` — exact 50% resize of the final
  Level 1 runtime frame, without retouching.

### Gameplay and flow

- `android/blocked-interaction.png` — physical blocked impact; move count stays
  unchanged.
- `android/successful-launch.png`, `android/gravity.png`,
  `android/first-match.png`, `android/cascade-x2.png` — launch/cascade sample.
- `android/victory-board-reaction.png`,
  `android/victory-light-sweep.png`,
  `android/robot-victory-reaction.png`, and
  `android/final-result-surface.png` — staged victory flow.
- `android/pause.png` — pause hierarchy.
- `android/settings-independent-feedback-reduced-motion.png` — Sound off,
  Haptics on, and Reduced Motion on independently.
- `android/background-resume-paused.png` — background/resume preserves pause.
- `android/restart-intro.png` — Restart returns to a clean intro/session.
- `android/reduced-motion-result.png` — completed Level 1 with Reduced Motion.
- `android/level-10-intro.png`, `android/initial-level-10.png`, and
  `android/level-10-result.png` — densest-level hierarchy and completion.

### Unedited recordings

- `videos/native-cold-start-unedited.mp4`
- `videos/level-1-unedited.mp4`
- `videos/level-1-finish-unedited.mp4`
- `videos/level-10-unedited.mp4`
- `videos/level-1-cascade-x2-unedited.mp4`
- `videos/victory-stages-unedited.mp4`
- `videos/reduced-motion-level-1-unedited.mp4`
- `videos/reduced-motion-level-1-finish-unedited.mp4`
- `videos/pause-restart-background-resume-unedited.mp4`

The Level 1 main/finish files and the two Reduced Motion files are consecutive,
unedited device recordings. The Level 1 main file contains intro and the first
four launches; its finish file contains the final launch and result. The
Reduced Motion main file likewise contains intro and four moves; its finish
file contains the final move and result reveal.

## Reports

- `pre-implementation-audit.md`
- `visual-review.md`
- `bug-review.md`
- `code-review.md`
- `accessibility-review.md`
- `performance-review.md`
- `validation-report.md`
- `asset-provenance.md`

## Evidence limitation

The engine increments the launch goal for every successful move, while all
current level move limits exceed their goal. Blocked taps cost no move.
Consequently, ordinary gameplay reaches victory before it can exhaust moves;
the failure presentation is present but cannot be reached without a debug
state. This pass did not alter that product rule, and no capture-injected
failure frame is presented as runtime proof.
