# Visual review

## Outcome

Launch Lab now reads as one toy-laboratory product across native startup,
intro, gameplay, feedback, pause, and victory. Modules remain the highest
contrast and most saturated objects; machinery is subordinate, and the flat
illustrated background forms the third visual tier.

The review was performed against final release-runtime captures at 412x915,
360x800, 360x800 with 130% font scale, Level 1, Level 3, and dense Level 10.

## Review findings and disposition

| Severity | Finding | Resolution | Evidence |
| --- | --- | --- | --- |
| Blocker | Android showed a white/generic native startup window | Added a local Expo config plugin for Android 12 splash and branded app-window fallback | `native-branded-splash.png`, `native-cold-start-unedited.mp4` |
| High | Victory could remain indefinitely on the robot stage | Replaced parallel timers with one ordered, cleanup-safe stage chain | victory sequence screenshots and Level 1/10 videos |
| Major | Pause lacked feedback controls and exit hierarchy | Added compact independent settings plus Resume, Restart, Exit | `settings-independent-feedback-reduced-motion.png` |
| Major | Result lacked replay/performance context | Added fixed lower reveal with goal, moves left, Replay, and one dominant Next action | `final-result-surface.png` |
| Major | Blocked feedback read as a generic shake | Added directional compression, contact spark, concerned robot response, and impact haptic | `blocked-interaction.png` |
| Major | Dense Level 10 and narrow screens were not proven | Captured both viewport sizes and final Level 10 intro/board/result | indexed Android captures |
| Moderate | Goal/HUD competed with the board | Reduced chrome to one goal unit, one moves numeral, and a smaller pause control | gameplay captures |
| Moderate | Display text clipped at 130% font scale | Added bounded display scaling and single-line fit for fixed controls/HUD | `gameplay-360x800-font-130.png` |
| Minor | Level 10 result subtitle wrapped | Kept the summary to one fitted line | `level-10-result.png` |

## Visual acceptance

- No glassmorphism, blur, generic gradient, paper banner, or persistent
  developer label is used.
- Five module families retain a shared molded-plastic construction while
  color, marking, and direction plate remain separable at 50%.
- Level 1 begins with five truthful playable rows; no decorative fake cells
  were added.
- The board remains visible through the first three victory stages.
- Combo feedback is local and bounded. The highest ordinary Level 1 cascade
  demonstrated here is x2; an x4 frame is not claimed.

Remaining visual approval is intentionally human: this evidence supports
review but does not self-certify store readiness.

