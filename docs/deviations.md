# Concepful-3D Intentional Deviations Ledger

This document records every intentional deviation from `reference/Concepful_Mech_Builder.html` in the Next.js rebuild, with exact locations, rationale, and measured effects.

---

## (i) Hero Width (`#intro .sc.hero`) — Commit `059b238`

- **What**: Widened `#intro .sc.hero` on desktop (`> 900px`) from `max-width: 460px` to `max-width: calc(7.24 * var(--hero-h1) + 56px)` (`519.36px` at `1280x800`), while resetting `max-width: none` under `@media (max-width: 900px)`.
- **Where**: `src/styles/hero.css:16-19` (`#intro .sc.hero`), `src/styles/hero.css:108-112` (mobile reset).
- **Why**: `.big` (`Russo One`, `skewX(-8deg)`) overflowed the shared `.sc` `max-width: 460px` at desktop sizes; sizing `.sc.hero` dynamically from `--hero-h1` prevents heading clipping.
- **Measured Effect**:
  - At `1280x800` (`intro` `y=100`): `#intro .sc.hero` width `460px` -> `519.3594px`; framing box `x0: 500 -> 559.3594`, `w: 760 -> 700.6406` (`maxBoxDiff = 59.3594px`); camera `z: 30.9808 -> 33.9444`.
  - Causes `7` rows > 3% in the 184-row story sweep (`1280` `intro` `y=0..300` at `49.0789%–53.1228%` and `classes` `y=400..600` at `63.1747%`), all marked `DEVIATION` (`maxBoxDiff > 1px`). Once `#intro .sc.hero` scrolls out of view (`y >= 700`), framing box and camera parity resume (`<= 1.05%`).

---

## (ii) Accessibility Color Tokens & Contrast Overrides

- **What**: Added WCAG AA (`>= 4.5:1`) color tokens in `src/styles/tokens.css` while preserving original brand tokens (`--red: #ee004e`, `--dim: #72759a`) for large decorative uses, plus a scoped `+1` RGB override on `.toggle em` (`"−10%"`) in `src/styles/configurator.css`:
  - `--red-btn: #eb004d` (from `--red: #ee004e`) for `.fu`, `.navl a.fu`, `.seg button.on`, `.card .hd`, `.mcard .hd`, `.pf i[data-badge="D"]` (`CardSheet.tsx`, `color: #ffffff`)
  - `--red-text: #f34b82` (from `--red: #ee004e`) for `.sh .n`, `.incl span i`, `.slide i`, `.beat b i`
  - `.toggle em` scoped override: `color: #f44c83` (smallest `+1` RGB step above `--red-text: #f34b82` to reach `>= 4.5:1` on `1280_app_combine` backdrop `rgb(32, 35, 63)`)
  - `--dim-text: #8a8dab` (from `--dim: #72759a`) for `.opt em`, `.fine`, `.pips span`
- **Where**: `src/styles/tokens.css:29` (`--dim-text`), `src/styles/tokens.css:40` (`--red-text`), `src/styles/tokens.css:42` (`--red-btn`), `src/styles/configurator.css:755` (`.toggle em`), and consumers listed in `docs/a11y-deviations-ui.md`.
- **Why**: Original tokens failed WCAG 2.1 AA `4.5:1` normal-text contrast on dark glass surfaces (and `#f34b82` measured `4.47:1` on `.toggle em` `"−10%"` in `1280_app_combine` over `rgb(32, 35, 63)` in `integrator-e`'s audit).
- **Measured Effect** (glyph-mask method on production build, `NEXT_PUBLIC_E2E` unset):
  - `--red-btn`: `4.43:1` (FAIL) -> `4.53:1` (PASS); `.pf i[data-badge="D"]`: `4.07:1` (FAIL) -> `4.53:1` (PASS).
  - `--red-text`: `3.48:1–4.18:1` (FAIL) -> `>= 4.52:1` (PASS).
  - `.toggle em` (`#f44c83`): `4.47:1` on `rgb(32, 35, 63)` (FAIL in `integrator-e`) -> `4.56:1` on `rgb(32, 34, 63)` (PASS) and `4.52:1` computed on `rgb(32, 35, 63)` (PASS).
  - `--dim-text`: `3.44:1–4.08:1` (FAIL) -> `>= 4.51:1` (PASS).
  - All 8 views in `audit_after.mjs` (`1280`/`390` × `story`, `solo`, `squad`, `combine`): `0 FAIL`.
  - Pixel impact (`1280`/`390` UI pixel compare, `noise=[ref=0, reb=0]` at 1280): `.top`: `9,724–10,197` diff px (`9,721–10,194` in-box); `#card`: `7,772–8,645` diff px (`7,764–8,642` in-box); `#panel`: `3,909–4,554` diff px (`194–949` in-box + `3,590–3,715` `backdrop-filter` blur halo from `#outro a.fu`).

---

## (iii) Modal Focus Trap, Restore, and Inert Background

- **What**: Added `Tab`/`Shift+Tab` focus wrapping within `#modal [role="dialog"]`, focus restoration to `lastFocusedElementRef.current` on close (`Escape`, `#mx`, backdrop), `inert` + `aria-hidden="true"` on sibling `document.body` landmarks while open, and focus move to `button#mx` when `#m-done` is shown.
- **Where**: `src/components/modal/LeadModal.tsx:41-126`.
- **Why**: WCAG 2.1.2 / 2.4.3 modal focus containment and return; reference allowed `Tab` to escape the dialog and dropped focus to `body` on close/submit.
- **Measured Effect**: Verified on production build via `audit_after.mjs`: `insideDialog: true`, `leftDialog: false` across 30 `Tab` presses, all 5 background landmarks (`#top`, `main`, `#panel`, `#card`, `footer`) `inert: true` and `aria-hidden: "true"`, and `restoredToOpener: true` on `Escape`.

---

## (iv) Reduced-Motion Policy (`prefers-reduced-motion: reduce`)

- **What**: Enforces zero continuous per-frame motion under `prefers-reduced-motion: reduce` across all 3D stages (`appStage`, `EncStage`, `raidStage`), `uUnits` (`uStack`), `orbitController`, `BackgroundManager`, `overlay/envb`, `overlay/hud`, `overlay/patch`, `overlay/callouts`, and `createEngine` (stops `rAF` after initial frame, disables `formT` punch and `fadeT`), with live OS `matchMedia` `"change"` subscription.
- **Where**: `src/engine/overlay/motionPreference.ts:1-60` and 15 consumer sites inventoried in `docs/a11y-deviations-motion.md:33-50`.
- **Why**: Reference left several continuous per-frame animations and camera sways unguarded under `prefers-reduced-motion: reduce`.
- **Measured Effect**: Production reduced-motion check (`integrator-e` Step 4): `14/14` rows `PASS` with `0px` frame-to-frame drift (`maxNoise=0px`). Under `reducedMotion: "no-preference"`, all 3D stages and transitions match the reference.

---

## (v) Site URL / Robots / Sitemap Behaviour

- **What**: Canonical URL (`metadataBase`, `alternates.canonical`), `/robots.txt`, and `/sitemap.xml` are driven by `NEXT_PUBLIC_SITE_URL` (`Allow: /` + `Sitemap` + sitemap entry when set; `Disallow: /` and empty sitemap when unset).
- **Where**: `src/app/layout.tsx:42-60`, `src/app/robots.ts:3-23`, `src/app/sitemap.ts:3-18` (documented in `docs/deploy.md:38`).
- **Why**: Reference is a standalone HTML file with no robots/sitemap or canonical metadata; gating indexing on `NEXT_PUBLIC_SITE_URL` prevents accidental indexing of staging/preview hosts.
- **Measured Effect**: Production build emits static `/robots.txt` (`Disallow: /` when `NEXT_PUBLIC_SITE_URL` is unset) and `/sitemap.xml` (`[]` when unset).

---

## (vi) Single `<h1>` Heading Structure

- **What**: Changed the configurator panel heading (`<h2 id="lo-h">`) and card title (`<h2 className="title">`) from `<h1>` to `<h2>` so the document has a single `<h1>` (the hero display heading), and added `aria-label="Mech configurator"` to `aside#panel`.
- **Where**: `src/components/configurator/ConfiguratorShell.tsx:64,82,125` (commit `19689da`).
- **Why**: Reference had multiple `<h1>` elements; WCAG / landmark best practice prefers a single top-level `<h1>` and a named `<aside>` landmark.
- **Measured Effect**: Production structure audit (`audit_after.mjs` at `1280`): `h1Count: 1`, `headingsCount: 14`, `aside#panel` `ariaLabel: "Mech configurator"`.

---

## (vii) Computed CSS Diff Audit (`1280` & `390`, Production Build)

Computed styles of all matched DOM elements (`416` selectors at `1280` and `390` across `story_y0` and `app_combine`, excluding `#gl`, `#cv`, `#patch`, `#patch2` and layout-derived `width`/`height`/`inline-size`/`block-size`/`perspective-origin`/`transform-origin`) were diffed between `reference/Concepful_Mech_Builder.html` and the production build (`NEXT_PUBLIC_E2E` unset).

- **Explained by (i)–(vi) & build stack**:
  - `(i)` `#intro .sc.hero` `max-width` (`460px` vs `519.36px` at `1280`).
  - `(ii)` Accessibility color tokens (`--red-btn`, `--red-text`, `--dim-text`, `.toggle em` `#f44c83`, and inherited `row-rule-color` / `text-emphasis-color` / `column-rule-color`).
  - `(vi)` `h1` -> `h2` in `ConfiguratorShell.tsx`.
  - Tailwind CSS v4 Preflight (`border-*-style: solid`, `tab-size: 4`, `text-size-adjust: 100%`, `appearance: button`, `vertical-align: middle` on `svg`/`img`, `background-position: 0px 0px`, `option` `padding: 0px`).
  - `next/font` fallback family names in `--display` / `--body` (`"Russo One Fallback"`, `"Inter Fallback"`) and CSS minification serialization of `--*` custom properties.
- **UNEXPLAINED** (remaining differences at `1280` and `390`):
  - `div#tiers > button[data-tier="squad"]` and `button[data-tier="combine"]` (`grid-template-columns`): `221.531px 102.469px` (ref) vs `221.516px 102.484px` (reb) at `1280`; `215.531px 102.469px` (ref) vs `215.516px 102.484px` (reb) at `390` (`0.015px` subpixel rounding).
  - `div#buffs > button[data-buff="3d"|"fab"|"hw"|"flow"|"cmd"|"intel"|"rush"]` (`grid-template-columns`): `16px 238px 66px` / `16px 231.391px 72.6094px` (ref) vs `16px 237.984px 66.0156px` / `16px 231.375px 72.625px` (reb) at `1280`; `16px 232px 66px` / `16px 225.391px 72.6094px` (ref) vs `16px 231.984px 66.0156px` / `16px 225.375px 72.625px` (reb) at `390` (`0.0156px` subpixel rounding).
