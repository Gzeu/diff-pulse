import test from 'node:test';
import assert from 'node:assert/strict';
import { parseDiff, renderMarkdown, renderJson } from '../src/core.js';

const sample = [
  'diff --git a/src/app.js b/src/app.js',
  '--- a/src/app.js',
  '+++ b/src/app.js',
  '@@ -1,2 +1,3 @@',
  '-old()',
  '+new()',
  '+console.log("debug")'
].join('\n');
test('counts added and removed lines', () => {
  const r = parseDiff(sample);
  assert.equal(r.files.length, 1);
  assert.equal(r.totals.added, 2);
  assert.equal(r.totals.removed, 1);
  assert.equal(r.files[0].hunks, 1);
});
test('flags CI workflow paths', () => {
  const r = parseDiff('diff --git a/.github/workflows/ci.yml b/.github/workflows/ci.yml\n+++ b/.github/workflows/ci.yml\n@@ -1 +1 @@\n+a');
  assert.equal(r.risks.some(x => /CI workflow/.test(x.label)), true);
});
test('flags secret-shaped additions', () => {
  const r = parseDiff('+++ b/x.js\n+const k = "github_pat_' + 'a'.repeat(30) + '"');
  assert.equal(r.risks.some(x => /secret/i.test(x.label)), true);
  assert.equal(r.level, 'high');
});
test('renders Markdown and JSON', () => {
  const r = parseDiff(sample);
  assert.match(renderMarkdown(r), /Files/);
  assert.equal(JSON.parse(renderJson(r)).files.length, 1);
});
