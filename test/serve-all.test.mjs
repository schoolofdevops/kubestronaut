import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, mkdirSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { makeServer, parseArgs } from '../scripts/serve-all.mjs';

function put(root, rel, text) {
  const p = join(root, rel);
  mkdirSync(join(p, '..'), { recursive: true });
  writeFileSync(p, text);
}

test('landing at /, course at /cka/, 404 from landing, no traversal', async () => {
  const land = mkdtempSync(join(tmpdir(), 'l-')); const cka = mkdtempSync(join(tmpdir(), 'c-'));
  put(land, 'index.html', 'LANDING'); put(land, '404.html', 'LANDING404'); put(land, 'about/index.html', 'ABOUT');
  put(cka, 'index.html', 'CKA'); put(cka, 'docs/x/index.html', 'CKADOC');
  const srv = makeServer({ landing: land, courses: { cka } });
  await new Promise((r) => srv.listen(0, '127.0.0.1', r));
  const base = `http://127.0.0.1:${srv.address().port}`;
  const get = async (p, o) => { const r = await fetch(base + p, o); return [r.status, await r.text()]; };
  assert.deepEqual(await get('/'), [200, 'LANDING']);
  assert.deepEqual(await get('/about/'), [200, 'ABOUT']);
  assert.deepEqual(await get('/cka/'), [200, 'CKA']);
  assert.deepEqual(await get('/cka/docs/x/'), [200, 'CKADOC']);
  assert.deepEqual(await get('/ckad/'), [404, 'LANDING404']);
  assert.deepEqual(await get('/cka/nope/'), [404, 'LANDING404']);
  assert.equal((await get('/cka/..%2f..%2fetc/passwd'))[0], 404);
  const r = await fetch(base + '/cka', { redirect: 'manual' });
  assert.equal(r.status, 301);
  srv.close();
});

test('parseArgs', () => {
  const o = parseArgs(['--port', '9000', '--course', 'cka=/a/b']);
  assert.equal(o.port, 9000); assert.deepEqual(o.courses, { cka: '/a/b' });
  assert.throws(() => parseArgs(['--course', 'bad']));
});
