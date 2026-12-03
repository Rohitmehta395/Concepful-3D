# Requests from lane `clouds`

## 1. `tests/fix2-raid-camera-synced.mjs` (harness-only PRNG & frame-count alignment)

**Reason**:

1. **Clouds PRNG & phase**: Decisive experiments (`C:/Users/steve/concepful_scratch/lane_clouds/exp1_clouds.mjs`, `check_clouds_init.mjs`) confirmed that `raidStage.ts` clouds construction (9 groups × 4 icosahedrons, `MeshToonMaterial` `0xf1f1f8`, `opacity: 1`, `transparent: false`, `depthWrite: true`) and animation update (`c.position.x -= dt * 0.004; if (c.position.x < -32) c.position.x = 32;`) match `reference/Concepful_Mech_Builder.html` lines 10394–10413 and 14568–14572. In `tests/fix2-raid-camera-synced.mjs`, `runRefLoad` reseeded `1337` and rebuilt `RAID.stars` and `RAID.clouds` without `RAID.planet` / `bgTex`, leaving `RAID.clouds` 50 PRNG calls behind `createRaidStage` (which constructs `bgTex`, `stars`, `planet`, then `clouds`).
2. **Frame count / `t` drift**: In `exp2_frames.mjs` and `exp1d_and_2_diag.mjs`, camera positions for `cumul_7_global_all` matched to 6 decimal places for `f=1..260`, and `cumul_7_global_all` dropped from `33.6%` to `1.4019%` (`PASS`) when `runRebLoad` stepped the exact same `refCam.frames` as `runRefLoad` so `t` (`frozenNow`), `dt`, ship arrival, escort orbits, and clouds stay synchronized.

**Exact change requested**:

- In `tests/fix2-raid-camera-synced.mjs` `runRefLoad`, after `RAID.stars = streakField(SC.raid, 140, [70, 34, 30], 2.5);`, add:
  ```js
  for (let _p = 0; _p < 50; _p++) Math.random();
  ```
- In `tests/fix2-raid-camera-synced.mjs` `runRebLoad`, replace the independent 600-frame convergence loop with:
  ```js
  for (let i = 0; i < refCam.frames; i++) {
    eng.orbitController.setAuto(0, 0);
    window.__tick(16);
    eng.render();
    frames++;
  }
  ```

## 2. `tests/fix2-overlay-patch.mjs` (avoid double `render()` when `window.__step` already ran)

**Reason**:
In `applyState` and `showModalDone`, `tests/fix2-overlay-patch.mjs` calls `window.__step(...)` (which runs `renderFrame()` on rebuild and `paint()` on reference) and then unconditionally calls `window.__CONCEPFUL_ENGINE__.render()`, advancing `frameCount` by +1 per call on rebuild relative to `FRAME` on reference and desynchronizing `frameCount % 4 === 1` from `FRAME % 4 === 1`.

**Exact change requested**:

- In `applyState` and `showModalDone` in `tests/fix2-overlay-patch.mjs`, only call `window.__CONCEPFUL_ENGINE__.render()` inside `else if (window.__CONCEPFUL_ENGINE__ && typeof window.__CONCEPFUL_ENGINE__.render === "function")` when `typeof window.__step !== "function"`.
