# Performance review

## Build and route

- Build: locally generated Android release APK, x86_64.
- Source: final-pass code before the typography-only follow-up; that follow-up
  changes Text layout props and does not alter board animation architecture.
- Device: Pixel 8 AVD, Android 17/API 37, 1080x2400 at 420 dpi.
- Route: dense Level 10 completion.
- Collection: Android `gfxinfo`/framestats and `dumpsys meminfo`.

Raw files are retained under `performance/`.

## Frame pacing

| Metric | Result |
| --- | ---: |
| Frames rendered | 1,029 |
| Janky frames | 642 (62.39%) |
| Frame-time p50 | 48 ms |
| Frame-time p90 | 69 ms |
| Frame-time p95 | 81 ms |
| Frame-time p99 | 125 ms |
| Missed Vsync | 124 |
| High input latency events | 733 |
| Slow UI-thread events | 524 |
| Slow bitmap uploads | 30 |
| Slow draw-command events | 638 |
| Frame deadline missed | 642 |

The reported GPU p50 is 14 ms. Android reports GPU p90/p95/p99 as 4,950 ms
because 133 samples occupy the 4,950 ms sentinel bucket; those percentiles are
not treated as valid GPU latency measurements. The raw histogram is preserved.

These are frame-time percentiles, not a direct per-thread CPU profiler. They
are used as the requested CPU-side/frame-pacing proxy; no unsupported CPU
utilization claim is made.

## Memory

| Sample | Total PSS | Total RSS |
| --- | ---: | ---: |
| Before Level 10 route | 306,519 KB | 436,592 KB |
| After Level 10 route | 275,096 KB | 404,344 KB |

The highest sampled RSS is 436,592 KB (426.4 MiB). This is not a measured
process peak because continuous peak sampling was not enabled.

## Interpretation

The emulator result does not meet a stable-60-FPS acceptance bar and no
performance improvement is claimed. The architecture still avoids per-frame
React state and uses bounded/local effects, but the observed UI-thread, draw,
input-latency, and frame-deadline counts require a physical mid-range Android
profile/release pass before store readiness.

Continuous full-screen particles, blur, and animated large-area shadows were
not introduced. The victory sweep is short-lived and the particle count is
bounded.

