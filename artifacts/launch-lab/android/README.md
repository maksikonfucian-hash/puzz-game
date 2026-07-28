# Launch Lab Android evidence

Device: Pixel 8 Android Virtual Device

Physical viewport: 1080x2400

Logical viewport: approximately 412x915 dp

Runtime: Expo Go development build

## Screenshots

- `screenshots/level-intro.png`
- `screenshots/initial-board-level-1.png`
- `screenshots/blocked-tap.png`
- `screenshots/combo-x2.png`
- `screenshots/combo-x4.png`
- `screenshots/victory.png`
- `screenshots/failure.png`
- `screenshots/pause.png`

The combo screenshots use the visual-only capture scene switch so the
short-lived reactor states can be reviewed without modifying level layouts or
engine state. The blocked screenshot is captured during an actual blocked tap.

## Videos

- `videos/level-1.mp4` — 00:33
- `videos/level-10.mp4` — 00:50

Both MP4 files are direct, unedited Android `screenrecord` output. The capture
autoplay switch sends the solver-validated block IDs through the same public
interaction handler used by touch input; it does not mutate engine state,
levels, goals, move limits, or solver data. The final runtime states were
checked at `5/5` for Level 1 and `10/10` for Level 10.

Screen recording is evidence only and is excluded from frame-time profiling.
