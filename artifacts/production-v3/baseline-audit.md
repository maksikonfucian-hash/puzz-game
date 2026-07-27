# Production v3 baseline audit

Baseline commit: `a07e6bd394ca9d117b68714eee910a2f4406d35a`.

Branch: `feat/minimal-soft-puzzle-v3`.

Rejected v2 commits are not ancestors of this branch:
`ebdcc43`, `de3ae9f`, `5aab6a5`, `e4b78ac`.

## Technical foundation to preserve

- `gameSessionRef` generation guards invalidate delayed callbacks.
- Successful launches capture and commit `moves + 1` only after animation.
- Blocked/null outcomes do not increment moves.
- The real `AgentToken` is animated; no second evacuation overlay is rendered.
- Restart and Home invalidate the session before resetting/navigation.
- Hint uses pure `tryMove` analysis and never mutates the active state.
- Panic Chain transitions encode `fromDirection`, `toDirection`, and stagger.
- AsyncStorage persists unlocked level, current level, best moves, and tutorials.
- Solver is deterministic and UI-independent.
- Validator checks raw level structure and solver results.
- GitHub Actions runs install, typecheck, level validation, and Android export.
- Board geometry uses one coordinate transform and pixel-safe fractional sizing.

## Current product problems

### Home

- hierarchy resembles an app/dashboard rather than a focused puzzle product;
- the hero and copy consume space without demonstrating actual readable play;
- level selection begins too late on short screens;
- no compact settings access.

### Game

- the board is visually small relative to the viewport;
- large empty regions weaken level density;
- individual white cells read like a spreadsheet/card grid;
- objective/help surfaces occupy space continuously instead of contextually.

### Agent and obstacles

- agents use standard Ionicons and a separate person badge;
- four saturated variants imply gameplay categories that do not exist;
- token size is only 74% of a cell;
- wall is a generic gray rounded rectangle;
- hazard uses an Ionicons flame.

### Motion and feedback

- session safety is strong, but press depth, anticipation, blocked squash, board
  appearance, and screen transitions are incomplete;
- no reduced-motion preference;
- no sound or user-controllable haptics.

### Content

- only 10 levels;
- early 4×4 boards are visually sparse;
- progression does not reach combined wall/hazard planning;
- validator has no density, branching, or difficulty output;
- no lint or automated test command.

## Anti-reference conclusions

The rejected v2 branch is deliberately not reused. Its screenshots show the
failure modes to avoid:

- advertising-sized branding and slogan;
- excessive glossy/plastic depth;
- large empty game header-to-board gap;
- character eyes and decorative details under the arrow;
- oversized victory layer and particle field;
- level shelf styled as a toy advertisement.

Production v3 will use one selected concept, not a hybrid: low-noise Premium Soft
Minimal unless the scored concept comparison identifies a stronger result.
