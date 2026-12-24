# clippium-toolkit

## 1.1.0

### Minor Changes

- Implement `OpenAPI.convertFromData`, add Postman Collection v2.1 and GraphQL SDL converters, register them in the CLI, and document the new `from-data`/`to-data` commands.

- Add conversion support to `add` and `init` with automatic format detection, existing Clippium data import, `--non-interactive` mode, shared conversion helpers, safer generated templates, and a cached TypeScript compiler loader.

### Patch Changes

- Fix JSON Schema conversion for `number`/`boolean` types and defaults, and ignore non-HTTP path fields when converting OpenAPI documents.

- Fix `getData` default flags in `@clippium/preset-default` and avoid throwing when `getTypeFromExtension` receives an unknown extension.

- Treat relative paths without a `./` prefix as files, fail when they do not exist instead of parsing the path as text, and return a non-zero exit code on CLI errors.

- Fix JSDoc extraction and duplicate functions in the JavaScript ESM parser, and improve JSDoc and empty-name handling in the TypeScript ESM parser.

- Fix array detection and boolean/null defaults in the TypeScript data converter.

- Replace ESLint with oxlint + Prettier, update dependencies and harden parser, validation, config loading, generated templates, i18n instances, updater cache/semver handling and documentation tooling.

- Updated dependencies [`5acb596`, `5acb596`, `5acb596`]:
    - @clippium/preset-default@1.1.0
    - clippium@1.1.0
    - @clippium/schema@1.1.0
    - @clippium/preset-colored@1.1.0
    - @clippium/color@1.1.0

## 1.0.5

### Patch Changes

- Fix updater plugin

- Updated dependencies []:
    - @clippium/color@1.0.5
    - clippium@1.0.5
    - @clippium/preset-colored@1.0.5
    - @clippium/preset-default@1.0.5
    - @clippium/schema@1.0.5

## 1.0.4

### Patch Changes

- up dev deps

- Updated dependencies []:
    - clippium@1.0.4
    - @clippium/preset-colored@1.0.4
    - @clippium/preset-default@1.0.4
    - @clippium/schema@1.0.4
    - @clippium/color@1.0.4

## 1.0.3

### Patch Changes

- up deps

- Updated dependencies []:
    - clippium@1.0.3
    - @clippium/preset-colored@1.0.3
    - @clippium/preset-default@1.0.3
    - @clippium/schema@1.0.3
    - @clippium/color@1.0.3

## 1.0.2

### Patch Changes

- up "update" pkg

- Updated dependencies []:
    - clippium@1.0.2
    - @clippium/preset-colored@1.0.2
    - @clippium/preset-default@1.0.2
    - @clippium/schema@1.0.2
    - @clippium/color@1.0.2

## 1.0.1

### Patch Changes

- add validation, fix issues

- Updated dependencies []:
    - @clippium/preset-colored@1.0.1
    - @clippium/preset-default@1.0.1
    - @clippium/color@1.0.1
    - @clippium/schema@1.0.1
    - clippium@1.0.1

## 0.1.0

### Minor Changes

- Add more documentation, fix issues, add docs commands to toolkit etc

### Patch Changes

- Updated dependencies []:
    - @clippium/preset-colored@1.0.0
    - @clippium/preset-default@1.0.0
    - @clippium/color@0.1.0
    - @clippium/schema@0.1.0
    - clippium@0.1.0

## 0.0.4

### Patch Changes

- add new feats,

- Updated dependencies []:
    - @clippium/preset-colored@0.0.4
    - @clippium/preset-default@0.0.4
    - clippium@0.0.4
    - @clippium/schema@0.0.4
    - @clippium/color@0.0.4

## 0.0.3

### Patch Changes

- change license to MIT, add docs

- Updated dependencies []:
    - clippium@0.0.3
    - @clippium/preset-colored@0.0.3
    - @clippium/preset-default@0.0.3

## 0.0.2

### Patch Changes

- Add new presets, add toolkit pkg, fix issues

- Updated dependencies []:
    - @clippium/preset-colored@0.0.2
    - clippium@0.0.2
    - @clippium/preset-default@0.0.2

## 0.0.1

### Patch Changes

- alpha version added
