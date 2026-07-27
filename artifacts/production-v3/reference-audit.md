# Production v3 reference audit

Research date: 2026-07-27.

Purpose: analyze current composition and usability patterns in adjacent casual
puzzle products. References are not production inputs. No external pixels,
logos, characters, layouts, or sounds are copied into Arrow Puzzle.

## Market signal

The selected set is intentionally weighted toward products with meaningful
reach, not only visually attractive prototypes:

- [Tap Away](https://play.google.com/store/apps/details?id=com.jctswbglsm.SwipeAway)
  reports 50M+ Google Play downloads.
- [Traffic Escape!](https://play.google.com/store/apps/details?id=com.bonnie.trafficescape)
  reports 10M+ downloads and 1M+ reviews.
- [Color Block Jam](https://play.google.com/store/apps/details?id=com.GybeGames.ColorBlockJam)
  reports 10M+ downloads.
- [Bus Escape: Traffic Jam](https://play.google.com/store/apps/details?id=com.abi.busjam.sortpuzzle)
  reports 10M+ downloads.
- [Take Away — Tap 3D Blocks Out](https://play.google.com/store/apps/details?id=clear.tap.geometrydash.puzzle.away.clash.block.games)
  reports 10M+ downloads.
- [Parking Order!](https://play.google.com/store/apps/details?id=com.pbgames.parkingorder)
  reports 5M+ downloads.
- [Nuts & Woods: Screw Puzzle](https://play.google.com/store/apps/details?id=com.neapxnlhwk.woodnuts)
  reports 1M+ downloads.

These figures are used only to select relevant products for analysis.

## Reference screens

### 1. Traffic Escape — Level 74 core board

Source: [Traffic Escape Level 74 analysis screen](https://www.funconomy.com/post/the-hidden-hooks-of-traffic-escape).

Works:

- the puzzle owns most of the viewport;
- every vehicle has an immediately readable directional mark;
- obstacle and movable-object silhouettes are distinct;
- level/moves information is compact.

Does not fit Arrow Puzzle:

- saturated lime environment competes with the pieces;
- booster and skip affordances add monetization noise;
- realistic vehicle categories would imply mechanics Arrow Puzzle does not have.

### 2. Traffic Escape — Level 154 dense board

Source: [Traffic Escape Level 154 screen](https://www.funconomy.com/post/the-hidden-hooks-of-traffic-escape).

Works:

- high object density makes an advanced level look complete;
- the arrow remains legible when the board is crowded;
- blockers are part of the scene rather than separate UI cards.

Does not fit:

- a road simulation metaphor is too specific;
- repeated green vehicles create color monotony without shape hierarchy.

### 3. Tap Away — store gameplay screen

Source: [official Google Play listing](https://play.google.com/store/apps/details?id=com.jctswbglsm.SwipeAway).

Works:

- one clear gesture and one clear direction per piece;
- strong separation between pieces and quiet background;
- minimal explanatory text during play.

Does not fit:

- rotatable 3D clusters require camera controls and depth cues absent here;
- heavy 3D lighting would reduce clarity in a 2D grid.

### 4. Take Away — directional block screen

Source: [official Google Play listing](https://play.google.com/store/apps/details?id=clear.tap.geometrydash.puzzle.away.clash.block.games).

Works:

- directional symbols dominate each block;
- limited action language makes onboarding nearly self-explanatory;
- the board is visually dense.

Does not fit:

- multiple themes and story decoration dilute the core;
- 3D perspective makes equal cells appear unequal.

### 5. Parking Jam 3D — Level 26

Source: [Parking Jam 3D Level 26 promotional screen](https://www.mobygames.com/game/148333/parking-jam-3d/promo/group-78061/image-626477/).

Works:

- top-center level label is instantly scannable;
- a single contextual arrow teaches the next action;
- a compact enclosure makes the puzzle feel like one physical object.

Does not fit:

- decorative benches, roads, hydrants, and trees consume space;
- a finger overlay is useful in store art but unsuitable as persistent tutorial UI.

### 6. Parking Jam 3D — Boss Level

Source: [Parking Jam 3D boss screen](https://www.appbrain.com/appstore/parking-jam-3d/ios-1498229533).

Works:

- challenge metadata is grouped rather than scattered;
- dense neutral pieces keep the colored objective readable.

Does not fit:

- timer pressure conflicts with Arrow Puzzle's calm planning;
- white vehicle repetition would look unfinished in a flat 2D grid.

### 7. Color Block Jam — Level 8

Source: [Color Block Jam Level 8 screen](https://colorblockjam.my/).

Works:

- board perimeter and exits communicate spatial constraints;
- block scale is generous and touch-friendly;
- obstacles use shape before detail.

Does not fit:

- six simultaneous semantic colors create a matching mechanic Arrow Puzzle does not have;
- timers, currencies, and locked boosters weaken the quiet hierarchy.

### 8. Color Block Jam — Level 141

Source: [Color Block Jam Level 141 screen](https://colorblockjam.net/).

Works:

- hard levels are visibly denser, not merely larger;
- board remains the first focal point despite more objects.

Does not fit:

- color matching is the dominant rule;
- reward and timer labels compete with move planning.

### 9. Bus Escape — Level 95

Source: [Bus Escape Level 95 screen](https://www.bluestacks.com/apps/puzzle/bus-escape-traffic-jam-on-pc.html).

Works:

- clear white arrows survive a very dense arrangement;
- compact vehicle spacing makes the puzzle look intentional and complete.

Does not fit:

- passenger queues and vehicle color matching add unrelated systems;
- very high object counts would be noisy with Arrow Puzzle's Panic Chain.

### 10. Bus Escape — Level 12 tutorial

Source: [Bus Escape Level 12 screen](https://apkpure.net/bus-jam-color-car-puzzle/com.abi.busjam.sortpuzzle).

Works:

- a single curved path visual explains one immediate action;
- tutorial emphasis is attached to the game object.

Does not fit:

- the top half is occupied by meta progression and locked slots;
- persistent tutorial paths would obscure Arrow Puzzle's straight launch rule.

### 11. Nuts & Woods — Level 23

Source: [Nuts & Woods Level 23 screen](https://nuts-woods-screw-puzzle-ios.soft112.com/).

Works:

- one coherent material system makes many shapes feel related;
- quiet background and restrained chrome preserve the puzzle focus;
- layered paper/wood depth reads without glossy advertising highlights.

Does not fit:

- realistic material texture would increase asset size and visual noise;
- screw realism is not relevant to a directional grid.

### 12. Arrow Out — store puzzle screen

Source: [official Google Play listing](https://play.google.com/store/apps/details?id=com.verse.arrow.out.pull.pin.puzzle).

Works:

- arrows are treated as gameplay symbols, not UI icons;
- traps and blockers use distinct silhouettes.

Does not fit:

- pin-pulling geometry is a different interaction model;
- the store presentation is more promotional than in-product.

## Cross-product patterns

1. **The puzzle starts high and stays large.** Strong examples allocate roughly
   the central 60–75% of the viewport to the actual board.
2. **Direction wins the visual hierarchy.** Successful pieces use a high-contrast,
   centered mark with consistent mass across orientations.
3. **Difficulty is visible as density.** Later levels add meaningful object
   relationships instead of merely expanding empty boards.
4. **Meta UI is compact.** Level, moves, restart, and one help action are enough
   during play.
5. **Tutorials attach to an object.** One highlight and one short instruction are
   more effective than a large explanation card.
6. **Material consistency matters more than effects.** A limited shadow,
   outline, and surface vocabulary makes even a simple asset set feel complete.
7. **Win is short and contextual.** The board should remain recognizable while
   success information and Next become the only strong actions.

## Decisions for Arrow Puzzle

- Select a **Premium Soft Minimal** 2.5D system unless concept scoring proves
  another direction materially stronger.
- Use one deep indigo agent family with at most two subtle tonal variants.
- Use one original cream arrow shape at 54% of the agent, with no badge or face.
- Keep the board at 94% of screen width when vertical constraints allow.
- Use a low-contrast continuous board surface with fine slot lines, not separate
  white cards.
- Make wall/hazard recognition silhouette-first and keep each at 84–88% of a cell.
- Keep Home brand compact and show a genuine gameplay preview, one Continue
  action, progress, settings, and the selector start.
- Do not introduce currencies, timers, boosters, energy, ads, fake color
  categories, or store-art slogans.

## External-use decision

No reference image is downloaded into production assets. No external asset is
reused. Links and descriptions are retained solely as research evidence.

## Completion-pass verification

The three Android review passes used only unedited captures from Arrow Puzzle's
own release runtime. The selected Premium Soft Minimal direction still matches
the useful reference principles above: a dominant board, compact meta UI,
direction-first pieces, visible late-game density, object-attached tutorials,
and a contextual Win surface.

No review correction introduced copied pixels, traced geometry, third-party
audio, store branding, currencies, boosters, ads, or a new mechanic.
