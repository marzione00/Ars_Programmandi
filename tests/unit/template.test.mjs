import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createHash } from 'node:crypto';

// The look follows the site of the course on computer architecture. Colours, typefaces, symbols and icons
// change only on purpose: whoever changes them updates tests/fixtures/template-baseline.json.
test('theme, typefaces, symbols and icons remain unchanged', () => {
  const baseline = JSON.parse(
    readFileSync(new URL('../fixtures/template-baseline.json', import.meta.url), 'utf8'),
  );
  for (const [name, expected] of Object.entries(baseline.sha256)) {
    const data = readFileSync(new URL('../../site/' + name, import.meta.url));
    assert.equal(createHash('sha256').update(data).digest('hex'), expected, name);
  }
});
