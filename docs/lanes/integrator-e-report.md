# Lane `integrator-e` Report

## 1. Commits on `lane/integration-e`

Base: `origin/main` (`4e9fff5 docs(lanes): add integrator-d report`)

- `08e1913` Merge remote-tracking branch `origin/lane/engine-hooks` (`d303938`) into `lane/integration-e` (0 conflicts)
  - Post-merge exits: `install=0`, `typecheck=0`, `lint=0`, `test=0` (27 files, 4169 tests), `build=0`
- `b2499bc` Merge remote-tracking branch `origin/lane/a11y-motion` (`f14c851`) into `lane/integration-e` (0 conflicts)
  - Post-merge exits: `install=0`, `typecheck=0`, `lint=0`, `test=1` (expected: `tests/core-engine.test.ts:154` asserting old unguarded `dx`; 4173 passed, 1 failed), `build=0`
- `d0f1eed` Merge remote-tracking branch `origin/lane/a11y-ui` (`c2acddf`) into `lane/integration-e` (0 conflicts)
  - Post-merge exits: `install=0`, `typecheck=0`, `lint=0`, `test=1` (same 1 expected failure in `tests/core-engine.test.ts:154`; 4176 passed, 1 failed), `build=0`
- `e81c458` `fix(engine-hooks): apply engine-hooks-requests (remove E2E branches, inline NEXT_PUBLIC_E2E)`
- `c0b21a3` `test(core): apply a11y-motion-requests (assert reduced-motion dx policy)`

## 2. Files Changed (`origin/main..HEAD`)

All changed files verified `i/lf w/lf attr/text=auto eol=lf` via `git ls-files --eol`:

- `docs/a11y-deviations-motion.md`
- `docs/a11y-deviations-ui.md`
- `docs/lanes/a11y-motion-report.md`
- `docs/lanes/a11y-motion-requests.md` (marked APPLIED)
- `docs/lanes/a11y-ui-report.md`
- `docs/lanes/engine-hooks-report.md`
- `docs/lanes/engine-hooks-requests.md` (marked APPLIED)
- `next.config.ts`
- `src/components/configurator/ConfiguratorShell.tsx`
- `src/components/configurator/panels/CardSheet.tsx`
- `src/components/configurator/panels/LoadoutStep.tsx`
- `src/components/modal/LeadModal.tsx`
- `src/components/shell/Header.tsx`
- `src/engine/camera/orbitController.ts`
- `src/engine/createEngine.ts`
- `src/engine/models/uUnits.ts`
- `src/engine/overlay/hud.ts`
- `src/engine/overlay/motionPreference.ts`
- `src/engine/overlay/patch.ts`
- `src/engine/stages/StageManager.ts`
- `src/engine/stages/appStage.ts`
- `src/engine/stages/enc/EncStage.ts`
- `src/engine/stages/raid/raidStage.ts`
- `src/engine/stages/slots/enc.ts`
- `src/engine/world/BackgroundManager.ts`
- `src/styles/classes.css`
- `src/styles/configurator.css`
- `src/styles/header.css`
- `src/styles/logistics.css`
- `src/styles/modal.css`
- `src/styles/tokens.css`
- `tests/a11y-tokens.test.ts`
- `tests/core-engine.test.ts`
- `tests/hooks-e2e-gate.test.ts`
- `tests/motion-preference.test.ts`

## 3. Gate Exit Codes

| Check                                           | Exit Code | Result                                                                 |
| ----------------------------------------------- | --------: | ---------------------------------------------------------------------- |
| `pnpm lint`                                     |         0 | PASS                                                                   |
| `pnpm typecheck`                                |         0 | PASS                                                                   |
| `pnpm format:check`                             |         0 | PASS                                                                   |
| `pnpm test`                                     |         0 | PASS (29 files, 4177 tests)                                            |
| `pnpm build` (`NEXT_PUBLIC_E2E` unset)          |         0 | PASS (first build exit 0)                                              |
| `node scripts/check-compiled-css.mjs`           |         0 | PASS (5 `-webkit-backdrop-filter` / 5 `backdrop-filter`, 0 unprefixed) |
| Prod runtime hook check (`window.__CONCEPFUL*`) |         0 | PASS (`[]`, 0 hooks on `window`)                                       |
| Prod `.next/static` hook grep (12 hook names)   |         0 | PASS (0 hits for all 12 hooks when `NEXT_PUBLIC_E2E` unset)            |
| Reference sha256                                |         0 | `6ddd1efdd493a245f2556fa71440d8693f837275fcd4e232de24d527f8e88802`     |

## 4. Production A/B (`origin/main` vs `lane/integration-e`, Step 3)

Source: `ab_prod_before_after_results.json` (4654 bytes, sha256 `65dd2b889549ab68332dc0a31ad452e1d58b5a025aa03c64d618a5451b916e70`), `beforeHasHook=false`, `afterHasHook=false`.

| viewport | tier    | canvas   | diffPx | totalPx | diffPct | beforeNoisePx | afterNoisePx | status |
| -------- | ------- | -------- | -----: | ------: | ------: | ------------: | -----------: | ------ |
| 1280     | solo    | `#gl`    |      0 | 1024000 |      0% |             0 |            0 | PASS   |
| 1280     | solo    | `#cv`    |      0 | 1024000 |      0% |             0 |            0 | PASS   |
| 1280     | solo    | `#patch` |      0 |   17424 |      0% |             0 |            0 | PASS   |
| 1280     | squad   | `#gl`    |      0 | 1024000 |      0% |             0 |            0 | PASS   |
| 1280     | squad   | `#cv`    |      0 | 1024000 |      0% |             0 |            0 | PASS   |
| 1280     | squad   | `#patch` |      0 |   17424 |      0% |             0 |            0 | PASS   |
| 1280     | combine | `#gl`    |      0 | 1024000 |      0% |             0 |            0 | PASS   |
| 1280     | combine | `#cv`    |      0 | 1024000 |      0% |             0 |            0 | PASS   |
| 1280     | combine | `#patch` |      0 |   17424 |      0% |             0 |            0 | PASS   |
| 390      | solo    | `#gl`    |      0 |  312000 |      0% |             0 |            0 | PASS   |
| 390      | solo    | `#cv`    |      0 |  312000 |      0% |             0 |            0 | PASS   |
| 390      | solo    | `#patch` |      0 |   17424 |      0% |             0 |            0 | PASS   |
| 390      | squad   | `#gl`    |      0 |  312000 |      0% |             0 |            0 | PASS   |
| 390      | squad   | `#cv`    |      0 |  312000 |      0% |             0 |            0 | PASS   |
| 390      | squad   | `#patch` |      0 |   17424 |      0% |             0 |            0 | PASS   |
| 390      | combine | `#gl`    |      0 |  312000 |      0% |             0 |            0 | PASS   |
| 390      | combine | `#cv`    |      0 |  312000 |      0% |             0 |            0 | PASS   |
| 390      | combine | `#patch` |      0 |   17424 |      0% |             0 |            0 | PASS   |

## 5. Production Reduced-Motion Check (Step 4)

Source: `prod_motion_results.txt` (1025 bytes, sha256 `f786c6f082a1bd56f184d4ba1d48a63d9a0646161158a9c8c24c4387b6f5e326`), `maxNoise=0px`. All 14 rows PASS.

## 6. Prod vs E2E A/B (Step 5)

Source: `ab_diff_results.json` (4577 bytes, sha256 `19c6eb844f1c87c79b49d37752059a551ef06f5f85894f3e338119cf61046b49`), `prodHasHook=false`, `e2eHasHook=true`. All 18 rows `diffPx=0`, `noise=(0, 0)`, `PASS`.

## 7. E2E Scene & Patch Checks (Step 6)

- `scene_check.mjs` (`scene_check_results.json`, 4232 bytes, sha256 `88297c81cff137dd309b27f28cd4bb5bc442911f78e4189e8fe4b88ec470f8f0`, noise 0/0, `camPosDelta=0`, `camQuatDelta=0`):
  - `gtm`: `4.3173%` (44209 px; earlier `0.35-0.61%`)
  - `dir`: `4.4228%` (45289 px)
  - `research`: `1.9475%` (19942 px)
  - `product`: `2.4795%` (25390 px)
  - `multi (gtm+dir)`: `4.3173%` (44209 px)
  - Cause: `scene_check.mjs` runs with `reducedMotion: "reduce"`, which freezes `EncStage` / `uUnits` animation in the rebuild while the reference HTML keeps animating.
- `verify_followup4.mjs` (`followup4_results.txt`, 7209 bytes, sha256 `4baace8b780b12609cc4fc1cdb421949adbccd624a500573c8c167b67a84addf`, noise 0/0):
  - `sCarrier yaw=0 flatHull=false`: `17472 px (2.7300%)` FAIL; `yaw=90/180` and `flatHull=true`: `0 px` PASS.
  - `cumul_0_local` (1280/390): `1.3983%` / `1.2308%` PASS.
  - `cumul_1..7` & `single_*`: `4.5599%`–`41.9940%` FAIL (earlier `0.04-0.8%` / `~1%`), with `posDelta` up to `8.0511` because `verify_followup4.mjs` runs under `reducedMotion: "reduce"` (freezing rebuild camera sway/orbit while reference HTML keeps swaying).
- `solo_patch_1280` (`solo_patch_1280_e2e.json`, 36 bytes, sha256 `fd3fe7a3553804e5e28462cb3a50d51ecc9bca97574305d5de5344def24c9d2a`):
  - `6151 / 17424 px (35.3019%)` under `reducedMotion: "reduce"` (earlier E2E `11 px`, due to `a11y-motion` freezing `#patch` ring animation under `reduce`).

## 8. Accessibility Pixels & Contrast Audit (Step 7)

- `pixel_compare.mjs` (`px_diff_before_after.json`, 7185 bytes, sha256 `fab20ae9aca8927c9fe307ea5166065e1ff3c9161eab1324880ab41846c9ad4e`):
  - Positive control (`.top #pr -> $99,999`): `5893 diff px`.
  - `outsideMaxDelta`: `0` on all `.top`, `#card`, and `390_*_#panel` rows; `1` on `1280_solo_#panel` and `1280_combine_#panel`; `2` on `1280_squad_#panel`.
  - On `1280_solo_#panel`, `outsideBBox` (`minX=3, minY=23, maxX=234, maxY=117`) is concentrated around `#outro a.fu` (`x=23, y=50.8125, w=191.83, h=42.25`) due to `backdrop-filter` compositing of `#outro a.fu` behind `#panel`.
  - `1280_combine_#panel` had `beforeNoise=52, afterNoise=52` (`INVALID`) on both `before` and `after` builds (even when run alone) due to `backdrop-filter` / `.story` compositing behind `#panel`.
- `audit_after.mjs` (8 views):
  - 7 of 8 views: `0 FAIL`.
  - `1280_app_combine`: `1 FAIL` (`[4.47:1 < 4.5] em "−10%" (10px/700) fg=rgb(243, 75, 130) bg=rgb(32, 35, 63)`).

## 9. Parity, Wiring & Story Sweeps (Step 8)

- Production click parity (`click_parity_harness.mjs`): `0` actual mismatches (`15/15` keys), negative control `2/2` expected mismatches.
- Production combine 256 (`combine_256_prod_results.json`, 108 bytes, sha256 `f1290111d27e7e03578eabe9bf63a1873da33712f1dde1bf1a9cb4f187b83a9f`): `256/256` matched, `0` mismatches, `PASS`.
- Production modal parity (`step3_parity_results.json`, 12765 bytes, sha256 `e273360b9e122040299c1abbc7a38ac5c5dd07ca3ef7139cb5020fb0cce3e8db`): `63/63` `PASS` after ledgering the `a11y-ui` focus-trap/focus-restoration policy in `modal_parity_harness.mjs`.
- Production wiring (`wiring_verify_results.json`, 31941 bytes, sha256 `fe932daf323b3389e33956e30be03cf226447862c4829237fd0b6785324bb6c3`): `modalTimings` `12/12` PASS, `noiseFloors` `4/4` PASS, `callsParity` `0/12` in prod (expected because `window.__CONCEPFUL_ENGINE__` is absent in production).
- E2E 184 story rows (`part4_13_sweep.mjs`):
  - `reducedMotion: "reduce"` (`sweep_summary_reduce.json`, 95 bytes, sha256 `3caaa5638ba768401b6c22a58c559b16e5baaf12a3a77325ff6338c0da202229`): `count=184`, `min=0.0215%`, `median=0.4758%`, `max=6.3122%`.
  - `reducedMotion: "no-preference"` baseline (`sweep_summary_nopref.json`, 86 bytes, sha256 `f84f0f348e2b37d6c2c904a4c577e648157eb8acf60a3056c8985875bb19bd62`): `count=184`, `min=100.0000%`, `median=100.0000%`, `max=100.0000%` (baseline only; no pass/fail claim).

## 10. Open Issues & Requests to Other Lanes

- **`a11y-ui`**: `audit_after.mjs` reported `1 FAIL` in `1280_app_combine` on `em "−10%"` (`4.47:1 < 4.5`, `fg=rgb(243, 75, 130)`, `bg=rgb(32, 35, 63)`). Also `1280_combine_#panel` had `52 px` noise (`> 50 px` threshold) on both `before` and `after` due to `.story` / `backdrop-filter` compositing behind `#panel`.
- **`enc` / `raid` / `a11y-motion`**: E2E reference-comparison harnesses (`scene_check.mjs`, `verify_followup4.mjs`, `solo_patch_1280.mjs`) run with `reducedMotion: "reduce"`, which freezes rebuild animations/camera sway while the reference HTML continues animating, causing `1.95%`–`41.99%` diffs.
