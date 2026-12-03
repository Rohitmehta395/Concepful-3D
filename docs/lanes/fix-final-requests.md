# Lane `fix-final` Requests

## Security (`pnpm audit` devDependency advisories outside current major)

`cross-spawn` was upgraded in `pnpm-lock.yaml` from `7.0.6` to `7.1.2` (within major `7.x`), resolving advisory `1250823` (`critical`).

The remaining 7 advisories are in `devDependencies` only (0 matches in `.next/static` and `.next/server` production build output) and require major-version upgrades outside the current major, so per lane `fix-final` rules they were not upgraded here:

| Advisory ID | Package          | Severity | Current  | Patched    | Dependency Path                                                           | Reason Not Upgraded                                       |
| :---------- | :--------------- | :------- | :------- | :--------- | :------------------------------------------------------------------------ | :-------------------------------------------------------- |
| `1193683`   | `vitest`         | moderate | `3.2.7`  | `>=4.1.11` | `.>vitest`                                                                | Requires major upgrade `3.x` -> `4.x`                     |
| `1193684`   | `@vitest/mocker` | moderate | `3.2.7`  | `>=4.1.11` | `.>vitest>@vitest/mocker`                                                 | Requires `vitest` major upgrade `3.x` -> `4.x`            |
| `1242767`   | `@vitest/mocker` | moderate | `3.2.7`  | `>=4.1.12` | `.>vitest>@vitest/mocker`                                                 | Requires `vitest` major upgrade `3.x` -> `4.x`            |
| `1241260`   | `tinypool`       | critical | `1.1.1`  | `>=2.1.1`  | `.>vitest>tinypool`                                                       | Requires `tinypool` major `1.x` -> `2.x` (`vitest` `4.x`) |
| `1241261`   | `tinypool`       | critical | `1.1.1`  | `>=2.1.2`  | `.>vitest>tinypool`                                                       | Requires `tinypool` major `1.x` -> `2.x` (`vitest` `4.x`) |
| `1244623`   | `minimatch`      | moderate | `10.2.6` | `>=11.0.1` | `.>eslint-config-next>...>@typescript-eslint/typescript-estree>minimatch` | Requires `minimatch` major `10.x` -> `11.x`               |
| `1251034`   | `minimatch`      | moderate | `10.2.6` | `>=11.0.8` | `.>eslint-config-next>...>@typescript-eslint/typescript-estree>minimatch` | Requires `minimatch` major `10.x` -> `11.x`               |
