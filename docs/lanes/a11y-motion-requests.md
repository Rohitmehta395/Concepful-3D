# Requests to Other Lanes from `a11y-motion`

> **Status**: APPLIED by `integrator-e` on `lane/integration-e`.

## 1. `tests/core-engine.test.ts` (Lane `core` / Integrator)

- **Location**: `tests/core-engine.test.ts` lines 129–157 (`"appStage aims camera with unguarded dx wave even when reduceMotion is true"`).
- **Reason**: Under the `a11y-motion` accessibility policy (`docs/a11y-deviations-motion.md`), `appStage.ts` now guards `dx` under `reduceMotion` (`const dx = reduceMotion ? 0.15 : 0.15 + Math.sin(t / 4000) * 0.12;`) so mouse/scroll/resize repaints under `prefers-reduced-motion: reduce` have zero camera sway. Because `tests/core-engine.test.ts` is owned by `core` and not `a11y-motion`, this test must be updated by the integrator to expect `0.15` when `reduceMotion` is `true` (and `0.15 + Math.sin(t / 4000) * 0.12` when `reduceMotion` is `false`).
- **Exact Change**:
  ```ts
  it("appStage freezes dx camera sway when reduceMotion is true", () => {
    ...
    expect(dxArg).toBeCloseTo(0.15, 6);
    ...
  });
  ```
