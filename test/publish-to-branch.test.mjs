import test from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { mkdtempSync, mkdirSync, writeFileSync, existsSync, readFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

const sh = (cmd, args, cwd) => execFileSync(cmd, args, { cwd, encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] });
const put = (root, rel, text) => { const p = join(root, rel); mkdirSync(join(p, '..'), { recursive: true }); writeFileSync(p, text); };
const script = new URL('../scripts/publish-to-branch.sh', import.meta.url).pathname;
const env = { ...process.env, GIT_AUTHOR_NAME: 't', GIT_AUTHOR_EMAIL: 't@example.invalid' };

test('against a fake gh-pages with a cka/ folder: cka survives, stale landing files go', () => {
  const dir = mkdtempSync(join(tmpdir(), 'ghp-'));
  const bare = join(dir, 'remote.git');
  sh('git', ['init', '--bare', '-b', 'gh-pages', bare]);
  // a course repo pushes cka/ first
  const seed = join(dir, 'seed');
  sh('git', ['clone', bare, seed]);
  put(seed, 'cka/index.html', 'CKA'); put(seed, 'cka/docs/a/index.html', 'CKADOC');
  sh('git', ['add', '-A'], seed);
  sh('git', ['-c', 'user.name=c', '-c', 'user.email=c@example.invalid', 'commit', '-m', 'cka'], seed);
  sh('git', ['push', 'origin', 'HEAD:gh-pages'], seed);

  const b1 = join(dir, 'b1'); put(b1, 'index.html', 'V1'); put(b1, 'old/x.html', 'OLD');
  execFileSync(script, [b1, bare], { env });
  const b2 = join(dir, 'b2'); put(b2, 'index.html', 'V2');
  execFileSync(script, [b2, bare], { env });
  // running again with the same build changes nothing
  const out = execFileSync(script, [b2, bare], { env, encoding: 'utf8' });
  assert.match(out, /already has/);

  const check = join(dir, 'check');
  sh('git', ['clone', '--branch', 'gh-pages', bare, check]);
  assert.equal(readFileSync(join(check, 'cka/index.html'), 'utf8'), 'CKA');
  assert.equal(readFileSync(join(check, 'cka/docs/a/index.html'), 'utf8'), 'CKADOC');
  assert.equal(readFileSync(join(check, 'index.html'), 'utf8'), 'V2');
  assert.ok(!existsSync(join(check, 'old')));
  assert.equal(readFileSync(join(check, 'CNAME'), 'utf8').trim(), 'kubestronaut.schoolofdevops.com');
  assert.ok(existsSync(join(check, '.nojekyll')));
});
