# Production v3 asset audit

Re-audited: 2026-07-27.
Production completion baseline: `6c5326f`.

Scope: every media file under `src/assets`. Android screenshots are review
evidence and are intentionally excluded from this production-asset inventory.

| Path | Bytes | Format | Dimensions / duration | Validation | Runtime use | Decision |
| --- | ---: | --- | --- | --- | --- | --- |
| `src/assets/app-icon.png` | 1133152 | PNG | 1254x1254 | opaque | app.json icon + adaptive icon | **keep** |
| `src/assets/arrow_down.png` | 9303 | PNG | 1024x1024 | alpha | no production TS/TSX reference | **preserve: legacy source history** |
| `src/assets/arrow_left.png` | 8634 | PNG | 1024x1024 | alpha | no production TS/TSX reference | **preserve: legacy source history** |
| `src/assets/arrow_right.png` | 8395 | PNG | 1024x1024 | alpha | no production TS/TSX reference | **preserve: legacy source history** |
| `src/assets/arrow_up.png` | 9373 | PNG | 1024x1024 | alpha | no production TS/TSX reference | **preserve: legacy source history** |
| `src/assets/close.png` | 11207 | PNG | 1024x1024 | alpha | no production TS/TSX reference | **preserve: legacy source history** |
| `src/assets/fire_hazard.png` | 20721 | PNG | 1024x1024 | alpha | no production TS/TSX reference | **preserve: legacy source history** |
| `src/assets/hero-map.png` | 2265850 | PNG | 941x1672 | opaque | no production TS/TSX reference | **preserve: legacy source history** |
| `src/assets/home.png` | 13086 | PNG | 1024x1024 | alpha | no production TS/TSX reference | **preserve: legacy source history** |
| `src/assets/key.png` | 13519 | PNG | 1024x1024 | alpha | no production TS/TSX reference | **preserve: legacy source history** |
| `src/assets/lock.png` | 12150 | PNG | 1024x1024 | alpha | no production TS/TSX reference | **preserve: legacy source history** |
| `src/assets/next.png` | 14135 | PNG | 1024x1024 | alpha | no production TS/TSX reference | **preserve: legacy source history** |
| `src/assets/person.png` | 16275 | PNG | 1024x1024 | alpha | no production TS/TSX reference | **preserve: legacy source history** |
| `src/assets/play.png` | 11017 | PNG | 1024x1024 | alpha | no production TS/TSX reference | **preserve: legacy source history** |
| `src/assets/production/agents/agent-token.svg` | 475 | SVG | 0 0 64 64 | valid XML + viewBox | canonical source mirrored by code-native react-native-svg components | **keep: original production source** |
| `src/assets/production/arrows/direction-arrow.svg` | 242 | SVG | 0 0 64 64 | valid XML + viewBox | canonical source mirrored by code-native react-native-svg components | **keep: original production source** |
| `src/assets/production/audio/blocked.wav` | 7540 | WAV | 170 ms | 1 ch, 16-bit, 22050 Hz | bundled by src/services/feedback.ts | **keep: runtime feedback** |
| `src/assets/production/audio/button-tap.wav` | 2910 | WAV | 65 ms | 1 ch, 16-bit, 22050 Hz | bundled by src/services/feedback.ts | **keep: runtime feedback** |
| `src/assets/production/audio/exit.wav` | 5336 | WAV | 120 ms | 1 ch, 16-bit, 22050 Hz | bundled by src/services/feedback.ts | **keep: runtime feedback** |
| `src/assets/production/audio/hint.wav` | 11068 | WAV | 250 ms | 1 ch, 16-bit, 22050 Hz | bundled by src/services/feedback.ts | **keep: runtime feedback** |
| `src/assets/production/audio/launch.wav` | 9746 | WAV | 220 ms | 1 ch, 16-bit, 22050 Hz | bundled by src/services/feedback.ts | **keep: runtime feedback** |
| `src/assets/production/audio/rotation.wav` | 6568 | WAV | 148 ms | 1 ch, 16-bit, 22050 Hz | bundled by src/services/feedback.ts | **keep: runtime feedback** |
| `src/assets/production/audio/token-press.wav` | 3792 | WAV | 85 ms | 1 ch, 16-bit, 22050 Hz | bundled by src/services/feedback.ts | **keep: runtime feedback** |
| `src/assets/production/audio/win.wav` | 22092 | WAV | 500 ms | 1 ch, 16-bit, 22050 Hz | bundled by src/services/feedback.ts | **keep: runtime feedback** |
| `src/assets/production/backgrounds/calm-canvas.svg` | 319 | SVG | 0 0 360 800 | valid XML + viewBox | canonical source mirrored by code-native react-native-svg components | **keep: original production source** |
| `src/assets/production/brand/brand-mark.svg` | 475 | SVG | 0 0 64 64 | valid XML + viewBox | canonical source mirrored by code-native react-native-svg components | **keep: original production source** |
| `src/assets/production/effects/spark.svg` | 155 | SVG | 0 0 24 24 | valid XML + viewBox | canonical source mirrored by code-native react-native-svg components | **keep: original production source** |
| `src/assets/production/hazards/pulse-hazard.svg` | 426 | SVG | 0 0 64 64 | valid XML + viewBox | canonical source mirrored by code-native react-native-svg components | **keep: original production source** |
| `src/assets/production/obstacles/wall.svg` | 433 | SVG | 0 0 64 64 | valid XML + viewBox | canonical source mirrored by code-native react-native-svg components | **keep: original production source** |
| `src/assets/production/ui/check.svg` | 204 | SVG | 0 0 24 24 | valid XML + viewBox | canonical source mirrored by code-native react-native-svg components | **keep: original production source** |
| `src/assets/production/ui/close.svg` | 174 | SVG | 0 0 24 24 | valid XML + viewBox | canonical source mirrored by code-native react-native-svg components | **keep: original production source** |
| `src/assets/production/ui/haptics.svg` | 323 | SVG | 0 0 24 24 | valid XML + viewBox | canonical source mirrored by code-native react-native-svg components | **keep: original production source** |
| `src/assets/production/ui/hint.svg` | 288 | SVG | 0 0 24 24 | valid XML + viewBox | canonical source mirrored by code-native react-native-svg components | **keep: original production source** |
| `src/assets/production/ui/home.svg` | 226 | SVG | 0 0 24 24 | valid XML + viewBox | canonical source mirrored by code-native react-native-svg components | **keep: original production source** |
| `src/assets/production/ui/motion.svg` | 215 | SVG | 0 0 24 24 | valid XML + viewBox | canonical source mirrored by code-native react-native-svg components | **keep: original production source** |
| `src/assets/production/ui/next.svg` | 199 | SVG | 0 0 24 24 | valid XML + viewBox | canonical source mirrored by code-native react-native-svg components | **keep: original production source** |
| `src/assets/production/ui/reset.svg` | 217 | SVG | 0 0 24 24 | valid XML + viewBox | canonical source mirrored by code-native react-native-svg components | **keep: original production source** |
| `src/assets/production/ui/restart.svg` | 227 | SVG | 0 0 24 24 | valid XML + viewBox | canonical source mirrored by code-native react-native-svg components | **keep: original production source** |
| `src/assets/production/ui/settings.svg` | 423 | SVG | 0 0 24 24 | valid XML + viewBox | canonical source mirrored by code-native react-native-svg components | **keep: original production source** |
| `src/assets/production/ui/sound.svg` | 250 | SVG | 0 0 24 24 | valid XML + viewBox | canonical source mirrored by code-native react-native-svg components | **keep: original production source** |
| `src/assets/restart.png` | 17002 | PNG | 1024x1024 | alpha | no production TS/TSX reference | **preserve: legacy source history** |
| `src/assets/wall.png` | 38063 | PNG | 1024x1024 | alpha | no production TS/TSX reference | **preserve: legacy source history** |

## Findings

- Validated 18 production SVG files and 8 production WAV files.
- Every production SVG parses as XML and supplies a density-independent `viewBox`.
- Every WAV opens as PCM media; all eight cues are required by `src/services/feedback.ts`.
- Production SVG files are canonical design sources. Runtime components mirror their
  geometry so state and direction can animate without rasterization.
- Legacy PNGs remain unreferenced by project TS/TSX, except `app-icon.png` through
  `app.json`. They are retained as source history and are not used for gameplay UI.
- The exit treatment uses board-edge geometry and `exit.wav`; no special exit cell
  or extra exit asset exists.
- Production v3 contains no third-party visual, font, music, or sound asset.

## Cleanup and lifecycle check

`src/services/feedback.ts` stops players when sound is disabled, invalidates pending
requests, and releases every player during disposal. Gameplay animations and timers
cancel on unmount/session change. No generated APK, keystore, or build output belongs
in the repository.
