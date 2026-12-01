None worse vs `story-bisect` / `integrator-e`; vs `4e9fff5` (pre-a11y), `1280_combine_#panel` `diffPx` increased from `80` to `4069` (`+3989` px, `479` in-box + `3590` `#outro a.fu` backdrop blur from `a11y-ui` color tokens, unchanged from `a11y-ui`'s `4069`).

# Lane `polish-1` Report

## 1. Commits on `lane/polish-1`

- Base: `origin/main` (`426f0f7 merge story-bisect`).
- Lane commit: `polish-1` fixes (`.toggle em` contrast override in `src/styles/configurator.css`, `docs/deviations.md`, `docs/lanes/polish-1-requests.md`, `docs/lanes/polish-1-report.md`).

## 2. Files Changed

- `src/styles/configurator.css` (scoped `color: #f44c83;` on `.toggle em` at line 755)
- `docs/deviations.md` (new: intentional deviations ledger `(i)`–`(vii)`)
- `docs/lanes/polish-1-requests.md` (new: exact ledger entry for `docs/a11y-deviations-ui.md`)
- `docs/lanes/polish-1-report.md` (new: this report)

## 3. Gate Exit Codes

| Check                                           | Exit Code | Result                                                                 |
| ----------------------------------------------- | --------: | ---------------------------------------------------------------------- |
| `pnpm lint`                                     |         0 | PASS                                                                   |
| `pnpm typecheck`                                |         0 | PASS                                                                   |
| `pnpm format:check`                             |         0 | PASS                                                                   |
| `pnpm test`                                     |         0 | PASS (30 files, 4180 tests)                                            |
| `pnpm build` (`NEXT_PUBLIC_E2E` unset)          |         0 | PASS (first build exit 0)                                              |
| `node scripts/check-compiled-css.mjs`           |         0 | PASS (5 `-webkit-backdrop-filter` / 5 `backdrop-filter`, 0 unprefixed) |
| Prod runtime hook check (`window.__CONCEPFUL*`) |         0 | PASS (`[]`, 0 hooks on `window`; `#bill em` `rgb(244, 76, 131)`)       |
| Reference sha256                                |         0 | `6ddd1efdd493a245f2556fa71440d8693f837275fcd4e232de24d527f8e88802`     |

## 4. Acceptance Tables

### Item 1: Contrast Audit (`audit_after.mjs`, Production Build)

Source: `C:\Users\steve\concepful_scratch\lane_polish-1\after_audit.json` (`224887` B, sha256 `b1d8d947157968aa92008a59db80bb9238da85e3cdb6d1a08e1d5f29b02e0831`), script `audit_after.mjs` (`22603` B, sha256 `cd1d46e43d229f4cc347d1e34cace3ed0d7fa5a5d2d1fdfcfc9d5c0125780c43`).

| View               | Measured | Failures | `.toggle em` `"−10%"` Ratio | Status |
| ------------------ | -------: | -------: | --------------------------: | ------ |
| `1280_story`       |       16 |        0 |                         n/a | PASS   |
| `1280_app_solo`    |      116 |        0 |                         n/a | PASS   |
| `1280_app_squad`   |      100 |        0 |  `4.56:1` (`rgb(32,34,63)`) | PASS   |
| `1280_app_combine` |      130 |        0 |  `4.56:1` (`rgb(32,34,63)`) | PASS   |
| `390_story`        |       13 |        0 |                         n/a | PASS   |
| `390_app_solo`     |       26 |        0 |                         n/a | PASS   |
| `390_app_squad`    |       26 |        0 |                         n/a | PASS   |
| `390_app_combine`  |       28 |        0 |                         n/a | PASS   |

### Item 2: `1280 combine #panel` Pixel Noise (5-Load Investigation & `pixel_compare.mjs`)

- Unfrozen 5-load investigation (`noise_investigation.json`, `3986` B, sha256 `ea86c355fef6c198e0f1068304188bdcb0b98da5ac84c314b609d3555984ede6`): `refNoise=0` px, `rebNoise=52` px on `button.tier.on` ("Full Force", bbox `x=19, y=285, w=362, h=95`, 4 rounded corners; `noise_crop_reb.png` `15009` B sha256 `417e98643ce0df0c8d2541ca0b8af477145c3995024315fd84ffc09b64f3d039`, `noise_diff_reb.png` `1678` B sha256 `75a40bc8a3e326012c260c43a31fee8e2bfe85ed0f06581f1deff71f9e551f9d`) due to `transition: border-color 0.15s` in `src/styles/configurator.css:360`.
- Frozen harness (`*, *::before, *::after { animation: none !important; transition: none !important; }` + `500ms` settle):
  - 5-load check (`noise_investigation_frozen.json`, `1658` B, sha256 `73965ca69dbab7098cc4e355e4e195be3e7ec7331e76d01a5f619f25448a4f8d`): `refNoise=0` px, `rebNoise=0` px.
  - `pixel_compare.mjs` (`px_diff_after.json`, `4118` B, sha256 `661e5035438481988e84c258ea5ea8b722a1e5db2c8a06fc8080ee4e27047597`):

| Build / Stage          | `diffPx` | `inBox` | `outBox` | `refNoise` | `rebNoise` | Status  |
| ---------------------- | -------: | ------: | -------: | ---------: | ---------: | ------- |
| Before (`4e9fff5`)     |       80 |       0 |       80 |        254 |         52 | INVALID |
| After (`polish-1` now) |     4069 |     479 |     3590 |          0 |          0 | PASS    |

### Item 3: 184-Row Story Sweep (`part4_13_sweep.mjs`, E2E Build)

Source: `sweep_summary_polish1.json` (`4374` B, sha256 `0a98d5034c33cd00c002dd37c46c2e0095a6809223ab59b4537fe1720ee6ed46`), `truth_sweep_polish1.csv` (`38332` B, sha256 `371e179be1299a785a9296d211b96aed3ed6ea689dc8fbf962f9283f1986bed8`), script `part4_13_sweep.mjs` (`13448` B, sha256 `eda148f94b2b3503d9594927d9b882d165b5666cd939fba94c8ff91c45823598`).

- Summary: `count=184`, `min=0.0005%`, `median=0.4535%`, `max=63.1747%`, `over3Count=7`, `failCount=0`, `deviationCount=7`, `refNoisePx=0`, `rebNoisePx=0`, `status=PASS`.
- All 7 rows > 3% (`1280`, `y=0..600`, `intro`/`classes`): `maxBoxDiff=59.3594px` (`refBox={x0:500, x1:1260, y0:69.5, y1:780, w:760, h:710.5}`, `rebBox={x0:559.359375, x1:1260, y0:69.5, y1:780, w:700.640625, h:710.5}`), `rowStatus=DEVIATION`. All 16 `outro` rows are `PASS` (`<= 3%`).

### Item 4: Deviations Ledger & Computed CSS Diff

- Created `docs/deviations.md` covering `(i)`–`(vii)`.
- Computed CSS diff (`computed_css_diff_summary.json`, `86881` B, sha256 `5eadfffc172bd2e5bf99c19527eb6c32709ee9cfffedcf96459421dc218d10d6`): `416` matched selectors at `1280` and `390`; remaining `UNEXPLAINED` differences are `9` selectors in `app_combine` (`2` in `story_y0`) with `0.015px–0.0156px` `grid-template-columns` subpixel rounding.

## 5. Open Issues, Requests & What Could Not Be Verified

- **Requests**: See `docs/lanes/polish-1-requests.md` for the `docs/a11y-deviations-ui.md` ledger entry (`polish-1` does not own `docs/a11y-deviations-ui.md`).
- **What could not be verified**: The 184-row story sweep (`part4_13_sweep.mjs`) requires `NEXT_PUBLIC_E2E=1` (`__CONCEPFUL_ENGINE__` hooks) and is therefore **E2E only**; `outro` pixel-level 3D parity on a production build without `__CONCEPFUL_ENGINE__` was not separately re-swept.
