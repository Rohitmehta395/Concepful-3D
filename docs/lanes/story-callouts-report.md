Worse than before: 184-row `#gl` sweep under `reduce` (`0.0215% / 0.4808% / 63.1883%` vs `0.0005% / 0.4487% / 1.0513%`), modal harness (`9/63` passed, `54` failed on `activeTag`/`activeId` from `a11y-ui` focus management in base `da9bd00`), `#cv` `390x844` `trans-1-2` (`6.9781%` vs `6.8793%`), `stable-2-smb` (`6.9705%` vs `6.8717%`), `stable-3-midmarket` (`2.6282%` vs `2.5617%`).

# Lane `story-callouts` Report

## 1. Root Cause & Fix

Compared `reference/Concepful_Mech_Builder.html` (`drawCallouts` lines 7013–7112, `STAGE_C` lines 6910–6999, `toScreen` lines 14462–14468, `STB.stages` lines 11879–11890; SHA256 `6DDD1EFDD493A245F2556FA71440D8693F837275FCD4E232DE24D527F8E88802`) against `src/engine/overlay/callouts.ts` and `src/engine/createEngine.ts`:

1. **Wrong stage group passed to `drawCallouts`**: `createEngine.ts` passed `stage.group` (at `(0,0,0)`, scale `1`) instead of `stage.units?.[stageIndex]?.g` (each vehicle's group at `x = 0, 11, 23, 38` with scale `0.9, 0.4, 0.38, 0.42`). For stages 1–3, all 4 anchor points projected off-screen left, clamping both left and right callout boxes to `x = 506` and overlapping them (causing the double-box / second-strip glitch).
2. **Missing `updateMatrixWorld(true)`**: `drawCallouts` did not call `stageGroup.updateMatrixWorld(true)` before `localToWorld`.
3. **Missing `f` interpolation, alpha fade `a`, and `rise` animation**: `createEngine.ts` used `Math.floor(state.activeProgress * 4)` instead of `f` (`gq = clamp(p * 4.15 - 0.05, 0, 3.999)`, `ge = max(0, (gf - 0.62) / 0.38)`, `f = min(3, gi + ge * ge * (3 - 2 * ge))`, `stageIndex = round(f)`), and `callouts.ts` hardcoded `globalAlpha = 1` and `rise = 1` instead of `a = clamp(1 - |f - i| * 3.2, 0, 1)`, early return `a < 0.02`, and `rise = reduceMotion ? 1 : min(1, (a - 0.02) * 1.4)`.

## 2. Files Changed

- `src/engine/overlay/callouts.ts` — added `stageF?: number` parameter, `a` fade + `a < 0.02` early return, `rise` calculation, and `stageGroup.updateMatrixWorld(true)`.
- `src/engine/createEngine.ts` — updated the `drawCallouts` call site (lines 400–422) to compute `f`, `stageIndex = Math.round(f)`, and pass `stage.units?.[stageIndex]?.g ?? stage.group` and `f`.
- `tests/callouts-parity.test.ts` — added 3 unit tests covering `a < 0.02` early return, transition `globalAlpha` + `updateMatrixWorld(true)`, and 4-header rendering.
- `docs/lanes/story-callouts-report.md` — this report.

## 3. Draw-Call & Font/Overflow Audit (1280x800, 115 positions)

- Font probe (`REF` before `fonts.ready`): `interCheck=false`, `monoCheck=false`, `interW=259.4473`, `monoW=150.0967`.
- Font probe (`REF` after `fonts.ready`): `interCheck=true`, `monoCheck=true`, `interW=281.0917`, `monoW=163.7997`.
- Font probe (`REB` before & after `fonts.ready`): `interCheck=true`, `monoCheck=true`, `interW=281.0917`, `monoW=163.7997`.
- Baseline (`baseline_audit.txt`, 9155 bytes, SHA256 `4D51685D80C49DBE1D0259662E19671A4FB146202F18E752EE6A6C6A9564C271`):
  - `no-preference`: `positions=115`, `mismatches=37`, `status=FAIL`, `overflowRef=0`, `overflowReb=0`.
  - `reduce`: `positions=115`, `mismatches=0`, `status=PASS`, `overflowRef=0`, `overflowReb=0`.
- Post-fix (`fixed_audit.txt`, 9814 bytes, SHA256 `0B63F8A73638651142539CD283CACA4EC582D476A2D2258C679243BAEDDA9AFA`):
  - `no-preference`: `positions=115`, `mismatches=30`, `status=FAIL`, `overflowRef=0`, `overflowReb=0` (all box overlaps and alpha mismatches resolved; remaining ~1–6 px diffs are from 3D camera/orbit projection before camera settle).
  - `reduce`: `positions=115`, `mismatches=0`, `status=PASS`, `overflowRef=0`, `overflowReb=0`.

## 4. `#cv` Pixel Compare (`#gl` hidden, 3-load noise floor = 0 px)

Baseline (`baseline_pixel.txt`, 1085 bytes, SHA256 `9ACEA083A2D8A5281654CE48F66BBCF9972449F9059BC5A8A1404C7D5112C279`) vs Production (`prod_pixel.txt`, 1056 bytes, SHA256 `821BF76A8533B4AF9FFAD19B49BF668EF2C7F3709C3532CC405D9ED1E98D3780`; identical to E2E `fixed_pixel.txt`, 1058 bytes, SHA256 `A7A357941030AC6A25798C5F3B7671E98CE14FAE7B10CC00B950E068DEC09CFF`):

| Viewport | Row                | ScrollY | Baseline DiffPct | Baseline Status | Prod DiffPct | Prod Status |
| -------- | ------------------ | ------- | ---------------- | --------------- | ------------ | ----------- |
| 1280x800 | stable-0-solo      | 6970    | 6.8953%          | FAIL            | 2.4411%      | PASS        |
| 1280x800 | trans-0-1          | 7115    | 6.4079%          | FAIL            | 2.4589%      | PASS        |
| 1280x800 | stable-1-startup   | 7250    | 3.3088%          | FAIL            | 0%           | PASS        |
| 1280x800 | trans-1-2          | 7384    | 7.9521%          | FAIL            | 2.8371%      | PASS        |
| 1280x800 | stable-2-smb       | 7530    | 8.1798%          | FAIL            | 2.7219%      | PASS        |
| 1280x800 | trans-2-3          | 7664    | 8.868%           | FAIL            | 4.3267%      | FAIL        |
| 1280x800 | stable-3-midmarket | 7832    | 8.1016%          | FAIL            | 2.4107%      | PASS        |
| 390x844  | stable-0-solo      | 7353    | 3.1936%          | FAIL            | 3.117%       | FAIL        |
| 390x844  | trans-0-1          | 7506    | 3.1963%          | FAIL            | 3.1149%      | FAIL        |
| 390x844  | stable-1-startup   | 7648    | 13.3728%         | FAIL            | 0%           | PASS        |
| 390x844  | trans-1-2          | 7790    | 6.8793%          | FAIL            | 6.9781%      | FAIL        |
| 390x844  | stable-2-smb       | 7944    | 6.8717%          | FAIL            | 6.9705%      | FAIL        |
| 390x844  | trans-2-3          | 8085    | 15.9615%         | FAIL            | 7.119%       | FAIL        |
| 390x844  | stable-3-midmarket | 8263    | 2.5617%          | PASS            | 2.6282%      | PASS        |

## 5. Additional Acceptance Checks

- **184 story rows (`#gl`, `reduce`, E2E build)** (`sweep_summary.json`, 96 bytes, SHA256 `F7EDFEA5DE0B49479CE0E303C386D41A35C6BCCB8E3944BFD6E4DC356B910365`): `count=184 | min=0.0215% | median=0.4808% | max=63.1883%`.
- **Click parity (`click_parity_harness.mjs`, production build)**: `Total Actual Parity Mismatches: 0` (15/15 keys matched).
- **Modal harness (`modal_parity_harness.mjs`, production build)**: `9/63` steps passed, `54` failed on `activeTag`/`activeId` due to `a11y-ui` modal focus management in base `da9bd00`.

## 6. Gate Exit Codes

- `pnpm lint`: 0
- `pnpm typecheck`: 0
- `pnpm format:check`: 0 (base contains `2828633`)
- `pnpm test` (`vitest run`): 0 (30 files, 4180 tests)
- `pnpm build` (`NEXT_PUBLIC_E2E` unset): 0
- `node scripts/check-compiled-css.mjs`: 0
- `prod_hook_check.mjs`: 0 (`__CONCEPFUL*` keys on `window`: `[]`)
- `reference/Concepful_Mech_Builder.html` SHA256: `6DDD1EFDD493A245F2556FA71440D8693F837275FCD4E232DE24D527F8E88802`

## 7. Open Issues & Requests

- **Open issue**: Remaining `#cv` pixel diffs in `trans-2-3` (`1280x800`) and `390x844` rows are caused by ~1–6 px 3D camera/orbit anchor projection differences between Reference and Rebuild (outside `callouts.ts`, in `orbitController`/camera settle), which can swap Y-ordering of two near-equal-Y anchors (`top[0]`/`top[1]`).
- **Requests to other lanes**: None.
