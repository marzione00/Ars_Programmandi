import { test } from 'node:test';
import assert from 'node:assert/strict';
import { rQuote } from '../../site/assets/common/webr.mjs';
import { safeFilename, scriptName, validPath } from '../../site/assets/common/paths.mjs';
import { packageNames } from '../../site/assets/bench/checks.mjs';
import { selectedCode, tokenize } from '../../site/assets/common/r-code.mjs';
import { makeZip, readZip, crc32 } from '../../site/assets/common/zip.mjs';
const enc = new TextEncoder();
const dec = new TextDecoder();
test('quote R: control and direction characters are written as escapes', () =>
  assert.equal(rQuote('a\x01b\u202ec\u2066'), '"a\\u0001b\\u202ec\\u2066"'));
test('quote R: quotes, slash, newlines', () => assert.equal(rQuote('a"\\b\n'), '"a\\"\\\\b\\n"'));
test('paths and package names', () => {
  for (const p of ['../x', 'x/../y', '/x', 'a\\b', 'a//b', 'a:', 'x\0']) assert.equal(validPath(p), false);
  assert.equal(validPath('dati/caffè.csv'), true);
  assert.equal(safeFilename('x/y'), false);
  assert.equal(scriptName('abc'), 'abc.R');
  assert.deepEqual(packageNames('ggplot2, dplyr ggplot2'), ['ggplot2', 'dplyr']);
  assert.throws(() => packageNames('foo;bar'));
});
test('source selection and lossless syntax highlighting', () => {
  const x = 'x <- 1\n# test\nprint("<x>")\n';
  assert.equal(selectedCode(x, 11, 11), '# test');
  assert.equal(selectedCode(x, 0, 6), 'x <- 1');
  assert.equal(
    tokenize(x)
      .map(a => a[1])
      .join(''),
    x,
  );
  assert.ok(tokenize(x).some(a => a[0] === 'comment'));
  assert.ok(tokenize(x).some(a => a[0] === 'string'));
});
test('ZIP round trip with Unicode and binary content', async () => {
  const zip = makeZip([
    ['dati/caffè.csv', enc.encode('x,y\n1,2')],
    ['workspace.RData', Uint8Array.of(0, 1, 255)],
  ]);
  const res = readZip(await zip.arrayBuffer());
  assert.equal(dec.decode(res.get('dati/caffè.csv')), 'x,y\n1,2');
  assert.deepEqual([...res.get('workspace.RData')], [0, 1, 255]);
  assert.equal(crc32(enc.encode('123456789')), 0xcbf43926);
});
test('ZIP rejects duplicate, path traversal and corrupted data', async () => {
  assert.throws(() => makeZip([['../bad', enc.encode('x')]]));
  assert.throws(() =>
    makeZip([
      ['a', enc.encode('a')],
      ['a', enc.encode('b')],
    ]),
  );
  const z = new Uint8Array(await makeZip([['a', enc.encode('x')]]).arrayBuffer());
  z[31] ^= 1;
  assert.throws(() => readZip(z.buffer));
});
