# Lane `final-check` Requests

1. **`docs/STATUS.md` regeneration**: Run `node tests/final-gen-status.mjs --out docs/STATUS.md` during integration if a root-level `docs/STATUS.md` is desired (`final-check` only commits under `docs/lanes/final-check-*` and `tests/final-*`).
2. **`README.md` Next.js version**: `README.md:9` states `Next.js 16.4.3`, whereas `package.json:16` has `"next": "16.4.6"`.
3. **WebKit modal focus / Escape (`src/components/modal/LeadModal.tsx`)**: On Playwright WebKit (`1280x800`), `focusedIdOnOpen` was `""`, `escapeClosed` was `false`, and `focusRestored` was `false` (Chromium and Firefox passed all three).
4. **Leftover unapplied requests**: `combine-requests.md` #3 (`Game mode:` / `underway` radio callouts), `core-requests.md` (`raidStage.ts` `dx`), `overlay-requests.md` #2 (`tsconfig.json` exclude `tests`) & #5 (`sCarriers.ts` `S3.local`/`national`/`global`), and `story-bisect-requests.md` #1 (`StageManager.ts` `__reseed(1337)`) remain unapplied on `main`.
