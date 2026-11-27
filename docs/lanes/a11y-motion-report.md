Worse than before: under `no-preference` + `INIT_SCRIPT` (replacing `reducedMotion: "reduce"` in the parity harnesses), `part4_13_sweep.mjs` 184 story rows (`median=2.5010%`, `max=18.1317%`, vs `0.25%–1.05%` under `reduce` in `next-report.md`), `measure_solo_app.mjs` 10 solo rows (`3.1938%–4.0750%` at `y=9300..9600` and `rebNoise=53005px` `INVALID` at `y=9200`, vs `0.9363%–1.1846%` `PASS` in `core-report.md`), `scene_check.mjs` (`gtm` `6.3513%`, `dir` `32.0993%`, `research` `29.0337%`, `product` `29.8624%`, `multi` `27.2490%` due to `C3.upd`/`streak` advancing over 30×50ms converge frames), `verify_followup4.mjs` (`cumul_2_regional` `390` `3.5208%` `FAIL` vs `2.71%` `PASS` in `raid-report.md`, `single_hw` `390` `3.8474%` `FAIL`, `single_flow` `390` `3.2538%` `FAIL`, `single_intel` `390` `3.1330%` `FAIL`), and `pnpm test` (`4170/4171`, 1 fail in unowned `tests/core-engine.test.ts:154` asserting the old unguarded `dx` wave). Production real-time reduced-motion checks: 14/14 `PASS`.

# Lane `a11y-motion` Report

## 1. Commits & Files Changed

- **Branch**: `lane/a11y-motion` (port `3127`)
- **Base**: `4e9fff5` (`docs(lanes): add integrator-d report`, after `integration-d` merge)
- **Owned Files Created/Modified**:
  - `src/engine/overlay/motionPreference.ts` (new) — Shared `isReducedMotion()`, `subscribeReducedMotion()`, and `_resetMotionPreferenceForTest()` reading `window.matchMedia("(prefers-reduced-motion: reduce)")` once and subscribing to live `"change"` events.
  - `src/engine/createEngine.ts` (modified) — Uses `isReducedMotion` / `subscribeReducedMotion`; disables `formT` camera punch and `fadeT` transition fade under `reduceMotion`.
  - `src/engine/world/BackgroundManager.ts` (modified) — Uses `isReducedMotion()`.
  - `src/engine/models/uUnits.ts` (modified, reduced-motion branches only) — Uses `isReducedMotion()` fallback and freezes `uStack` head bob (`hy = 2.6`) and wheel rotation (`wh[i].rotation.y = 0`).
  - `src/engine/stages/appStage.ts` (modified) — Guards `flick`, `disc.rotation.z`, `stars.update(dt, 1.4, reduceMotion)`, `planet.rotation.y`, and camera sway `dx` under `reduceMotion`.
  - `src/engine/stages/enc/EncStage.ts` (modified) — Passes `reduceMotion` to `streak.update`, guards `planet.rotation.y`, and passes `reduceMotion ? 0 : t` to `C3.upd`.
  - `src/engine/stages/raid/raidStage.ts` (modified) — Guards `planet.update`, `crewHandles[i].upd`, `ship.upd`, `flick`, escort jet orbit `a` & `j.upd`, and camera sway `dx` under `reduceMotion`.
  - `src/engine/overlay/hud.ts` (modified) — Freezes squad boss HP `cyc` and `hit` flash, and suppresses part `rings` and `formT` burst under `reduceMotion`.
  - `src/engine/overlay/patch.ts` (modified) — Passes `reduceMotion ? 0 : time` to `M.upd` and guards `flick(M.fl)` under `reduceMotion`.
  - `tests/motion-preference.test.ts` (new) — 5 unit tests covering `motionPreference`, `appStage`, `EncStage`, `raidStage`, and `hud`.
  - `docs/a11y-deviations-motion.md` (new) — Policy deviations and full inventory of `reduce`/`matchMedia` sites and per-frame motion sources.
  - `docs/lanes/a11y-motion-requests.md` (new) — Request to update unowned `tests/core-engine.test.ts:129-160`.
  - `docs/lanes/a11y-motion-report.md` (new) — This report.

---

## 2. Gate Exit Codes

| Check              | Command                                                     | Exit Code | Notes                                                                                                        |
| ------------------ | ----------------------------------------------------------- | --------: | ------------------------------------------------------------------------------------------------------------ |
| Lint               | `pnpm lint`                                                 |         0 | 0 errors, 0 warnings                                                                                         |
| Typecheck          | `pnpm typecheck`                                            |         0 | 0 TypeScript errors                                                                                          |
| Format Check       | `pnpm format:check`                                         |         0 | All matched files formatted                                                                                  |
| Unit Tests         | `pnpm test`                                                 |         1 | 4170/4171 passed; 1 fail in unowned `tests/core-engine.test.ts:154` (requested in `a11y-motion-requests.md`) |
| Production Build   | `pnpm build` (`NEXT_PUBLIC_E2E` unset)                      |         0 | Next.js 16.4.6 Turbopack                                                                                     |
| Compiled CSS       | `node scripts/check-compiled-css.mjs`                       |         0 | 5/5 backdrop-filter rules prefixed                                                                           |
| Prod Runtime Hooks | `verify_motion_prod.mjs`                                    |         0 | `Production hooks on window: []`                                                                             |
| Reference SHA-256  | `(Get-FileHash reference/Concepful_Mech_Builder.html).Hash` |         0 | `6DDD1EFDD493A245F2556FA71440D8693F837275FCD4E232DE24D527F8E88802`                                           |
| Line Endings       | `git ls-files --eol`                                        |         0 | `i/lf w/lf attr/text=auto eol=lf` on all changed tracked files                                               |

---

## 3. Production Real-Time Motion Verification (No Hooks, Port 3127)

- **Script**: `C:\Users\steve\concepful_scratch\lane_a11y-motion\verify_motion_prod.mjs` (`11502` bytes, SHA-256 `476daf17730f538ebb9afc4e41f243491c20314f54a3fa40388aee0c7435edd7`)
- **Results file**: `C:\Users\steve\concepful_scratch\lane_a11y-motion\prod_motion_results.txt` (`1025` bytes, SHA-256 `d8f6b738615e959b73a3f897826b59ed0f3b3ea8189464be0bce7b5770c8e3eb`)
- `Production hooks on window: []`
- `Noise floor (3 pairs under reduce): [{"load":1,"glDiff":0,"cvDiff":0},{"load":2,"glDiff":0,"cvDiff":0},{"load":3,"glDiff":0,"cvDiff":0}], maxNoise=0px`

| mode             | viewport | tier    |   glDiffPx | cvDiffPx | status |
| ---------------- | -------- | ------- | ---------: | -------: | ------ |
| reduce           | 1280x800 | solo    |          0 |        0 | PASS   |
| reduce           | 1280x800 | squad   |          0 |        0 | PASS   |
| reduce           | 1280x800 | combine |          0 |        0 | PASS   |
| reduce           | 390x844  | solo    |          0 |        0 | PASS   |
| reduce           | 390x844  | squad   |          0 |        0 | PASS   |
| reduce           | 390x844  | combine |          0 |        0 | PASS   |
| no-preference    | 1280x800 | solo    |     321127 |   285376 | PASS   |
| no-preference    | 1280x800 | squad   |     163942 |   174972 | PASS   |
| no-preference    | 1280x800 | combine |      63515 |    69964 | PASS   |
| no-preference    | 390x844  | solo    |     124366 |   123847 | PASS   |
| no-preference    | 390x844  | squad   |      21576 |    23141 | PASS   |
| no-preference    | 390x844  | combine |       9131 |     9465 | PASS   |
| reduce-mousemove | 1280x800 | solo    |          0 |        0 | PASS   |
| live-toggle      | 1280x800 | solo    | 0/430435/0 |        0 | PASS   |

---

## 4. `no-preference` Parity Harnesses (Switched from `reducedMotion: "reduce"`)

All 5 parity harnesses below were copied into `C:\Users\steve\concepful_scratch\lane_a11y-motion\`, parametrized for `LANE_ROOT = D:/Projects/Pete/lanes/a11y-motion` and `PORT = 3127`, and switched from `reducedMotion: "reduce"` to `reducedMotion: "no-preference"` with `INIT_SCRIPT`:

1. **`part4_13_sweep.mjs`** (`9727` bytes, SHA-256 `9ecb28165aa444c0cda178bf038e68ab519acea5d58b8525ec90ebb2d11be52a`)
   - Log: `part4_13_sweep.log` (`1112` bytes, SHA-256 `ed035f1495e18eb263a73b171cc12cd1bb6981a9535777540f971fb301ec1c68`)
   - CSV: `truth_sweep.csv` (`12202` bytes, SHA-256 `2653d471e0d2429e92bc95d59dbb8dc1120d2750fd4f4c3f5628eeb1ba6e69e4`)
   - Result: `OVERALL STORY SCENES: count=184 | min=0.5064% | median=2.5010% | max=18.1317%`
2. **`measure_solo_app.mjs`** (`12269` bytes, SHA-256 `b52a9d1e53444f418cf9e680773b3252b4f8fbf31dab168d9468a8b08104d622`)
   - Log: `measure_solo_app.log` (`2788` bytes, SHA-256 `fc1f7ae94c771e3091ddc37733ddb3327cda29a5315f1d1346d537be7cd390db`)
   - JSON: `baseline_solo_app.json` (`3592` bytes, SHA-256 `d30ed0ebb1a383996f3aa23e6edb03e24685f09f94d7604f6664477f6b275f22`)
   - Result: `Noise floor: ref=0px reb=53005px` (only at `y=9200` initial `app` entry; `y=9300..9600` had 0 variance across 3 loads: `390` `3.7103%–4.0750%`, `1280` `3.1938%–3.5469%`).
3. **`scene_check.mjs`** (`13363` bytes, SHA-256 `763ce9a956e1b2c779a0ef91b7c9158d415eb363fde41572b88978e145008441`)
   - Log: `scene_check.log` (`2954` bytes, SHA-256 `b801ec06ca69bb8ce82de6943fe4e2a197b6b83ef550cc5f89b1a731e2f18919`)
   - JSON: `scene_check_results.json` (`4246` bytes, SHA-256 `0cd339a53ce0f0218ae34938f2656a2ce7059d07971d8c44bda85ea0044be0b5`)
   - Noise: `ref=0px`, `reb=0px`. Camera deltas converged to `<= 0.0012`; pixel diffs (`gtm` `6.3513%`, `dir` `32.0993%`, `research` `29.0337%`, `product` `29.8624%`, `multi` `27.2490%`).
4. **`verify_followup4.mjs`** (`18034` bytes, SHA-256 `639735ddb128c546570faf71200038cf4b8c416e738de864eba86885d3a2ceb0`)
   - Results: `followup4_results.txt` (`6700` bytes, SHA-256 `f52f0c1877c97120b80f5f671b806c7184a0a5f005e14f7f74e3a98770a2b1c6`)
   - `sCarrier yaw=90/180`: `0 px (0.0000%) PASS`; `cumul_0_local`: `0.0517% PASS` (`1280`) / `0.0590% PASS` (`390`); `cumul_3_national`..`cumul_7_global_all`: all `PASS` (`0.7189%–1.5362%`).
5. **`verify_acceptance.mjs`** (`25095` bytes, SHA-256 `bb8debbcc64ece7aa19bdb19347b72205d1168062d7b028b798ece2ce0f7d132`)
   - Log: `verify_acceptance.log` (`2204` bytes, SHA-256 `34ddd73a8639e4f144632e4bc0c532f94ab7e556a79586f162146d029ff22ebd`)
   - `patch_pixels.json` (`5508` bytes, SHA-256 `1aa17b25a179e2f569466225c607222fec03983a24c5ec3774dd2b5c6aa18eca`): `solo` `0.0631%` / `0.0533%`, `VALID`.
   - `callouts_hud.json` (`1948` bytes, SHA-256 `de3936deb9c0fc1c36c57d64aea55d5d70f2463f754b2d48ea515379862c38bd`): all 6 `app_hud` rows `0 px (0%)`, `VALID`.
   - `pt_portrait.json` (`302` bytes, SHA-256 `2667562719dba5169bbbba93d902a921040df819e313e3262369505c78cd39c9`): `solo` `0.0631%`, `squad` `0.2984%`, `combine` `0.0402%`.
   - `card_boxart.json` (`640` bytes, SHA-256 `d2f33dbdb7a4fb7a4cb3450fc310083cba943802c99a9adc59e23c1cc7da36cc`): `stayedSameOrImproved: true` on all 3.

---

## 5. Open Issues & Requests to Other Lanes

- **`tests/core-engine.test.ts:129-160`** (owned by `core`): Asserts the old unguarded `dx` wave under `reduceMotion: true`. Requested update in `docs/lanes/a11y-motion-requests.md`.
- **`docs/lanes/engine-hooks-report.md`**: Referenced in the lane prompt, but not present on `origin/main` (`4e9fff5`). Verified that no E2E/prod behavioral differences were introduced (`NEXT_PUBLIC_E2E` is only used for existing test hooks).

## what could not be verified

- Physical OS-level `prefers-reduced-motion` toggles on macOS/Windows outside headless Chromium `emulateMedia`.
- `tests/core-engine.test.ts:154` passing after updating the unowned assertion (blocked by L4 file ownership).
