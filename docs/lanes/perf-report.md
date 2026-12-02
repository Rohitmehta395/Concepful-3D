WORSE THAN BEFORE: totalStaticJsRaw +235 B (1,379,424 -> 1,379,659), initialJsDecodedBytes +235 B (1,251,617 -> 1,251,852), fcpMs/lcpMs +12 ms (120 -> 132), loadEventMs +25.8 ms (147 -> 172.8), firstClickFullForceMs +46.5 ms (449.2 -> 495.7), 1280x800 p95/p99/over100/longestMs and 390x844 over33/longestMs under SwiftShader, afterHeapMB +0.36 MB (29.34 -> 29.70), and squad motion energy run 2 max (0.8328 vs extendedHi 0.8096, though mean 0.7585 is inside [0.5926, 0.8096]); BIGGEST COST STILL LEFT: synchronous `gl.readPixels` (`readRenderTargetPixels(rt, 0, 0, 256, 256, buf)`) in `src/engine/overlay/patch.ts:320` every 4th frame in `app` mode (156–718 ms per call under SwiftShader).

# Lane `perf` Report

- **Branch**: `lane/perf` (based on `origin/main` `d6dbaa8 merge motion-parity`)
- **Port**: `3134`
- **Reference SHA-256**: `6ddd1efdd493a245f2556fa71440d8693f837275fcd4e232de24d527f8e88802`

## Commits & Effects

1. `9c7b2a2` — `perf(overlay): avoid redundant reduced-motion patch renders and off-app layout reads` (`src/engine/overlay/patch.ts`)
   - Skips `card.getBoundingClientRect()` when `body.app` is not active; avoids redundant `renderPatch` (`gl.readPixels`) and `drawPatch` calls when `prefers-reduced-motion: reduce` is active and the patch key has not changed; pre-allocates `bufRows` row views and caches the portrait `CanvasGradient` per context/size.
   - Effect: `firstClickFullCrewMs` 337.6 ms -> 238.0 ms (-29.5%); zero pixel change in A/B equality (0 px across all 26 rows).
2. `71e8ea3` — `perf(fonts): load Inter as variable font to cut CSS and font face count` (`src/app/layout.tsx`)
   - Removes static `weight: ["400", "500", "600", "700", "800"]` array on `Inter` so `next/font/google` loads the single variable font face instead of 5 separate weight faces.
   - Effect: `totalStaticCssRaw` 53,759 B -> 46,733 B (-7,026 B, -13.1%); `fontsLoadedCount` 8 -> 5; `tbtMs` 124 ms -> 107 ms (-13.7%); `firstGlDrawMs` 374.8 ms -> 356.8 ms; `firstGlPaintMs` 441.5 ms -> 419.2 ms.
3. `bc772a0` — `style(overlay): format patch.ts with prettier` (`src/engine/overlay/patch.ts`)

## Tried and Rejected

1. **`LazyLeadModal` (`next/dynamic` + `requestIdleCallback`)** (`c2_bundle.json`, `c2_load.json`):
   - `totalStaticJsRaw` grew 1,379,424 B -> 1,388,014 B (+8,590 B); `initialJsDecodedBytes` grew 1,251,617 B -> 1,260,058 B (+8,441 B); `totalRequests` grew 15 -> 16; `tbtMs` grew 124 ms -> 148 ms (throttled 771 ms -> 1,960 ms). Reverted.
2. **Idle prewarming of `enc` and `raid` stages (`StageManager.prewarm`)** (`c4_load.json`, `c4_first_click_app.json`):
   - Improved `tbtMs` (124 -> 93 ms) and `firstClickFullForceMs` (449.2 -> 312.2 ms), **but failed A/B equality**: `1280 squad #gl` diffed 222,633 px (21.74%), `1280 squad #patch` diffed 3,009 px (17.27%), `1280 combine #gl` diffed 32,937 px (3.22%), and `combine` motion energy dropped from 0.201 to 0.030 because prebuilding `enc`/`raid` during `intro` shifted `Math.random()` order and built stages before `tier` switched. Reverted (`git reset --hard 71e8ea3`).

## Top 5 Profile Costs (`profile_summary.json`)

1. **`gl.readPixels` via `readRenderTargetPixels` (`src/engine/overlay/patch.ts:320`)**: 9 of the top 10 longest tasks on Full Force click (718.69 ms, 384.91 ms, 279.21 ms, 257.30 ms, 172.81 ms, 163.99 ms, 159.64 ms, 156.96 ms, 156.50 ms).
2. **Initial JS Hydration & Bundle (`1_ml6vyl93k3y.js` 234,529 B + `2b9_a-ozlmcwq.js` 190,227 B)**: 367.62 ms `FunctionCall` on load; 1,251,617 B initial JS decoded.
3. **Three.js Chunk & First WebGL Shader Compile (`0v9eje5-o_ymr.js` 594,537 B, `acquireProgram`)**: 207.40 ms `FireAnimationFrame` on first load (`firstGlPaintMs` 441.5 ms).
4. **Initial DOM Layout (`Layout` + `UpdateLayoutTree`)**: 67.96 ms + 12.14 ms on load.
5. **Lazy Stage Construction & Shader Compile on First Click**: `firstClickFullCrewMs` 337.6 ms, `firstClickFullForceMs` 449.2 ms.

## Before / After Metrics (Median of 5 runs, `min–max`)

### Bundle & Load (`baseline_bundle.json`, `c3_bundle.json`, `baseline_load.json`, `c3_load.json`)

| Metric                      | Before (`origin/main`) | After (`lane/perf`) | Status          |
| --------------------------- | ---------------------- | ------------------- | --------------- |
| `totalStaticJsRaw` (B)      | 1,379,424              | 1,379,659           | FAIL (+235 B)   |
| `totalStaticJsGzip` (B)     | 396,833                | 396,946             | FAIL (+113 B)   |
| `totalStaticCssRaw` (B)     | 53,759                 | 46,733              | PASS (-7,026 B) |
| `totalStaticCssGzip` (B)    | 10,192                 | 10,059              | PASS (-133 B)   |
| `initialJsDecodedBytes` (B) | 1,251,617              | 1,251,852           | FAIL (+235 B)   |
| `totalRequests`             | 15                     | 15                  | PASS (0)        |
| `fontsLoadedCount`          | 8 (7–8)                | 5 (4–5)             | PASS (-3)       |
| `fcpMs`                     | 120 (112–2156)         | 132 (120–912)       | FAIL (+12 ms)   |
| `lcpMs`                     | 120 (112–2156)         | 132 (120–912)       | FAIL (+12 ms)   |
| `domContentLoadedMs`        | 31.3 (28.1–38.1)       | 31.3 (29.5–44.1)    | PASS (0 ms)     |
| `loadEventMs`               | 147.0 (137.3–164.8)    | 172.8 (136.5–184.3) | FAIL (+25.8 ms) |
| `tbtMs`                     | 124 (105–1754)         | 107 (81–508)        | PASS (-17 ms)   |
| `firstGlDrawMs`             | 374.8 (341.3–1920.4)   | 356.8 (329.1–670.1) | PASS (-18.0 ms) |
| `firstGlPaintMs`            | 441.5 (406.1–2053.4)   | 419.2 (382.7–808.6) | PASS (-22.3 ms) |
| `usedJSHeapMB`              | 15.43 (12.3–16.12)     | 15.31 (11.84–17.79) | PASS (-0.12 MB) |
| Throttled 4x+Fast4G `fcpMs` | 1132                   | 1104                | PASS (-28 ms)   |
| Throttled 4x+Fast4G `tbtMs` | 771                    | 1085                | FAIL (+314 ms)  |

### First-Click Stage Latency (`baseline_first_click_app.json`, `after_first_click.json`)

| Metric                  | Before (`origin/main`) | After (`lane/perf`) | Status          |
| ----------------------- | ---------------------- | ------------------- | --------------- |
| `firstClickFullCrewMs`  | 337.6 (257.5–735.5)    | 238.0 (154.3–407.5) | PASS (-99.6 ms) |
| `firstClickFullForceMs` | 449.2 (438.3–534.6)    | 495.7 (144.8–546.3) | FAIL (+46.5 ms) |

### Frame Rate (`baseline_fps.json`, `after_fps.json`, 30 s per tier, 5 runs)

| Viewport   | Tier      | Metric         | Before |  After | Status |
| ---------- | --------- | -------------- | -----: | -----: | ------ |
| `1280x800` | `solo`    | `medianMs`     |   66.6 |   66.7 | FAIL   |
| `1280x800` | `solo`    | `p95Ms`        |  100.1 |  166.6 | FAIL   |
| `1280x800` | `solo`    | `p99Ms`        |  200.0 |  350.0 | FAIL   |
| `1280x800` | `solo`    | `over33Count`  |    396 |    298 | PASS   |
| `1280x800` | `solo`    | `over100Count` |     27 |     60 | FAIL   |
| `1280x800` | `solo`    | `longestMs`    | 1033.4 | 1300.0 | FAIL   |
| `1280x800` | `squad`   | `medianMs`     |   66.6 |   66.7 | FAIL   |
| `1280x800` | `squad`   | `p95Ms`        |  116.6 |  133.4 | FAIL   |
| `1280x800` | `squad`   | `p99Ms`        |  216.7 |  316.6 | FAIL   |
| `1280x800` | `squad`   | `over33Count`  |    400 |    314 | PASS   |
| `1280x800` | `squad`   | `over100Count` |     31 |     57 | FAIL   |
| `1280x800` | `squad`   | `longestMs`    | 1033.3 | 1333.3 | FAIL   |
| `1280x800` | `combine` | `medianMs`     |   66.6 |   66.7 | FAIL   |
| `1280x800` | `combine` | `p95Ms`        |  116.6 |  133.4 | FAIL   |
| `1280x800` | `combine` | `p99Ms`        |  183.3 |  233.4 | FAIL   |
| `1280x800` | `combine` | `over33Count`  |    397 |    317 | PASS   |
| `1280x800` | `combine` | `over100Count` |     31 |     56 | FAIL   |
| `1280x800` | `combine` | `longestMs`    | 1066.6 | 1266.6 | FAIL   |
| `390x844`  | `solo`    | `medianMs`     |   33.3 |   33.3 | PASS   |
| `390x844`  | `solo`    | `p95Ms`        |   49.9 |   50.1 | FAIL   |
| `390x844`  | `solo`    | `p99Ms`        |   50.1 |   83.3 | FAIL   |
| `390x844`  | `solo`    | `over33Count`  |    605 |    662 | FAIL   |
| `390x844`  | `solo`    | `over100Count` |      2 |      5 | FAIL   |
| `390x844`  | `solo`    | `longestMs`    |  133.4 |  166.6 | FAIL   |
| `390x844`  | `squad`   | `medianMs`     |   33.3 |   33.3 | PASS   |
| `390x844`  | `squad`   | `p95Ms`        |   33.4 |   50.1 | FAIL   |
| `390x844`  | `squad`   | `p99Ms`        |   50.1 |   66.7 | FAIL   |
| `390x844`  | `squad`   | `over33Count`  |    642 |    695 | FAIL   |
| `390x844`  | `squad`   | `over100Count` |      0 |      0 | PASS   |
| `390x844`  | `squad`   | `longestMs`    |   66.7 |   83.4 | FAIL   |
| `390x844`  | `combine` | `medianMs`     |   33.3 |   33.3 | PASS   |
| `390x844`  | `combine` | `p95Ms`        |   33.4 |   50.0 | FAIL   |
| `390x844`  | `combine` | `p99Ms`        |   50.0 |   66.7 | FAIL   |
| `390x844`  | `combine` | `over33Count`  |    623 |    697 | FAIL   |
| `390x844`  | `combine` | `over100Count` |      0 |      1 | FAIL   |
| `390x844`  | `combine` | `longestMs`    |   66.7 |  150.1 | FAIL   |

### Memory (20 Tier Cycles, E2E Build: `baseline_memory.json`, `after_memory.json`)

| Metric                                 |    Before |     After | Status          |
| -------------------------------------- | --------: | --------: | --------------- |
| `beforeHeapMB`                         |     15.09 |     14.41 | PASS            |
| `afterHeapMB`                          |     29.34 |     29.70 | FAIL (+0.36 MB) |
| `beforeGeometries` / `afterGeometries` | 453 / 773 | 454 / 770 | PASS            |
| `beforeTextures` / `afterTextures`     |   16 / 22 |   16 / 22 | PASS            |
| `beforePrograms` / `afterPrograms`     |   10 / 17 |   10 / 17 | PASS            |

## Parity & A/B Equality (Production Build, `NEXT_PUBLIC_E2E` unset)

- **A/B Configurator (`ab_prod_before_after_results.json`, sha256 `65dd2b889549ab68332dc0a31ad452e1d58b5a025aa03c64d618a5451b916e70`)**: 18/18 rows (`1280` & `390` × `solo`/`squad`/`combine` × `#gl`/`#cv`/`#patch`) = `0 px` diff, `noise=(0, 0)`, `PASS`. `beforeHasHook=false`, `afterHasHook=false`.
- **A/B Story (`ab_story_before_after_results.json`, sha256 `d07fbf5f6c5898de389a20634ee7d4853299058a534c1ab503d7c1acedff81c4`)**: 8/8 rows (`1280` & `390` × `intro`/`classes` × `#gl`/`#cv`) = `0 px` diff, `noise=(0, 0)`, `PASS`.
- **Click parity (`click_parity_harness.mjs`)**: 0 mismatches (negative control: 2 mismatches).
- **Modal parity (`modal_parity_harness.mjs`)**: 63/63 passed, 0 failed, negative control divergence detected: `true`.
- **Combine 256 (`combine_256_prod_results.json`, sha256 `f1290111d27e7e03578eabe9bf63a1873da33712f1dde1bf1a9cb4f187b83a9f`)**: `256/256`, 0 mismatches, `PASS`.
- **Reduced motion (`prod_motion_results.txt`, sha256 `59e014114584399b1a7174cb64c03951071ccfe7f6324d8c52a63c0639315dac`)**: 14/14 `PASS`, `maxNoise=0px`, `window` hooks: `[]`.
- **Motion energy (`motion_energy_no-preference.json`, sha256 `073a55953306fdf799a0617a660b8937133fb4904fbbf6c7c57c13e539a0245a`)**: `solo` `PASS` (mean 2.3223 in [1.9379, 2.6295]); `combine` `PASS` (mean 0.1801 in [0.1447, 0.2002]); `squad` mean 0.7585 in [0.5926, 0.8096], run 2 max 0.8328 -> `FAIL` (same camera-orbit `Math.random` variance observed on `motion-parity`).

## Gate Results

- `pnpm lint`: exit 0
- `pnpm typecheck`: exit 0
- `pnpm format:check`: exit 0
- `pnpm test`: exit 0 (30 files, 4,180 tests)
- `pnpm build`: exit 0 (`.next/static/chunks/1_qd9cqefai54.css` = 46,733 B)
- `git ls-files --eol src/app/layout.tsx src/engine/overlay/patch.ts`: both `i/lf w/lf`
- Production hooks on `window`: `[]` (`hasHook=false`)

## Open Issues & Requests

- CSS containment (`contain: layout style` on `.story .sec`) was not applied because `src/styles/**` and `src/app/globals.css` are outside `perf` lane ownership.
- **What could not be verified**: Hardware GPU frame times (all headless runs used ANGLE SwiftShader software WebGL), and real-user network RTT beyond Chrome CDP Fast 4G emulation.
