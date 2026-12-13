import { test } from 'node:test';
import assert from 'node:assert/strict';
import { parseDiff } from '../src/diff.ts';
import { computeMetrics } from '../src/metrics.ts';
import { barCells, docShare, docShareColor, renderReport, shares, summarize } from '../src/render.ts';
import { fixture } from './helpers.ts';

const mixed = () => computeMetrics(parseDiff(fixture('mixed.diff')));

test('shares are percentages of added lines', () => {
  assert.deepEqual(shares(mixed()), { markdown: 37.5, spec: 37.5, code: 12.5, other: 12.5 });
});

test('docs share counts markdown and spec', () => {
  assert.equal(docShare(mixed()), 75);
  assert.equal(docShare(computeMetrics(parseDiff(fixture('code-only.diff')))), 0);
});

test('docs share color', () => {
  assert.equal(docShareColor(0), 'green');
  assert.equal(docShareColor(25), 'green');
  assert.equal(docShareColor(25.1), 'yellow');
  assert.equal(docShareColor(50), 'yellow');
  assert.equal(docShareColor(80), 'red');
});

test('bar always fills the width', () => {
  for (const width of [10, 33, 40, 77]) {
    const cells = barCells(mixed(), width);
    assert.equal(Object.values(cells).reduce((a, b) => a + b, 0), width);
  }
});

test('report without colors', () => {
  const out = renderReport(mixed(), { width: 16, color: false, maxLines: 400 });
  const rule = '─'.repeat(49);
  assert.equal(
    out,
    [
      'mdmeter  6 files · +8 -5',
      rule,
      '██████▓▓▓▓▓▓▒▒░░',
      '',
      '  █ markdown  █████░░░░░░░      +3     -1   37.5%',
      '  ▓ spec      █████░░░░░░░      +3     -0   37.5%',
      '  ▒ code      ██░░░░░░░░░░      +1     -3   12.5%',
      '  ░ other     ██░░░░░░░░░░      +1     -1   12.5%',
      rule,
      'docs share  75.0%',
      '',
    ].join('\n'),
  );
});

test('colors the docs share', () => {
  const out = renderReport(mixed(), { width: 16, color: true, maxLines: 400 });
  assert.match(out, /docs share.*75\.0%/);
  assert.match(out, /\x1b\[38;2;248;113;113m75\.0%/);
});

test('empty diff', () => {
  assert.equal(renderReport(computeMetrics([]), { width: 16, color: false, maxLines: 400 }), 'mdmeter: empty diff\n');
});

test('summary of a small change has no warnings', () => {
  const s = summarize(mixed(), { maxLines: 400 });
  assert.equal(s.docShare, 75);
  assert.equal(s.docShareColor, 'red');
  assert.deepEqual(s.warnings, []);
});

test('warns about large changes', () => {
  assert.deepEqual(summarize(mixed(), { maxLines: 8 }).warnings, []);
  assert.deepEqual(summarize(mixed(), { maxLines: 7 }).warnings, [
    'large change: 8 added lines (max 7), consider splitting it',
  ]);
});

test('report lists warnings last', () => {
  const out = renderReport(mixed(), { width: 16, color: false, maxLines: 5 });
  assert.ok(out.endsWith('docs share  75.0%\n▲ large change: 8 added lines (max 5), consider splitting it\n'));
});
