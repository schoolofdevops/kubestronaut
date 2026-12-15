// Writes robots.txt, llms.txt and llms-full.txt into the build, from the same data files as the pages.
// Run after `docusaurus build` (npm run build does it).
import { readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const root = process.argv[2] ?? 'build';
const read = (f) => JSON.parse(readFileSync(new URL(`../data/${f}`, import.meta.url), 'utf8'));
const courses = read('courses.json');
const programs = read('programs.json');
const curricula = read('curricula.json');
const SITE = 'https://kubestronaut.schoolofdevops.com';
const TITLE = 'Kubestronaut Path';
const TAGLINE = 'An open learning initiative by School of DevOps';
const up = (s) => s.toUpperCase();
const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
const date = (iso) => { const [y, m, d] = iso.split('-').map(Number); return `${d} ${MONTHS[m - 1]} ${y}`; };
const list = (ids) => { const u = ids.map(up); return u.length < 2 ? u.join('') : `${u.slice(0, -1).join(', ')} and ${u.at(-1)}`; };
const type = (t) => (t === 'hands-on' ? 'hands-on' : 'multiple choice');
const live = courses.filter((c) => c.status === 'live');
const label = { live: 'Open', 'in-build': 'In build', planned: 'Planned' };

// robots.txt: allow everyone, AI crawlers included. List the landing sitemap and each live course sitemap.
const robots = [
  '# All crawlers are welcome, including AI crawlers.',
  'User-agent: *',
  'Allow: /',
  '',
  `Sitemap: ${SITE}/sitemap.xml`,
  ...live.map((c) => `Sitemap: ${SITE}/${c.id}/sitemap.xml`),
  '',
].join('\n');

const exams = (c) => {
  const f = [`${type(c.type)} exam`];
  if (c.minutes) f.push(`${c.minutes} minutes`);
  if (c.questions) f.push(`${c.questions} questions`);
  if (c.passMark) f.push(`pass mark ${c.passMark}%`);
  return f.join(', ');
};
const progsOf = (id) => programs.filter((p) => p.exams.includes(id) || p.changes.some((ch) => ch.adds.includes(id))).map((p) => p.name).join(', ');

const llms = [
  `# ${TITLE}`,
  '',
  `> ${TAGLINE}. One course for each Kubestronaut and Golden Kubestronaut exam, with free lessons, labs and slide decks. This is an independent project of School of DevOps. It is not affiliated with, sponsored by or endorsed by the Cloud Native Computing Foundation or The Linux Foundation, and it is not official.`,
  '',
  'Free on this site: lessons, labs and slide decks (CC BY-NC-SA 4.0). Paid, on Udemy, not open yet: videos, quizzes, timed drills and mock exams.',
  '',
  '## Pages',
  `- [Home](${SITE}/): what the path is and the main questions answered`,
  `- [Courses](${SITE}/courses/): every exam, its type and the true state of its course`,
  ...programs.map((p) => `- [${p.name}](${SITE}/${p.slug}/): the exams of the program and a suggested order`),
  `- [Questions and answers](${SITE}/faq/)`,
  `- [About](${SITE}/about/)`,
  `- [Licence](${SITE}/licence/)`,
  `- [Full text for AI assistants](${SITE}/llms-full.txt)`,
  '',
  '## Exams',
  ...courses.map((c) => `- [${up(c.id)}: ${c.exam}](${SITE}/exams/${c.id}/): ${exams(c)}. Course: ${label[c.status]}.`),
  '',
  '## Live courses',
  ...(live.length ? live.map((c) => `- [${up(c.id)} course](${SITE}/${c.id}/)`) : ['None yet. The courses are being built in the open.']),
  '',
].join('\n');

const full = [
  llms,
  '## Programs',
  ...programs.flatMap((p) => [
    `### ${p.name}`,
    `Exams today (${p.exams.length}): ${list(p.exams)}.`,
    ...p.changes.map((ch) => `On ${date(ch.date)}, ${list(ch.adds)} is added.`),
    `Source: ${p.source} (checked ${date(p.checked)}).`,
    '',
  ]),
  '## Suggested order',
  `This is the order this series suggests. It is not an official order: ${list(courses.map((c) => c.id))}.`,
  '',
  '## Exam details',
  ...courses.flatMap((c) => [
    `### ${up(c.id)}: ${c.exam}`,
    `${exams(c)}. Counts for: ${progsOf(c.id)}. Course status: ${label[c.status]}.`,
    ...(curricula[c.id]?.domains ?? []).map((d) => `- ${d.name} (${d.weight}%): ${d.competencies.join('; ')}`),
    curricula[c.id] ? `Curriculum source: ${curricula[c.id].source} (checked ${date(curricula[c.id].checked)}). Curriculum (c) Cloud Native Computing Foundation, CC BY 4.0.` : '',
    '',
  ]),
].join('\n');

writeFileSync(join(root, 'robots.txt'), robots);
writeFileSync(join(root, 'llms.txt'), llms);
writeFileSync(join(root, 'llms-full.txt'), full);
console.log(`seo files written to ${root}: robots.txt, llms.txt, llms-full.txt`);
