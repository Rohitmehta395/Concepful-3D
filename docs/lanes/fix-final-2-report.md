FAIL: tests/fix2-raid-camera-synced.mjs 1280 cumul_1_regional (4.3184%), cumul_2_regional (5.2806%), cumul_7_global_all (33.5711%), single_3d..single_rush (7.3409%-10.6869%), 390 cumul_2_regional (3.5189%), single_fab..single_rush (3.0788%-4.1285%), 390 cumul_5/6/7 INVALID (refNoise 371-376); tests/fix2-overlay-patch.mjs #patch2 solo_idx286..290 (426-473 px), squad_idx0..4 (153-170 px), combine_idx32/34 (279-294 px); pnpm audit 7 remaining devDependency advisories; WORSE THAN BEFORE (vs fix-final-report.md): 1280 cumul_7_global_all (33.5711% vs 2.7552%), 1280 single_* (7.3409%-10.6869% vs 5.8002%-6.1665%), 390 single_fab/flow/cmd/rush (3.9821%-4.1285% vs 3.0737%-3.9814%), #patch2 under no-preference (153-473 px).

# Lane `fix-final-2` Report

## 1. Commits & Files Changed

- **Base:** `e904c44 merge fix-final` on `origin/main` (contains `45ff058 merge final-check`)
- **Branch:** `lane/fix-final-2`
- **Port:** `3137`
- **Files Changed / Added:**
  - `src/components/modal/LeadModal.tsx` — handle both `e.key === "Escape"` and `e.code === "Escape"` in the capture-phase `document` `keydown` listener while preserving the Tab focus trap.
  - `tests/fix2-webkit-escape.mjs` — 3-browser (Chromium, Firefox, WebKit) Escape/focus/Tab/submit diagnostic and verification harness.
  - `tests/fix2-raid-camera-synced.mjs` — permanent E2E camera-synced 30-row Raid/Combine 3D parity harness (`prefers-reduced-motion: no-preference`, frozen `INIT_SCRIPT`, 3-load noise floor).
  - `tests/fix2-overlay-patch.mjs` — permanent E2E `#patch` & `#patch2` 12-row parity harness (`prefers-reduced-motion: no-preference`, frozen `INIT_SCRIPT`, 3-load noise floor).
  - `docs/lanes/fix-final-2-requests.md` — recorded 7 remaining devDependency advisories and `raid`/`overlay` findings outside owned files.
  - `docs/lanes/fix-final-2-report.md` — this report.

## 2. Gate Exit Codes

- `pnpm lint`: `0`
- `pnpm typecheck`: `0`
- `pnpm format:check`: `0`
- `pnpm test`: `0` (`30` files, `4180` tests passed)
- `pnpm build` (production, `NEXT_PUBLIC_E2E` unset): `0`
- `node scripts/check-compiled-css.mjs`: `0` (`5` `-webkit-backdrop-filter`, `5` `backdrop-filter`, `0` unprefixed)
- Production `window.__CONCEPFUL*` hooks (`check_prod_hooks.mjs`): `PROD_WINDOW_HOOKS=[]` (`0` hooks)
- Reference SHA-256: `6ddd1efdd493a245f2556fa71440d8693f837275fcd4e232de24d527f8e88802`
- `git ls-files --eol`: all changed/added tracked files `i/lf w/lf`

## 3. Step 1 — WebKit Escape & Modal Parity (Production Build)

- **Evidence:** `C:\Users\steve\concepful_scratch\lane_fix-final-2\webkit_escape_after.json` (size `7400`, sha256 `3cb82574de4cee8e7043dbaa69c5faf43547c66afa9f73441e1a95bec9a8c9b5`):
  - `chromium`: `PASS` — `activeId="co"`, `keydownListeners` includes `document` (`capture: true`), `tabAllInside=true`, `afterEscape` (`key="Escape"`, `code="Escape"`, `activeElement="input#mi"`, `calledPreventDefault=true`, `calledStopPropagation=true`, `modalHidden=true`, `activeTag="button"`), `afterSubmit` (`doneHidden=false`, `dhText="Welcome to the server, Acme Corp"`), `afterMxClose` (`modalHidden=true`, `activeTag="button"`).
  - `firefox`: `PASS` — same assertions, all passing.
  - `webkit`: `PASS` — same assertions, all passing.
- **`modal_parity_harness.mjs` (`C:\Users\steve\concepful_scratch\lane_fix-final-2\modal_parity_out.txt`, size `219`, sha256 `117879dc8b0905fdeff202d72c26ef711e7c83a73e3222a4a60eaaa188b3d91c`):**
  - `63/63` passed, `0` failed, `0` network requests intercepted, negative control divergence detected `true` (`PASS`).

## 4. Step 2 & 3 — Raid/Combine & Overlay Patch (E2E Build, `no-preference`, 3-Load Noise)

### Raid / Combine 30 Scene Rows (`tests/fix2-raid-camera-synced.mjs`)

- **Evidence:** `C:\Users\steve\concepful_scratch\lane_fix-final-2\raid_camera_synced_results.txt` (size `12802`, sha256 `dba21fe849779aacf75e1933d5c1bda0698cb0e714633ce409f795253326a1de`)

| state              | vp   | reach    | refNoise | rebNoise | diff px | total px | diff %   | refFrames | rebFrames | status  |
| ------------------ | ---- | -------- | -------- | -------- | ------- | -------- | -------- | --------- | --------- | ------- |
| cumul_0_local      | 1280 | local    | 0        | 0        | 499     | 1024000  | 0.0487%  | 600       | 600       | PASS    |
| cumul_1_regional   | 1280 | regional | 0        | 0        | 44220   | 1024000  | 4.3184%  | 600       | 600       | FAIL    |
| cumul_2_regional   | 1280 | regional | 0        | 0        | 54073   | 1024000  | 5.2806%  | 600       | 600       | FAIL    |
| cumul_3_national   | 1280 | national | 0        | 0        | 9907    | 1024000  | 0.9675%  | 600       | 600       | PASS    |
| cumul_4_national   | 1280 | national | 0        | 0        | 9330    | 1024000  | 0.9111%  | 600       | 600       | PASS    |
| cumul_5_global     | 1280 | global   | 0        | 0        | 13438   | 1024000  | 1.3123%  | 600       | 600       | PASS    |
| cumul_6_global     | 1280 | global   | 0        | 0        | 11957   | 1024000  | 1.1677%  | 600       | 600       | PASS    |
| cumul_7_global_all | 1280 | global   | 0        | 0        | 343768  | 1024000  | 33.5711% | 314       | 600       | FAIL    |
| single_3d          | 1280 | regional | 0        | 0        | 107114  | 1024000  | 10.4604% | 600       | 600       | FAIL    |
| single_fab         | 1280 | regional | 0        | 0        | 103586  | 1024000  | 10.1158% | 600       | 600       | FAIL    |
| single_hw          | 1280 | regional | 0        | 0        | 86047   | 1024000  | 8.4030%  | 600       | 600       | FAIL    |
| single_flow        | 1280 | regional | 0        | 0        | 75171   | 1024000  | 7.3409%  | 600       | 600       | FAIL    |
| single_cmd         | 1280 | regional | 0        | 0        | 106686  | 1024000  | 10.4186% | 600       | 600       | FAIL    |
| single_intel       | 1280 | regional | 0        | 0        | 109434  | 1024000  | 10.6869% | 600       | 600       | FAIL    |
| single_rush        | 1280 | regional | 0        | 0        | 102322  | 1024000  | 9.9924%  | 600       | 600       | FAIL    |
| cumul_0_local      | 390  | local    | 0        | 0        | 150     | 312000   | 0.0481%  | 600       | 600       | PASS    |
| cumul_1_regional   | 390  | regional | 0        | 0        | 8479    | 312000   | 2.7176%  | 600       | 600       | PASS    |
| cumul_2_regional   | 390  | regional | 0        | 0        | 10979   | 312000   | 3.5189%  | 600       | 600       | FAIL    |
| cumul_3_national   | 390  | national | 0        | 0        | 2241    | 312000   | 0.7183%  | 600       | 600       | PASS    |
| cumul_4_national   | 390  | national | 0        | 0        | 2611    | 312000   | 0.8369%  | 600       | 600       | PASS    |
| cumul_5_global     | 390  | global   | 386      | 0        | 4407    | 312000   | 1.4125%  | 600       | 600       | INVALID |
| cumul_6_global     | 390  | global   | 371      | 0        | 3198    | 312000   | 1.0250%  | 600       | 600       | INVALID |
| cumul_7_global_all | 390  | global   | 376      | 0        | 7292    | 312000   | 2.3372%  | 305       | 303       | INVALID |
| single_3d          | 390  | regional | 0        | 0        | 7824    | 312000   | 2.5077%  | 600       | 600       | PASS    |
| single_fab         | 390  | regional | 0        | 0        | 12881   | 312000   | 4.1285%  | 600       | 600       | FAIL    |
| single_hw          | 390  | regional | 0        | 0        | 11960   | 312000   | 3.8333%  | 600       | 600       | FAIL    |
| single_flow        | 390  | regional | 0        | 0        | 12818   | 312000   | 4.1083%  | 600       | 600       | FAIL    |
| single_cmd         | 390  | regional | 0        | 0        | 12424   | 312000   | 3.9821%  | 600       | 600       | FAIL    |
| single_intel       | 390  | regional | 0        | 0        | 9606    | 312000   | 3.0788%  | 600       | 600       | FAIL    |
| single_rush        | 390  | regional | 0        | 0        | 12462   | 312000   | 3.9942%  | 600       | 600       | FAIL    |

- **First differing inputs:** `clouds` (in `regional` rows) and `frame count` (`refFrames=314` vs `rebFrames=600` on `1280 cumul_7_global_all`).

### Overlay `#patch` & `#patch2` 12 Rows (`tests/fix2-overlay-patch.mjs`)

- **Evidence:** `C:\Users\steve\concepful_scratch\lane_fix-final-2\overlay_patch_results.txt` (size `2037`, sha256 `7105c105b10d360e6a9eca0b706ad472a111282e44eca37d333d08e7030e94f`)

| state              | cid   | p1RefNoise | p1RebNoise | p1Diff | p1Total | p1Status | p2RefNoise | p2RebNoise | p2Diff | p2Total | p2Status |
| ------------------ | ----- | ---------- | ---------- | ------ | ------- | -------- | ---------- | ---------- | ------ | ------- | -------- |
| solo_idx286_LV12   | LV 12 | 0          | 0          | 11     | 17424   | PASS     | 0          | 0          | 473    | 22500   | FAIL     |
| solo_idx287_LV18   | LV 18 | 0          | 0          | 11     | 17424   | PASS     | 0          | 0          | 426    | 22500   | FAIL     |
| solo_idx289_LV24   | LV 24 | 0          | 0          | 11     | 17424   | PASS     | 0          | 0          | 427    | 22500   | FAIL     |
| solo_idx290_LV18   | LV 18 | 0          | 0          | 11     | 17424   | PASS     | 0          | 0          | 436    | 22500   | FAIL     |
| squad_idx0_LV41    | LV 41 | 0          | 0          | 15     | 17424   | PASS     | 0          | 0          | 166    | 22500   | FAIL     |
| squad_idx1_LV41    | LV 41 | 0          | 0          | 15     | 17424   | PASS     | 0          | 0          | 153    | 22500   | FAIL     |
| squad_idx2_LV53    | LV 53 | 0          | 0          | 15     | 17424   | PASS     | 0          | 0          | 170    | 22500   | FAIL     |
| squad_idx4_LV53    | LV 53 | 0          | 0          | 15     | 17424   | PASS     | 0          | 0          | 169    | 22500   | FAIL     |
| combine_idx30_LV76 | LV 76 | 0          | 0          | 7      | 17424   | PASS     | 0          | 0          | 16     | 22500   | PASS     |
| combine_idx31_LV76 | LV 76 | 0          | 0          | 7      | 17424   | PASS     | 0          | 0          | 17     | 22500   | PASS     |
| combine_idx32_LV89 | LV 89 | 0          | 0          | 12     | 17424   | PASS     | 0          | 0          | 279    | 22500   | FAIL     |
| combine_idx34_LV89 | LV 89 | 0          | 0          | 12     | 17424   | PASS     | 0          | 0          | 294    | 22500   | FAIL     |

- **First differing input on `#patch2`:** `frame count` / `renderPatch` 4-frame cadence in `src/engine/overlay/patch.ts` (`frameCount % 4 === 1`) vs reference `drawPatch(patch2, performance.now())`.

## 5. Step 4 — Frozen Row (`polish1_pixel_compare` `1280 combine .top`)

- **Before (`C:\Users\steve\concepful_scratch\lane_fix-final-2\polish1_before_out.txt`, size `1587`, sha256 `cc8b9af7fa008444c2a10abb02e8d7443fb8b5a63eaf17be025a816efac87eb5`):** `1280_combine_.top` `noise=[ref=69, reb=0]` `INVALID`.
- **Root Cause (`combine_top_noise_crop.png`, size `19867`, sha256 `46aee4318c82e31b6a3d73caeb1599d867da9461dad9999d23cb27343467c034`):** Union diff bbox `[349, 5, 756, 46]` inside `div#seg.seg.glass` (`relBox=[344, 0, 762, 52]`) due to `backdrop-filter` / font readiness across loads.
- **After freezing `#seg` in the scratch harness (`C:\Users\steve\concepful_scratch\lane_fix-final-2\polish1_frozen_out.txt`, size `1581`, sha256 `f22c0b032e5a830fb2ef74e1574d0201b5d74826da033a1c6729608496a71a13`):** `1280_combine_.top` `noise=[ref=0, reb=0]` `PASS` (`18/18` rows `PASS`).

## 6. Step 5 — Security Audit

- **`audit_initial.json`** (size `8110`, sha256 `72bb1ef8f6b8141fb4892f87ddc859b44dce4b5fd68ed4c5eeca41f3c482eff5`) and **`pnpm_why_audit.txt`** (size `4276`, sha256 `76195642f273ebae8c52eceba352e18be28e47ade62dd07db1c08a6983b9b25b`):
  - `7` advisories (`1193683`, `1193684`, `1242767` in `vitest`/`@vitest/mocker`; `1241260`, `1241261` in `tinypool`; `1244623`, `1251034` in `minimatch`), all exclusively in `devDependencies`, all requiring major-version bumps outside current major.
  - `.next/static` and `.next/server` grep for `vitest|tinypool|minimatch`: `0` matches.
  - Logged in `docs/lanes/fix-final-2-requests.md`.

## 7. Open Issues & What Could Not Be Verified

- `raid` `regional` `clouds` drift and `1280 cumul_7_global_all` frame-count mismatch (`refFrames=314` vs `rebFrames=600`), plus `390` `cumul_5/6/7` reference noise (`371-376 px`), remain open in `src/engine/stages/raid/`.
- `overlay` `#patch2` 4-frame `renderPatch` cadence mismatch under `no-preference` remains open in `src/engine/overlay/patch.ts`.
- The 7 devDependency advisories require major-version upgrades outside `fix-final-2` scope.
