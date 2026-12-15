// Checks the finished build. Run by `npm run build`; exits 1 on any finding.
import { readFileSync, readdirSync, statSync, existsSync } from 'node:fs';
import { join, extname } from 'node:path';

const root = process.argv[2] ?? 'build';
const courses = JSON.parse(readFileSync(new URL('../data/courses.json', import.meta.url), 'utf8'));
const notLive = courses.filter((c) => c.status !== 'live').map((c) => c.id);
const live = courses.filter((c) => c.status === 'live').map((c) => c.id);
const SITE = 'https://kubestronaut.schoolofdevops.com';
// Built from pieces so this file never matches its own check.
const BAD_SPELLING = new RegExp(['kubesto' + 'naut', 'kubestro' + 'nout', 'gol' + 'der\\b'].join('|'), 'i');

function* walk(dir) {
  for (const n of readdirSync(dir)) {
    const p = join(dir, n);
    if (statSync(p).isDirectory()) yield* walk(p);
    else yield p;
  }
}
// The build is minified: attributes may have no quotes. Read tags and attributes tolerantly.
const tags = (h, name) => [...h.matchAll(new RegExp(`<${name}(\\s[^>]*)?>`, 'gi'))].map((m) => attrs(m[1] ?? ''));
function attrs(s) {
  const o = {};
  for (const m of s.matchAll(/([\w:-]+)(?:=(?:"([^"]*)"|'([^']*)'|([^\s>]+)))?/g)) o[m[1].toLowerCase()] = m[2] ?? m[3] ?? m[4] ?? '';
  return o;
}
const decode = (t) => t.replace(/&#x27;|&#39;/g, "'").replace(/&quot;/g, '"').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&');
const textOf = (h) => decode(h.replace(/<script[\s\S]*?<\/script>|<style[\s\S]*?<\/style>/g, ' ').replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' '));

const metas0 = (h) => tags(h, 'meta');
const findings = [];
const titles = new Map();
const descs = new Map();
const textExt = new Set(['.html', '.js', '.css', '.json', '.txt', '.xml']);

for (const f of walk(root)) {
  if (!textExt.has(extname(f))) continue;
  const t = readFileSync(f, 'utf8');
  const rel = f.slice(root.length + 1);
  if (/localhost|127\.0\.0\.1/i.test(t)) findings.push(`${rel}: references localhost`);
  if (/mailto:/i.test(t)) findings.push(`${rel}: has a mailto: link`);
  if (/\/Users\/|\/home\/[a-z]/.test(t)) findings.push(`${rel}: has a private path`);
  if (BAD_SPELLING.test(t)) findings.push(`${rel}: misspelling`);
  if (extname(f) !== '.html') continue;

  for (const a of tags(t, 'a')) {
    const h = a.href ?? '';
    for (const id of notLive) if (h === `/${id}` || h.startsWith(`/${id}/`)) findings.push(`${rel}: links to ${h}, course ${id} is not live`);
  }
  for (const a of [...tags(t, 'script'), ...tags(t, 'link')]) {
    const u = a.src ?? a.href ?? '';
    if (/^https?:\/\//.test(u) && !u.startsWith(SITE) && !['canonical', 'alternate', 'icon'].includes(a.rel)) findings.push(`${rel}: loads from another host: ${u}`);
    if (a.src && /^https?:\/\//.test(a.src) && !a.src.startsWith(SITE)) findings.push(`${rel}: script from another host: ${a.src}`);
  }
  if (metas0(t).some((m) => m.name === 'robots' && /noindex/.test(m.content))) continue; // not indexed

  // ---- search and AI search checks, one set per page ----
  const title = (t.match(/<title[^>]*>([^<]*)<\/title>/) ?? [])[1];
  const metas = tags(t, 'meta');
  const desc = metas.find((m) => m.name === 'description')?.content;
  const canon = tags(t, 'link').find((l) => l.rel === 'canonical')?.href;
  if (!title) findings.push(`${rel}: no title`);
  else if (titles.has(title)) findings.push(`${rel}: title is the same as ${titles.get(title)}`);
  else titles.set(title, rel);
  if (!desc) findings.push(`${rel}: no meta description`);
  else if (descs.has(desc)) findings.push(`${rel}: description is the same as ${descs.get(desc)}`);
  else descs.set(desc, rel);
  if (!canon || !canon.startsWith(SITE + '/')) findings.push(`${rel}: canonical missing or not on ${SITE}: ${canon}`);
  if (metas.find((m) => m.property === 'og:image')?.content !== `${SITE}/img/share.png`) findings.push(`${rel}: og:image missing`);
  if (!metas.some((m) => m.name === 'twitter:card')) findings.push(`${rel}: twitter:card missing`);
  if (attrs((t.match(/<html([^>]*)>/) ?? [])[1] ?? '').lang !== 'en') findings.push(`${rel}: html lang is not en`);
  const h1s = (t.match(/<h1[\s>]/g) ?? []).length;
  if (h1s !== 1) findings.push(`${rel}: ${h1s} h1 elements, need 1`);

  const vis = textOf(t);
  for (const m of t.matchAll(/<script[^>]*type="?application\/ld\+json"?[^>]*>([\s\S]*?)<\/script>/g)) {
    let j;
    try { j = JSON.parse(decode(m[1])); } catch { findings.push(`${rel}: JSON-LD does not parse`); continue; }
    for (const node of [].concat(j)) {
      if (node['@type'] === 'FAQPage') {
        for (const q of node.mainEntity) {
          if (!vis.includes(q.name) || !vis.includes(q.acceptedAnswer.text)) findings.push(`${rel}: FAQ markup is not in the visible text: ${q.name}`);
        }
      }
      const courseUrls = node['@type'] === 'Course' ? [node.url]
        : (node.itemListElement ?? []).filter((i) => i.item?.['@type'] === 'Course').map((i) => i.item.url);
      for (const u of courseUrls) if (!live.some((id) => u === `${SITE}/${id}/`)) findings.push(`${rel}: Course markup for a course that is not live: ${u}`);
    }
  }
}

for (const need of ['CNAME', '.nojekyll', '404.html', 'index.html', 'robots.txt', 'sitemap.xml', 'llms.txt', 'llms-full.txt', 'img/share.png']) {
  if (!existsSync(join(root, need))) findings.push(`missing ${need} in build`);
}
if (existsSync(join(root, 'robots.txt'))) {
  const r = readFileSync(join(root, 'robots.txt'), 'utf8');
  if (/Disallow:\s*\S/.test(r)) findings.push('robots.txt disallows something');
  if (!r.includes(`Sitemap: ${SITE}/sitemap.xml`)) findings.push('robots.txt lacks the landing sitemap');
  for (const id of live) if (!r.includes(`Sitemap: ${SITE}/${id}/sitemap.xml`)) findings.push(`robots.txt lacks the sitemap of live course ${id}`);
  for (const id of notLive) if (r.includes(`/${id}/sitemap.xml`)) findings.push(`robots.txt lists a course that is not live: ${id}`);
}
// The landing must never make a route at /<exam id>/. Those paths belong to the course sites.
for (const c of courses) {
  if (existsSync(join(root, c.id))) findings.push(`route collision: the build has /${c.id}/, which belongs to a course site`);
}
if (existsSync(join(root, 'sitemap.xml'))) {
  for (const c of courses) if (new RegExp(`<loc>${SITE}/${c.id}/</loc>`).test(readFileSync(join(root, 'sitemap.xml'), 'utf8'))) findings.push(`sitemap lists /${c.id}/`);
}

if (findings.length) {
  console.error('check-build FAILED:\n' + findings.map((f) => '  ' + f).join('\n'));
  process.exit(1);
}
console.log(`check-build ok (${root}, ${titles.size} indexable pages)`);
