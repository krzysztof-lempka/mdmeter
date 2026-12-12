// Reads options, runs the pipeline and returns what to print.

import { parseArgs } from 'node:util';
import { parseDiff } from './diff.ts';
import { computeMetrics } from './metrics.ts';
import { renderReport } from './render.ts';

export interface CliResult {
  stdout: string;
  stderr: string;
  exitCode: number;
}

export const USAGE = `Usage: git diff | mdmeter [options]
       mdmeter [options] <file.diff>

Options:
  --width <n>      Width of the bar in characters (default 40)
  --max-lines <n>  Warn when more lines than this are added (default 400)
  --no-color       Disable colors (also honors NO_COLOR)
  -h, --help       Show this help
`;

/** `readInput` gets the file name from the command line, or undefined for stdin. */
export function run(
  argv: string[],
  readInput: (file: string | undefined) => string,
  env: Record<string, string | undefined> = {},
): CliResult {
  let parsed;
  try {
    parsed = parseArgs({
      args: argv,
      allowPositionals: true,
      options: {
        width: { type: 'string', default: '40' },
        'max-lines': { type: 'string', default: '400' },
        color: { type: 'boolean', default: true },
        'no-color': { type: 'boolean', default: false },
        help: { type: 'boolean', short: 'h', default: false },
      },
    });
  } catch (err) {
    return { stdout: '', stderr: `${(err as Error).message}\n\n${USAGE}`, exitCode: 2 };
  }

  const { values, positionals } = parsed;
  if (values.help) return { stdout: USAGE, stderr: '', exitCode: 0 };

  const width = Number(values.width);
  if (!Number.isInteger(width) || width < 10 || width > 200) {
    return { stdout: '', stderr: '--width must be an integer between 10 and 200\n', exitCode: 2 };
  }

  const maxLines = Number(values['max-lines']);
  if (!Number.isInteger(maxLines) || maxLines < 1) {
    return { stdout: '', stderr: '--max-lines must be a positive integer\n', exitCode: 2 };
  }

  const color = values.color && !values['no-color'] && !env.NO_COLOR;
  if (positionals.length > 1) return { stdout: '', stderr: `expected at most one diff file\n\n${USAGE}`, exitCode: 2 };
  const metrics = computeMetrics(parseDiff(readInput(positionals[0])));
  return { stdout: renderReport(metrics, { width, color, maxLines }), stderr: '', exitCode: 0 };
}
