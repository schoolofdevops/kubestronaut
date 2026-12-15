#!/usr/bin/env node
// Publish the landing build into the ROOT of a gh-pages working tree without touching course folders.
//
// usage: node scripts/publish-landing.mjs <build-dir> <pages-tree>
//
// How course folders survive:
//   1. The landing owns only the files listed in <pages-tree>/.landing-manifest.json, written by the
//      previous run. Only those files are deleted. Nothing else is ever deleted.
//   2. Before copying, the script refuses to run if the build has a top-level name that is already a
//      folder in the tree and is not owned by the landing (that is a course folder), or that is the id
//      of a course in data/courses.json.
//   3. Then it copies the build over the root, adds CNAME and .nojekyll, and writes the new manifest.
import { cpSync, existsSync, mkdirSync, readdirSync, readFileSync, rmSync, rmdirSync, statSync, writeFileSync } from 'node:fs';
import { join, dirname, relative, sep } from 'node:path';

export const MANIFEST = '.landing-manifest.json';
export const DOMAIN = 'kubestronaut.schoolofdevops.com';

function* walk(dir, base = dir) {
  for (const n of readdirSync(dir)) {
    const p = join(dir, n);
    if (statSync(p).isDirectory()) yield* walk(p, base);
    else yield relative(base, p).split(sep).join('/');
  }
}

function pruneEmpty(tree, rel) {
  let d = dirname(rel);
  while (d && d !== '.') {
    const abs = join(tree, d);
    if (existsSync(abs) && readdirSync(abs).length === 0) rmdirSync(abs);
    else break;
    d = dirname(d);
  }
}

export function publish(buildDir, tree, courseIds = []) {
  if (!existsSync(join(buildDir, 'index.html'))) throw new Error(`no index.html in ${buildDir}`);
  mkdirSync(tree, { recursive: true });

  const mpath = join(tree, MANIFEST);
  const old = existsSync(mpath) ? JSON.parse(readFileSync(mpath, 'utf8')).files : [];
  const oldTop = new Set(old.map((f) => f.split('/')[0]));

  // Guard: never write into a folder the landing does not own.
  for (const name of readdirSync(buildDir)) {
    const inTree = join(tree, name);
    const foreignDir = existsSync(inTree) && statSync(inTree).isDirectory() && !oldTop.has(name) && name !== '.git';
    if (foreignDir) throw new Error(`refusing: build has "${name}", which is a folder in the pages tree that the landing does not own`);
    if (courseIds.includes(name)) throw new Error(`refusing: build has "${name}", which is the id of a course`);
  }

  // 1. remove only what the previous landing run wrote
  for (const f of old) {
    rmSync(join(tree, f), { force: true });
    pruneEmpty(tree, f);
  }
  // 2. copy the new build
  cpSync(buildDir, tree, { recursive: true });
  writeFileSync(join(tree, 'CNAME'), DOMAIN + '\n');
  writeFileSync(join(tree, '.nojekyll'), '');
  // 3. record what we own now
  const owned = [...walk(buildDir), 'CNAME', '.nojekyll'];
  const files = [...new Set(owned)].sort();
  writeFileSync(mpath, JSON.stringify({ note: 'Files owned by the landing build. Course folders are never listed.', files }, null, 2) + '\n');
  return files;
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const [buildDir, tree] = process.argv.slice(2);
  if (!buildDir || !tree) {
    console.error('usage: publish-landing.mjs <build-dir> <pages-tree>');
    process.exit(2);
  }
  const courses = JSON.parse(readFileSync(new URL('../data/courses.json', import.meta.url), 'utf8'));
  try {
    const files = publish(buildDir, tree, courses.map((c) => c.id));
    console.log(`published ${files.length} landing files to ${tree}`);
  } catch (e) {
    console.error(String(e.message ?? e));
    process.exit(1);
  }
}
