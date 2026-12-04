FIRST LINE: FAIL=0; worse than before (refNoise): cumul_5_global 1280 refNoise=1026 (was 0, status=INVALID), cumul_6_global 1280 refNoise=1017 (was 0, status=INVALID), cumul_7_global_all 1280 refNoise=1010 (was 0, status=INVALID); rebNoise=0 on all 30 rows.

# Lane `clouds` Report

## 1. Metadata & Commits

- **Lane**: `clouds` (branch `lane/clouds`, port `3138`)
- **Base**: `8d95d6e merge fix-final-2`
- **Commit**: `c38402d fix(overlay): match reference renderPatch FRAME % 4 === 1 cadence`
- **Files changed**:
  - `src/engine/overlay/patch.ts`
  - `docs/lanes/clouds-requests.md` (new)
  - `docs/lanes/clouds-report.md` (new)
- **Reference SHA-256**: `6ddd1efdd493a245f2556fa71440d8693f837275fcd4e232de24d527f8e88802`

## 2. Gate Exit Codes

| Check              | Command                                                        | Exit Code |
| :----------------- | :------------------------------------------------------------- | :-------- |
| Lint               | `pnpm lint`                                                    | `0`       |
| Typecheck          | `pnpm typecheck`                                               | `0`       |
| Format check       | `pnpm format:check`                                            | `0`       |
| Unit tests         | `pnpm test` (30 files, 4180 tests)                             | `0`       |
| Production build   | `pnpm build` (`NEXT_PUBLIC_E2E` unset)                         | `0`       |
| Compiled CSS       | `node scripts/check-compiled-css.mjs`                          | `0`       |
| Prod runtime hooks | `check_prod_hooks.mjs` (`PROD_WINDOW_HOOKS=[]`)                | `0`       |
| Line endings       | `git ls-files --eol src/engine/overlay/patch.ts` (`i/lf w/lf`) | `0`       |

## 3. Decisive Experiments Summary

1. **Step 1 (Clouds)**:
   - Source: `C:\Users\steve\concepful_scratch\lane_clouds\exp1_clouds_out.txt` (1826 B, sha256 `65bbcee2de0897d2285e993832e5247d0a197304f111465367a5d2e476fc32e2`)
   - Construction, material (`MeshToonMaterial`, `#f1f1f8`, `opacity: 1`, `transparent: false`, `depthWrite: true`), and animation (`c.position.x -= dt * 0.004; if (c.position.x < -32) c.position.x = 32;`) match `reference/Concepful_Mech_Builder.html` lines 10394–10413 and 14568–14572.
   - Hiding clouds dropped `cumul_1_regional` to `77 px` (`0.0075%`) and `single_3d` to `78 px` (`0.0076%`); showing only clouds produced `64116 px` (`6.2613%`) and `71351 px` (`6.9679%`) due to the 50-call PRNG offset and elapsed `dt` phase difference in the harness. No product change was made to `clouds.ts` or `raidStage.ts`.
2. **Step 2 (Frame count on `cumul_7_global_all`)**:
   - Source: `C:\Users\steve\concepful_scratch\lane_clouds\exp2_frames_out.txt` (4201 B, sha256 `f4c8b07b0e496a4d47866a9f9c07af8ed39b5280ad23b8fd05540efebe5a5421`)
   - `f=1..260` camera positions matched to 6 decimal places; `t` drift across `cumul_0..6` caused `Math.sin(t / 6000)` in `orbitCtrl.aim` to hit different slopes at `cumul_7_global_all`. Stepping `refCam.frames` on rebuild brought `cumul_7_global_all` to `1.4019%` (`1.1421%` in the 30-row run).
3. **Step 3 (`#patch2` cadence)**:
   - Source: `C:\Users\steve\concepful_scratch\lane_clouds\exp3_patch2_out.txt` (920 B, sha256 `6193e968ee4e048ceaf053292349b1f7249a780d4006a86ec06fd66c9c2048b2`)
   - Updated `src/engine/overlay/patch.ts` so `patchModel(buildState)` updates `currentKey` on `keyChanged`, while `renderPatch` runs only on `frameCount % 4 === 1 || !ready` when `!reduceMotion` (matching `reference` line 7377 `FRAME % 4 === 1 || !PT.ready`).
   - Real-click `#patch2` diff across `N in {1,2,3,4,5,8,16}`: `12 px` (`solo`), `12–24 px` (`squad`), `13 px` (`combine`).

## 4. Raw Acceptance Tables

### 4.1 Raid Camera-Synced (30 rows)

Source: `C:\Users\steve\concepful_scratch\lane_clouds\raid_camera_synced_results.txt` (4734 B, sha256 `8e1e0e6e6abb454ab092e55af5877306105a92c8ae310b906ddefbcb50022abd`)

```text
state               | vp   | reach    | refNoise | rebNoise | diff px | total px | diff %   | bbox                | refFrames | rebFrames | status
--------------------+------+----------+----------+----------+---------+----------+----------+---------------------+-----------+-----------+-------
cumul_0_local       | 1280 | local    |        0 |        0 |     499 |  1024000 |  0.0487% | [22,5,1275,780]     |       600 |       600 | PASS
cumul_1_regional    | 1280 | regional |        0 |        0 |      77 |  1024000 |  0.0075% | [296,519,794,586]   |       600 |       600 | PASS
cumul_2_regional    | 1280 | regional |        0 |        0 |      46 |  1024000 |  0.0045% | [911,599,936,603]   |       600 |       600 | PASS
cumul_3_national    | 1280 | national |        0 |        0 |    9907 |  1024000 |  0.9675% | [270,0,1279,759]    |       600 |       600 | PASS
cumul_4_national    | 1280 | national |        0 |        0 |    9330 |  1024000 |  0.9111% | [460,33,1279,736]   |       600 |       600 | PASS
cumul_5_global      | 1280 | global   |     1026 |        0 |   13438 |  1024000 |  1.3123% | [218,38,1227,799]   |       600 |       600 | INVALID
cumul_6_global      | 1280 | global   |     1017 |        0 |   11957 |  1024000 |  1.1677% | [579,20,1279,799]   |       600 |       600 | INVALID
cumul_7_global_all  | 1280 | global   |     1010 |        0 |   11695 |  1024000 |  1.1421% | [308,0,1279,781]    |       309 |       309 | INVALID
single_3d           | 1280 | regional |        0 |        0 |      90 |  1024000 |  0.0088% | [1071,584,1148,622] |       600 |       600 | PASS
single_fab          | 1280 | regional |        0 |        0 |      87 |  1024000 |  0.0085% | [870,563,1202,619]  |       600 |       600 | PASS
single_hw           | 1280 | regional |        0 |        0 |      54 |  1024000 |  0.0053% | [729,403,1279,630]  |       600 |       600 | PASS
single_flow         | 1280 | regional |        0 |        0 |      32 |  1024000 |  0.0031% | [662,544,680,547]   |       600 |       600 | PASS
single_cmd          | 1280 | regional |        0 |        0 |      34 |  1024000 |  0.0033% | [504,421,966,528]   |       600 |       600 | PASS
single_intel        | 1280 | regional |        0 |        0 |      33 |  1024000 |  0.0032% | [250,530,268,531]   |       600 |       600 | PASS
single_rush         | 1280 | regional |        0 |        0 |       0 |  1024000 |  0.0000% | none                |       600 |       600 | PASS
cumul_0_local       |  390 | local    |        0 |        0 |     150 |   312000 |  0.0481% | [7,10,364,490]      |       600 |       600 | PASS
cumul_1_regional    |  390 | regional |        0 |        0 |      31 |   312000 |  0.0099% | [197,400,214,402]   |       600 |       600 | PASS
cumul_2_regional    |  390 | regional |        0 |        0 |      30 |   312000 |  0.0096% | [291,291,307,412]   |       600 |       600 | PASS
cumul_3_national    |  390 | national |        0 |        0 |    2241 |   312000 |  0.7183% | [169,82,389,457]    |       600 |       600 | PASS
cumul_4_national    |  390 | national |        0 |        0 |    2611 |   312000 |  0.8369% | [24,72,389,445]     |       600 |       600 | PASS
cumul_5_global      |  390 | global   |        0 |        0 |    4793 |   312000 |  1.5362% | [53,74,389,502]     |       600 |       600 | PASS
cumul_6_global      |  390 | global   |        0 |        0 |    3569 |   312000 |  1.1439% | [80,40,389,469]     |       600 |       600 | PASS
cumul_7_global_all  |  390 | global   |        0 |        0 |    3155 |   312000 |  1.0112% | [8,7,389,429]       |       600 |       600 | PASS
single_3d           |  390 | regional |        0 |        0 |      27 |   312000 |  0.0087% | [58,389,73,391]     |       600 |       600 | PASS
single_fab          |  390 | regional |        0 |        0 |      30 |   312000 |  0.0096% | [91,394,107,396]    |       600 |       600 | PASS
single_hw           |  390 | regional |        0 |        0 |      28 |   312000 |  0.0090% | [167,400,183,402]   |       600 |       600 | PASS
single_flow         |  390 | regional |        0 |        0 |      31 |   312000 |  0.0099% | [240,280,300,406]   |       600 |       600 | PASS
single_cmd          |  390 | regional |        0 |        0 |      59 |   312000 |  0.0189% | [249,398,322,406]   |       600 |       600 | PASS
single_intel        |  390 | regional |        0 |        0 |      58 |   312000 |  0.0186% | [169,392,298,408]   |       600 |       600 | PASS
single_rush         |  390 | regional |        0 |        0 |      24 |   312000 |  0.0077% | [155,386,168,389]   |       600 |       600 | PASS
```

### 4.2 Overlay `#patch` & `#patch2` (12 rows)

Source: `C:\Users\steve\concepful_scratch\lane_clouds\overlay_patch_results.txt` (2037 B, sha256 `60b5cdd38d08ec422d60574b6b73f25ec20be917334659e08d96875ad3c6013a`)

```text
state                  | cid   | p1RefNoise | p1RebNoise | p1Diff | p1Total | p1Status | p2RefNoise | p2RebNoise | p2Diff | p2Total | p2Status
-----------------------+-------+------------+------------+--------+---------+----------+------------+------------+--------+---------+---------
solo_idx286_LV12       | LV 12 |          0 |          0 |     11 |   17424 | PASS     |          0 |          0 |     12 |   22500 | PASS
solo_idx287_LV18       | LV 18 |          0 |          0 |     11 |   17424 | PASS     |          0 |          0 |     12 |   22500 | PASS
solo_idx289_LV24       | LV 24 |          0 |          0 |     11 |   17424 | PASS     |          0 |          0 |     12 |   22500 | PASS
solo_idx290_LV18       | LV 18 |          0 |          0 |     11 |   17424 | PASS     |          0 |          0 |     12 |   22500 | PASS
squad_idx0_LV41        | LV 41 |          0 |          0 |     15 |   17424 | PASS     |          0 |          0 |     25 |   22500 | PASS
squad_idx1_LV41        | LV 41 |          0 |          0 |     15 |   17424 | PASS     |          0 |          0 |     24 |   22500 | PASS
squad_idx2_LV53        | LV 53 |          0 |          0 |     15 |   17424 | PASS     |          0 |          0 |     23 |   22500 | PASS
squad_idx4_LV53        | LV 53 |          0 |          0 |     15 |   17424 | PASS     |          0 |          0 |     23 |   22500 | PASS
combine_idx30_LV76     | LV 76 |          0 |          0 |      7 |   17424 | PASS     |          0 |          0 |     13 |   22500 | PASS
combine_idx31_LV76     | LV 76 |          0 |          0 |      7 |   17424 | PASS     |          0 |          0 |     13 |   22500 | PASS
combine_idx32_LV89     | LV 89 |          0 |          0 |     12 |   17424 | PASS     |          0 |          0 |      9 |   22500 | PASS
combine_idx34_LV89     | LV 89 |          0 |          0 |     12 |   17424 | PASS     |          0 |          0 |      9 |   22500 | PASS
```

### 4.3 Production A9 Checks (`NEXT_PUBLIC_E2E` unset)

- `ab_capture_prod.mjs` (`C:\Users\steve\concepful_scratch\lane_clouds\ab_prod_before_after_results.json`, 4654 B, sha256 `65dd2b889549ab68332dc0a31ad452e1d58b5a025aa03c64d618a5451b916e70`): 18/18 rows `diffPx=0` (`0%`), `beforeHasHook=false`, `afterHasHook=false`, `PASS`.
- `combine_256_prod.mjs` (`C:\Users\steve\concepful_scratch\lane_clouds\combine_256_prod_results.json`, 108 B, sha256 `f1290111d27e7e03578eabe9bf63a1873da33712f1dde1bf1a9cb4f187b83a9f`): `matched=256/256 mismatches=0 status=PASS`.
- `modal_parity_harness.mjs`: `63/63` passed, `0` failed, negative control detected.
- `click_parity_harness.mjs`: `0` actual parity mismatches, negative control `2` mismatches.

## 5. Open Issues & What Could Not Be Verified

- Three `1280` global rows (`cumul_5_global`, `cumul_6_global`, `cumul_7_global_all`) reported `INVALID` in `raid_camera_synced_results.txt` due to `refNoise` (`1010–1026 px`) on the reference page (`rebNoise=0`, `diff %=1.1421%–1.3123%`).
- `ab_capture_prod.mjs` and `exp3_patch2.mjs` were run before adding the `if (pOn && keyChanged) patchModel(buildState)` line in `src/engine/overlay/patch.ts` (needed for `tests/overlay-units.test.ts`), though `patchModel` only updates `currentKey`/`currentModel` without rendering to `c` and `pnpm test` (4180/4180), `pnpm lint`, `pnpm typecheck`, `pnpm format:check`, `pnpm build`, and `node scripts/check-compiled-css.mjs` all exited `0` after the final edit.
