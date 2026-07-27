# Android acceptance review

Date: 2026-07-27

Device: installed Pixel_8 AVD

Physical emulator surface: 1080x2400 px
Viewport overrides: 480 dpi (360x800 dp), 420 dpi (~412x915 dp)

## Build under review

The final release APK was generated in `C:\apv3`, outside the repository, with
Expo prebuild and Gradle `assembleRelease`.

SHA-256:
`C9A254DDBBF73FC827C70782C0773598D63FB576A663D5823771F6B413DF6FF2`

The APK itself is not committed.

## Matrix

| Area | Evidence | Result |
| --- | --- | --- |
| Home and progress | `home.png`, `cold-resume.xml` | Continue Level 20 and best results survived cold/resume |
| Small viewport | `360x800.png` | Level 20 field and all primary controls fit |
| Tall viewport | `412x915.png` | Level 20 scales cleanly |
| Single launch | `launch-single-token.png`, `win.xml` | one token animates; one committed move |
| Blocked tap | `blocked.png`, `blocked.xml` | message/outline; zero moves |
| Hint | `hint.png`, `hint.xml` | visual recommendation; zero mutation |
| Restart interruption | `restart-during-launch.*` | original pieces and zero moves restored |
| Home interruption | `home-during-launch.xml` | stale completion rejected |
| Panic Chain | `panic-chain.*` | clockwise rotation after committed launch |
| Settings | `settings.*`, `settings-confirm.*` | independent toggles and protected reset |
| Preferences persistence | `settings-independent*.xml` | Sound/Haptics states survived force-stop |
| Win | `win.*` | opaque surface, exact stats, Next and Home visible |

## Logcat

The app-scoped log contained no `FATAL EXCEPTION`, AndroidRuntime crash, or
ReactNativeJS error. The AVD emitted platform/toolchain warnings for the x86
CPU profile, missing optional Android XR flags, and edge-to-edge status-bar
changes; none changed app state or produced a crash.

## Acceptance

Composition 92, interaction 93, feedback 91, accessibility 89, commercial
polish 90, responsive quality 92. Overall: **91/100**. No primary category
failed the 85-point threshold.
