// Aggregates per-file line counts into totals per category.

import { CATEGORIES, classifyPath, type Category } from './classify.ts';
import type { FileDiff } from './diff.ts';

export type { Category } from './classify.ts';

export interface LineCount {
  added: number;
  removed: number;
}

export interface FileStat extends FileDiff {
  category: Category;
}

export interface Metrics {
  files: FileStat[];
  totals: Record<Category, LineCount>;
  added: number;
  removed: number;
}

export function computeMetrics(diffs: FileDiff[]): Metrics {
  const totals = Object.fromEntries(
    CATEGORIES.map((c) => [c, { added: 0, removed: 0 }]),
  ) as Record<Category, LineCount>;

  const files = diffs.map((d) => ({ ...d, category: classifyPath(d.path) }));
  for (const f of files) {
    totals[f.category].added += f.added;
    totals[f.category].removed += f.removed;
  }

  return {
    files,
    totals,
    added: files.reduce((sum, f) => sum + f.added, 0),
    removed: files.reduce((sum, f) => sum + f.removed, 0),
  };
}
