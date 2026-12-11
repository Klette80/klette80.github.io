// Regressionstest: ire, Perfekt Indikativ Aktiv (früher „istiit“ in der 2. Person Singular).
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const test = require('node:test');

const html = fs.readFileSync(path.join(__dirname, '..', 'index.html'), 'utf8');

test('ire: Perfekt 2. Sg. lautet isti (iisti als Nebenform akzeptiert)', () => {
  assert.doesNotMatch(html, /istiit/);
  assert.match(html, /perfekt:\["ii","isti","iit","iimus","istis","ierunt"\]/);
  assert.match(html, /FORM_VARIANTEN=\{isti:\["iisti"\],istis:\["iistis"\]\}/);
});
