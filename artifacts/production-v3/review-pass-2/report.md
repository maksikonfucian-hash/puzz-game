# Review pass 2 - interaction, feedback, and accessibility

Date: 2026-07-27

Runtime: Android release build, Pixel_8 AVD

## Runtime checks

- A blocked Level 3 tap produced a visible outline/message and kept `0 moves`.
- Hint highlighted a valid agent and left the game and move count unchanged.
- A Level 2 Restart during launch restored the level to two agents and `0 moves`.
- Home during launch rejected the stale callback; Level 3 remained locked.
- Level 7 showed the Panic Chain clockwise rotation after the first committed
  move.
- Sound and Haptics were toggled independently, force-stopped, and found in the
  same persisted states after cold start.
- Reduced Motion was independently addressable.
- Accessibility hierarchy exposes Settings, Home, Restart, Hint, Reset,
  confirmation actions, switch states, board size, level state, and each agent
  direction.

## Defect found and fixed

Android runtime revealed that `onPressOut` could start a competing scale spring
after launch began. Because scale was a child of the launch
`Animated.parallel`, the launch callback could receive `finished=false` and
skip the committed move.

The token now reads launch/disabled state through a current interaction lock
before either press animation starts. A release rebuild confirmed one moving
token and a completed Level 1 with `1 move`.

Evidence:

- [`../android/blocked.png`](../android/blocked.png)
- [`../android/hint.png`](../android/hint.png)
- [`../android/restart-during-launch.png`](../android/restart-during-launch.png)
- [`../android/launch-single-token.png`](../android/launch-single-token.png)
- [`../android/panic-chain.png`](../android/panic-chain.png)
- accessibility XML beside each capture

Interaction: **93/100**. Feedback: **91/100**. Accessibility: **89/100**.
