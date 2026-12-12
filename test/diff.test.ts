import { test } from 'node:test';
import assert from 'node:assert/strict';
import { parseDiff } from '../src/diff.ts';
import { fixture } from './helpers.ts';

test('counts added and removed lines per file', () => {
  const files = parseDiff(fixture('mixed.diff'));
  assert.deepEqual(
    files.map((f) => [f.path, f.added, f.removed]),
    [
      ['README.md', 3, 1],
      ['src/app.ts', 1, 1],
      ['openspec/changes/add-login/proposal.md', 3, 0],
      ['assets/logo.png', 0, 0],
      ['old.js', 0, 2],
      ['package.json', 1, 1],
    ],
  );
});

test('marks binary files', () => {
  const logo = parseDiff(fixture('mixed.diff')).find((f) => f.path === 'assets/logo.png');
  assert.equal(logo?.binary, true);
});

test('keeps the old path for deleted files', () => {
  const files = parseDiff(fixture('mixed.diff'));
  assert.ok(files.some((f) => f.path === 'old.js' && f.removed === 2));
});

test('does not mistake front matter for file headers', () => {
  const files = parseDiff(fixture('front-matter.diff'));
  assert.deepEqual(
    files.map((f) => [f.path, f.added, f.removed]),
    [
      ['docs/guide.md', 5, 0],
      ['docs/old.md', 0, 3],
      ['src/a.ts', 1, 1],
      ['notes/b.md', 1, 1],
    ],
  );
});

test('returns no files for empty input', () => {
  assert.deepEqual(parseDiff(''), []);
});
