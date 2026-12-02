# Lane `motion-parity` Report

## 1. Reference Motion Inventory

Source: `reference/Concepful_Mech_Builder.html` (sha256: `6ddd1efdd493a245f2556fa71440d8693f837275fcd4e232de24d527f8e88802`).

### Shared Camera & Global Motion

- **`autoStep(t, dt)`** (`L10495-10511`): Every `9000ms`, picks `AUTO.ty = (Math.random() * 2 - 1) * 0.55` and `AUTO.tp = -0.1 + Math.random() * 0.28`; lerps `AUTO.yaw`, `AUTO.pitch` with `k = Math.min(1, dt / 2600)`.
- **`orbit(dir)`** (`L10512-10525`): Adds `Math.sin(performance.now() / 5200) * 0.06` (period `~32.67s`, amplitude `0.06 rad`) to `DRG.yaw + AUTO.yaw`.
- **`aim(...)`** (`L14445-14461`, `L14476`): Lerps `camPos` and `camTgt` with `k = Math.min(1, dt / 220)`.
- **`PLR`** (`L13691`, `L14478`): `r.rotation.y = t / 16000`.
- **HUD ring pulses (`rings`)** (`L6904-6907`, `L7160-7170`): On click, expands `radius = 16 + age * 0.1` over `650ms` (`alpha = 1 - age / 650`).

### Solo (`tier === "solo"`, default `mission = "brand"`)

- **Camera sway** (`L14536`): `0.15 + Math.sin(t / 4000) * 0.12` (period `~25.13s`, amplitude `0.12`) passed to `orbit(...)`.
- **Hero bob & tilt (`M3.g`)** (`L14501-14506`):
  - `x`: `(1 - back(u)) * -14 + Math.sin(t / 1300) * 0.3` (period `~8.17s`, amp `0.3`)
  - `y`: `Math.sin(t / 700) * 0.18` (period `~4.40s`, amp `0.18`)
  - `rotation.z`: `Math.sin(t / 900) * 0.05` (period `~5.65s`, amp `0.05 rad`)
- **Hero `mDolphin.upd(t)`** (`L7942-7945`): `body.rotation.z = Math.sin(t / 500) * 0.07`, `tail.rotation.z = Math.sin(t / 220) * 0.3`, `beamM.opacity = 0.3 + 0.25 * Math.sin(t / 45)`.
- **Flame flick (`flick(M3.fl, t, 0.15)`)** (`L7815-7819`, `L14508`): `f.scale.y = 1 - amp + amp * Math.sin(t / 38 + i * 1.7)` (period `~0.24s`).
- **Disc spin** (`L14511`): `SOLO.disc.rotation.z = t / 12000` (period `~75.40s`).
- **Streaks (`SOLO.stars`, 140 streaks)** (`L10222-10259`, `L14512`): `SOLO.stars.upd(dt, 1.4)`, `s.x -= s.v * spd * dt * 0.012` wrapping `[-30, 30]`.
- **Planet spin** (`L14513`): `SOLO.planet.rotation.y = t / 20000` (period `~125.66s`).
- **`RINGS3`** (`L10313-10325`, `L14514-14518`): `r.position.x -= dt * 0.006` wrapping `[-9, 9]` (visible when `mission === "brand"`).
- **Note on `ENVB` drifters** (`L11394-11403`): `SENV[id].upd` is created in `setEnv`, but not invoked in `render3D` (`L14488-14545`).

### Squad (`tier === "squad"`, default `objs = {"gtm"}`)

- **Camera sway**: `orbit(...)` + `AUTO` only (`L12850`), no extra `Math.sin` term.
- **Streaks (`ENCST`, 150 streaks)** (`L12822`, `L12828`): `ENCST.upd(dt, 1.3)`.
- **Planet spin (`ENCPL`)** (`L12824`, `L12829`): `ENCPL.rotation.y = t / 30000`.
- **Cosmos `onBeforeRender`** (`L10670-10788`, `L10904-10910`):
  - `addStars` (`L > 0`): `opacity = op * (0.7 + 0.3 * Math.sin(PNOW() / (900 + L * 700) + L * 2))`
  - `addNebula`: `opacity = op * (0.85 + 0.15 * Math.sin(PNOW() / 4000 + seed))`
  - `addGiant`: `P.rotation.y = PNOW() / 40000`
  - `addBelt`: `B.rotation.y = PNOW() / 70000`
- **Encounter group sway (`C3.g`)** (`L12845`): `C3.g.rotation.y = Math.sin(t / 7000) * 0.12` (period `~43.98s`, amp `0.12 rad`).
- **Encounter `ENCD.gtm.upd(t)`** (`L12639-12655`): `wyrm.upd(t)`, `barbarian.upd(t + i * 170)` + `y = Math.abs(Math.sin(t / 260 + i)) * 0.12`, `furball.upd(t)`, beams `Math.sin(t / 180) > 0.2`.
- **HUD `drawBoss(t)`** (`L12867-12869`): `11000ms` HP bar cycle + hit flash `Math.sin(t / 180) > 0.85`.

### Combine (`tier === "combine"`, default `reach = "local"`)

- **Camera sway** (`L14638`): `0.28 + Math.sin(t / 6000) * 0.1` (period `~37.70s`, amplitude `0.10`).
- **Ship bob & tilt (`M3.g`)** (`L14612-14617`):
  - `y`: `Math.sin(t / 1100) * 0.2` (period `~6.91s`, amp `0.2`)
  - `rotation.z`: `Math.sin(t / 1600) * 0.02` (period `~10.05s`, amp `0.02 rad`)
- **Ship `sSub.upd(t)` + `flick`** (`L9887-9889`, `L14619`): `prop.rotation.x = t / 120`, `flick(M3.fl, t, 0.15)`.
- **Bubbles (`RAID.bub`, 60 points, `bg === "sea"` for `local`)** (`L14573-14581`): `y += dt * 0.002` wrapping `[-12, 12]`.
- **Streaks (`RAID.stars`, hidden when `bg === "sea"`)** (`L14587-14588`): `RAID.stars.upd(dt, bg === "sky" ? 1.8 : 1.2)`.
- **Clouds (`RAID.clouds`, `bg === "sky"`)** (`L14568-14572`): `c.position.x -= dt * 0.004` wrapping `[-32, 32]`.
- **Planet (`RAID.planet`, `bg === "space"|"deep"`)** (`L14586`): `rotation.y = t / 30000`; `RAID.cos` (`L10911-10915`) animates stars, nebulae, comets.
- **Crew & Escorts** (`L14607-14609`, `L14620-14634`): `u.upd(t)` for crew; escorts (`ne = 0` for `local`) orbit at `t / 2600`.

---

## 2. Statistical Motion Measurement (Production Build, `NEXT_PUBLIC_E2E` unset)

Artifact: `C:\Users\steve\concepful_scratch\lane_motion-parity\motion_energy_no-preference.json` (`size=10543`, `sha256=1f3953d269a3949c40626640913e1261a3df4d4de5bd4ba6001d10ffe550ee17`).
Script: [tests/motion-parity-energy.mjs](file:///D:/Projects/Pete/lanes/motion-parity/tests/motion-parity-energy.mjs) (`1280x800`, `prefers-reduced-motion: no-preference`, `5` runs × `20s` per page and tier, PNG screencast at compositor rate).

| Tier    | Page      | Energy Mean | Energy Min | Energy Max | Extended Ref `[0.9*min, 1.1*max]` | Centroid Shift Mean (px) | Dominant Period Mean (s) | Status |
| ------- | --------- | ----------- | ---------- | ---------- | --------------------------------- | ------------------------ | ------------------------ | ------ |
| solo    | reference | 2.181082    | 1.856559   | 2.686407   | `[1.670903, 2.955048]`            | 22.28952                 | 4.636                    | -      |
| solo    | rebuild   | 2.510858    | 2.275516   | 2.661685   | `[1.670903, 2.955048]`            | 19.38192                 | 7.0582                   | PASS   |
| squad   | reference | 0.736654    | 0.638906   | 0.822994   | `[0.575015, 0.905293]`            | 25.74258                 | 5.5594                   | -      |
| squad   | rebuild   | 0.805648    | 0.742795   | 0.861707   | `[0.575015, 0.905293]`            | 25.32266                 | 6.1316                   | PASS   |
| combine | reference | 0.185205    | 0.143194   | 0.211660   | `[0.128875, 0.232826]`            | 9.73682                  | 3.2562                   | -      |
| combine | rebuild   | 0.200953    | 0.183806   | 0.218286   | `[0.128875, 0.232826]`            | 9.12086                  | 4.7974                   | PASS   |

---

## 3. Camera-Only Measurement (In-Page Camera, E2E Hook on Rebuild)

Artifact: `C:\Users\steve\concepful_scratch\lane_motion-parity\camera_motion_merged.json` (`size=3356`, `sha256=4857ce09d2e82257670bab41b78e7d2fb4fe2dada77d6ea89dbaa773062d855f`).
Script: [tests/motion-parity-camera.mjs](file:///D:/Projects/Pete/lanes/motion-parity/tests/motion-parity-camera.mjs) (`20s` with `AUTO` active for drift speed, then `20s` with `AUTO` zeroed for sinusoidal sway fit).

| Tier    | Ref1 Amp (rad) | Ref2 Amp (rad) | Reb Amp (rad) | Amp Diff (%) | Ref1 Period (s) | Ref2 Period (s) | Reb Period (s) | Period Diff (%) | Ref1/Ref2 Auto Speed (u/s) | Reb Auto Speed (u/s) | Status |
| ------- | -------------- | -------------- | ------------- | ------------ | --------------- | --------------- | -------------- | --------------- | -------------------------- | -------------------- | ------ |
| solo    | 0.09155        | 0.09159        | 0.09150       | 0.08         | 23.25           | 22.75           | 22.25          | 3.26            | 0.99880 / 0.37554          | 0.48378              | PASS   |
| squad   | 0.05959        | 0.06006        | 0.05962       | 0.34         | 32.50           | 32.75           | 32.50          | 0.38            | 1.57398 / 0.89099          | 1.62918              | PASS   |
| combine | 0.13824        | 0.13732        | 0.13922       | 1.05         | 35.50           | 35.25           | 36.00          | 1.77            | 1.29272 / 1.83472          | 0.41501              | PASS   |

---

## 4. Reduced-Motion Check (`prefers-reduced-motion: reduce`, Production Build)

Artifact: `C:\Users\steve\concepful_scratch\lane_motion-parity\motion_energy_reduce.json`.

| Tier    | Samples | Mean Energy | Mean Centroid Shift | Status |
| ------- | ------- | ----------- | ------------------- | ------ |
| solo    | 1       | 0           | 0                   | PASS   |
| squad   | 1       | 0           | 0                   | PASS   |
| combine | 1       | 0           | 0                   | PASS   |

---

## 5. Open Issues & Requests

- **Open issues**: None (`solo`, `squad`, and `combine` all PASS).
- **Requests to other lanes**: None (`docs/lanes/motion-parity-requests.md` not needed).

## 6. Gate & Changed Files

- **Files changed**:
  - `docs/lanes/motion-parity-report.md`
  - `tests/motion-parity-energy.mjs`
  - `tests/motion-parity-camera.mjs`
- **Gate exit codes** (production build, `NEXT_PUBLIC_E2E` unset):
  - `pnpm lint`: `0`
  - `pnpm typecheck`: `0`
  - `pnpm format:check`: `0`
  - `pnpm test`: `0` (`30` test files, `4180` tests)
  - `pnpm build`: `0`
  - `node scripts/check-compiled-css.mjs`: `0`
  - Production runtime hook check (`__CONCEPFUL*` absent on `window`): `0`
  - `reference/Concepful_Mech_Builder.html` sha256: `6ddd1efdd493a245f2556fa71440d8693f837275fcd4e232de24d527f8e88802`
