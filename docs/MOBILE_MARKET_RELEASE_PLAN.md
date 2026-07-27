# Arrow Puzzle: market audit and release plan

Date: 2026-07-27

Product baseline: `feat/minimal-soft-puzzle-v3` at `8134083`
Working direction: calm logic puzzle with hybrid-casual production depth

## Executive conclusion

The core rule is clear, easy to demonstrate in an ad, and technically reliable.
The product is not release-ready as a commercially operated mobile game yet.
Its previous production pass solved clarity and stability, but stopped at a
polished prototype: 20 levels, one permanent mode, minimal visual progression,
no live content, no economy, no analytics, and no store/release infrastructure.

The correct strategy is not to imitate a noisy jam game. Arrow Puzzle should
own a calmer position: **a tactile, thoughtful tap-away puzzle with short
sessions, handcrafted logic, visual journeys, and fair monetization**.

Release should happen after a 100-level content baseline, a daily challenge,
basic retention loop, analytics, remote configuration, crash reporting,
consent/privacy work, and verified Android plus iOS builds. Ads and IAP should
be added only after the clean no-monetization build demonstrates healthy
completion and retention.

## What the market says

### Market conditions

- Sensor Tower reports that mobile game IAP revenue grew 4%, time spent 7.9%,
  and sessions 12% in 2024. Hybrid-casual IAP revenue grew 37%. The implication
  is that a pure level pack without retention and monetization systems competes
  at a structural disadvantage.
- AppMagic reports that more than 1.4 million apps were released in 2025, up
  25% year over year, while only about 10% captured meaningful attention.
  Distinctive store creative and a testable ad hook are launch requirements,
  not post-launch polish.
- AppMagic's 2026 landscape identifies Block Puzzle, Logic Puzzle, and Sort
  Puzzle among the fastest-growing puzzle subgenres. This validates the broad
  category, but also means visual sameness is expensive.
- Puzzle generated more than 44% of casual-game player spending in H1 2026,
  according to an AppMagic-based genre analysis. The addressable market is
  large, but concentrated around products with deep content operations.

### Direct and adjacent competitor signals

| Product | Current public signal | What it teaches |
| --- | --- | --- |
| Tap Away by Popcore | 50M+ Google Play installs and 1.16M reviews | The one-tap removal fantasy scales when movement is extremely readable and levels grow into striking shapes |
| Color Block Jam | 10M+ installs and 314K reviews | Strong color coding, escalating blockers, boosters, and highly legible ad creatives turn a simple movement rule into a long-lived product |
| Arrow Away: Tap Escape Puzzle | 4.8 rating from 7.8K App Store ratings | Direct arrow competitors already promise hundreds of levels, evolving difficulty, hints, and chain reactions |
| Arrow Puzzle: Tap Away | Daily challenges, monthly trophies, five named difficulties, rewarded second chance | A direct low-complexity competitor already contains the retention and fail-recovery layer missing here |
| Arrow Puzzle: Tap Away Escape | Daily and weekly challenges plus a seven-day streak | Recurring content and visible streaks are becoming category table stakes |

### Sources

- [Sensor Tower, State of Mobile Gaming 2025](https://sensortower.com/state-of-gaming-2025)
- [Sensor Tower, mobile gaming returns to growth](https://sensortower.com/press/press-release-sensor-tower-mobile-gaming-rebounds-in-2024-as-player-engagement-and-spending-reach-new-highs)
- [AppMagic, Mobile Market Landscape 2026](https://appmagic.rocks/research/mobile-landscape-report-2026/?hl=en)
- [AppMagic 2026 report: puzzle subgenre detail](https://appmagic.rocks/files/view/upload/Reports/EN_MobileMarkeLandscape2026.pdf)
- [Tap Away on Google Play](https://play.google.com/store/apps/details?id=com.jctswbglsm.SwipeAway)
- [Color Block Jam on Google Play](https://play.google.com/store/apps/details?id=com.GybeGames.ColorBlockJam)
- [Arrow Away on the App Store](https://apps.apple.com/us/app/arrow-away-tap-escape-puzzle/id6768880286)
- [Arrow Puzzle: Tap Away on Google Play](https://play.google.com/store/apps/details?id=com.tactpeak.arrowpuzzle)
- [Arrow Puzzle: Tap Away Escape on Google Play](https://play.google.com/store/apps/details?id=com.qo.arrow.game.puzzle.block.away)

## Current product scorecard

Scores measure readiness against a competitive free-to-play mobile puzzle
release, not code quality.

| Area | Score | Evidence and gap |
| --- | ---: | --- |
| Core readability | 8/10 | Rule, blockers, direction, hint, and result state are clear |
| Interaction quality | 8/10 | Launch, rotation, blocked feedback, sound, haptics, and reduced motion exist |
| Technical correctness | 8/10 | Solver validation, session guards, persistence, tests, and Android evidence exist |
| Visual identity | 6/10 before current sprint | Cohesive but monochrome, weak sense of place, no visual progression |
| First-session onboarding | 6/10 | Contextual tutorials exist, but no measured FTUE funnel or progressive disclosure |
| Content depth | 2/10 | 20 levels, with only eight optimal moves at the finale |
| Retention | 1/10 | No daily puzzle, streak, missions, collection, or return reward |
| Economy/monetization | 0/10 | No currency, rewarded ads, remove-ads purchase, offers, or economy tests |
| Live operations | 0/10 | No remote config, events, content calendar, or segmentation |
| Measurement | 0/10 | No analytics events, crash reporting, attribution, or experiment framework |
| Store readiness | 2/10 | Icon exists; listing, screenshots, preview video, localization, policy pages, and signed bundles are missing |
| Release operations | 3/10 | CI export exists; production signing, AAB, iOS verification, staged rollout, and rollback plan do not |

## Visual gap in detail

### What was holding the game back

1. The entire journey used one pale blue-gray board and one background.
2. The home screen looked like a level browser rather than an evolving game.
3. Level 1 and level 20 had nearly identical emotional presentation.
4. Empty cells occupied most of the frame without atmosphere or a reward for
   progression.
5. Completion was clean but not collectible: no chapter completion, stars,
   trophies, streak, or unlocked visual.
6. The square arrow token was legible, but the store screenshot could be
   mistaken for many generic tap-away products.
7. There was no visual system for future content, events, or offers.

### Chosen visual position

Keep the tactile indigo arrow as the permanent brand anchor. Let the world
change around it. Four calm visual chapters create novelty without weakening
mechanical readability:

1. First Flight — warm meadow, onboarding.
2. Crosswinds — coral dusk, planning.
3. Panic Current — teal lagoon, chain reactions.
4. Final Orbit — indigo night, mastery.

The atmosphere uses gradients, route motifs, chapter accents, and board
materials. Gameplay pieces keep stable silhouettes and contrast. This is more
ownable than copying the rainbow-plastic look used throughout jam games.

## Release roadmap

### P0 — product instrumentation and release foundation

Target: one week. Must precede economy decisions.

- Define event taxonomy: install, first_open, tutorial_step, level_start,
  level_move, blocked_tap, hint_used, level_fail, level_complete,
  session_end, settings_change.
- Add Firebase Analytics or an equivalent event pipeline.
- Add Crashlytics/Sentry with source maps and release identifiers.
- Add remote config for hint grants, fail rules, ad cadence, and experiments.
- Add consent flow, privacy policy, terms, data deletion route, and store data
  declarations.
- Upgrade Expo-compatible dependency versions and resolve production audit
  findings without breaking the runtime.
- Create production Android signing outside the repository, AAB generation,
  versioning, and staged rollout/rollback checklist.
- Verify iOS on at least one small and one large device class.

Exit gate:

- crash-free sessions above 99.5% in internal testing;
- every funnel event visible in a debug analytics stream;
- reproducible signed Android AAB and iOS archive.

### P0 — content and FTUE

Target: two to three weeks.

- Expand from 20 to at least 100 solver-validated levels.
- Shape the difficulty curve around session goals, not only solver depth:
  onboarding 1–10, confidence 11–25, mastery introduction 26–50, mixed
  challenge 51–75, expert 76–100.
- Add three controlled mechanics across the first release season, each with
  tutorial, consolidation, combination, and mastery levels.
- Add three-star performance scoring based on perfect and par move thresholds.
- Replace unrestricted free hints with an initial grant and transparent earn
  path, while preserving a generous first session.
- Add a no-move/stuck detector and explicit recovery.
- Add optional undo only if playtest data shows accidental taps as a meaningful
  source of exits; do not add it by intuition.

Exit gate:

- tutorial completion at least 85%;
- level 1 completion at least 90%;
- level 10 completion at least 60% among starters;
- no single early level loses more than 12% of entrants.

### P0 — visual and feedback production

Target: two weeks, overlapping content work.

- Finish the four chapter environments started in the current sprint.
- Give each chapter a unique board material, route motif, obstacle treatment,
  transition, and completion emblem.
- Add a brief chapter-intro card and chapter-complete moment.
- Improve the clear animation with ordered board cleanup, restrained trails,
  and a stronger final-token payoff.
- Add deterministic camera/board emphasis for dense levels.
- Produce a cohesive icon, feature graphic, eight portrait screenshots, and
  15–20 second gameplay video from real builds.
- Test contrast, reduced motion, large text, screen reader labels, 360x800,
  412x915, and representative iPhones.

Exit gate:

- blind five-second test: at least 80% understand what to tap;
- side-by-side preference test beats the v3 baseline;
- no clipped controls or text at target sizes.

### P1 — retention loop

Target: two weeks.

- Daily handcrafted/generated puzzle with calendar history.
- Seven-day streak with one protected miss, not a punitive reset.
- Weekly journey of five puzzles and a cosmetic chapter badge.
- Daily missions based on healthy play: solve levels, solve without hint,
  complete a perfect run.
- Lightweight cosmetic collection: arrow highlight, trail, or board rim;
  never change direction readability.
- Push notifications only after opt-in and only for daily availability or a
  nearly completed weekly journey.

Exit gate for soft launch:

- D1 retention target 32% or better;
- D7 target 10% or better;
- at least 25% of retained players open Daily Challenge;
- average first-day session count above 2.0.

### P1 — fair hybrid monetization

Add only after baseline retention is measured.

- Rewarded hint and rewarded second chance are the first ad placements.
- Interstitials begin only after the early learning sequence, never after every
  level, and are frequency-capped by session and time.
- One remove-ads purchase.
- Small starter bundle: remove ads plus hint currency and one cosmetic.
- No energy system in the initial release.
- No paid random items.
- Every economy parameter comes from remote config and is A/B tested.

Guardrails:

- never interrupt a puzzle;
- never disguise an ad as a gameplay button;
- never make an intentionally impossible level;
- monitor retention and review sentiment alongside ARPDAU.

### P1 — soft launch and iteration

Target: four to six weeks of measured rollout.

1. Internal QA and closed testing.
2. 5% Android rollout in one or two test markets.
3. Fix crash, funnel, and difficulty issues.
4. Run store creative tests and one economy test at a time.
5. Expand to 25%, then 50%, only when gates hold.
6. Prepare iOS launch after Android stability and content cadence are proven.

Primary dashboard:

- CPI and store conversion;
- tutorial, L1, L5, L10, and chapter completion;
- D1, D3, D7, D14 retention;
- sessions/user/day and median session length;
- hint use, fail rate, restart rate, and rage-exit proxy;
- rewarded opt-in, impressions per DAU, payer conversion, ARPDAU;
- crash-free sessions and ANR rate.

## Work completed in the first release sprint

- Introduced four deterministic visual chapters for levels 1–20.
- Added chapter-specific canvas, glow, accent, board, cell, and grid palettes.
- Added an atmospheric route backdrop that remains non-interactive.
- Reframed Home from a generic level list into a Journey with chapter name,
  chapter progress, solved count, and themed level cards.
- Added chapter context to the gameplay screen.
- Preserved token colors, obstacle silhouettes, mechanics, level schema,
  persistence, accessibility targets, and reduced-motion behavior.
- Added unit coverage for chapter boundaries and normalized progress.
- Passed TypeScript, ESLint, 22 Jest tests, and validation of all 20 levels.
- Built and installed an x86_64 Android release APK and checked Home and level
  20 on the Pixel 8 emulator without runtime errors.

## Immediate next implementation order

1. Analytics/crash/remote-config architecture and event tests.
2. Level-pack format extension and generator/editor tooling for 100 levels.
3. Three-star completion and chapter-complete reward.
4. Daily Challenge data model, deterministic seed, calendar, and persistence.
5. Store-facing visual asset production from verified builds.
6. Soft-launch monetization behind remote flags.
