# mdmeter: project rules

## Architecture

Pipeline: `bin/mdmeter.ts` → `cli` → `diff` → `metrics` (uses `classify`) → `render`.

| Module | Owns |
| --- | --- |
| `src/diff.ts` | Parsing unified diff text into per-file added/removed counts. Knows nothing about file types. |
| `src/classify.ts` | Mapping a file path to a category (markdown, spec, code, other). |
| `src/metrics.ts` | Aggregating per-file counts into totals per category. |
| `src/render.ts` | Terminal output: bar, per-category table, percentages, colors. |
| `src/cli.ts` | Option parsing and wiring the pipeline. Returns stdout/stderr/exit code; no direct I/O. |
| `bin/mdmeter.ts` | Process I/O only (stdin, files, exit code). |

- One file per module. No cyclic imports.
- Only `bin/` touches the process, file system or environment.

## Non-functional requirements

- Zero runtime dependencies.
- Works offline; never calls the network.
- A 50,000-line diff is processed in under one second.
- Same input and options give byte-identical output.
- Colors only when enabled; `--no-color` and `NO_COLOR` turn them off.

## Coding standards

- TypeScript, `strict`. Erasable syntax only (no `enum`, `namespace`, parameter properties): Node runs the `.ts` files directly.
- Relative imports include the `.ts` extension; type-only imports use `import type`.
- Named exports, small pure functions.
- Every behavior change comes with tests (`node:test`, fixtures in `test/fixtures/`).
- `npm test` and `npm run typecheck` must pass before a change is done.
