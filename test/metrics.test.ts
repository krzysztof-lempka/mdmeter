import { test } from 'node:test';
import assert from 'node:assert/strict';
import { parseDiff } from '../src/diff.ts';
import { computeMetrics } from '../src/metrics.ts';
import { fixture } from './helpers.ts';

test('totals per category', () => {
  const m = computeMetrics(parseDiff(fixture('mixed.diff')));
  assert.deepEqual(m.totals, {
    markdown: { added: 3, removed: 1 },
    spec: { added: 3, removed: 0 },
    code: { added: 1, removed: 3 },
    other: { added: 1, removed: 1 },
  });
  assert.equal(m.added, 8);
  assert.equal(m.removed, 5);
});

test('each file carries its category', () => {
  const m = computeMetrics(parseDiff(fixture('mixed.diff')));
  assert.equal(m.files.find((f) => f.path === 'src/app.ts')?.category, 'code');
  assert.equal(m.files.find((f) => f.path === 'assets/logo.png')?.category, 'other');
});

test('empty diff', () => {
  const m = computeMetrics([]);
  assert.equal(m.added, 0);
  assert.equal(m.files.length, 0);
});
