First commit with rows > 3%: `4d2baa9` (max `6.3122%`, 16 `outro` rows); hero commit `059b238` alone adds 7 `intro`/`classes` rows (max `63.1747%`); combined `da9bd00` has 23 rows > 3% (max `63.1883%`).

# Lane `story-bisect` Report

## 1. Commit List (`ee37225..fd8a9cc`)

| Order | Commit    | Subject                                                                                        |
| ----- | --------- | ---------------------------------------------------------------------------------------------- |
| 1     | `c924383` | `feat(wiring): wire formUp, tier/party/submit toasts, and HUD formT burst`                     |
| 2     | `8abf97e` | `feat(prod2): remove invented site URL, measure a11y audit, and verify dual-h1 neutrality`     |
| 3     | `d35782d` | `feat(wiring): add stage entry animations, drawBoss HUD, and prod verification`                |
| 4     | `80bb53c` | `docs(wiring): add Follow-Up 2 production and entry animation results`                         |
| 5     | `d3c3312` | `Merge remote-tracking branch 'origin/lane/wiring' into lane/integration-d`                    |
| 6     | `19689da` | `fix(a11y): single h1`                                                                         |
| 7     | `9c336b0` | `chore(shell): remove unused GuildModal.tsx`                                                   |
| 8     | `4e9fff5` | `docs(lanes): add integrator-d report`                                                         |
| 9     | `d303938` | `fix(engine-hooks): remove category (b) E2E reseed branches and verify prod/E2E parity`        |
| 10    | `c2acddf` | `fix(a11y-ui): accessible color tokens, aria-pressed, and modal focus management`              |
| 11    | `f14c851` | `feat(a11y-motion): enforce reduced-motion guards and live OS subscription`                    |
| 12    | `08e1913` | `Merge remote-tracking branch 'origin/lane/engine-hooks' into lane/integration-e`              |
| 13    | `b2499bc` | `Merge remote-tracking branch 'origin/lane/a11y-motion' into lane/integration-e`               |
| 14    | `d0f1eed` | `Merge remote-tracking branch 'origin/lane/a11y-ui' into lane/integration-e`                   |
| 15    | `e81c458` | `fix(engine-hooks): apply engine-hooks-requests (remove E2E branches, inline NEXT_PUBLIC_E2E)` |
| 16    | `c0b21a3` | `test(core): apply a11y-motion-requests (assert reduced-motion dx policy)`                     |
| 17    | `4d2baa9` | `docs(lanes): add integrator-e report`                                                         |
| 18    | `059b238` | `feat: add styles for hero section and telemetry HUD`                                          |
| 19    | `da9bd00` | `merge integration-e`                                                                          |
| 20    | `df16c56` | `fix(story-callouts): match reference stage unit group, f-fade, rise, and matrix update`       |
| 21    | `e978342` | `docs(story-callouts): add follow-up 1 verification results`                                   |
| 22    | `fd8a9cc` | `merge story-callouts`                                                                         |

## 2. 184-Row Story Bisect Table (`reducedMotion: "reduce"`, E2E build)

| Target                 | Count | Min (%) | Median (%) | Max (%) | Rows > 3% | Scenes > 3%                 | Ref Noise (px) | Reb Noise (px) | Status |
| ---------------------- | ----- | ------- | ---------- | ------- | --------- | --------------------------- | -------------- | -------------- | ------ |
| `4e9fff5`              | 184   | 0.0005  | 0.4487     | 1.0513  | 0         | none                        | 0              | 0              | PASS   |
| `d303938`              | 184   | 0.0005  | 0.4487     | 1.0513  | 0         | none                        | 0              | 0              | PASS   |
| `f14c851`              | 184   | 0.0005  | 0.4487     | 1.0513  | 0         | none                        | 0              | 0              | PASS   |
| `c2acddf`              | 184   | 0.0005  | 0.4487     | 1.0513  | 0         | none                        | 0              | 0              | PASS   |
| `4d2baa9`              | 184   | 0.0215  | 0.4763     | 6.3122  | 16        | `outro`                     | 0              | 0              | FAIL   |
| `059b238` on `4e9fff5` | 184   | 0.0005  | 0.4535     | 63.1747 | 7         | `intro`, `classes`          | 0              | 0              | FAIL   |
| `da9bd00`              | 184   | 0.0215  | 0.4808     | 63.1883 | 23        | `outro`, `intro`, `classes` | 0              | 0              | FAIL   |

## 3. Diagnostics & Root Causes

### Cause 1 (`4d2baa9` via `e81c458`): `outro` 16 rows > 3% (max `6.3122%` at `390, y=8600`)

- `e81c458` removed the `NEXT_PUBLIC_E2E === "1"` `win.__reseed(1337)` call before `builder(ctx)` in `src/engine/stages/StageManager.ts`.
- The sweep script wraps `STB[k]` on the reference page to call `window.__reseed(1337)` before each stage builds. Without the matching reseed in `StageManager.ts`, `outro` receives a different `Math.random()` sequence, producing `45198` diff px (`4.4139%`) across all 8 `1280` `outro` rows and up to `19694` diff px (`6.3122%`) across all 8 `390` `outro` rows.

### Cause 2 (`059b238`): `intro` & `classes` 7 rows > 3% (max `63.1747%` alone, `63.1883%` on `da9bd00`)

- `059b238` changed `#intro .sc.hero` in `src/styles/hero.css` from `max-width: 460px;` to `max-width: calc(7.24 * var(--hero-h1) + 56px);`.
- At `1280x800` (`intro` `y=100`):
  - **Reference**: `box = { x0: 500, x1: 1260, y0: 69.5, y1: 780, w: 760, h: 710.5, cx: 880, cy: 424.75 }`, `camPos = [-1.4211, 10.1760, 30.9808]`.
  - **Rebuild (`4d2baa9`)**: `heroRect.width = 460`, `box.x0 = 500`, `camPos = [-1.4211, 10.1760, 30.9808]`.
  - **Rebuild (`da9bd00`)**: `heroRect.width = 519.3594`, `box = { x0: 559.3594, x1: 1260, y0: 69.5, y1: 780, w: 700.6406, h: 710.5, cx: 909.6797, cy: 424.75 }`, `camPos = [-1.5415, 10.9873, 33.9444]`, `childrenCount = 9`, `background = Texture(4x256)`, `fog = null`.
- At `1280x800` (`classes` `y=400`):
  - **Reference**: `box.x0 = 500`, `camPos = [-4.9358, 6.6565, 20.2567]`.
  - **Rebuild (`da9bd00`)**: `box.x0 = 559.3594`, `camPos = [-4.5068, 7.0340, 21.9729]`, `childrenCount = 10`, `background = Texture(4x256)`, `fog = null`, `diff = 647048 / 1024000 (63.1883%)`.
- Once `#intro .sc.hero` scrolls out of the viewport (`1280, y=1000`, `classes`), `diffPct` drops back to `0.2002%`.

### Crops (`C:\Users\steve\concepful_scratch\lane_story-bisect\crops\`)

- `da9bd00_intro_1280_y100_ref.png`: 466222 B, sha256 `6533227905392d3cb720ca608653f9e8b3dbfa6c1672f704851532c2d4271ba3`
- `da9bd00_intro_1280_y100_reb.png`: 462842 B, sha256 `a16440b21e8ef1184d5744d0853612f60d07d1af491286a05cceb4c6785074bd`
- `da9bd00_intro_1280_y100_diff.png`: 82944 B, sha256 `b68a040029324ec96f60a3eba000626da77e538b5162473eeea5f42bec22b250`

## 4. Reference Self-Diff Method Check (`1280`, `y=0..600`, `reducedMotion: "reduce"`)

| Viewport | ScrollY | Scene     | p      | Diff Px | Diff (%) | Status |
| -------- | ------- | --------- | ------ | ------- | -------- | ------ |
| 1280     | 0       | `intro`   | 0.6250 | 0       | 0        | PASS   |
| 1280     | 100     | `intro`   | 0.7813 | 0       | 0        | PASS   |
| 1280     | 200     | `intro`   | 0.9375 | 0       | 0        | PASS   |
| 1280     | 300     | `intro`   | 1.0000 | 0       | 0        | PASS   |
| 1280     | 400     | `classes` | 0.0000 | 0       | 0        | PASS   |
| 1280     | 500     | `classes` | 0.0568 | 0       | 0        | PASS   |
| 1280     | 600     | `classes` | 0.1136 | 0       | 0        | PASS   |

The sweep harness is deterministic (`0` px self-diff on all 7 rows).

## 5. Production Check & Gate

- **Production build** (`NEXT_PUBLIC_E2E` unset): `pnpm build` exited `0`; `window.__CONCEPFUL*` keys = `[]`; `#intro .sc.hero` rect = `{ left: 16, right: 535.359375, width: 519.359375, height: 520.125 }` (confirming the hero framing shift occurs in production as well).
- **Gate**:
  - `pnpm lint`: exit `0`
  - `pnpm typecheck`: exit `0`
  - `pnpm format:check`: exit `0`
  - `pnpm test`: exit `0` (30 files, 4180 tests)
  - `pnpm build` (prod): exit `0`
  - `node scripts/check-compiled-css.mjs`: exit `0`
  - `reference/Concepful_Mech_Builder.html` sha256: `6ddd1efdd493a245f2556fa71440d8693f837275fcd4e232de24d527f8e88802`

## 6. Files Changed, Open Issues, Requests

- **Files changed**: `docs/lanes/story-bisect-report.md`, `docs/lanes/story-bisect-requests.md` (`src/**` untouched).
- **Requests to other lanes**: see `docs/lanes/story-bisect-requests.md` (exact diffs for `src/engine/stages/StageManager.ts` and `src/styles/hero.css`).
- **What could not be verified**: `app` stage rows (`y=9200..9600`) were excluded from the 184-row story filter and not individually bisected.
