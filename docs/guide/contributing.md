# Contributing

Thanks for your interest in contributing to Clippium.

## Workflow

1. Create a branch from `main`.
2. Make focused changes with tests and documentation.
3. Run `pnpm verify`; run `pnpm build-doc` when documentation changes.
4. Add a changeset in `.changeset/` for user-visible changes.
5. Open a pull request using Conventional Commits.

## Code style

- Format with Prettier: tabs of 4, single quotes, no semicolons, trailing commas, print width 120.
- Lint with oxlint: `pnpm lint`. Avoid adding new warnings or `@ts-ignore` comments.
- Use strict TypeScript and `import type` for type-only imports.
- Use `node:` prefixes for Node.js built-in modules.
- Add JSDoc to public APIs; documentation is generated with dovenv.

## Documentation

Edit documentation sources, never generated files:

- `packages/<pkg>/docs/index.md` — package guide.
- JSDoc in source files — API reference.
- `docs/guide/development.md`, `docs/guide/contributing.md` — manual guides.

Then regenerate and validate:

```bash
pnpm exec dovenv predocs
pnpm format
pnpm build-doc
pnpm docs:links
```

## Changesets

All `clippium` and `@clippium/*` packages are versioned together as a fixed group. Create a changeset for every user-visible change:

```bash
pnpm exec changeset
```

## Pull request checklist

- [ ] `pnpm verify` passes.
- [ ] `pnpm build-doc` passes when documentation changes.
- [ ] New/changed public APIs have JSDoc and types.
- [ ] A changeset is included for user-visible changes.
- [ ] No secrets or generated build artifacts are committed.
