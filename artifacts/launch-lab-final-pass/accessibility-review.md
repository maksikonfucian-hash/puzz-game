# Accessibility and responsive review

## Verified

- All controls expose an accessibility role and meaningful label.
- Each module label includes family/color, direction, and whether its launch
  path is available or blocked.
- Goal and moves values expose complete spoken descriptions.
- Robot states expose player-facing reaction labels rather than internal enum
  names.
- Color is redundant with five persistent secondary markings and a
  high-contrast physical direction plate.
- Direction remains the largest module feature at exact 50% screenshot scale.
- Interactive targets are at least 48 dp.
- Sound and Haptics can be toggled independently.
- Reduced Motion can be enabled independently and a complete Level 1 state
  transition was exercised with it enabled.
- Gesture and three-button navigation avoid gameplay/control overlap.
- Layout was exercised at approximately 412x915 and 360x800.
- At 360x800 with 130% system font scale, intro, CTA, HUD, settings, and result
  display text fit without clipping after the final regression fix.

## Reading order

The native accessibility tree presents intro content in this order: level,
title, robot, instruction, goal, Play. During gameplay it presents goal,
moves, pause, then modules in board order. Modal content follows robot/title,
supporting copy, settings/actions. Modals intercept underlying gameplay.

## Deliberate constraints

Decorative display typography is capped at 120% inside fixed-height toy
hardware and can shrink to fit a single line. Supporting explanatory text can
grow to 130%. This preserves the complete label and the 48 dp target without
allowing decorative uppercase text to collide with adjacent controls.

TalkBack gesture navigation was not manually narrated end-to-end on physical
hardware. The semantic tree and labels were inspected through Android
UIAutomator; a human TalkBack/Voice Assistant pass remains a release gate.

