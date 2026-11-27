Numbers that got worse than before: 1280_solo_#panel outside-box diff (38 -> 3605, INVALID: refNoise=263), 1280_squad_#panel outside-box diff (174 -> 3727, INVALID: refNoise=125), 1280_combine_#panel outside-box diff (80 -> 3590, INVALID: refNoise=254) — caused by `backdrop-filter: blur(12px)` halo (`±1` RGB) over `#outro a.fu` changing `#ee004e` -> `#eb004d`.

# Lane `a11y-ui` Final Report

**Lane:** `a11y-ui`  
**Working Directory:** `D:\Projects\Pete\lanes\a11y-ui`  
**Branch:** `lane/a11y-ui`  
**Assigned Port:** `3126`  
**Base Commit:** `4e9fff5` (after `integration-d`)  
**Execution Date:** 2026-11-27

---

## 1. Files Changed / Created

- `src/styles/tokens.css` — Added `--dim-text: #8a8dab`, `--red-text: #f34b82`, `--red-btn: #eb004d` and `@theme` bindings; preserved `--red: #ee004e` and `--dim: #72759a` for large decorative uses.
- `src/styles/header.css` — Updated `.fu` background to `var(--red-btn)`.
- `src/styles/configurator.css` — Updated `.seg button.on`, `.fu`, `.card .hd`, `.pf i[data-badge="D"]` to `var(--red-btn)` / `#fff`; `.sh .n`, `.toggle em`, `.incl span i` to `var(--red-text)`; `.opt em`, `.fine`, `.pips span` to `var(--dim-text)`.
- `src/styles/modal.css` — Updated `.mcard .hd` background to `var(--red-btn)`.
- `src/styles/logistics.css` — Updated `.slide i` color to `var(--red-text)`.
- `src/styles/classes.css` — Updated `.beat b i` color to `var(--red-text)`.
- `src/components/shell/Header.tsx` — Added `aria-pressed` to `#seg` tier buttons.
- `src/components/configurator/panels/LoadoutStep.tsx` — Added `aria-pressed` to `#bill` billing buttons.
- `src/components/configurator/panels/CardSheet.tsx` — Added `data-badge={f.badge}` to `.pf i` for Design role badge contrast.
- `src/components/configurator/ConfiguratorShell.tsx` — Added `aria-label="Mech configurator"` to `aside#panel`.
- `src/components/modal/LeadModal.tsx` — Added `Tab` / `Shift+Tab` focus trap inside `[role="dialog"]`, focus restore to `lastFocusedElementRef.current` on close, `inert` + `aria-hidden="true"` on background siblings while open, and `#mx` focus on `#m-done` submit transition.
- `tests/a11y-tokens.test.ts` — Unit tests for tokens, modal focus/inert, and `aria-pressed` toggles.
- `docs/a11y-deviations-ui.md` — Deviations ledger (color tokens, badge/burst verification, ARIA/modal focus, modal harness ledger entry).
- `docs/lanes/a11y-ui-report.md` — This report.

---

## 2. Gate Verification Exit Codes (A1–A4, A9)

- **A1 Build:** `pnpm build` (`NEXT_PUBLIC_E2E` unset) exited `0` (Next.js 16.4.6 Turbopack).
- **A2 Format & Tests:** Base contains `2828633`; `pnpm format:check` and plain `pnpm test` both exited `0`.

| Gate Step          | Command                               | Exit Code | Status | Notes                                                              |
| :----------------- | :------------------------------------ | :-------- | :----- | :----------------------------------------------------------------- |
| Lint               | `pnpm lint`                           | `0`       | PASS   | 0 errors, 0 warnings                                               |
| Typecheck          | `pnpm typecheck`                      | `0`       | PASS   | `tsc --noEmit` clean                                               |
| Format Check       | `pnpm format:check`                   | `0`       | PASS   | Prettier clean across all files                                    |
| Unit Tests         | `pnpm test`                           | `0`       | PASS   | 27 test files, 4,169 tests passed                                  |
| Build              | `pnpm build`                          | `0`       | PASS   | `NEXT_PUBLIC_E2E` unset                                            |
| Compiled CSS       | `node scripts/check-compiled-css.mjs` | `0`       | PASS   | 5/5 backdrop-filter rules paired                                   |
| Prod Runtime Hooks | `verify_prod_hooks.mjs`               | `0`       | PASS   | `hookCount: 0`, `nopeStatus: 404`                                  |
| Reference SHA-256  | `Get-FileHash -Algorithm SHA256`      | `0`       | PASS   | `6ddd1efdd493a245f2556fa71440d8693f837275fcd4e232de24d527f8e88802` |

---

## 3. Raw Acceptance Tables

### A. Glyph-Mask Contrast (Production Build, `NEXT_PUBLIC_E2E` unset)

- **Badge & Burst Verification:**
  - `.tier .badge` ("Most popular"): computed `rgb(26, 18, 6)` on `rgb(242, 179, 58)` (`--sun`), glyph-mask = `9.96:1` (`PASS`).
  - `.burst` ("up front."): computed `rgb(26, 18, 6)` on `rgb(242, 179, 58)` (`--sun`, `-12deg`), glyph-mask = `8.10:1` (`PASS`).

| View               | Measured Nodes | Before FAIL | After FAIL | Status |
| :----------------- | :------------- | :---------- | :--------- | :----- |
| `1280_story`       | 16             | 2           | 0          | PASS   |
| `1280_app_solo`    | 116            | 1+          | 0          | PASS   |
| `1280_app_squad`   | 100            | 16          | 0          | PASS   |
| `1280_app_combine` | 130            | 29          | 0          | PASS   |
| `390_story`        | 13             | 2           | 0          | PASS   |
| `390_app_solo`     | 26             | -           | 0          | PASS   |
| `390_app_squad`    | 26             | 11          | 0          | PASS   |
| `390_app_combine`  | 28             | 25          | 0          | PASS   |

### B. Structure & Modal Audit (`1280x800`, Production Build)

- `lang="en"`, `title="Concepful · Creative Department-as-a-Service"`, `h1Count=1`, `unnamedMedia=0`, `unnamedControls=0`, `unlabeledInputs=0`, `duplicateIds=0`, `toggleMissingAriaCount=0` (`27/27`).
- Modal: `isModalVisible=true`, initial focus `#co` (`insideDialog=true`), background `#top`/`main`/`#panel`/`#card`/`footer` all `inert=true` & `aria-hidden="true"`, 30 `Tab` presses `leftDialog=false`, `Escape` closes modal and restores focus to opener (`restoredToOpener=true`).

### C. Pixel Protocol (`px_diff_before.json` vs `px_diff_after.json`, Positive Control = `5,893` diff px)

| Key                   | Total Px | Before Diff (In / Out) | After Diff (In / Out) | Noise `[ref, reb]` | Status  |
| :-------------------- | :------- | :--------------------- | :-------------------- | :----------------- | :------ |
| `1280_solo_.top`      | 64,896   | 3 (0 / 3)              | 9,724 (9,721 / 3)     | `[27, 0]`          | PASS    |
| `1280_solo_#panel`    | 281,600  | 88 (50 / 38)           | 4,562 (957 / 3,605)   | `[263, 0]`         | INVALID |
| `1280_solo_#card`     | 105,472  | 8 (0 / 8)              | 7,772 (7,764 / 8)     | `[57, 0]`          | INVALID |
| `1280_squad_.top`     | 64,896   | 3 (0 / 3)              | 10,197 (10,194 / 3)   | `[27, 0]`          | PASS    |
| `1280_squad_#panel`   | 281,600  | 174 (0 / 174)          | 3,921 (194 / 3,727)   | `[125, 39]`        | INVALID |
| `1280_squad_#card`    | 153,344  | 3 (0 / 3)              | 8,645 (8,642 / 3)     | `[169, 0]`         | INVALID |
| `1280_combine_.top`   | 64,896   | 140 (40 / 100)         | 10,109 (10,009 / 100) | `[141, 0]`         | INVALID |
| `1280_combine_#panel` | 281,600  | 80 (0 / 80)            | 4,069 (479 / 3,590)   | `[254, 0]`         | INVALID |
| `1280_combine_#card`  | 153,344  | 58 (20 / 38)           | 7,898 (7,860 / 38)    | `[159, 0]`         | INVALID |
| `390_solo_.top`       | 38,664   | 4 (2 / 2)              | 3,758 (3,756 / 2)     | `[0, 0]`           | PASS    |
| `390_solo_#panel`     | 156,000  | 16 (0 / 16)            | 109 (93 / 16)         | `[0, 0]`           | PASS    |
| `390_squad_.top`      | 38,664   | 9 (0 / 9)              | 4,704 (4,695 / 9)     | `[0, 0]`           | PASS    |
| `390_squad_#panel`    | 156,000  | 41 (0 / 41)            | 134 (93 / 41)         | `[0, 0]`           | PASS    |
| `390_combine_.top`    | 38,664   | 28 (0 / 28)            | 4,520 (4,492 / 28)    | `[0, 0]`           | PASS    |
| `390_combine_#panel`  | 156,000  | 33 (0 / 33)            | 126 (93 / 33)         | `[0, 0]`           | PASS    |

### D. Click & Modal Parity

| Harness              | Steps | Mismatches | Negative Control              | Status |
| :------------------- | :---- | :--------- | :---------------------------- | :----- |
| `click_parity.mjs`   | 38    | 0          | 1 detected (`#pr -> $99,999`) | PASS   |
| `parity_harness.mjs` | 63    | 0          | `mhText` divergence detected  | PASS   |

### E. Evidence Artifacts (`C:\Users\steve\concepful_scratch\lane_a11y-ui\`)

- `audit_baseline.mjs` (26,127 B) `397a3f112ced09e2c3bb06c5a749a00793a7d2e525194a58236eca09f88a6944`
- `audit_after.mjs` (22,601 B) `4e4bc2cb8440aa10346c3062e819ff89a74f54e491de4ffe7e55329c2ba971b2`
- `pixel_compare.mjs` (13,852 B) `912e9f612040142a4df39a172af2dbbab609beb55609066ce42e751668aa7ed8`
- `click_parity.mjs` (9,989 B) `8cd5eaaddcdaddbbc813734602ddffbe21b14f8c157c5c8888abddd7c9da8e10`
- `parity_harness.mjs` (20,677 B) `98f2e8b673faadcca233c3d25fbca30eccc45d43d69d76ab58dcd1041d659ddd`
- `verify_prod_hooks.mjs` (2,884 B) `3ad770c2529cae5f88538e833e84562113d474700fe5d3d80b80fe9701611576`
- `after_audit.json` (224,896 B) `2fe08eb0da03dc155f41d241f9331d9d5bfd4fc902d0b61defca2b2c4cf65e2b`
- `px_diff_before.json` (4,064 B) `ac0088c3e5d8e894d8f361e3e7cd8200201b447e324af1f39096d2069f87b66c`
- `px_diff_after.json` (4,136 B) `777174df20adaa28cb6a537611a295998babf4214e8b70c412eeb9890966914f`
- `click_parity_results.json` (85,703 B) `f74267be9de16a56b2f055fd2a1fcf5bc05b8d4723e1fa1fb046b70461152a91`
- `step3_parity_results.json` (12,765 B) `73b02556974132e08cc976a0a8f77351c441f275118616adc060f9a6e7e25e74`
- `prod_hooks_check.json` (93 B) `ad74e04bceca2a80a8aed5228c2a81295870062e562f6985e7f1c08dba80af05`

---

## 4. Open Issues & Requests to Other Lanes

- None.

---

## 5. What Could Not Be Verified

- Physical screen-reader audio output (NVDA / VoiceOver / JAWS) was not tested; structure, contrast, keyboard focus trap/restore, `inert` background, and `aria-pressed` were verified via Playwright on a production build (`NEXT_PUBLIC_E2E` unset).
- `1280` `#panel`, `#card`, and `1280_combine_.top` pixel rows are `INVALID` under A6 because the reference page's 3-load noise floor exceeded 50 px (`57–263` px).
