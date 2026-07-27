# Production v3 asset audit

Baseline: `a07e6bd394ca9d117b68714eee910a2f4406d35a`.

The scan covers repository media plus preserved untracked emulator captures. No source asset was deleted.
Current TypeScript/TSX usage was verified with `rg`; only `src/assets/app-icon.png` is referenced, through `app.json`.

| Path | Bytes | Dimensions | Format | Transparency | Intended purpose | Used now | Production decision |
| --- | ---: | ---: | --- | --- | --- | --- | --- |
| `artifacts/debug-current.png` | 149920 | 1080×2400 | PNG | opaque alpha channel | local emulator/debug screenshot | no — local debug/anti-reference capture | **keep untracked** — Useful only as an anti-reference/debug trace; do not ship or delete automatically. |
| `artifacts/debug-game.png` | 103326 | 1080×2400 | PNG | opaque alpha channel | local emulator/debug screenshot | no — local debug/anti-reference capture | **keep untracked** — Useful only as an anti-reference/debug trace; do not ship or delete automatically. |
| `artifacts/debug-moving.png` | 66678 | 1080×2400 | PNG | opaque alpha channel | local emulator/debug screenshot | no — local debug/anti-reference capture | **keep untracked** — Useful only as an anti-reference/debug trace; do not ship or delete automatically. |
| `artifacts/debug-v2-final-home.png` | 654315 | 1080×2400 | PNG | opaque alpha channel | local emulator/debug screenshot | no — local debug/anti-reference capture | **keep untracked** — Useful only as an anti-reference/debug trace; do not ship or delete automatically. |
| `artifacts/debug-v2-game.png` | 504149 | 1080×2400 | PNG | opaque alpha channel | local emulator/debug screenshot | no — local debug/anti-reference capture | **keep untracked** — Useful only as an anti-reference/debug trace; do not ship or delete automatically. |
| `artifacts/debug-v2-game2.png` | 495210 | 1080×2400 | PNG | opaque alpha channel | local emulator/debug screenshot | no — local debug/anti-reference capture | **keep untracked** — Useful only as an anti-reference/debug trace; do not ship or delete automatically. |
| `artifacts/debug-v2-game3.png` | 501797 | 1080×2400 | PNG | opaque alpha channel | local emulator/debug screenshot | no — local debug/anti-reference capture | **keep untracked** — Useful only as an anti-reference/debug trace; do not ship or delete automatically. |
| `artifacts/debug-v2-hint.png` | 509040 | 1080×2400 | PNG | opaque alpha channel | local emulator/debug screenshot | no — local debug/anti-reference capture | **keep untracked** — Useful only as an anti-reference/debug trace; do not ship or delete automatically. |
| `artifacts/debug-v2-home.png` | 647200 | 1080×2400 | PNG | opaque alpha channel | local emulator/debug screenshot | no — local debug/anti-reference capture | **keep untracked** — Useful only as an anti-reference/debug trace; do not ship or delete automatically. |
| `artifacts/debug-win.png` | 61336 | 1080×2400 | PNG | opaque alpha channel | local emulator/debug screenshot | no — local debug/anti-reference capture | **keep untracked** — Useful only as an anti-reference/debug trace; do not ship or delete automatically. |
| `artifacts/debug-win2.png` | 61365 | 1080×2400 | PNG | opaque alpha channel | local emulator/debug screenshot | no — local debug/anti-reference capture | **keep untracked** — Useful only as an anti-reference/debug trace; do not ship or delete automatically. |
| `artifacts/debug-win3.png` | 103327 | 1080×2400 | PNG | opaque alpha channel | local emulator/debug screenshot | no — local debug/anti-reference capture | **keep untracked** — Useful only as an anti-reference/debug trace; do not ship or delete automatically. |
| `artifacts/debug-win4.png` | 60423 | 1080×2400 | PNG | opaque alpha channel | local emulator/debug screenshot | no — local debug/anti-reference capture | **keep untracked** — Useful only as an anti-reference/debug trace; do not ship or delete automatically. |
| `artifacts/debug-win5.png` | 100384 | 1080×2400 | PNG | opaque alpha channel | local emulator/debug screenshot | no — local debug/anti-reference capture | **keep untracked** — Useful only as an anti-reference/debug trace; do not ship or delete automatically. |
| `artifacts/ui-redesign-before-game.png` | 165276 | 1080×2400 | PNG | opaque alpha channel | legacy visual baseline | yes — retained baseline/evidence | **keep** — Historical evidence; never used as production art. |
| `artifacts/ui-redesign-before.png` | 1528540 | 1080×2400 | PNG | opaque alpha channel | legacy visual baseline | yes — retained baseline/evidence | **keep** — Historical evidence; never used as production art. |
| `artifacts/vertical-slice/blocked-feedback.png` | 103327 | 1080×2400 | PNG | opaque alpha channel | validated vertical-slice Android evidence | yes — retained baseline/evidence | **keep** — Historical evidence; never used as production art. |
| `artifacts/vertical-slice/current-emulator.png` | 90507 | 1080×2400 | PNG | opaque alpha channel | validated vertical-slice Android evidence | yes — retained baseline/evidence | **keep** — Historical evidence; never used as production art. |
| `artifacts/vertical-slice/game-360x800.png` | 90107 | 1080×2400 | PNG | opaque alpha channel | validated vertical-slice Android evidence | yes — retained baseline/evidence | **keep** — Historical evidence; never used as production art. |
| `artifacts/vertical-slice/game-412x915.png` | 90507 | 1080×2400 | PNG | opaque alpha channel | validated vertical-slice Android evidence | yes — retained baseline/evidence | **keep** — Historical evidence; never used as production art. |
| `artifacts/vertical-slice/home-360x800.png` | 156675 | 1080×2400 | PNG | opaque alpha channel | validated vertical-slice Android evidence | yes — retained baseline/evidence | **keep** — Historical evidence; never used as production art. |
| `artifacts/vertical-slice/tutorial-level-4.png` | 107617 | 1080×2400 | PNG | opaque alpha channel | validated vertical-slice Android evidence | yes — retained baseline/evidence | **keep** — Historical evidence; never used as production art. |
| `artifacts/vertical-slice/win-overlay.png` | 100384 | 1080×2400 | PNG | opaque alpha channel | validated vertical-slice Android evidence | yes — retained baseline/evidence | **keep** — Historical evidence; never used as production art. |
| `emu-final-game.png` | 133887 | 1080×2400 | PNG | opaque alpha channel | local emulator/debug screenshot | no — local debug/anti-reference capture | **keep untracked** — Useful only as an anti-reference/debug trace; do not ship or delete automatically. |
| `emu-final-start-late.png` | 1529567 | 1080×2400 | PNG | opaque alpha channel | local emulator/debug screenshot | no — local debug/anti-reference capture | **keep untracked** — Useful only as an anti-reference/debug trace; do not ship or delete automatically. |
| `emu-final-start.png` | 147230 | 1080×2400 | PNG | opaque alpha channel | local emulator/debug screenshot | no — local debug/anti-reference capture | **keep untracked** — Useful only as an anti-reference/debug trace; do not ship or delete automatically. |
| `emu-game.png` | 1528173 | 1080×2400 | PNG | opaque alpha channel | local emulator/debug screenshot | no — local debug/anti-reference capture | **keep untracked** — Useful only as an anti-reference/debug trace; do not ship or delete automatically. |
| `emu-game2.png` | 1528173 | 1080×2400 | PNG | opaque alpha channel | local emulator/debug screenshot | no — local debug/anti-reference capture | **keep untracked** — Useful only as an anti-reference/debug trace; do not ship or delete automatically. |
| `emu-game3.png` | 132878 | 1080×2400 | PNG | opaque alpha channel | local emulator/debug screenshot | no — local debug/anti-reference capture | **keep untracked** — Useful only as an anti-reference/debug trace; do not ship or delete automatically. |
| `emu-move.png` | 133887 | 1080×2400 | PNG | opaque alpha channel | local emulator/debug screenshot | no — local debug/anti-reference capture | **keep untracked** — Useful only as an anti-reference/debug trace; do not ship or delete automatically. |
| `emu-move2.png` | 132165 | 1080×2400 | PNG | opaque alpha channel | local emulator/debug screenshot | no — local debug/anti-reference capture | **keep untracked** — Useful only as an anti-reference/debug trace; do not ship or delete automatically. |
| `emu-visual-2.png` | 1528173 | 1080×2400 | PNG | opaque alpha channel | local emulator/debug screenshot | no — local debug/anti-reference capture | **keep untracked** — Useful only as an anti-reference/debug trace; do not ship or delete automatically. |
| `emu-visual.png` | 2917866 | unreadable | PNG | unknown | local emulator/debug screenshot | no — local debug/anti-reference capture | **keep untracked** — Useful only as an anti-reference/debug trace; do not ship or delete automatically. |
| `src/assets/app-icon.png` | 1133152 | 1254×1254 | PNG | no | Android/iOS app and adaptive icon | yes — app.json icon/adaptive icon | **improve** — High-resolution but visually tied to the rejected legacy direction; replace only when final brand is selected. |
| `src/assets/arrow_down.png` | 9303 | 1024×1024 | PNG | yes | legacy downward direction mark | no current TS/TSX reference | **replace** — Direction art is soft/bitmap-based and does not scale as cleanly as a single original SVG path. |
| `src/assets/arrow_left.png` | 8634 | 1024×1024 | PNG | yes | legacy left direction mark | no current TS/TSX reference | **replace** — Direction art is soft/bitmap-based and does not scale as cleanly as a single original SVG path. |
| `src/assets/arrow_right.png` | 8395 | 1024×1024 | PNG | yes | legacy right direction mark | no current TS/TSX reference | **replace** — Direction art is soft/bitmap-based and does not scale as cleanly as a single original SVG path. |
| `src/assets/arrow_up.png` | 9373 | 1024×1024 | PNG | yes | legacy upward direction mark | no current TS/TSX reference | **replace** — Direction art is soft/bitmap-based and does not scale as cleanly as a single original SVG path. |
| `src/assets/close.png` | 11207 | 1024×1024 | PNG | yes | legacy close control | no current TS/TSX reference | **remove later** — Unused legacy UI bitmap; native/vector control is more accessible and density-independent. |
| `src/assets/fire_hazard.png` | 20721 | 1024×1024 | PNG | yes | legacy hazard illustration | no current TS/TSX reference | **replace** — Readable but stylistically disconnected and too illustrative for the selected minimal system. |
| `src/assets/hero-map.png` | 2265850 | 941×1672 | PNG | no | legacy home hero bitmap | no current TS/TSX reference | **replace** — Large 2.2 MB advertising-style bitmap; not used and unsuitable for a compact production Home hierarchy. |
| `src/assets/home.png` | 13086 | 1024×1024 | PNG | yes | legacy Home control | no current TS/TSX reference | **remove later** — Unused legacy UI bitmap. |
| `src/assets/key.png` | 13519 | 1024×1024 | PNG | yes | legacy key/gameplay icon | no current TS/TSX reference | **remove later** — Unused and not part of current mechanics. |
| `src/assets/lock.png` | 12150 | 1024×1024 | PNG | yes | legacy locked-level icon | no current TS/TSX reference | **replace** — Unused legacy bitmap; production selector needs a coherent custom symbol. |
| `src/assets/next.png` | 14135 | 1024×1024 | PNG | yes | legacy next control | no current TS/TSX reference | **remove later** — Unused legacy UI bitmap. |
| `src/assets/person.png` | 16275 | 1024×1024 | PNG | yes | legacy person marker | no current TS/TSX reference | **remove later** — The person badge is explicitly excluded from the production agent design. |
| `src/assets/play.png` | 11017 | 1024×1024 | PNG | yes | legacy play control | no current TS/TSX reference | **remove later** — Unused legacy UI bitmap. |
| `src/assets/restart.png` | 17002 | 1024×1024 | PNG | yes | legacy restart control | no current TS/TSX reference | **remove later** — Unused legacy UI bitmap. |
| `src/assets/wall.png` | 38063 | 1024×1024 | PNG | yes | legacy wall illustration | no current TS/TSX reference | **replace** — Readable but too detailed/bitmap-like and not part of the final material system. |

## Findings

- The legacy bitmap pack is internally consistent enough to preserve as source history, but it is not used by the current app UI.
- `hero-map.png` is the largest production-source candidate at more than 2 MB and reads like an ad creative rather than in-product Home art.
- Four separate direction PNGs risk visual-weight drift and filtering differences; one reusable SVG path is the production-safe replacement.
- Wall and hazard bitmaps are readable but do not match the target Premium Soft Minimal material system.
- Root `emu-*.png` and `artifacts/debug-*.png` files are local captures. They are retained and excluded from production use.
- No JPEG, WebP, SVG, custom font, audio file, or Unity source asset existed at baseline.

## Decision

Keep the original files untouched. Build the selected production system under `src/assets/production` and switch usage deliberately.
Do not copy pixels, shapes, or branding from external reference games.
