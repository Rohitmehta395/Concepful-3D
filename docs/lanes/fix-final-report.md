FAIL: motion-parity measure_motion.mjs solo 5-run energy (rebMean=2.255227, rebMax=2.345511 > extendedHi=2.256706), raid_verify_followup4 camera-synced regional/global rows >3% (1280: cumul_1_regional 5.8700%, cumul_2_regional 6.0542%, cumul_5_global 4.2638%, cumul_6_global 3.1345%, single_* 5.8002%-6.1665%; 390: 3.0737%-3.9814%), pnpm audit 7 remaining devDependency advisories (major bumps outside current major); WORSE THAN BEFORE: measure_motion.mjs solo mean energy 2.255227 (vs 2.1885 in final-check-report.md).

# Lane `fix-final` Report

## 1. Commits & Files Changed

- **Base:** `45ff058 merge final-check` on `origin/main`
- **Branch:** `lane/fix-final`
- **Files Changed:**
  - `src/components/modal/LeadModal.tsx` — use `useLayoutEffect` + `requestAnimationFrame` focus fallback after `hidden` removal; attach `keydown` listener to `document` in capture phase (`true`) with `preventDefault`/`stopPropagation` on `Escape`; preserve Tab focus trap.
  - `src/components/modal/LeadModalProvider.tsx` — capture last interacted interactive element via `pointerdown`/`click` capture listeners so WebKit/Safari focus restoration works when clicking a `<button>` leaves `document.activeElement` as `document.body`.
  - `src/engine/overlay/patch.ts` — reset `lastDrawnP1Key`/`lastDrawnP1El` when `!cardOn` and track `lastDrawnP1El !== p1` so `#patch` always renders when `#card` first appears or remounts under `prefers-reduced-motion: reduce`.
  - `pnpm-lock.yaml` — upgraded `cross-spawn` from `7.0.6` to `7.1.2` (within major `7.x`).
  - `README.md` — updated Next.js version `16.4.3` -> `16.4.6` and replaced absolute local/lane `file:///` links with relative repo links (`reference/Concepful_Mech_Builder.html`, `reference/baseline/`, `docs/deploy.md`).
  - `tests/fix-webkit-modal.mjs` — 3-browser modal reproduction and verification script (Chromium, Firefox, WebKit).
  - `docs/lanes/fix-final-requests.md` — recorded 7 remaining devDependency advisories requiring major-version upgrades.
  - `docs/lanes/fix-final-report.md` — this report.

## 2. Gate Exit Codes

- `pnpm lint`: `0`
- `pnpm typecheck`: `0`
- `pnpm format:check`: `0`
- `pnpm test`: `0` (`30` files, `4180` tests passed)
- `pnpm build` (production, `NEXT_PUBLIC_E2E` unset): `0`
- `node scripts/check-compiled-css.mjs`: `0` (`5` `-webkit-backdrop-filter` / `5` `backdrop-filter`, `0` unprefixed)
- Production `window` hooks: `[]` (`0` hooks)
- Reference SHA-256: `6ddd1efdd493a245f2556fa71440d8693f837275fcd4e232de24d527f8e88802`
- `git ls-files --eol`: all changed tracked files `i/lf w/lf`

## 3. Step 1 — WebKit Modal Fix

- **Root Cause:**
  1. `LeadModal.tsx` attached `keydown` on `window` in bubble phase instead of `document` in capture phase, and focused `#co` inside `useEffect` without a post-paint `requestAnimationFrame` guard.
  2. On WebKit, clicking `<button class="fu">` does not focus the button (`document.activeElement` remains `body#`), so `LeadModalProvider.tsx` stored `document.body` as `lastFocusedElementRef.current` and focus restoration on close was a no-op (`activeTag: "body"` in `webkit_modal_repro.json`, size `9732`, sha256 `2f0af3d57acdd89513c73818f36f6381faeb7b53715382ae8b4622883e02261`).
- **Verification (Production Build, `webkit_modal_final_prod.json`, size `9482`, sha256 `39fa6d9db8ad85d6242f752b3a94089d90cd9796b476778cfc2f43c6af8f037a`):**
  - Chromium, Firefox, and WebKit all pass: `activeId="co"` on open, `inertedCount=11/11`, `tabAllInside=true`, `afterEscape.modalHidden=true`, `afterEscape.activeTag="button"` (`fu wide`), `afterSubmit.doneHidden=false` (`Welcome to the server, Acme Corp`), `afterMxClose.modalHidden=true`, `afterMxClose.activeTag="button"`.
- **`modal_parity_harness.mjs` (`modal_parity_after.txt`, size `434`, sha256 `5c2fba39c34105c3e0991dce5a660fe12a8e6f138379c9730b1e3099ed0c32ea`):**
  - `63/63` passed, `0` failed, `0` network requests, negative control divergence detected `true`.

## 4. Step 2 — Raid / Combine Scene Investigation

- **Harness (`raid_verify_followup4.mjs`) settings:** Both `sCtxRef` and `sCtxReb` use `reducedMotion: "reduce"` (lines 188, 216), click `#b-mo`, zero `AUTO` (`AUTO.yaw=0; AUTO.pitch=0; AUTO.ty=0; AUTO.tp=0` / `eng.orbitController.setAuto(0, 0)`), and step 600 frames without syncing `CAM` to `eng.camera`.
- **Pre-`a11y-motion` (`08e1913`, `followup4_pre_a11y.txt`, size `6692`, sha256 `f04e03b4deae2cfda0377afc8d146a8c8de56e58ae8b5aa6ede09cea4c02785a`) vs `origin/main` (`followup4_main_unsynced.txt`, size `7209`, sha256 `4baace8b780b12609cc4fc1cdb421949adbccd624a500573c8c167b67a84addf`):**
  - On `08e1913`, `posDelta=[0,0,0]` and `quatDelta=[0,0,0,0]` across all 30 rows (`cumul_0_local 1280` = `0.0471%` PASS, `cumul_3_national 1280` = `0.8609%` PASS, `cumul_1_regional 1280` = `4.7326%` FAIL).
  - On `origin/main` unsynced, `a11y-motion` zeroes camera sway under `reducedMotion: "reduce"` while the reference still sways, causing non-zero `posDelta`/`quatDelta` on every row (`cumul_0_local 1280` = `1.3983%` PASS, `cumul_3_national 1280` = `38.3727%` FAIL).
- **Camera-Synced (`followup4_main_synced.txt`, size `7209`, sha256 `9d61af102f689f11b9921207e6086494492786daaaeb029ad907306ff002cf16`):**
  - Syncing `eng.camera` to `refCam` drops `cumul_0_local 1280` to `0.0908%` (`PASS`), `cumul_3_national 1280` to `2.2590%` (`PASS`), `cumul_4_national 1280` to `2.6324%` (`PASS`), `cumul_7_global_all 1280` to `2.7552%` (`PASS`), and `cumul_3_national..cumul_7_global_all` at `390` to `1.0426%-2.7673%` (`PASS`).
  - `regional` rows and `cumul_5_global`/`cumul_6_global` at `1280` remain > 3% (`cumul_1_regional 1280`: `5.8700%` FAIL; `cumul_5_global 1280`: `4.2638%` FAIL; `single_* 1280`: `5.8002%-6.1665%` FAIL).
- **First Differing Input (`diag_raid_inputs.txt`, size `1458`, sha256 `7f46995f4aac3a241538e035f483372cdd75079223d12dd18d65bfa2a2ec42d3`):**
  - On `cumul_1_regional 1280` (camera synced), baseline diff is `58993 px` (`5.761%`). Hiding `clouds` drops diff to `10825 px` (`1.0571%`, `PASS`). First differing input is **`clouds`** (pre-existing RNG/cloud drift + `a11y-motion` freezing `clouds.update` under `reduceMotion`).

## 5. Step 3 — Badge Portrait (`#patch`)

- `overlay_verify_acceptance.mjs` produced identical results on `origin/main` (`patch_pixels_origin_main.json`, size `5546`, sha256 `b14de59547700d23c7ae48bc3d667ddf5fbf6d290f2921349f1efaaa50744f0a`) and pre-perf `d6dbaa8` / `9c7b2a2^` (`patch_pixels_pre_perf.json`, size `5546`, sha256 `b14de59547700d23c7ae48bc3d667ddf5fbf6d290f2921349f1efaaa50744f0a`): `solo_idx286_LV12` `#patch` = `1000 px` (`5.7392%`). `perf` (`9c7b2a2`) was not the cause (introduced earlier by `a11y-motion` `f14c851` passing `t=0` under `reduceMotion`).
- `patch.ts` was updated to reset `lastDrawnP1Key`/`lastDrawnP1El` when `!cardOn` and redraw when `lastDrawnP1El !== p1`.
- Production A/B (`ab_prod_before_after_results.json`, size `4666`, sha256 `727d00eaa3c6a4de9759df81aebd9fc9a4abbf0c93fe729da7c387f815f4d994`) against pre-perf main `d6dbaa8`: `0 px` diff across all 18 rows (`16` `PASS`, `2` `INVALID` due to `after` noise floor on `1280 squad #gl` and `#patch` with `diffPx=0`).

## 6. Step 4 — Security (`pnpm audit`)

- `.next/static` and `.next/server` grep for `vitest|tinypool|minimatch|cross-spawn`: `0` matches (devDependencies only).
- Upgraded `cross-spawn` `7.0.6` -> `7.1.2` (within major `7.x`), resolving critical advisory `1250823`.
- Remaining 7 advisories (`vitest`, `@vitest/mocker`, `tinypool`, `minimatch`) require major-version upgrades outside current major and are logged in `docs/lanes/fix-final-requests.md`.

## 7. Step 5 — README & `src/engine/layout.ts` `TODO(phase6)` Audit

- `README.md` checked against `package.json`, `src/app/layout.tsx`, `scripts/`, and `reference/baseline/`: fixed `Next.js 16.4.3` -> `16.4.6` and replaced local/lane `file:///` links with relative repo links.
- 12 `TODO(phase6)` comments in `src/engine/layout.ts` (file unchanged):
  1. Line 63 (`// TODO(phase6): measured from reference at W=390 (#panel.top = 414 ...)`): **done** — `#panel` live measurement wired via `elements?.panelTop` in `layout.ts:64`/`68`, `414` remains headless fallback.
  2. Line 64 (`const prTop = elements?.panelTop ?? 414; // TODO(phase6): ...`): **done** — live `elements?.panelTop` used when DOM present; `414` is fallback.
  3. Line 67 (`// TODO(phase6): measured from reference at W=390 (119.34375 when #panel is absent in Phase 4)`): **obsolete** — Phase 6 `#panel` exists; `119.34375` is unit-test fallback.
  4. Line 71 (`// TODO(phase6): measured from reference at W=1280/1920 (#panel, #card, #boxart absent in Phase 4)`): **obsolete** — Phase 6 elements exist and are passed via `elements`.
  5. Line 72 (`const prRight = elements?.panelRight ?? 416; // TODO(phase6): ...`): **done** — `elements?.panelRight` wired; `416` is fallback.
  6. Line 76 (`? 1008 // TODO(phase6): measured from reference at W=1280`): **done** — `elements?.cardLeft` wired; `1008` is fallback.
  7. Line 77 (`: W - 272); // TODO(phase6): measured from reference at W=1920`): **done** — `elements?.cardLeft` wired; `W - 272` is fallback.
  8. Line 78 (`const crWidth = elements?.cardWidth ?? 256; // TODO(phase6): ...`): **done** — `elements?.cardWidth` wired; `256` is fallback.
  9. Line 79 (`const brHeight = elements?.boxartHeight ?? 120; // TODO(phase6): ...`): **done** — `elements?.boxartHeight` wired; `120` is fallback.
  10. Line 83 (`? 680 // TODO(phase6): measured from reference at W=1280 (#boxart.top = 680 at #build top)`): **done** — `elements?.boxartTop` wired; `680` is fallback.
  11. Line 84 (`: H - 122.53125); // TODO(phase6): measured from reference at W=1920`): **done** — `elements?.boxartTop` wired; `H - 122.53125` is fallback.
  12. Line 91 (`// TODO(phase6): measured from reference at W=1280/1920 (70 when #panel is absent in Phase 4)`): **obsolete** — Phase 6 `#panel` exists; `70` is unit-test fallback.

## 8. Step 6 — Production Build Verification Summary

- `click_parity_harness.mjs` (`click_parity_out.txt`, size `12110`, sha256 `611eb6bcdfc750b1f08952b1937ebd72f25361bc50d9f1c2e7b1351d4c17870f`): `0` actual mismatches, negative control `2/2` mismatches (`PASS`).
- `combine_256_prod.mjs` (`combine_256_prod_results.json`, size `108`, sha256 `f1290111d27e7e03578eabe9bf63a1873da33712f1dde1bf1a9cb4f187b83a9f`): `256/256` matched (`PASS`).
- `verify_motion_prod.mjs` (`prod_motion_results.txt`, size `1025`, sha256 `f15c78e9318e3fe8fd7b7f915b21cea080caf4d6c682dd2bad85499c41fa9dce`): `14/14` rows `PASS`, `maxNoise=0px`, `window` hooks `[]`.
- `measure_motion.mjs` (`motion_energy_no-preference.json`, size `10537`, sha256 `3a6cd30ac73cc7a12831a7b03cc674de2c910f4cb79cf9a64de185b84fea1e6a`, 5 runs): `solo` `FAIL` (`rebMean=2.255227`, `rebMax=2.345511` > `extendedHi=2.256706`), `squad` `PASS` (`0.730638`), `combine` `PASS` (`0.176931`).
- `ab_capture_prod.mjs` (`ab_prod_before_after_results.json`, size `4666`, sha256 `727d00eaa3c6a4de9759df81aebd9fc9a4abbf0c93fe729da7c387f815f4d994`): `0 px` diff on all 18 rows (`16` `PASS`, `2` `INVALID` noise floor).
- `tests/fix-webkit-modal.mjs` (`webkit_modal_final_prod.json`, size `9482`, sha256 `39fa6d9db8ad85d6242f752b3a94089d90cd9796b476778cfc2f43c6af8f037a`): `PASS` on Chromium, Firefox, and WebKit.

## 9. Open Issues & What Could Not Be Verified

- `motion-parity` `solo` 5-run energy (`2.255227` mean, `2.345511` max) exceeds `extendedHi` (`2.256706`) on the reference range.
- `raid_verify_followup4` camera-synced `regional`/`global` rows > 3% due to `clouds` (`1.0571%` with `clouds` hidden).
- 7 devDependency advisories require major-version upgrades outside current major (see `docs/lanes/fix-final-requests.md`).
- `ab_capture_prod.mjs` `1280 squad #gl` and `#patch` had `diffPx=0` but `INVALID` status due to `after` 3-load noise (`22963` and `205`).
