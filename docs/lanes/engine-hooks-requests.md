# Lane `engine-hooks` Requests to Other Lanes / Integrator

> **Status**: APPLIED by `integrator-e` on `lane/integration-e`.

Per L4 / L5, the following files are outside `engine-hooks` ownership and require changes to eliminate all category (b) `NEXT_PUBLIC_E2E` branches (E2E-only behaviour that changes what is rendered or how state evolves).

## 1. `src/engine/stages/StageManager.ts` (lines 47–52)

**Reason**: Category (b) E2E-only behaviour — calls `window.__reseed(1337)` before `builder(ctx)` only when `process.env.NEXT_PUBLIC_E2E === "1"`, causing E2E and Production builds to diverge in `Math.random()` state when stages are built. Determinism must come from the test harness, not product code.

**Exact change**: Remove lines 47–52 in `getOrBuild(key: string)`:

```diff
     const builder = builders[key];
     if (!builder) return null;
-    if (process.env.NEXT_PUBLIC_E2E === "1" && typeof window !== "undefined") {
-      const win = window as unknown as { __reseed?: (seed?: number) => void };
-      if (typeof win.__reseed === "function") {
-        win.__reseed(1337);
-      }
-    }
     const stage = builder(ctx);
```

## 2. `src/engine/stages/raid/raidStage.ts` (lines 422–434)

**Reason**: Category (b) E2E-only behaviour — checks `window.__RAID_HIDE_ACTORS__` gated on `process.env.NEXT_PUBLIC_E2E === "1"` to alter mesh visibility (`ship.g.visible`, `esc[i].g.visible`) during `upd()`. Note: line 629 (`__RAID_BENCH_LAST__`) is category (a) read/bench-only inside `renderRaidModelBench` and can remain.

**Exact change**: Replace lines 422–434 in `upd()` with unconditional `ship.g.visible = true;`:

```diff
-    if (
-      process.env.NEXT_PUBLIC_E2E === "1" &&
-      typeof window !== "undefined" &&
-      (window as unknown as { __RAID_HIDE_ACTORS__?: boolean })
-        .__RAID_HIDE_ACTORS__
-    ) {
-      ship.g.visible = false;
-      for (let i = 0; i < esc.length; i++) {
-        esc[i]!.g.visible = false;
-      }
-    } else {
-      ship.g.visible = true;
-    }
+    ship.g.visible = true;
```

## 3. `next.config.ts` (build-time inlining of `NEXT_PUBLIC_E2E` when unset)

**Reason**: Next.js 16 Turbopack only statically replaces `process.env.NEXT_PUBLIC_E2E` during `pnpm build` when `NEXT_PUBLIC_E2E` is defined in the environment (e.g. `NEXT_PUBLIC_E2E=0`). When `NEXT_PUBLIC_E2E` is unset, Turbopack emits `process.env.NEXT_PUBLIC_E2E` as a runtime property lookup on the `process` polyfill, leaving category (a) hook names (`__CONCEPFUL_ENGINE__`, `__CONCEPFUL_BENCH__`, etc.) in `.next/static/chunks/*.js` (1 bundle hit vs `0` when `NEXT_PUBLIC_E2E=0`).

**Exact change**: Add `env: { NEXT_PUBLIC_E2E: process.env.NEXT_PUBLIC_E2E ?? "" }` to `nextConfig` in `next.config.ts`:

```diff
 const nextConfig: NextConfig = {
+  env: {
+    NEXT_PUBLIC_E2E: process.env.NEXT_PUBLIC_E2E ?? "",
+  },
   turbopack: {
```
