// Turns metrics into terminal output: a stacked bar, a per-category table, the docs share and warnings.

import type { Category, Metrics } from './metrics.ts';

export interface RenderOptions {
  width: number;
  color: boolean;
  /** Added lines above which the change is reported as large. */
  maxLines: number;
}

/** Derived figures the report shows, computed once from the metrics. */
export interface Summary {
  shares: Record<Category, number>;
  docShare: number;
  docShareColor: Color;
  warnings: string[];
}

export type Color = 'blue' | 'magenta' | 'green' | 'gray' | 'yellow' | 'red';

const ANSI: Record<Color | 'bold' | 'reset', string> = {
  blue: '\x1b[34m',
  magenta: '\x1b[35m',
  green: '\x1b[32m',
  gray: '\x1b[90m',
  yellow: '\x1b[33m',
  red: '\x1b[31m',
  bold: '\x1b[1m',
  reset: '\x1b[0m',
};

const ORDER: Category[] = ['markdown', 'spec', 'code', 'other'];

const SEGMENT: Record<Category, { char: string; color: Color }> = {
  markdown: { char: '█', color: 'blue' },
  spec: { char: '▓', color: 'magenta' },
  code: { char: '▒', color: 'green' },
  other: { char: '░', color: 'gray' },
};

// Docs share (markdown + spec, % of added lines) is colored by these levels.
const DOC_SHARE_LEVELS: { upTo: number; color: Color }[] = [
  { upTo: 25, color: 'green' },
  { upTo: 50, color: 'yellow' },
  { upTo: Infinity, color: 'red' },
];

/** Percentage of added lines per category, rounded to one decimal. */
export function shares(m: Metrics): Record<Category, number> {
  const result = {} as Record<Category, number>;
  for (const c of ORDER) {
    result[c] = m.added === 0 ? 0 : round1((m.totals[c].added / m.added) * 100);
  }
  return result;
}

/** Markdown plus spec, as a percentage of added lines. */
export function docShare(m: Metrics): number {
  if (m.added === 0) return 0;
  return round1(((m.totals.markdown.added + m.totals.spec.added) / m.added) * 100);
}

export function docShareColor(percent: number): Color {
  return DOC_SHARE_LEVELS.find((level) => percent <= level.upTo)!.color;
}

export function summarize(m: Metrics, opts: Pick<RenderOptions, 'maxLines'>): Summary {
  const docs = docShare(m);
  const warnings: string[] = [];
  if (m.added > opts.maxLines) {
    warnings.push(`large change: ${m.added} added lines (max ${opts.maxLines}), consider splitting it`);
  }
  return { shares: shares(m), docShare: docs, docShareColor: docShareColor(docs), warnings };
}

/** Splits `width` cells across categories, largest remainder first, so the bar is always full. */
export function barCells(m: Metrics, width: number): Record<Category, number> {
  const cells = {} as Record<Category, number>;
  if (m.added === 0) {
    for (const c of ORDER) cells[c] = 0;
    return cells;
  }
  const exact = ORDER.map((c) => ({ c, v: (m.totals[c].added / m.added) * width }));
  let used = 0;
  for (const { c, v } of exact) {
    cells[c] = Math.floor(v);
    used += cells[c];
  }
  const byRemainder = [...exact].sort((a, b) => (b.v % 1) - (a.v % 1));
  for (let i = 0; used < width && i < byRemainder.length; i++, used++) {
    cells[byRemainder[i].c]++;
  }
  return cells;
}

export function renderReport(m: Metrics, opts: RenderOptions): string {
  const paint = (text: string, color: Color | 'bold') =>
    opts.color ? `${ANSI[color]}${text}${ANSI.reset}` : text;

  if (m.files.length === 0) return 'mdmeter: empty diff\n';

  const lines: string[] = [];
  lines.push(paint(`mdmeter: ${m.files.length} files, +${m.added} -${m.removed}`, 'bold'));
  lines.push('');

  const cells = barCells(m, opts.width);
  const bar = ORDER.map((c) => paint(SEGMENT[c].char.repeat(cells[c]), SEGMENT[c].color)).join('');
  lines.push(`[${bar}]`);
  lines.push('');

  const summary = summarize(m, opts);
  const pct = summary.shares;
  for (const c of ORDER) {
    const t = m.totals[c];
    if (t.added === 0 && t.removed === 0) continue;
    const label = paint(SEGMENT[c].char, SEGMENT[c].color) + ' ' + c.padEnd(9);
    lines.push(`  ${label} ${('+' + t.added).padStart(7)} ${('-' + t.removed).padStart(7)} ${pct[c].toFixed(1).padStart(6)}%`);
  }
  lines.push('');

  lines.push(`docs share: ${paint(summary.docShare.toFixed(1) + '%', summary.docShareColor)}`);

  for (const warning of summary.warnings) {
    lines.push(paint(`warning: ${warning}`, 'yellow'));
  }

  return lines.join('\n') + '\n';
}

function round1(n: number): number {
  return Math.round(n * 10) / 10;
}
