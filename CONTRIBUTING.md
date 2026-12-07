# Contributing to C.A.R.D.S.

Thank you for contributing to C.A.R.D.S. Follow these engineering and workflow rules to keep the repository clean, predictable, and verifiable.

## Workflow Rules

1. **One Issue per PR**: Each Pull Request must address a single tracked issue and reference it in the body (for example, `Closes #1`).
2. **Branch Naming**: Use `<type>/US-XXX-short-description` (for example, `chore/US-001-monorepo-foundation`, `feat/US-002-token-scale`).
3. **PR Title Format**: Prefix every PR title with its user story ID: `[US-XXX] Concise imperative summary`.

## Quality Gates

Before opening or updating a Pull Request, run:

```bash
pnpm check
```

`pnpm check` executes:

1. `pnpm hygiene`: Verifies SemVer parity across all workspaces, `packages/core/src/version.ts`, `README.md`, and `README.es.md`, plus UTF-8 and no-emoji hygiene.
2. `pnpm typecheck`: Runs strict TypeScript checks (`tsc --noEmit`) across all workspaces.
3. `pnpm test`: Runs unit tests via Node's built-in test runner (`node --test`).
4. `pnpm build`: Builds `@cards/css`, `@cards/core`, `@cards/vanilla`, and `@cards/docs`.

## SemVer and Release Parity

- All workspace packages and root `package.json` share a single synchronized SemVer version.
- Update `CHANGELOG.md` using Keep a Changelog format whenever user-facing changes land.
- Keep `README.md` and `README.es.md` in strict parity.

## Repository Hygiene

- All tracked text files must be valid UTF-8.
- Do not include emoji characters (`Extended_Pictographic`) or Unicode replacement characters (`U+FFFD`) in source, CSS, JSON, YAML, or Markdown files.
- Never commit build outputs (`dist/`), `node_modules/`, or temporary files.
