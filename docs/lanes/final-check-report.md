FAIL: raid_verify_followup4 1280/390 regional/national/global scene rows (e.g. cumul_3_national 38.3727% vs 0.8609% in raid-report.md, with non-zero camera posDelta), motion-parity-energy solo mean 2.1885 (exceeds 3-run extendedHi 2.1329 vs PASS in motion-parity-report.md), WebKit modal focus/Escape (focusedId="", escapeClosed=false, focusRestored=false), pnpm audit (8 devDependency vulnerabilities: 5 moderate, 3 critical); WORSE THAN BEFORE: raid_verify_followup4 cumul_0_local 1280 (14319 px / 1.3983% vs 482 px / 0.0471%) and cumul_3_national 1280 (392936 px / 38.3727% vs 8816 px / 0.8609%), overlay #patch solo_idx286 (1000 / 17424 = 5.7392% vs 11 / 17424 = 0.0631%).

# Lane `final-check` Report

- **Branch**: `lane/final-check` (based on `9235ed8 merge perf`)
- **Port**: `3135`
- **Reference SHA-256**: `6ddd1efdd493a245f2556fa71440d8693f837275fcd4e232de24d527f8e88802`

## 1. Commits & Files Changed

- `tests/final-gen-status.mjs` — Generates status markdown (`docs/lanes/final-check-status.md` by default, or `--out <path>`) from lane reports and measured result files; discovers `docs/deviations.md`, `docs/a11y-deviations-ui.md`, and `docs/a11y-deviations-motion.md`.
- `docs/lanes/final-check-status.md` — Generated status output from `tests/final-gen-status.mjs`.
- `docs/lanes/final-check-requests.md` — Notes for integrator.
- `docs/lanes/final-check-report.md` — This report.

## 2. Source State (`source_state.txt`, `requests_deps_secrets.txt`)

- **Commits**: `183` total (`docs: 31`, `engine: 21`, `merge:remote-tracking: 19`, `lanes: 12`, `overlay: 11`, `shell: 7`, `configurator: 6`, `chore: 6`, `story: 6`, `enc: 5`, `raid: 4`, `combine: 4`, `modal: 4`, `hero: 4`, `fonts: 3`, `core: 3`, `wiring: 3`, `story-callouts: 2`, `feat: 2`, `engine-hooks: 2`, `domain: 2`, `styles: 2`, `tokens: 2`, `merge:perf: 1`, `merge:motion-parity: 1`, `merge:polish-1: 1`, `polish-1: 1`, `merge:story-bisect: 1`, `merge:story-callouts: 1`, `merge:integration-e: 1`, `a11y-motion: 1`, `a11y-ui: 1`, `a11y: 1`, `prod2: 1`, `integration-b: 1`, `integration: 1`, `merge:lane: 1`, `p0: 1`, `prod: 1`, `deps: 1`, `merge:pull: 1`, `scene: 1`, `base: 1`, `test: 1`, `content: 1`).
- **Repo size (excl. `.git`, `node_modules`, `.next`)**: `301` files, `16,169,508` B (`15.42 MB`); `src`: `144`, `tests`: `43`, `docs`: `56`, `scripts`: `2`.
- **TODO/FIXME/HACK in `src`**: 12 `TODO(phase6)` comments in `src/engine/layout.ts:63-91`.
- **`console.log` / `debugger` in `src`**: 0 hits.
- **`NEXT_PUBLIC_E2E` in `src`**: 7 hits across `SceneHost.tsx`, `raidStage.ts`, `slots/enc.ts`, `slots/overlay.ts`, `slots/raid.ts` (all read-only/bench hooks); `0` hook hits in `.next/static` when `NEXT_PUBLIC_E2E` is unset.
- **Leftover `*-requests.md`**: 13 files; `NOT_APPLIED` items are `combine-requests.md` #3, `core-requests.md`, `overlay-requests.md` #2/#5, `story-bisect-requests.md` #1.
- **Unused dependencies in `src`**: `dependencies` (`next`, `react`, `react-dom`, `three`) all imported in `src`; `devDependencies` not imported in `src` (only `tailwindcss` imported in `src/app/globals.css`).
- **Secrets grep**: 0 hits.

## 3. Fresh Setup Test & Quality Gates

- **Fresh setup (`fresh_setup.txt`)**: Cloned to temp dir, `pnpm install --frozen-lockfile` (exit 0), `pnpm build` (exit 0), `pnpm start -p 3135` (`HTTP 200`, `length=36370`). Note: `README.md:9` says `Next.js 16.4.3` vs `package.json` `16.4.6`.
- **3x `pnpm build` (`build_and_audit.txt`)**: All 3 runs exited `0`.
- **Quality gates (`gates.txt`, `build_and_audit.txt`)**:
  - `pnpm lint`: `0`
  - `pnpm typecheck`: `0`
  - `pnpm format:check`: `0`
  - `pnpm test`: `0` (`30` files, `4180` tests passed)
  - `node scripts/check-compiled-css.mjs`: `0` (`5` `-webkit-backdrop-filter` / `5` `backdrop-filter`, `0` unprefixed)
  - Reference SHA-256: `6DDD1EFDD493A245F2556FA71440D8693F837275FCD4E232DE24D527F8E88802`
  - `git ls-files --eol`: no CRLF
  - `pnpm audit`: exit `1`, `8` vulnerabilities (`5` moderate, `3` critical — all in devDependencies `tinypool`, `cross-spawn`, `vitest`, `@vitest/mocker`, `minimatch`).

## 4. Production Behaviour (A9), Multi-Browser Smoke, Security & Privacy

Source: `C:\Users\steve\concepful_scratch\lane_final-check\prod_and_security.json` (`7022` B, sha256 `26325b76a6316ce68e26847ca2080547a8f562fea99f9828dbbca81e46350723`).

- **A9 Real-Click Parity (`1280x800` and `390x844`)**: `57/57 PASS` at `1280x800` (`solo 9/9`, `squad 30/30`, `combine 18/18`) and `57/57 PASS` at `390x844` (`solo 9/9`, `squad 30/30`, `combine 18/18`), compared against `tests/fixtures/reference-states.json` (43 matching fixture rows) and the live reference page (all 57 states).
- **Modal (Production)**:
  - `1280x800`: open delay `1718 ms`, focused `#co`, `Escape` closed, focus restored, submit showed `"Welcome to the server, Acme Corp"`, `0` network requests.
  - `390x844`: open delay `2116 ms`, focused `#co`, `Escape` closed, focus restored, submit showed `"Welcome to the server, Acme Corp"`, `0` network requests.
- **3-Browser Smoke (`1280x800`)**:
  - `chromium`: clicks `PASS`, modal open `1964 ms`, focused `#co`, `Escape` closed, focus restored, `0` submit requests.
  - `firefox`: clicks `PASS`, modal open `1933 ms`, focused `#co`, `Escape` closed, focus restored, `0` submit requests.
  - `webkit`: clicks `PASS`, modal open `1971 ms`, `focusedIdOnOpen=""` (`FAIL`), `escapeClosed=false` (`FAIL`), `focusRestored=false` (`FAIL`), submit showed welcome text with `0` network requests.
- **Security & Privacy**:
  - Page load requests: `15` total, `0` third-party requests (all same-origin `http://127.0.0.1:3135/`, including 3 self-hosted `.woff2` fonts).
  - Production `window` hooks: `[]` (`0` hooks).
  - `robots.txt` (with `NEXT_PUBLIC_SITE_URL` unset): `HTTP 200`, `User-Agent: *` / `Disallow: /`.
  - Response headers (`next start`): `cache-control: s-maxage=31536000`, `content-encoding: gzip`, `content-type: text/html; charset=utf-8`, `x-nextjs-cache: HIT`, `x-nextjs-prerender: 1, 1`, `x-nextjs-stale-time: 300`, `x-powered-by: Next.js`.

## 5. Visual Parity Summary

Generated in [final-check-status.md](file:///D:/Projects/Pete/lanes/final-check/docs/lanes/final-check-status.md) by [final-gen-status.mjs](file:///D:/Projects/Pete/lanes/final-check/tests/final-gen-status.mjs) (deviation ledgers found: `docs/deviations.md`, `docs/a11y-deviations-ui.md`, `docs/a11y-deviations-motion.md`).

## what could not be verified

- Root `docs/STATUS.md` was not written directly in `docs/` due to lane file-ownership restrictions (`docs/lanes/final-check-*` and `tests/final-*` only); `docs/lanes/final-check-status.md` holds the generated output and `node tests/final-gen-status.mjs --out docs/STATUS.md` targets `docs/STATUS.md`.
- Real-device mobile Safari / hardware GPU WebGL rendering (all browser checks ran headless via Playwright on Windows).
