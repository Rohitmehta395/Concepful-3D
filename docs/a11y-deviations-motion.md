# Accessibility Deviations: Motion (`prefers-reduced-motion: reduce`)

This document records all intentional deviations from `reference/Concepful_Mech_Builder.html` when the user enables `prefers-reduced-motion: reduce`, as well as the complete inventory of `reduce` / `matchMedia` sites and per-frame motion sources.

Under `prefers-reduced-motion: no-preference`, all 3D stages, overlays, camera sway, auto-orbit, and transitions match the reference.

---

## 1. Policy Deviations Under `prefers-reduced-motion: reduce`

In `reference/Concepful_Mech_Builder.html`, several continuous per-frame animations and camera motions remained unguarded under `prefers-reduced-motion: reduce` (e.g., `appStage` camera sway `dx`, disc/planet/star rotation, `encStage` streaks/planet/diorama updates, `raidStage` escort jet orbits/planet/camera sway, `hud` boss hit-flash/rings/form burst, `uUnits` `uStack` head bob/wheel spin).

For accessibility compliance, under `prefers-reduced-motion: reduce` we deviate as follows:

1. **Zero continuous per-frame motion**:
   - `createEngine.ts`: Stops `requestAnimationFrame` after rendering the initial frame; disables `formT` camera punch (`punch = 0`); passes `null` for `fadeT` to `overlay.render` so scene transitions happen instantaneously.
   - `appStage.ts`: Freezes hero flame flicker (`flick`), disc rotation (`disc.rotation.z = 0`), streak field (`stars.update(dt, 1.4, true)`), planet rotation (`planet.rotation.y = 0`), and camera sway (`dx = 0.15`), while preserving existing guards on entry animation (`vehT0`), hero bob/tilt, and brand rings.
   - `EncStage.ts`: Passes `reduceMotion` to `streak.update(dt, 1.3, true)`, freezes planet rotation (`planet.rotation.y = 0`), and freezes diorama update time (`C3.upd(0)`), while preserving existing guards on encounter auto-cycling, drop entry, and diorama sway.
   - `raidStage.ts`: Skips `planet.update(t)`, passes `0` time and `{ reduceMotion: true }` to `crewHandles[i].upd`, `ship.upd`, and escort jet `j.upd`, skips thruster `flick`, freezes escort jet orbit angle (`a = i * 1.05`), and freezes camera sway (`dx = 0.28`), while preserving existing guards on `setReach`, `clouds`, `bubbles`, `cosmos`, `stars`, and ship bob/roll.
   - `uUnits.ts` (`uStack`): Freezes head bob (`hy = 2.6`) and wheel rotation (`wh[i].rotation.y = 0`) in addition to the reference `n = 8` stack guard.
   - `overlay/hud.ts`: Freezes squad boss HP bar cycle (`cyc = 0`) and hit flash (`hit = false`), and suppresses part ring pulses (`rings`) and form-up burst animations (`formT`).
   - `overlay/patch.ts`: Passes `0` time to `M.upd` and skips `flick` on `#patch` / `#patch2` when `reduceMotion` is true.
2. **Live OS Preference Updates**:
   - Shared helper `src/engine/overlay/motionPreference.ts` reads `window.matchMedia("(prefers-reduced-motion: reduce)")` once and subscribes to `"change"` events, so toggling the OS setting between `reduce` and `no-preference` starts or stops the engine loop immediately without reload.
3. **One-time Transitions & Interactions**:
   - Scene fades, entry animations, and modal opening happen instantaneously (`fadeT` suppressed, `u = 1`).
   - Mouse hover/movement without dragging does not move the camera (`orbitController` only updates `drag` during `pointerdown` + `pointermove`).

---

## 2. Inventory of `reduce` / `matchMedia` Sites in `src/`

| File                                                   | Location                                                         | Purpose                                                                        | Shared Helper?                                    |
| ------------------------------------------------------ | ---------------------------------------------------------------- | ------------------------------------------------------------------------------ | ------------------------------------------------- |
| `src/engine/overlay/motionPreference.ts`               | lines 1–60                                                       | Single `matchMedia("(prefers-reduced-motion: reduce)")` + `"change"` listener  | Source of truth                                   |
| `src/engine/createEngine.ts`                           | lines 134, 317, 376, 387, 439, 480, 495, 503, 519, 543, 750, 777 | Stops rAF, snaps box/kk, disables punch/fade, subscribes live                  | Yes (`isReducedMotion`, `subscribeReducedMotion`) |
| `src/engine/world/BackgroundManager.ts`                | line 174                                                         | Passes `reduceMotion` to starfield, planet, clouds, bubbles, cosmos            | Yes (`isReducedMotion`)                           |
| `src/engine/models/uUnits.ts`                          | line 1834                                                        | `uStack` head bob, stack count `n = 8`, wheel rotation                         | Yes (`isReducedMotion` fallback)                  |
| `src/engine/camera/orbitController.ts`                 | lines 131, 155, 171                                              | Instant drag decay (`k = 1`), skips `autoStep`, zeroes sway `Math.sin(t/5200)` | Receives `reduceMotion` param                     |
| `src/engine/stages/appStage.ts`                        | lines 232–370                                                    | Entry, hero bob/tilt, flicker, disc, stars, planet, brand rings, camera `dx`   | Receives `reduceMotion` param                     |
| `src/engine/stages/enc/EncStage.ts`                    | lines 311–483                                                    | Encounter cycling, streak, planet, drop entry, diorama sway & `C3.upd`         | Receives `reduceMotion` param                     |
| `src/engine/stages/raid/raidStage.ts`                  | lines 158–511                                                    | Reach entry, clouds, bubbles, planet, cosmos, stars, crew, ship, jets, `dx`    | Receives `reduceMotion` param                     |
| `src/engine/overlay/envb.ts`                           | lines 31–581                                                     | All 9 mission background drifters, rotations, particles                        | Receives `reduceMotion` param                     |
| `src/engine/overlay/hud.ts`                            | lines 86–196                                                     | Encounter cycling, boss HP/hit, part rings, form burst                         | Receives `reduceMotion` param                     |
| `src/engine/overlay/patch.ts`                          | lines 294–460                                                    | `#patch`/`#patch2` portrait `M.upd`, `flick`, throttled redraw                 | Receives `reduceMotion` param                     |
| `src/engine/overlay/callouts.ts`                       | lines 142, 184                                                   | Callout rise                                                                   | Receives `reduceMotion` param                     |
| `src/components/configurator/ConfiguratorProvider.tsx` | lines 179, 299, 344                                              | Toast/modal delay (`0` vs `1900` ms) on user interaction                       | Outside lane (one-shot)                           |
| `src/components/configurator/ConfiguratorShell.tsx`    | line 48                                                          | `scrollIntoView` behavior `"auto"` vs `"smooth"`                               | Outside lane (one-shot)                           |
| `src/components/modal/LeadModal.tsx`                   | line 82                                                          | Modal focus/open animation guard                                               | Outside lane (one-shot)                           |
| `src/components/scene/SceneHost.tsx`                   | line 127                                                         | Static thumbnail `v.upd(t, { reduceMotion: true })`                            | Always `true` for thumbnails                      |

---

## 3. Inventory of Per-Frame Motion Sources (App, Enc, Raid, Overlay)

| Stage / Module     | Motion Source                                                             | Guarded Before?        | Guarded in Reference?           | Guarded Now?                    |
| ------------------ | ------------------------------------------------------------------------- | ---------------------- | ------------------------------- | ------------------------------- |
| `appStage.ts`      | Hero entry `vehT0`, bob `Math.sin(t/1300, t/700)`, roll `Math.sin(t/900)` | Yes                    | Yes (lines 14502–14506)         | Yes                             |
| `appStage.ts`      | Brand rings drift `r.position.x -= dt * 0.006`                            | Yes                    | Yes (line 14516)                | Yes                             |
| `appStage.ts`      | Hero thruster `flick(M3.fl, t, 0.15)`                                     | No                     | No                              | Yes                             |
| `appStage.ts`      | `disc.rotation.z = t / 12000`                                             | No                     | No                              | Yes                             |
| `appStage.ts`      | `stars.update(dt, 1.4)`                                                   | No                     | No                              | Yes                             |
| `appStage.ts`      | `planet.rotation.y = t / 20000`                                           | No                     | No                              | Yes                             |
| `appStage.ts`      | Camera sway `dx = 0.15 + Math.sin(t/4000)*0.12`                           | No                     | No (line 14536)                 | Yes                             |
| `EncStage.ts`      | Encounter auto-cycle `11000ms`, drop `u`, sway `Math.sin(t/7000)`         | Yes                    | Yes (lines 12811, 12842, 12845) | Yes                             |
| `EncStage.ts`      | `streak.update(dt, 1.3)`                                                  | No                     | No                              | Yes                             |
| `EncStage.ts`      | `planet.rotation.y = t / 30000`                                           | No                     | No                              | Yes                             |
| `EncStage.ts`      | Diorama `C3.upd(t)` (beams, wyrm, popPlanet, scanners, bot bob)           | No                     | No                              | Yes (`C3.upd(0)`)               |
| `raidStage.ts`     | `clouds`, `bubbles`, `cosmos`, `stars`, ship entry `shipT0`, bob/roll     | Yes                    | Yes (lines 14570–14617)         | Yes                             |
| `raidStage.ts`     | `planet.update(t)`                                                        | No                     | No                              | Yes                             |
| `raidStage.ts`     | `crewHandles[i].upd(t)` & `ship.upd(t)` (non-titan)                       | No                     | No                              | Yes (`t=0`, `{ reduceMotion }`) |
| `raidStage.ts`     | `flick(ship.fl)` & `flick(j.fl)`                                          | No                     | No                              | Yes                             |
| `raidStage.ts`     | Escort jets orbit `a = t / 2600 + i * 1.05` & `j.upd`                     | No                     | No                              | Yes (`a = i * 1.05`, `t=0`)     |
| `raidStage.ts`     | Camera sway `dx = 0.28 + Math.sin(t/6000)*0.1`                            | No                     | No                              | Yes                             |
| `overlay/envb.ts`  | All 9 mission drifters, rotations, particles                              | Yes                    | Yes                             | Yes                             |
| `overlay/hud.ts`   | Encounter auto-cycle `11000ms`                                            | Yes                    | Yes (line 12811)                | Yes                             |
| `overlay/hud.ts`   | Squad boss HP `cyc` & `hit` flash                                         | No                     | No                              | Yes                             |
| `overlay/hud.ts`   | Part `rings` pulse & `formT` burst                                        | No                     | No                              | Yes                             |
| `overlay/patch.ts` | `M.upd` & `flick(M.fl)` on `#patch` / `#patch2`                           | Partial (`M.upd` only) | Partial                         | Yes (`t=0`, skip `flick`)       |
| `createEngine.ts`  | `formT` camera `punch` & `overlay.render(..., fadeT)`                     | No                     | No                              | Yes                             |
