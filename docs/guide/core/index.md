# clippium

Command Line Interface with Powerful and Pristine Operations

::: code-group

```bash [npm]
npm install clippium
```

```bash [pnpm]
pnpm install clippium
```

```bash [yarn]
yarn add clippium
```

```bash [bun]
bun add clippium
```

```bash [deno]
deno add clippium
```

:::

## 🚀 Performance, size and speed

Clippium is built to be fast, tiny and dependency-free:

- **Zero runtime dependencies** and a single minified ESM entry point (`sideEffects: false`, tree-shakeable).
- **Small footprint**: the core bundle stays below 5.5 kB gzip (checked with `pnpm test:size`).
- **Fast startup and parsing**: single-pass argv parser, no framework initialization and no synchronous I/O.
- **O(1) root lookups** with lazy indexes for nested commands and flags.
- **On-demand help rendering** and **opt-in validation** (`parse`, `validate`, `parseAndValidate`).
- **Runs everywhere**: works in **Node.js, Deno, Bun and browsers** with the same runtime-agnostic ESM API and no Node-only dependencies in the core.

[Read more](performance.md)

## ➕ More

- 📖 [API Docs](api.md)
- 📦 [NPM](https://www.npmjs.com/package/clippium)
