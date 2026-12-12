#!/usr/bin/env node
import { readFileSync } from 'node:fs';
import { run } from '../src/cli.ts';

const result = run(process.argv.slice(2), (file) => readFileSync(file ?? 0, 'utf8'), process.env);
process.stdout.write(result.stdout);
process.stderr.write(result.stderr);
process.exitCode = result.exitCode;
