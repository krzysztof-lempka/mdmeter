import { test } from 'node:test';
import assert from 'node:assert/strict';
import { classifyPath } from '../src/classify.ts';

test('markdown files', () => {
  assert.equal(classifyPath('README.md'), 'markdown');
  assert.equal(classifyPath('docs/Guide.MDX'), 'markdown');
});

test('markdown under spec folders is spec', () => {
  assert.equal(classifyPath('openspec/changes/x/proposal.md'), 'spec');
  assert.equal(classifyPath('.specify/memory/constitution.md'), 'spec');
  assert.equal(classifyPath('packages/api/specs/001-login/plan.md'), 'spec');
});

test('code files', () => {
  assert.equal(classifyPath('src/index.ts'), 'code');
  assert.equal(classifyPath('styles/site.scss'), 'code');
});

test('everything else', () => {
  assert.equal(classifyPath('package.json'), 'other');
  assert.equal(classifyPath('specs/fixture.json'), 'other');
  assert.equal(classifyPath('Makefile'), 'other');
});
