# Lane `fix-final-2` Requests

## 1. Security Advisories Requiring Major-Version Upgrades (Out of Scope for `fix-final-2`)

All 7 remaining advisories from `pnpm audit` are exclusively in `devDependencies` (confirmed via `pnpm why` and `0` matches in `.next/static` and `.next/server`):

| Advisory | Package          | Severity | Path                                                                      | Fixed Version | Reason Deferred                                                          |
| -------- | ---------------- | -------- | ------------------------------------------------------------------------- | ------------- | ------------------------------------------------------------------------ |
| 1193683  | `vitest`         | moderate | `.>vitest`                                                                | `>=4.1.11`    | Major bump (`3.2.7` -> `4.x`); `package.json` not owned by `fix-final-2` |
| 1193684  | `@vitest/mocker` | moderate | `.>vitest>@vitest/mocker`                                                 | `>=4.1.11`    | Major bump via `vitest` (`3.2.7` -> `4.x`)                               |
| 1242767  | `@vitest/mocker` | moderate | `.>vitest>@vitest/mocker`                                                 | `>=4.1.12`    | Major bump via `vitest` (`3.2.7` -> `4.x`)                               |
| 1241260  | `tinypool`       | critical | `.>vitest>tinypool`                                                       | `>=2.1.1`     | Major bump (`1.1.1` -> `2.x`) via `vitest`                               |
| 1241261  | `tinypool`       | critical | `.>vitest>tinypool`                                                       | `>=2.1.2`     | Major bump (`1.1.1` -> `2.x`) via `vitest`                               |
| 1244623  | `minimatch`      | moderate | `.>eslint-config-next>...>@typescript-eslint/typescript-estree>minimatch` | `>=11.0.1`    | Major bump (`10.2.6` -> `11.x`) via `eslint-config-next`                 |
| 1251034  | `minimatch`      | moderate | `.>eslint-config-next>...>@typescript-eslint/typescript-estree>minimatch` | `>=11.0.8`    | Major bump (`10.2.6` -> `11.x`) via `eslint-config-next`                 |

**Request to `next` / `integrator`:** Upgrade `vitest` to `>=4.1.12` (bringing `@vitest/mocker >=4.1.12` and `tinypool >=2.1.2`) and `eslint-config-next` / `typescript-eslint` once `minimatch >=11.0.8` is supported, in a lane that owns `package.json` and `pnpm-lock.yaml`.

## 2. 3D Raid / Combine (`src/engine/stages/raid/`) & Overlay `#patch2` (`src/engine/overlay/patch.ts`)

Not owned by `fix-final-2`:

1. **`raid` (`clouds` + `cumul_7_global_all` frame count):** Under `prefers-reduced-motion: no-preference` with camera synced (`tests/fix2-raid-camera-synced.mjs`), `regional` rows (`cumul_1_regional`, `cumul_2_regional`, `single_*`) exceed 3% diff due to `clouds` drift, and `cumul_7_global_all` at 1280 stops at `refFrames=314` vs `rebFrames=600` (33.5711% diff).
2. **`overlay` (`#patch2` in `src/engine/overlay/patch.ts`):** All 12 `#patch` rows `PASS` (`7`–`15` px). `#patch2` `FAIL`s on `solo` (`426`–`473` px), `squad` (`153`–`170` px), and `combine_idx32/34` (`279`–`294` px) because `patch.ts` only calls `renderPatch` when `frameCount % 4 === 1 || !ready || keyChanged`, whereas the reference `showModalDone` draws `#patch2` at `performance.now()`.
