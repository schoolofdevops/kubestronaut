import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, mkdirSync, writeFileSync, existsSync, readFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { publish } from '../scripts/publish-landing.mjs';

const tmp = () => mkdtempSync(join(tmpdir(), 'landing-'));
function put(root, rel, text = rel) {
  const p = join(root, rel);
  mkdirSync(join(p, '..'), { recursive: true });
  writeFileSync(p, text);
}

test('course folders survive, stale landing files go, CNAME and .nojekyll exist', () => {
  const tree = tmp();
  const b1 = tmp();
  put(b1, 'index.html', 'v1'); put(b1, 'old/page.html'); put(b1, 'assets/a.js');
  put(tree, 'cka/index.html', 'COURSE'); put(tree, 'cka/docs/m1/index.html', 'COURSE2');
  publish(b1, tree, ['cka', 'ckad']);
  assert.equal(readFileSync(join(tree, 'index.html'), 'utf8'), 'v1');

  const b2 = tmp();
  put(b2, 'index.html', 'v2'); put(b2, 'assets/b.js');
  publish(b2, tree, ['cka', 'ckad']);

  assert.equal(readFileSync(join(tree, 'index.html'), 'utf8'), 'v2');
  assert.ok(!existsSync(join(tree, 'old')), 'stale folder removed');
  assert.ok(!existsSync(join(tree, 'assets/a.js')), 'stale file removed');
  assert.ok(existsSync(join(tree, 'assets/b.js')));
  assert.equal(readFileSync(join(tree, 'cka/index.html'), 'utf8'), 'COURSE');
  assert.equal(readFileSync(join(tree, 'cka/docs/m1/index.html'), 'utf8'), 'COURSE2');
  assert.equal(readFileSync(join(tree, 'CNAME'), 'utf8').trim(), 'kubestronaut.schoolofdevops.com');
  assert.ok(existsSync(join(tree, '.nojekyll')));
});

test('refuses a build that would write into a course folder', () => {
  const tree = tmp(); const b = tmp();
  put(b, 'index.html'); put(b, 'cka/index.html', 'LANDING');
  put(tree, 'cka/index.html', 'COURSE');
  assert.throws(() => publish(b, tree, []), /refusing/);
  assert.equal(readFileSync(join(tree, 'cka/index.html'), 'utf8'), 'COURSE');
});

test('refuses a build with a folder named like a course id', () => {
  const tree = tmp(); const b = tmp();
  put(b, 'index.html'); put(b, 'ckad/x.html');
  assert.throws(() => publish(b, tree, ['ckad']), /course/);
});
