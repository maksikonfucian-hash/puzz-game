# Production v3 concept evaluation

Evaluation date: 2026-07-27.

All concept images are genuine Android emulator captures from one release APK.
The Pixel 8 AVD used a physical 1080x2400 framebuffer with an override density
of 480, producing a 360x800 logical viewport. The density was restored to the
physical value of 420 immediately after capture.

The preview is development-only. `ConceptPreview` is not imported by the
production application and there is no runtime concept switch in the shipping
flow.

## Evidence

| Direction | Home | Game | Win |
| --- | --- | --- | --- |
| A — Premium Soft Minimal | [PNG](concepts/concept-a-home.png) | [PNG](concepts/concept-a-game.png) | [PNG](concepts/concept-a-win.png) |
| B — Bold Casual Blocks | [PNG](concepts/concept-b-home.png) | [PNG](concepts/concept-b-game.png) | [PNG](concepts/concept-b-win.png) |
| C — Clean Paper-Cut Puzzle | [PNG](concepts/concept-c-home.png) | [PNG](concepts/concept-c-game.png) | [PNG](concepts/concept-c-win.png) |

## Scoring

Scores are out of 10. They are based on the captured 360x800 screens, not on
design-file assumptions.

| Criterion | A | B | C |
| --- | ---: | ---: | ---: |
| Readability | 9.5 | 8.5 | 9.0 |
| Visual hierarchy | 9.0 | 8.5 | 8.5 |
| Game feel | 8.5 | 9.5 | 7.5 |
| Originality | 8.5 | 7.5 | 8.5 |
| Coherence | 9.5 | 8.0 | 9.0 |
| Noise control | 9.5 | 7.0 | 9.5 |
| Small-screen fit | 9.5 | 8.5 | 9.0 |
| Scalability across 20 levels | 9.0 | 8.0 | 8.5 |
| Commercial readiness | 9.0 | 8.5 | 8.0 |
| Relevance to the gameplay | 9.5 | 9.0 | 9.0 |
| **Total / 100** | **91.5** | **83.0** | **86.5** |

## Direction notes

### A — Premium Soft Minimal

The cool indigo token is immediately separated from neutral board geometry,
while amber hazards and charcoal walls retain semantic priority without turning
the whole screen into a multicolor toy. The soft depth reads at 360x800, but
edges remain crisp enough for dense later levels. Its chief weakness is that the
prototype win treatment is too translucent; production must use a solid,
contextual result surface instead of leaving the board legible through the
message.

### B — Bold Casual Blocks

This has the strongest instant toy feel and the clearest pressed-piece depth.
However, the saturated blue board competes with every token, thick outlines
consume space in 4x4 and 5x5 layouts, and the blue/yellow combination is closer
to common block-puzzle conventions. It would become visually loud as walls,
hazards, hints, and Panic Chain feedback accumulate.

### C — Clean Paper-Cut Puzzle

The warm paper background and restrained teal system are coherent and calm.
They also lower the perceived energy of launches and wins, and the close
lightness values between board, cells, and background lose some spatial
definition. It is a strong editorial style, but less effective for repeated
short-session play and store screenshots.

## Decision

**A — Premium Soft Minimal is selected.**

Production keeps its controlled indigo/neutral hierarchy, compact composition,
large playable board, cream arrow contrast, thin authored vector icon language,
and shallow tactile depth. It does not copy the prototype literally:

- the win result becomes an opaque bottom card with the cleared board remaining
  visible above it;
- decorative labels used only to identify concepts are removed;
- the board expands to 92–96% of usable width;
- token, wall, and hazard SVGs are rebuilt as reusable production assets;
- text, icon, and spacing tokens are centralized in the theme;
- depth is limited to interactive layers instead of being applied to every
  container.

## Capture validation

- Release build: successful.
- Installation: `adb install -r`.
- Capture: device `screencap`, followed by `adb pull`.
- Runtime after dependency correction: no `FATAL EXCEPTION` and no
  `ReactNativeJS` error in the capture session.
- Dependency correction: `expo-asset` is pinned to the Expo SDK 54-compatible
  `~12.0.13`; an incompatible transitive `57.x` resolution was rejected after a
  real launch crash.
- Density after capture: physical 420; no override remained.
