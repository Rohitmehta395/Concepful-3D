# Lane `polish-1` Requests to Other Lanes

## 1. `docs/a11y-deviations-ui.md` (owned by `a11y-ui` / `integrator`)

- **Reason**: `integrator-e` found `1280_app_combine` `.toggle em` (`"−10%"`) at `4.47:1` (`< 4.5:1`) with `--red-text: #f34b82` against `rgb(32, 35, 63)`. `polish-1` added a scoped `#f44c83` override (`+1` RGB step) on `.toggle em` in `src/styles/configurator.css:755` (`4.56:1` on `rgb(32, 34, 63)` and `4.52:1` on `rgb(32, 35, 63)`), keeping `--red-text: #f34b82` in `src/styles/tokens.css` so `tests/a11y-tokens.test.ts` remains green.
- **Exact change**: Add the following row to Section 1 ("Color Token Deviations") table in `docs/a11y-deviations-ui.md`:

```markdown
| Billing discount label (`"−10%"`) | `.toggle em` (`src/styles/configurator.css:755`) | `color: var(--red-text)` (`#f34b82`) | `color: #f44c83` (scoped `+1` RGB step) | `4.47:1` (FAIL on `rgb(32, 35, 63)`) | `4.56:1` (PASS on `rgb(32, 34, 63)`) | Included in `#panel` in-box px (`194–949` px at 1280) |
```
