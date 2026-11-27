Worse than previous (`integrator-d-report.md`) in Production vs Reference (`step4_results.json`): `1280 solo #patch` `12.5517%` (`FAIL`, vs `6.841%`), `1280 solo #cv` `0.0022%` (`PASS`, vs `0.001%`), `1280 squad #patch` `10.1125%` (`FAIL`, vs `0.373%`), `1280 squad #cv` `0.0022%` (`PASS`, vs `0.001%`), `1280 combine #gl` `5.7066%` (`FAIL`, vs `2.261%`), `1280 combine #cv` `0.0022%` (`PASS`, vs `0.001%`), `1280 combine #patch` `0.0459%` (`PASS`, vs `0.029%`), `390 squad #gl` `33.5503%` (`FAIL`, vs `15.096%`), `390 combine #gl` `4.3702%` (`FAIL`, vs `1.931%`). Production vs E2E A/B: none worse (`18/18` `0 px` `PASS`, vs `9` `FAIL` in `integrator-d-report.md`).

# Lane `engine-hooks` Report

## 1. Commits & Files Changed

- **Branch**: `lane/engine-hooks` (port `3128`)
- **Base**: `4e9fff5` (`docs(lanes): add integrator-d report`, containing `integration-d`)
- **Files changed**:
  - `src/engine/camera/orbitController.ts`: removed category (b) `NEXT_PUBLIC_E2E === "1"` `window.__reseed(1337)` branch in `autoPick()`.
  - `src/engine/stages/slots/enc.ts`: removed category (b) `NEXT_PUBLIC_E2E === "1"` `window.__reseed(1337)` branch before `createEncStage(ctx)`.
  - `tests/hooks-e2e-gate.test.ts`: added unit test asserting owned files have no `__reseed` / `NEXT_PUBLIC_E2E` behaviour branches and all `window.__CONCEPFUL*` / `__RAID_BENCH__` hooks are gated on `NEXT_PUBLIC_E2E === "1"`.
  - `docs/lanes/engine-hooks-requests.md`: requests for unowned files (`StageManager.ts`, `raidStage.ts`, `next.config.ts`).
  - `docs/lanes/engine-hooks-report.md`: this report.

## 2. Step 1 & Step 2: `NEXT_PUBLIC_E2E` Inventory & Production Bundle Grep

Every `process.env.NEXT_PUBLIC_E2E` use in `src/` at base `4e9fff5`:

| File & Line                                    | Ownership | Category                                                                                                                             | Action                                          |
| :--------------------------------------------- | :-------- | :----------------------------------------------------------------------------------------------------------------------------------- | :---------------------------------------------- |
| `src/components/scene/SceneHost.tsx:33,199`    | Owned     | (a) Read/bench/lifecycle hooks (`__CONCEPFUL_ENGINE__`, `__CONCEPFUL_CREATE__`, `__CONCEPFUL_STRICT_CYCLE__`, `__CONCEPFUL_BENCH__`) | Kept, gated on `NEXT_PUBLIC_E2E === "1"`        |
| `src/engine/camera/orbitController.ts:139-144` | Owned     | (b) State evolution (`window.__reseed(1337)` before `auto.ty`/`auto.tp`)                                                             | **Removed**                                     |
| `src/engine/stages/StageManager.ts:47-52`      | Unowned   | (b) State evolution (`window.__reseed(1337)` before `builder(ctx)`)                                                                  | Requested removal in `engine-hooks-requests.md` |
| `src/engine/stages/raid/raidStage.ts:423`      | Unowned   | (b) Render branch (`__RAID_HIDE_ACTORS__` hides `ship.g`/`esc[i].g`)                                                                 | Requested removal in `engine-hooks-requests.md` |
| `src/engine/stages/raid/raidStage.ts:629`      | Unowned   | (a) Bench hook (`__RAID_BENCH_LAST__` inside `renderRaidModelBench`)                                                                 | Kept                                            |
| `src/engine/stages/slots/enc.ts:61-69`         | Owned     | (b) State evolution (`window.__reseed(1337)` before `createEncStage(ctx)`)                                                           | **Removed**                                     |
| `src/engine/stages/slots/enc.ts:102`           | Owned     | (a) Bench hook (`__CONCEPFUL_ENC_BENCH__`)                                                                                           | Kept, gated on `NEXT_PUBLIC_E2E === "1"`        |
| `src/engine/stages/slots/overlay.ts:162`       | Owned     | (a) Read hook (`__CONCEPFUL_OVERLAY__`)                                                                                              | Kept, gated on `NEXT_PUBLIC_E2E === "1"`        |
| `src/engine/stages/slots/raid.ts:21`           | Owned     | (a) Bench hook (`__RAID_BENCH__`)                                                                                                    | Kept, gated on `NEXT_PUBLIC_E2E === "1"`        |

- **Production runtime hook check (`check_hooks.mjs`)**: `PROD_HOOKS: []` (exit `0`).
- **Production bundle grep (`.next/static`)**:
  - With `NEXT_PUBLIC_E2E="0"`: `WITH_ENV_0_HOOK_HITS=0` (all hook names dead-code-eliminated).
  - With `NEXT_PUBLIC_E2E` unset: `PROD_BUNDLE_HOOK_HITS=1` (`3wfd2ucluucyc.js:1`) because Turbopack does not inline `process.env.NEXT_PUBLIC_E2E` when unset; `next.config.ts` `env: { NEXT_PUBLIC_E2E: process.env.NEXT_PUBLIC_E2E ?? "" }` requested in `docs/lanes/engine-hooks-requests.md`.

## 3. Step 3: Seeded `Math.random` Harness & `randCalls` Comparison

- Script: `C:\Users\steve\concepful_scratch\lane_engine-hooks\diag_rand.mjs` (`6091` bytes, SHA256 `67BEAC1EFDCA73C61C9F59F44935B7532C7E773A70EECAF83A7989769275D400`)
- Results: `C:\Users\steve\concepful_scratch\lane_engine-hooks\diag_rand.json` (`88846` bytes, SHA256 `281105556255688447CB561D109FBA8DA524B64C70B6D8DAD0B7D94940DACD50`)

| Phase                                                | Reference `randCalls` | Production Rebuild `randCalls` | Notes                                                                                 |
| :--------------------------------------------------- | --------------------: | -----------------------------: | :------------------------------------------------------------------------------------ |
| `afterLoad`                                          |                 8,120 |                          1,788 | Reference builds all 7 stages + 2D `#cv` arrays upfront; Rebuild builds stages lazily |
| `after90` (reseeded to `1337` post-load + 90 frames) |                12,340 |                         12,380 | Comparable (`autoPick` 2 calls + `streakField` 850 + Three.js UUIDs)                  |
| `afterSolo` (+30 frames)                             |                13,150 |                         13,914 | Rebuild lazy-builds `app` stage on entry                                              |
| `afterSquad` (+60 frames)                            |                21,624 |                         23,858 | Rebuild lazy-builds `enc` stage on click                                              |
| `afterCombine` (+60 frames)                          |                22,446 |                         26,810 | Rebuild lazy-builds `raid` stage on click                                             |

## 4. Step 4: Production vs Reference & Production vs E2E A/B

- Script: `C:\Users\steve\concepful_scratch\lane_engine-hooks\measure_prod_vs_ref_and_ab.mjs` (`13186` bytes, SHA256 `6D103E44E8C25C8CCE52373E7E20095F49E4D421C45BA20DE022221DAB7A58B6`)
- Results: `C:\Users\steve\concepful_scratch\lane_engine-hooks\step4_results.json` (`7848` bytes, SHA256 `16260891A4B27EBAB703A3CB4006972DEBC75CF978D0CE5E4534F9D64A3BD199`)

### Production vs Reference (real clicks, seeded `Math.random`, no `AUTO` zeroing, no window hooks)

| Viewport | Tier    | Target   | Diff Px |  Total Px |   Diff % | Noise (Ref, Prod) | Status |
| :------- | :------ | :------- | ------: | --------: | -------: | :---------------- | :----- |
| 1280     | solo    | `#gl`    |  12,532 | 1,024,000 |  1.2238% | (0, 0)            | PASS   |
| 1280     | solo    | `#cv`    |      23 | 1,024,000 |  0.0022% | (0, 0)            | PASS   |
| 1280     | solo    | `#patch` |   2,187 |    17,424 | 12.5517% | (0, 0)            | FAIL   |
| 1280     | squad   | `#gl`    | 173,099 | 1,024,000 | 16.9042% | (0, 0)            | FAIL   |
| 1280     | squad   | `#cv`    |      23 | 1,024,000 |  0.0022% | (0, 0)            | PASS   |
| 1280     | squad   | `#patch` |   1,762 |    17,424 | 10.1125% | (0, 0)            | FAIL   |
| 1280     | combine | `#gl`    |  58,436 | 1,024,000 |  5.7066% | (0, 0)            | FAIL   |
| 1280     | combine | `#cv`    |      23 | 1,024,000 |  0.0022% | (0, 0)            | PASS   |
| 1280     | combine | `#patch` |       8 |    17,424 |  0.0459% | (0, 0)            | PASS   |
| 390      | solo    | `#gl`    |   2,790 |   312,000 |  0.8942% | (0, 0)            | PASS   |
| 390      | solo    | `#cv`    |       0 |   312,000 |       0% | (0, 0)            | PASS   |
| 390      | solo    | `#patch` |       0 |    17,424 |       0% | (0, 0)            | PASS   |
| 390      | squad   | `#gl`    | 104,677 |   312,000 | 33.5503% | (0, 0)            | FAIL   |
| 390      | squad   | `#cv`    |       0 |   312,000 |       0% | (0, 0)            | PASS   |
| 390      | squad   | `#patch` |       0 |    17,424 |       0% | (0, 0)            | PASS   |
| 390      | combine | `#gl`    |  13,635 |   312,000 |  4.3702% | (0, 0)            | FAIL   |
| 390      | combine | `#cv`    |       0 |   312,000 |       0% | (0, 0)            | PASS   |
| 390      | combine | `#patch` |       0 |    17,424 |       0% | (0, 0)            | PASS   |

### Production vs E2E A/B (`0 px` required)

All `18/18` rows (`1280` and `390` x `solo`, `squad`, `combine` x `#gl`, `#cv`, `#patch`): `diffPx = 0`, `diffPct = 0%`, `noise = (0, 0)`, `status = PASS`.

## 5. Step 5: Production & E2E Acceptance Suites

- **Production Click Parity** (`click_parity_harness.mjs`, `12020` bytes, SHA256 `6FFC4B0EBBDB0DD1125C8AE2A9A6DD75201EC884A018A282A1A0D615ADF2FF29`): `0` actual mismatches, negative control `2/2` (`PASS`).
- **Production Modal Parity** (`modal_parity_harness.mjs`, `19416` bytes, SHA256 `09DEB83EA8D2ED97E45DC584020EF4FE579347A83228FBE65C6E34D41948A993`; `step3_parity_results.json`, `12765` bytes, SHA256 `53BCD5CCAF78DBCF3488AFF860E701EB0D4C93066838E11AE25A449ACC63FD58`): `63/63` passed, `0` failed, `0` network requests, negative control detected `true` (`PASS`).
- **Production 256 Combine Fixture** (`combine_256_prod.mjs`, `7085` bytes, SHA256 `F096EE64A2F2465C468EBEBB49EB8E840EF45237E3D7F1CD5800930F60138ECF`; `combine_256_prod_results.json`, `108` bytes, SHA256 `F1290111D27E7E03578EABE9BF63A1873DA33712F1DDE1BF1A9CB4F187B83A9F`): `256/256` matched, `0` mismatches (`PASS`).
- **E2E 184 Story Rows** (`part4_13_sweep.mjs`, `9685` bytes, SHA256 `2796884F2B3793EC590C9945E00B10851AD875E2E7BB047B519CAB866F1C4137`; `sweep_summary.json`, `95` bytes, SHA256 `8421E45E38E71F609D9E6B34F37BDECB86CF3DA2DDDB087A414D3194AE63B6D0`): `184` rows, `min=0.0005%`, `median=0.4487%`, `max=1.0513%` (`PASS`).

## 6. Gate Exit Codes & Verification

- `pnpm lint`: `0`
- `pnpm typecheck`: `0`
- `pnpm format:check`: `0`
- `pnpm test`: `0` (`27` files, `4169` tests, includes `tests/css-prefix-order.test.ts` and `tests/hooks-e2e-gate.test.ts`)
- `pnpm build` (production, `NEXT_PUBLIC_E2E` unset): `0`
- `check_hooks.mjs` (production runtime): `0` (`PROD_HOOKS: []`)
- `reference/Concepful_Mech_Builder.html` SHA256: `6DDD1EFDD493A245F2556FA71440D8693F837275FCD4E232DE24D527F8E88802`
- `git ls-files --eol` on changed files: `i/lf w/lf`

## 7. Open Issues & Requests to Other Lanes

- See `docs/lanes/engine-hooks-requests.md` for unowned file changes:
  1. `src/engine/stages/StageManager.ts:47-52` (remove `window.__reseed(1337)`).
  2. `src/engine/stages/raid/raidStage.ts:422-434` (remove `__RAID_HIDE_ACTORS__` render branch).
  3. `next.config.ts` (inline `NEXT_PUBLIC_E2E` when unset so production bundle has 0 hook string hits without `NEXT_PUBLIC_E2E=0`).
- **What could not be verified**: Production vs Reference `squad #gl` (`16.90%` / `33.55%`), `combine #gl` (`5.71%` / `4.37%`), and `1280 solo/squad #patch` (`12.55%` / `10.11%`) without `AUTO` zeroing remain `FAIL` because Rebuild lazy-builds `enc` and `raid` stages on tier click, shifting `Math.random()` state before `orbitController.autoPick()`.
