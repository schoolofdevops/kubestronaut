#!/usr/bin/env node
// Serve the whole domain on one local port: the landing build at /, course builds at their paths.
//
//   node scripts/serve-all.mjs [--port 8080] [--landing build] --course cka=/path/to/site/build [--course ckad=...]
//
// A course build is expected to be built with baseUrl "/<id>/". Unknown paths get the landing 404.html.
import { createServer } from 'node:http';
import { existsSync, readFileSync, statSync } from 'node:fs';
import { extname, join, normalize, resolve, sep } from 'node:path';

const TYPES = {
  '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.mjs': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8', '.json': 'application/json', '.svg': 'image/svg+xml', '.png': 'image/png',
  '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.ico': 'image/x-icon', '.txt': 'text/plain; charset=utf-8',
  '.xml': 'application/xml', '.woff2': 'font/woff2', '.woff': 'font/woff', '.pdf': 'application/pdf', '.webp': 'image/webp',
};

export function parseArgs(argv) {
  const o = { port: 8080, landing: 'build', courses: {} };
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a === '--port') o.port = Number(argv[++i]);
    else if (a === '--landing') o.landing = argv[++i];
    else if (a === '--course') {
      const [id, dir] = String(argv[++i]).split('=');
      if (!id || !dir || !/^[a-z0-9-]+$/.test(id)) throw new Error('--course needs id=/path/to/build, id in lower case');
      o.courses[id] = dir;
    } else throw new Error(`unknown argument ${a}`);
  }
  return o;
}

function fileFor(root, rel) {
  const base = resolve(root);
  const target = normalize(join(base, rel));
  if (target !== base && !target.startsWith(base + sep)) return null; // path traversal
  const cands = [target, join(target, 'index.html'), target + '.html'];
  for (const c of cands) if (existsSync(c) && statSync(c).isFile()) return c;
  return null;
}

export function makeServer({ landing, courses }) {
  return createServer((req, res) => {
    let path;
    try { path = decodeURIComponent(new URL(req.url, 'http://x').pathname); } catch { path = '/'; }
    let root = landing;
    let rel = path;
    for (const [id, dir] of Object.entries(courses)) {
      if (path === `/${id}`) { res.writeHead(301, { Location: `/${id}/` }); return res.end(); }
      if (path.startsWith(`/${id}/`)) { root = dir; rel = path.slice(id.length + 1); break; }
    }
    let file = fileFor(root, rel);
    let status = 200;
    if (!file) {
      file = fileFor(landing, '/404.html');
      status = 404;
      if (!file) { res.writeHead(404); return res.end('not found'); }
    }
    res.writeHead(status, { 'Content-Type': TYPES[extname(file)] ?? 'application/octet-stream' });
    res.end(readFileSync(file));
  });
}

if (import.meta.url === `file://${process.argv[1]}`) {
  try {
    const o = parseArgs(process.argv.slice(2));
    for (const [name, dir] of [['landing', o.landing], ...Object.entries(o.courses)])
      if (!existsSync(join(dir, 'index.html'))) throw new Error(`${name}: no index.html in ${dir}`);
    makeServer(o).listen(o.port, '127.0.0.1', () => {
      console.log(`landing   http://127.0.0.1:${o.port}/   <- ${o.landing}`);
      for (const [id, dir] of Object.entries(o.courses)) console.log(`${id.padEnd(9)} http://127.0.0.1:${o.port}/${id}/   <- ${dir}`);
    });
  } catch (e) {
    console.error(String(e.message ?? e));
    process.exit(2);
  }
}
