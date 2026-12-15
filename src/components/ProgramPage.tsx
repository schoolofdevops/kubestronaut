import React from 'react';
import Link from '@docusaurus/Link';
import Layout from '@theme/Layout';
import useDocusaurusContext from '@docusaurus/useDocusaurusContext';
import JsonLd from './JsonLd';
import { breadcrumbs } from '../lib/schema';
import { allCourses, byId, examLabel, examPath, formatDate, listIds, programBySlug, typeLabel } from '../lib/catalogue';

export default function ProgramPage({ slug }: { slug: 'kubestronaut' | 'golden-kubestronaut' }): React.JSX.Element {
  const { siteConfig } = useDocusaurusContext();
  const p = programBySlug(slug);
  const ch = p.changes[0];
  const ordered = allCourses.map((c) => c.id).filter((id) => p.exams.includes(id));
  const desc = `The ${p.name} program has ${p.exams.length} exams today: ${listIds(ordered)}. See each exam, its type, and the order this series suggests.`;
  return (
    <Layout title={`${p.name}: the exams and a suggested order`} description={desc}>
      <JsonLd data={breadcrumbs(siteConfig.url, [{ name: 'Home', path: '/' }, { name: p.name, path: `/${slug}/` }])} />
      <main className="page-narrow">
        <h1>{p.name}</h1>

        <h2>Which exams does {p.name} need?</h2>
        <p>
          The list today has {p.exams.length} exams: {listIds(ordered)}.
          {ch ? ` On ${formatDate(ch.date)}, ${listIds(ch.adds)} is added to the list.` : ''}
        </p>
        <p>
          Source: the <a href={p.source}>program page of the Cloud Native Computing Foundation</a>, checked {formatDate(p.checked)}.
          Read it for the rules of the program. We do not repeat them here.
        </p>

        <h2>In what order should I take the exams?</h2>
        <p>This is the order this series suggests for this program. It is not an official order.</p>
        <ol>
          {ordered.map((id) => {
            const c = byId(id);
            return (
              <li key={id}>
                <Link to={examPath(id)}>{examLabel(id)}</Link>: {c.exam}, {typeLabel(c.type)}.
              </li>
            );
          })}
        </ol>
        {ch && (
          <p>
            From {formatDate(ch.date)}: <Link to={examPath(ch.adds[0])}>{examLabel(ch.adds[0])}</Link>
            {ch.adds.length > 1 ? ' and others' : ''} is added.
          </p>
        )}
        <p>
          This is an independent project. It is not the {p.name} program itself. <Link to="/courses/">See the courses</Link>.
        </p>
      </main>
    </Layout>
  );
}
