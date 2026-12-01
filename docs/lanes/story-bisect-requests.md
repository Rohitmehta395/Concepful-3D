# Lane `story-bisect` Requests

These two small diffs address the two independent causes of the `> 3%` story-scene regressions found by `story-bisect`. Per lane rules (`READ-ONLY on src`), they are not applied here.

## Request 1: Restore E2E-only stage PRNG reseed in `src/engine/stages/StageManager.ts`

- **Reason**: Commit `e81c458` removed the `NEXT_PUBLIC_E2E === "1"` `window.__reseed(1337)` call before `builder(ctx)` in `StageManager.ts`. In the E2E sweep (`part4_13_sweep.mjs`), `STB[k]` is wrapped on the reference page to reseed `Math.random` to `1337` before each stage builds. Without this in `StageManager.ts`, `outro` (which uses `Math.random()`) receives a different PRNG state, causing 16 `outro` rows (`y=8400..9100` at `390` and `1280`) to fail with up to `6.3122%` diff (introduced at `4d2baa9`).

```diff
--- a/src/engine/stages/StageManager.ts
+++ b/src/engine/stages/StageManager.ts
@@ -44,6 +44,12 @@ export function createStageManager(
     if (cached) return cached;
     const builder = builders[key];
     if (!builder) return null;
+    if (process.env.NEXT_PUBLIC_E2E === "1" && typeof window !== "undefined") {
+      const win = window as unknown as { __reseed?: (seed?: number) => void };
+      if (typeof win.__reseed === "function") {
+        win.__reseed(1337);
+      }
+    }
     const stage = builder(ctx);
     stage.setVisible(false);
     cache.set(key, stage);
```

## Request 2: Restore `#intro .sc.hero` `max-width: 460px` in `src/styles/hero.css` (or decouple framing)

- **Reason**: Commit `059b238` changed `#intro .sc.hero` `max-width` from `460px` to `calc(7.24 * var(--hero-h1) + 56px)` (`519.359375px` at `1280px` viewport). Because `getTargetBox()` / `measureFraming()` reads `.story .sc` bounding rects, widening `#intro .sc.hero` by `+59.359375px` shifts `box.x0` from `500` to `559.359375` (`cx` from `880` to `909.6796875`) while `#intro .sc.hero` is in the viewport (`intro` `y=0..300`, `classes` `y=400..600`), shifting `camPos.z` (`30.9808` -> `33.9444` at `y=100`; `20.2567` -> `21.9729` at `y=400`) and causing 7 rows to fail with `49.0789%–63.1747%` diff (`63.1883%` on `da9bd00`).

```diff
--- a/src/styles/hero.css
+++ b/src/styles/hero.css
@@ -15,7 +15,7 @@
  */
 #intro .sc.hero {
   --hero-h1: clamp(36px, 5vw, 66px);
-  max-width: calc(7.24 * var(--hero-h1) + 56px);
+  max-width: 460px;
 }
```

_(Note: If the wider `#intro .sc.hero` card is intentionally desired for text wrapping, an alternative is keeping `hero.css` as-is and capping `#intro .sc.hero`'s `right` edge in `src/engine/createEngine.ts` `getTargetBox()` to `left + 460` at `>= 901px` so 3D framing matches the reference.)_
