# mdmeter

Shows how much of a change is markdown and how much is code.

Pipe a unified diff into it and get a stacked bar, a per-category table, the share of documentation in the added lines, and a warning when the change is too large to review comfortably.

```
$ git diff main | mdmeter
mdmeter: 6 files, +8 -5

[███████████████▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▒▒▒▒▒░░░░░]

  █ markdown       +3      -1   37.5%
  ▓ spec           +3      -0   37.5%
  ▒ code           +1      -3   12.5%
  ░ other          +1      -1   12.5%

docs share: 75.0%
```

## Categories

| Category | Files |
| --- | --- |
| markdown | `.md`, `.mdx`, `.markdown` |
| spec | markdown inside `specs/`, `.specify/` or `openspec/` |
| code | common source extensions (`.ts`, `.py`, `.go`, `.css`, ...) |
| other | everything else (config, lock files, binaries) |

## Usage

```
git diff | mdmeter [options]
mdmeter [options] <file.diff>

--width <n>       width of the bar (default 40)
--max-lines <n>   warn when more lines than this are added (default 400)
--no-color        plain output (NO_COLOR is honored too)
```

## Development

Requires Node.js 22.18 or newer (runs TypeScript directly, no build step).

```
npm install
npm test           # unit tests, fixtures in test/fixtures
npm run typecheck
node bin/mdmeter.ts test/fixtures/mixed.diff
```
