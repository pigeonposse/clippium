# Dependencias, tooling y mejoras (2026-12-24)

> Nota: `/Users/angelo/sizium` no existe en este entorno. Se usó
> `/Users/angelo/--proyectos-git/collectium` como referencia de normas,
> configuración de tooling y flujo de verificación.
> "lintia" se ha interpretado como **lint-staged** (el hook de staged files
> mediante `dovenv lint staged`, igual que en collectium).

## 1. Cambios aplicados en esta pasada

### Tooling: ESLint → oxlint + Prettier + lint staged

- Eliminado `eslint.config.js` y la dependencia `eslint`.
- Añadido `oxlint` (`~1.99.0`) con `oxlintrc.json` (hereda `recommended`,
  `no-console: off`, `no-unused-vars: warn`, ignores de build/docs).
- Añadido `prettier` (`~3.10.3`) con `.prettierrc` (tabs 4, single quotes,
  sin comas finales de punto y coma, printWidth 120) y `.prettierignore`
  (incluye docs generadas, lockfile, READMEs y `docs/guide/core/performance.md`).
- Añadido `.dovenv/stubs/dovenv-eslint-config` + override en
  `pnpm-workspace.yaml` para no instalar el árbol legacy de ESLint que arrastra
  `@dovenv/eslint-config`.
- Configurado `lint.staged` en `.dovenv/index.js`:
  `oxlint --fix` + `prettier --write --cache` para JS/TS y Prettier para
  JSON/Markdown/YAML. El hook de pre-commit usa `dovenv lint staged`.
- Actualizados `.vscode/extensions.json` y `.vscode/settings.json` para
  `oxc.oxc-vscode` y Prettier.
- Scripts nuevos en raíz: `lint`, `lint:fix`, `format`, `format:check`,
  `typecheck`, `security:audit`, `security:fix`, `verify`.
- CI (`.github/workflows/checks.yml`): el lint pasó de advisory ESLint a
  bloqueante con `pnpm lint`, `pnpm format:check` y `pnpm typecheck`.

### Dependencias actualizadas

- Root devDependencies: `@arethetypeswrong/cli ~0.18.6`,
  `@changesets/changelog-github ~2.0.1`, `@types/node ~26.6.12`,
  `@typescript/typescript6 ~6.0.2`, `@vitest/coverage-v8 ~5.1.2`,
  `publint ~0.3.25`, `tslib ~2.9.1`, `typescript ~7.1.2`,
  `unbuild ~3.6.1`, `vitest ~5.1.2`, `oxlint ~1.99.0`, `prettier ~3.10.3`.
- `clippium-toolkit`: `@apidevtools/json-schema-ref-parser ~16.1.8`,
  `@cfworker/json-schema ~4.1.9`, `@readme/openapi-parser ~12.0.3`,
  `@structium/toml ~0.0.7`, `@structium/yaml ~0.0.7`,
  `acorn ~8.19.2`, `comment-parser ~1.4.11`, `ts-morph ~29.1.0`.
  Además se declaró `typescript ~6.0.3` como **dependencia runtime** (ver
  incidencia TypeScript 7 más abajo).
- `@clippium/color`: `chalk ~6.0.1`.
- `@clippium/i18n`: `i18next ~27.2.16`.
- `@clippium/preset-config`: `@structium/toml/yaml ~0.0.7`.
- `@clippium/bench`: actualizados `tinybench`, `yargs`, `yargs-parser`,
  `@types/yargs`, `@types/yargs-parser`, `@types/minimist`, `@types/nopt`,
  `citty`, `commander`, `meow`, `minimist`, `mri`, `nopt`, `sade`;
  eliminado `@types/meow` (deprecado; meow 14 incluye tipos).
- Todas las versiones directas pasan a rango `~` (política de collectium).
- `pnpm-workspace.yaml`: añadido `minimumReleaseAge: 1440` (24 h) y
  `minimumReleaseAgeExclude` existente se mantiene. `@cfworker/json-schema`
  se fijó en `~4.1.9` porque `4.2.0` aún no cumplía la edad mínima.
- Auditoría: `pnpm audit --fix` añadió/actualizó overrides
  (`cross-spawn`, `css-what`, `domutils`, `glob`, `minimatch`, `semver`,
  `terser`, `typedoc>minimatch`). `pnpm audit` y `pnpm audit --prod` quedan
  sin vulnerabilidades conocidas.
- TypeDoc/TS7: añadidos overrides `typedoc@0.28.20`,
  `typedoc-plugin-markdown@4.14.1`, `typedoc>minimatch@^11.0.19` y los
  patches de `.dovenv/patches/` (`typedoc@0.28.20.patch` y
  `@dovenv__convert@1.6.2.patch`), copiados del enfoque de collectium.
  Sin esto, `dovenv predocs` fallaba con
  `Error loading resource typedoc: Cannot read properties of undefined (reading 'PropertyDeclaration')`.

### Incidencias corregidas al actualizar

- **TypeScript 7 rompió el parser TS de `clippium-toolkit`**: el paquete usa
  la API del compilador (`ts.createSourceFile`, `createProgram`, etc.), que
  TS7 ya no expone en el paquete `typescript`. Se mantiene TS7 en la raíz
  para `tsc`/tooling y se declara `typescript ~6.0.3` como dependencia runtime
  de `clippium-toolkit` (el build ya lo externalizaba, pero faltaba declararlo).
  Se recomienda migrar el parser a `@typescript/typescript6` o a la API
  síncrona/async de TS7 en una tarea dedicada.
- **tinybench 6.2.6** cambió el tipo de `TaskResult` (`latency` ya no existe
  en todos los resultados posibles): `packages/bench/src/_super.ts` ahora
  estrecha el tipo con `'latency' in task.result`.
- `packages/bench/tsconfig.json` incluía `../../.dovenv/index.js` y no tenía
  `rootDir`; corregido para que `pnpm typecheck` pase.
- `packages/toolkit/package.json` ahora declara `typescript` (faltaba como
  dependencia runtime y fallaba en instalaciones limpias del toolkit).
- `pnpm format` formateó el repositorio completo con Prettier (diff grande,
  esperado al sustituir el formateo anterior).

### Verificación práctica ejecutada

| Comando                                         | Resultado                                                        |
| ----------------------------------------------- | ---------------------------------------------------------------- |
| `pnpm install`                                  | OK (lockfile actualizado)                                        |
| `pnpm typecheck`                                | OK                                                               |
| `pnpm build`                                    | OK (el paquete `bench` avisa de que `esbuild` espera aprobación) |
| `pnpm test` / `pnpm test:coverage`              | OK: 37 archivos, 426 tests; thresholds de `core` pasan           |
| `pnpm test:types`                               | OK: 6 tests de tipos, sin errores                                |
| `pnpm test:pkg:lint` (publint)                  | OK en los 8 paquetes listados                                    |
| `pnpm test:pkg:types` (attw esm-only)           | OK en los 8 paquetes listados                                    |
| `pnpm test:check-ws` / `pnpm test:transform-ws` | OK                                                               |
| `pnpm lint`                                     | 0 errores; quedan avisos de oxlint (ver §4)                      |
| `pnpm format:check`                             | OK                                                               |
| `pnpm build-doc` / `dovenv predocs`             | OK tras los patches de TypeDoc                                   |
| `pnpm security:audit`                           | OK: 0 vulnerabilidades                                           |

Resuelto tras la pasada de ejecución: overrides de pnpm consolidados sin
avisos, changeset añadido en `.changeset/tooling-oxlint-prettier-and-fixes.md`
y `pnpm verify` en verde.

---

## 2. Mejoras de código por paquete

Prioridad orientativa: **A** = bug/riesgo alto, **M** = calidad/deuda media,
**B** = mejora incremental.

### `packages/core` (`clippium`)

- **A — Defaults falsy ignorados en validación**: en
  `src/validate/index.ts` (`#setFlags`) se usa
  `else if (value === undefined && meta.default)`, por lo que
  `default: false`, `0` o `''` no se aplican. Debe ser `meta.default !== undefined`
  (como ya hace `#setPositionals`). Añadir tests para esos casos.
- **A — `getStringOrNumberOrBoolean` nunca llega a `getBoolean`**:
  `getString` no lanza, así que `"true"`/`"false"` se quedan como string en
  arrays/choices. Unificar la coerción y cubrir booleanos/numéricos/strings.
- **M — Mutación de datos de entrada**: `HelpFormatter.setAll` muta
  `data.name` (`data.name = data.name || '$0'`) y `#setFlags` muta
  `this.#parsed.flags` añadiendo aliases. Trabajar sobre copias para evitar
  efectos laterales entre ejecuciones.
- **M — Mensajes de validación**: `positionalNotExists` usa
  `getFlagString()` (formato `--flag`) para un positional; unificar el
  formateo y añadir i18n/strings externos si se desea.
- **M — `#setFlags` con `flags` todos ocultos**: `Math.max(...[])` devuelve
  `-Infinity`; guardar el caso vacío en `formatter.ts` (flags, commands,
  positionals y ejemplos). Revisar también `setFlags`/`setExamples` con
  listas vacías.
- **M — Parser de argv**: `--flag value` consume el siguiente token aunque
  sea un comando (`src/parser/core.ts` ya lo documenta con un TODO). Añadir
  soporte de `--`, `--flag=false`, `-f=value`, cortos combinados con valor y
  tests estáticos; valorar si `--flag` sin valor debe ser `true` o error según
  el tipo declarado.
- **M — `Parser` flexible**: cualquier token se marca como comando
  (`commands[key] = true // flexible`). Revisar si debe distinguir comandos
  válidos de positionals o exponer una opción `strict`.
- **B — Limpieza**: eliminar `src/_shared/utils.ts` (vacío) o darle contenido;
  sustituir `Any`/comentarios `eslint-disable` obsoletos por tipos concretos;
  eliminar el parámetro `alias` sin uso en `Finder.#flag` y el comentario
  `// eslint-disable` de `types.ts`.
- **B — `Clippium.validate(data)`**: revisar la firma (pide `FnData` con
  `utils`), documentar el flujo `parse` → `validate` y devolver errores
  tipados en lugar de `Error` genérico.

**Posibles implementaciones siguiendo las normas del repo** (sin dependencias
runtime, JSDoc en API pública, docs en `packages/core/docs/` + `dovenv predocs`,
changeset patch/minor):

- Completions de shell (bash/zsh/fish) generadas desde `ClippiumData`.
- Hooks/middlewares tipados (`beforeParse`, `afterParse`, `onError`) y
  errores con códigos (`ClippiumError`).
- Soporte de esquemas estándar (Zod/Valibot/JSON Schema) como capa opcional
  sin añadir dependencias obligatorias a `clippium`.
- Exportar el JSON Schema de `ClippiumData` desde `@clippium/schema` y
  reutilizarlo en validación de runtime.
- Tests de contrato de tipos (`*.test-d.ts`) para cada utilidad pública.

### `packages/toolkit` (`clippium-toolkit`)

- **A — ESM converter usa siempre el parser TypeScript**: en
  `src/convert/esm/index.ts` ambas ramas del ternario llaman a
  `parseFunctionTypescript`; la rama JS debe usar `parseFunctionJavascript`.
  Añadir test del caso `.js`.
- **A — Acoplamiento de código fuente entre paquetes**: `_shared/_super.ts`
  importa `../../../preset/config/src/...` y `tsconfig` incluye
  `../preset/config/src/**/*` con `rootDir: ".."`. Extraer utilidades comunes
  a un paquete interno (`packages/_shared` o `@clippium/utils`) o moverlas a
  toolkit y que preset-config dependa de ellas; mantener `docs` generado con
  dovenv.
- **A — `getTs` y TS7**: decidir estrategia definitiva (dependencia TS6 ya
  declarada, o usar `@typescript/typescript6`/API TS7). Actualizar el mensaje
  `"Install typescript"` y documentar la compatibilidad. Quitar `@ts-ignore`
  de `convert/esm/parser/ts.ts` y usar APIs tipadas (`getJSDocCommentsAndTags`
  o declaration merging controlado).
- **M — Parser JS con `any` y eslint-disable**: tipar AST de Acorn
  (`FunctionDeclaration`, `VariableDeclaration`, etc.), eliminar casts `any`
  y la directiva `/* eslint-disable ... */`; mejorar asociación de JSDoc
  (solo comentario inmediatamente anterior) y soportar más formas de export.
- **M — `convert/openapi/index.ts`**: quitar `@ts-ignore` de
  `parse(data, opts)`, mapear mejor parámetros `query`/`path`/`header`,
  requestBody, arrays/objetos, tags y colisiones de nombres de comando;
  implementar o documentar `convertFromData` (hoy lanza `not implemented`).
- **M — `convert/schema/index.ts`**: typo público `JSONSchemaGneneric`
  (mantener alias deprecated y renombrar a `JSONSchemaGeneric` en minor/major);
  manejar `schema.properties` ausente, objetos anidados y `$ref`; añadir tests
  de esquemas complejos.
- **M — `convert/data/index.ts`**: quitar `@ts-ignore` en `generate-schema`,
  valorar sustituirlo por un generador propio (menos dependencia y control de
  tipos), y exponer el import de `@clippium/schema` como subpath oficial en
  lugar de `dist/clippium-data.json`.
- **M — Plantillas de `add`/`init`**: los proyectos generados usan scripts
  `vite` sin `vite.config`, `main` apunta a `src` y el binario a
  `dist/bin.js` sin config de build; generar scripts coherentes
  (unbuild/tsup/vite + shebang), `engines`, `packageManager`, tests y
  `version` real en `init` (hoy fija `0.0.1`).
- **M — CLI `run`**: `cli.data` se muta en cada ejecución; `findAndImport`
  silencia errores de configuración; revisar el enrutado de comandos
  (`data.commands[convertCommand.toData]` depende de que el parser marque
  todos los tokens como comandos). Usar el `Finder`/`parsedArgv` de forma
  explícita y validar flags.
- **M — `docs/md.ts`**: renderizar positionals, ejemplos, `more`,
  `deprecated`, `hidden`, aliases y grupos; escapar Markdown.
- **B — Limpieza**: typos `#getOuput`, `shearched`, `EXAMPKES`; llamadas
  redundantes `getToDataPlugin`/`getFromDataPlugin` antes de `convertToData`;
  tipos `as never` en `convert/service.ts`; imports duplicados en
  `_shared/object.ts`; `getExtension` para URLs con query/extensions
  mayúsculas; `process.exit(0)` en callbacks de cancelación (facilitar tests).
- **B — Cobertura**: `src/index.ts`, `src/data.ts`, `src/bin.ts`,
  `src/convert/esm/index.ts` tienen 0% de cobertura; añadir thresholds por
  paquete como en `core`.

**Posibles implementaciones** (plugins registrables, tests, docs en
`packages/toolkit/docs/index.md`, changeset):

- Nuevos converters/plugins: GraphQL schema, JSON Schema desde Zod, Postman
  collection, `--watch`/stdin.
- `clippium-toolkit convert` con validación de datos por defecto y salida
  `--format json|yaml|toml|js|ts` unificada.
- `docs` con plantilla configurable y salida VitePress/MDX.
- Paquete `@clippium/utils` para utilidades compartidas y eliminar imports
  relativos entre paquetes.

### `packages/preset/default` (`@clippium/preset-default`)

- **A — `version` sin versión**: si `data.version` no está definido,
  `console.log(data.utils.getVersion())` imprime `undefined`. Mostrar mensaje
  claro o no registrar el flag si no hay versión.
- **M — Tipos/validación**: `import type { ClippiumData }`; los flags
  `help`/`version` se parsean sin `validate`, así que `--help=false` puede
  comportarse de forma inesperada; añadir tests de `getData` con `grouped`
  booleano/string y flags desactivados.
- **M — API**: `preset()` devuelve una instancia `Clippium` y `getData()` los
  datos; documentar ambos patrones y evitar duplicar defaults
  (`{ version, help, ...config }`).
- **B — `grouped`**: si se pasa string se usa tal cual como `group`; normalizar
  el sufijo `:` y documentar el ejemplo.

**Posibles implementaciones**: flags globales configurables (`--dry-run`,
`--verbose`, `--no-color`), hook `onHelp`/`onVersion` y modo `quiet`.

### `packages/preset/colored` (`@clippium/preset-colored`)

- **A — Duplicación del formatter**: reimplementa `setFlags`, `setCommands`,
  `setPositionals`, `setExamples` y `setAll` de `core/help/formatter.ts`.
  Extraer una API de temas/hooks en `core` para que colored solo aporte
  funciones de color y no se desincronice (p. ej. cambios en badges/grupos).
- **M — Mutación**: muta `utils.setOptionValue`, `utils.setTitle`, etc. y
  `data.name`; trabajar con copia o pasar tema al formatter.
- **M — Tipos**: exportar `Config`/`ColorFn`, usar `satisfies` correcto y
  añadir tests con funciones de color mock (verificar llamadas y salida).
- **B — `COLORS_DEFAULT`**: los colores por defecto son identidad; valorar
  detectar `NO_COLOR`/TTY o delegar en `@clippium/color`.

**Posibles implementaciones**: temas predefinidos (`minimal`, `neon`,
`monochrome`), color por grupo/sección y respeto de `NO_COLOR`/`FORCE_COLOR`.

### `packages/preset/config` (`@clippium/preset-config`)

- **A — Bug de positionals**: en `src/parse.ts`, `_parse` comprueba
  `if (!(posName in data))` en lugar de `if (!(posName in data.positionals))`;
  puede omitir o mezclar positionals del config. Añadir test.
- **A — Dependencia no declarada**: `src/parse.ts` importa `Any` desde
  `@dovenv/core/utils`, pero `@dovenv/core` no está en `dependencies` (solo
  funciona por hoisting/workspace). Importar `Any` local (`./_shared/_super`)
  o declarar la dependencia; mejor eliminar el `any`.
- **A — Archivos `.ts` de configuración**: `data.ts` enruta `typescript` a
  `setObjectFrom.js`, que hace `import()` de un `data:` URL con el contenido
  crudo; si el `.ts` tiene tipos/sintaxis TS falla. Transpilar con TypeScript
  (o usar `jiti`/`tsx`/API `transpileModule`) y añadir tests de config `.ts`.
- **A — Defaults falsy en JSON Schema**: `src/schema.ts` usa
  `if (entry.default)` y omite `false`, `0` y `''`; cambiar a
  `entry.default !== undefined`. Además `choices` numéricas se declaran como
  `type: 'string'`; derivar el tipo del enum.
- **M — Errores silenciados**: `getDataFrom` usa `catchError` y descarta el
  error; si hay un archivo de config con errores de sintaxis, no se informa.
  Propagar/loggear el error de parseo (o flag `debug`).
- **M — Búsqueda de config**: `configNames` por defecto solo `[cliName]`;
  documentar/ampliar a `clippium`, `clippium.config` y prioridades; revisar
  búsqueda en `package.json` (`configNames` no se aplica a la clave).
- **M — Utilidades duplicadas**: `_shared/file.ts`, `string.ts`, `object.ts`,
  `parser.ts` están duplicados entre preset-config y toolkit; mover a paquete
  compartido y usar prefijos `node:` en imports dinámicos.
- **M — Seguridad/diseño de `js.ts`**: `import()` de código en base64 ejecuta
  código arbitrario del proyecto; documentar claramente y valorar `vm`/carga
  por ruta para Node y fallback seguro en browser.
- **B — Limpieza**: `_shared/json.ts` tiene código muerto comentado;
  `writeFile` no crea directorios por sí solo (depende de `ensureDir`); tests
  para `getJSONSchema` con todos los tipos y para `mergeParsedArgv`.

**Posibles implementaciones**: soporte de `.jsonc`, búsqueda hacia arriba del
directorio (`cosmiconfig`-like propio), validación del config contra el JSON
Schema generado, recarga en caliente en modo dev y soporte de variables de
entorno en config.

### `packages/schema` (`@clippium/schema`)

- **A — Paquete vacío sin API**: `src/index.ts` solo contiene `// nothing`;
  el build genera `dist/clippium-data.json` con `ts-json-schema-generator`,
  pero `package.json` no declara `exports`/`main`/`types` y no se puede
  importar de forma documentada. Declarar `exports` para el JSON y/o un
  módulo JS/TS que lo reexporte.
- **M — Sin tests**: `test` usa `--passWithNoTests`; añadir test que valide
  fixtures contra el schema y que el JSON generado sea válido (draft-07).
- **M — Build frágil**: depende de `../core/src/index.ts` y `dist/` de core;
  en `pnpm --parallel build` puede competir con toolkit que importa
  `@clippium/schema/dist/clippium-data.json`. Definir orden de build y
  `prepack`, y incluir `packages/schema` en `test:pkg:lint` / `test:pkg:types`.
- **B — Documentación**: `docs/guide/schema/index.md` muy breve; documentar
  cómo consumir el schema y versionarlo.

**Posibles implementaciones**: exportar `clippiumDataSchema` en JS,
helpers de validación compartidos con toolkit, y generación del schema desde
el propio build de core.

### `packages/utils/color` (`@clippium/color`)

- **A — Sin tests**: `test` usa `--passWithNoTests`; añadir tests de reexports
  y comportamiento `NO_COLOR`/`FORCE_COLOR`/nivel de color (teniendo en
  cuenta chalk 6).
- **M — Wrapper mínimo**: solo reexporta `chalk`; definir una API propia
  estable (`color(text, style)`, `hex`, `rgb`, detección de soporte) para no
  filtrar toda la API de chalk y facilitar compatibilidad browser/Deno/Bun.
- **B — JSDoc/ejemplos**: documentar el paquete y los cambios de chalk 6 en
  `docs/guide/color/`.

**Posibles implementaciones**: utilidades de formato (tablas, badges, estilos
combinados), respeto automático de `CI`/`NO_COLOR` y tests con `FORCE_COLOR`.

### `packages/utils/i18n` (`@clippium/i18n`)

- **A — Instancia global compartida**: `i18next` importado como singleton;
  dos llamadas a `i18n()` comparten estado (`changeLanguage` de una afecta a
  otra). Usar `i18next.createInstance()` y tipar `init`/`use` para eliminar
  los 3 `@ts-ignore` de `src/index.ts`.
- **A — Detector y entorno**: `detector.ts` lee `process.env` directamente sin
  importar `node:process` ni comprobar `typeof process`; aunque el paquete dice
  soportar browser, puede lanzar `ReferenceError`. Añadir guarda y tests de
  `LC_ALL`, `LANG`, `C`, `en_US.UTF-8`.
- **M — `changeLang`**: devuelve `true` aunque el idioma no exista en
  `locales`; validar contra `langs` y devolver `false`/error.
- **M — Scripts**: `dev`/`preview` apuntan a `dist/main.js` que no existe
  (el build genera `dist/index.mjs`); corregir ejemplos/scripts.
- **M — Tipos**: `import type` para `Services`, `InitOptions`,
  `LanguageDetectorModule`; revisar retorno de `getCurrentLang` si
  `i18next.language` es `undefined`.
- **B — Documentación**: corregir "Internalization" por
  "Internationalization" en descripción/keywords; documentar pluralización y
  namespaces; más tests de `changeLang`, `getLocales`, `getCurrentLocales`.

**Posibles implementaciones**: helper para cargar locales desde archivos
JSON/YAML/TS, interpolación/pluralización tipada, detección por `Intl` como
fallback en browser y modo `sync` sin `initImmediate`.

### `packages/utils/updater` (`@clippium/updater`)

- **A — `onExit` no funciona como promete**: en Node registra
  `process.on('exit', () => cb())` (no espera promesas, no usa `callOnce` y
  `notify()` es async con fetch), por lo que la comprobación al salir puede no
  completarse; el listener de `beforeunload` no se elimina y `callOnce` no se
  usa en Node. Usar `process.once('beforeExit', ...)` para async, o escribir
  en caché de forma síncrona en `exit`, y limpiar listeners en browser.
- **A — Cache frágil**: `utils/cache.ts` no crea el directorio de caché
  (`mkdir(..., { recursive: true })`), importa `'fs/promises'` y `'fs'` sin
  prefijo `node:` (inconsistente), `localStorage.clear()` en `clear()` borra
  datos de toda la app y las claves no incluyen `#id` (colisiones entre
  paquetes); escribir de forma atómica (tmp + rename) y eliminar `any`/`@ts-ignore`.
- **A — Comparación de versiones propia e incompleta**: `parseVersion`/`compareVersions`
  hace comparación lexicográfica de prereleases (`rc.10` vs `rc.2`), compara
  build metadata (SemVer no debe), y no valida versiones inválidas (`NaN`).
  Usar `semver` o implementar comparación SemVer completa; añadir tests.
- **M — Red/servicios**: `getPackageVersionsFromRegistry` sin timeout/AbortSignal
  ni User-Agent; usa la versión máxima en vez de `dist-tags.latest`;
  documentar/aislar el registry; validar `res.json()`.
- **M — `notify`**: siempre hace `console.log` aunque se pase callback; añadir
  opción `quiet`/`logger` y permitir `packageManager` override.
- **M — `sys.ts`**: imports dinámicos sin `node:`; tests de `joinPath`,
  `getCachePath` y `isBrowser`; revisar detección de browser.
- **B — Cobertura**: `updater` está por debajo del 80% en statements/lines y
  `sys.ts` ~42%; añadir threshold por paquete.

**Posibles implementaciones**: cache con lock/atomic write, verificación de
firma/registry alternativo, notificación con enlace de changelog, soporte
Deno/Bun y modo solo-caché sin red.

### `packages/bench` (`@clippium/bench`)

- **A — Build bloqueado por `esbuild` sin aprobar**: `pnpm build` avisa
  `Packages awaiting approval: esbuild`; añadir `esbuild` a
  `allowBuilds`/devDependencies del bench y usar `tsx` desde
  `devDependencies` en lugar de `pnpx` (evita descargas y versiones no
  fijadas).
- **M — Benchmarks no reproducible en CI**: scripts `pnpx tsx ...` y salida
  a `docs/guide/core/performance.md`; fijar versiones, añadir
  `pnpm --filter @clippium/bench dev` y documentar cómo regenerar las tablas
  (o mover el markdown a fuente dentro del paquete y generarlo con dovenv).
- **B — Cobertura/limpieza**: eliminar `@types/meow` ya hecho; revisar
  `scripts/build.ts`/`create-md.ts` para no usar `process.exit` y tipar
  resultados de tinybench.

**Posibles implementaciones**: comparativa automática en CI con umbral de
regresión, benchmark de `validate`/`parse`/`help` separados y publicación de
resultados en docs.

### Raíz del monorepo / infraestructura

- **A — CI y workflows incompletos frente a collectium**: `checks.yml` usa
  actions por tag (`@v6`, `@v5`, `@v4`) en vez de SHA; el `setup` action hace
  un checkout propio innecesario y `pnpm install --ignore-scripts` evita
  husky; no hay matriz Node, ni `codeql.yml`, `dependency-review.yml`,
  `osv-scanner.yml`, `security-updates.yml`, `dependabot.yml`, ni workflow
  manual de publicación. Replicar el esquema de collectium y fijar SHAs.
- **M — `checks.yml` descarga Playwright** (no hay `@playwright/test` en
  `package.json` ni e2e); eliminarlo o añadir los tests/dependencia reales.
- **M — `docs:links`**: añadir script de validación de enlaces (como
  `.dovenv/scripts/check-docs-links.mjs` de collectium) e incluirlo en
  `verify`/CI.
- **M — `pnpm-workspace.yaml`**: los overrides generados por `pnpm audit --fix`
  tienen rangos solapados/redundantes (avisos de pnpm al instalar); consolidar
  como en collectium (`minimatch`, `brace-expansion`, `js-yaml`, etc.) y
  documentar la política de dependencias en una guía `docs/guide/security.md`.
- **M — `AGENTS.md` / guía de contribución**: no existe `AGENTS.md` ni guía
  de desarrollo adaptada a clippium (collectium tiene normas explícitas:
  `~`, `minimumReleaseAge`, changesets lockstep, dovenv predocs, oxlint +
  Prettier). Añadirlas también en `docs/guide/development.md` y
  `docs/guide/contributing.md`.
- **M — Hooks de git**: `core.hooksPath` apunta a una ruta antigua
  (`/Users/angelo/clippium/.dovenv/husky/_`); revisar `prepare` y documentar
  `.dovenv/husky` (pre-commit con lint staged, commit-msg con commitlint).
- **M — Avisos de oxlint**: limpiar los `no-useless-fallback-in-spread`,
  `no-empty-file` y `no-unused-vars` pendientes (o ajustar reglas/ignores de
  forma justificada) para dejar `pnpm lint` sin ruido.
- **B — Publicación**: incluir `packages/schema` en los scripts
  `test:pkg:lint`/`test:pkg:types` si se publica; revisar `files`/`exports`
  de todos los paquetes y documentar provenance/trust policy.

**Posibles implementaciones siguiendo las normas del repo**:

- Completar el `docs/todo/v1.md` marcando lo hecho y enlazar este documento
  desde la guía de desarrollo.
- Workflow de seguridad semanal con `pnpm audit --fix` (rama + PR
  automático) y Dependabot agrupado (tooling/testing/build).
- `pnpm verify` como único comando de puerta local/CI (ya añadido) y
  `docs:links` dentro de él.
- Publicar `@clippium/schema` y docs con VitePress + llms.txt (ya existe plugin
  llmstxt) usando los sources de `packages/*/docs/` y regenerando con
  `pnpm predocs` (nunca editar `docs/guide/**` generados).

---

## 3. Checklist para próximos cambios

- [ ] `pnpm verify` en verde (typecheck + build + tests/coverage + lint +
      format check + audit).
- [ ] `pnpm build-doc` en verde si se toca documentación; editar siempre las
      fuentes (`packages/*/docs/`, JSDoc, `README` fuente) y regenerar con
      `pnpm predocs`.
- [ ] Añadir changeset en `.changeset/` para cambios visibles (los paquetes
      públicos van en lockstep con el grupo `fixed`).
- [ ] Mantener `~` en dependencias directas, `minimumReleaseAge: 1440`,
      lockfile comprometido y `pnpm install --frozen-lockfile` en CI.
- [ ] Prefijos `node:` para módulos nativos; no añadir nuevos `@ts-ignore`
      sin justificar; JSDoc en API pública.
- [ ] No reintroducir ESLint; usar `oxlint` + `prettier` + `dovenv lint staged`.
- [ ] Commits Conventional Commits con scopes del workspace.

---

## 4. Estado de ejecución (segunda pasada)

Se han ejecutado las mejoras concretas listadas en la sección 2:

- **Core**: defaults falsy (`0`, `false`, `''`) aplicados en flags; coerción de
  arrays/choices sin ramas muertas; mensajes de positional corregidos; no se
  mutan datos/parsed flags; flags/comandos/positionals totalmente ocultos no
  rompen el help; parser con `--`, valores negativos, comillas/escapes y
  `-f=value`; `HelpFormatter` con `theme` y `setAll` sin mutar la entrada;
  limpieza de utilidades vacías y comentarios ESLint; tests nuevos.
- **Toolkit**: converter ESM usa el parser JS/TS correcto; utilidades
  compartidas copiadas a `src/_shared` y eliminado el import cruzado
  `../preset/config/src`; parser JS tipado sin `any`/ESLint; parser TS sin
  `@ts-ignore`; OpenAPI con enum, requestBody y tipos mapeados; clase
  `JSONSchemaGeneric` (alias `JSONSchemaGneneric`); datos JSON de schema vía
  subpath oficial; plantillas `add`/`init` con `tsconfig`, build `tsc`,
  scripts coherentes y versión real; CLI sin mutar `cli.data` y con error de
  config propagado; `findAndImport` solo ignora módulos inexistentes; Markdown
  con positionals/ejemplos/more/deprecated/alias/grupos; typos y redundancias
  eliminadas; tests de `index`, `data`, `ESMFunctions`, etc.
- **Preset default / colored / config**: versión indefinida no imprime
  `undefined`; `formatter` de colored delega en el `theme` de core; config
  corrige positionals, `Any` local, defaults falsy y choices numéricas, carga
  `.ts` con `stripTypeScriptTypes`, propaga errores de parseo y crea
  directorios al escribir; tests añadidos.
- **Schema**: `exports` para `./clippium-data.json`, tests de validación con
  `@cfworker/json-schema`, dependencia de orden con `clippium`, incluido en
  `test:pkg:lint`.
- **Color**: tests de reexport, instancia sin color y detección.
- **i18n**: instancia aislada por `createInstance()`, sin `@ts-ignore`,
  `changeLang` valida idiomas, detector guardado si no existe `process`,
  scripts corregidos y tests de aislamiento/entorno.
- **Updater**: `onExit` con `beforeExit`/`once` y errores controlados; caché
  con `node:`, `mkdir`, escritura atómica, claves namespaced en browser y
  limpieza sin `localStorage.clear()`; SemVer de prerelease numérica y build
  ignorado; fetch con timeout/headers; selección de versión estable; opción
  `quiet`; tests añadidos.
- **Bench**: `tsx` y dependencias de workspace declaradas, scripts sin `pnpx`.
- **Infra**: workflows de seguridad (CodeQL, dependency-review, OSV-Scanner,
  security-updates), Dependabot, `docs:links` con script de validación,
  `AGENTS.md`, guías `docs/guide/development.md` y `contributing.md` enlazadas
  en el sidebar, build secuencial, `test:pkg` con schema, thresholds de
  cobertura por paquete, lint sin avisos, `.prettierignore` para docs
  generadas y cambioset.

Siguen como **propuestas futuras** (no ejecutadas por ser refactors mayores):
extraer un paquete interno `@clippium/utils` para eliminar la duplicación
restante entre preset-config y toolkit, completar el mapeo OpenAPI de tags y
schemas complejos, y las features roadmap de cada paquete (completions, hooks,
etc.).

## 5. Converters añadidos

- **`openapi from-data`**: `OpenAPI.convertFromData` genera documentos OpenAPI
  3.0.3/3.1.0 desde `ClippiumData` (comandos como paths, subcomandos HTTP como
  métodos, flags como query params/requestBody, positionals como path params,
  salida JSON/YAML según extensión y flag `--version`).
- **Postman Collection v2.1 (`postman`)**: converter bidireccional
  (`to-data` / `from-data`) con carpetas para comandos anidados, query params,
  path variables y bodies raw.
- **GraphQL SDL (`graphql`)**: genera un schema GraphQL con `Query`, enums para
  `choices`, descripciones, defaults y `@deprecated`.
- Ambos nuevos converters están registrados en la CLI (`postman`, `graphql`),
  exportados en la API del toolkit y cubiertos con tests.

## 6. Rendimiento, tamaño y velocidad

- **Parser y Finder**:
    - `ParserArgv` evita regex por token y usa comprobaciones `charCode` para flags, valores numéricos negativos y espacios; sigue siendo single-pass.
    - `Finder` mantiene búsquedas directas O(1) para flags/comandos raíz y construye índices perezosos (reutilizables por instancia) para árboles anidados, con la misma precedencia que la búsqueda recursiva anterior.
    - `Parser` recorre flags con `for...in` evitando la creación de arrays de `Object.entries`.
- **Tamaño**:
    - `clippium` sigue con **0 dependencias runtime**, ESM-only, `sideEffects: false` y un único `dist/index.mjs` minificado (~14.4 kB raw / ~4.8 kB gzip / ~4.4 kB brotli).
    - Nuevo script `pnpm test:size` (`.dovenv/scripts/check-size.mjs`) que valida presupuestos raw/gzip/brotli, cero dependencias runtime y muestra tamaños de los `dist` de todos los paquetes públicos. Se ejecuta dentro de `pnpm test`/`pnpm verify`.
- **Benchmarks y documentación**:
    - Nuevo benchmark de core (`packages/bench/src/core.ts`): `parse`, `parse+validate` y `help`.
    - `packages/bench/scripts/create-md.ts` genera `docs/guide/core/performance.md` con secciones de rendimiento, tamaño y velocidad, tabla de tamaño del bundle, resultados de core bench y recomendaciones para CLIs rápidos.
    - `packages/core/docs/index.md` documenta los puntos clave de rendimiento/tamaño/velocidad y enlaza a `performance.md`.
