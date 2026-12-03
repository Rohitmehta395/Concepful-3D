# Lane `final-check` Requests

1. **`docs/STATUS.md` regeneration**: Run `node tests/final-gen-status.mjs --out docs/STATUS.md` during integration if a root-level `docs/STATUS.md` is desired (`final-check` only commits under `docs/lanes/final-check-*` and `tests/final-*`).
2. **WebKit modal Escape (`src/components/modal/LeadModal.tsx`)**: On Playwright WebKit (`1280x800`), `focusedIdOnOpen` (`"co"`) and `focusRestored` (`true`) pass after `fix-final`, while `escapeClosed` remains `false` (Chromium and Firefox pass all three).
3. **Leftover unapplied requests**: `combine-requests.md` #3 (`Game mode:` / `underway` radio callouts), `core-requests.md` (`raidStage.ts` `dx`), `overlay-requests.md` #2 (`tsconfig.json` exclude `tests`) & #5 (`sCarriers.ts` `S3.local`/`national`/`global`), `story-bisect-requests.md` #1 (`StageManager.ts` `__reseed(1337)`), and `wiring-requests.md` #1 (`triggerEntry`) remain unapplied on `main`.
