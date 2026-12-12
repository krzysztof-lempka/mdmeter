import { test } from 'node:test';
import assert from 'node:assert/strict';
import { run } from '../src/cli.ts';
import { fixture } from './helpers.ts';

const stdin = (name: string) => () => fixture(name);

test('prints the report', () => {
  const r = run(['--no-color'], stdin('mixed.diff'));
  assert.equal(r.exitCode, 0);
  assert.match(r.stdout, /docs share: 75\.0%/);
});

test('reads a diff file given as argument', () => {
  const r = run(['--no-color', 'mixed.diff'], (file) => fixture(file!));
  assert.match(r.stdout, /6 files/);
});

test('honors NO_COLOR', () => {
  const r = run([], stdin('mixed.diff'), { NO_COLOR: '1' });
  assert.doesNotMatch(r.stdout, /\x1b\[/);
});

test('rejects a bad width', () => {
  const r = run(['--width', '3'], stdin('mixed.diff'));
  assert.equal(r.exitCode, 2);
  assert.match(r.stderr, /--width/);
});

test('rejects unknown options', () => {
  const r = run(['--frobnicate'], stdin('mixed.diff'));
  assert.equal(r.exitCode, 2);
});

test('--max-lines sets the large-change limit', () => {
  const r = run(['--no-color', '--max-lines', '5'], stdin('mixed.diff'));
  assert.match(r.stdout, /warning: large change: 8 added lines \(max 5\)/);
  assert.equal(run(['--max-lines', '0'], stdin('mixed.diff')).exitCode, 2);
});

test('help', () => {
  assert.match(run(['--help'], stdin('mixed.diff')).stdout, /Usage/);
});
