import React from 'react';
import Link from '@docusaurus/Link';
import Layout from '@theme/Layout';
import useDocusaurusContext from '@docusaurus/useDocusaurusContext';
import JsonLd from './JsonLd';
import { breadcrumbs } from '../lib/schema';
import { allCurricula, allPrograms, byId, courseHref, examLabel, examPath, formatDate, programsOf, statusLabel, typeLabel } from '../lib/catalogue';

export default function ExamPage({ examId }: { examId: string }): React.JSX.Element {
  const { siteConfig } = useDocusaurusContext();
  const c = byId(examId);
  const cur = allCurricula[c.id];
  const label = examLabel(c.id);
  const progs = programsOf(c.id);
  const href = courseHref(c);
  const desc = `${label} is the ${c.exam} exam. It is a ${typeLabel(c.type)} exam. See its topics and their weights, and the state of our ${label} course.`;
  return (
    <Layout title={`${label}: ${c.exam}`} description={desc}>
      <JsonLd data={breadcrumbs(siteConfig.url, [
        { name: 'Home', path: '/' }, { name: 'Courses', path: '/courses/' }, { name: label, path: examPath(c.id) },
      ])} />
      <main className="page-narrow">
        <nav aria-label="Breadcrumb"><Link to="/">Home</Link> / <Link to="/courses/">Courses</Link> / {label}</nav>
        <h1>{label}: {c.exam}</h1>

        <h2>What is the {label} exam?</h2>
        <p>
          {label} is the {c.exam} exam. It is a {typeLabel(c.type)} exam.
          {c.minutes ? ` It lasts ${c.minutes} minutes.` : ''}
          {c.questions ? ` It has ${c.questions} questions.` : ''}
          {c.passMark ? ` The pass mark is ${c.passMark}%.` : ' We have not confirmed its length and pass mark yet.'}
          {' '}Check the official exam page before you book, because exams change.
        </p>
        <p>
          It counts for:{' '}
          {progs.map((p, i) => (
            <span key={p.name}>
              {i > 0 ? ', ' : ''}
              <Link to={`/${allPrograms.find((x) => x.name === p.name)!.slug}/`}>{p.name}</Link>
              {p.from ? ` (from ${formatDate(p.from)})` : ''}
            </span>
          ))}.
        </p>

        <h2>What does the {label} exam test?</h2>
        <p>These are the topic areas and their weights in the exam curriculum.</p>
        {cur.domains.map((d) => (
          <section key={d.name}>
            <h3>{d.name} ({d.weight}%)</h3>
            <ul>{d.competencies.map((t) => <li key={t}>{t}</li>)}</ul>
          </section>
        ))}
        <p>
          Source: the <a href={cur.source}>curriculum for {label}</a>, checked {formatDate(cur.checked)}.
          Curriculum (c) Cloud Native Computing Foundation, CC BY 4.0. The text here is adapted from it.
          Where the exam page of the Linux Foundation was the source, the topics are in our own words.
        </p>

        <h2>Is there a {label} course here?</h2>
        <p>
          Status: <strong>{statusLabel(c.status)}</strong>.{' '}
          {href
            ? <>The course site is open. <a href={href}>Open the {label} course</a>.{c.note ? ` ${c.note}` : ''}</>
            : c.status === 'in-build'
              ? 'We are building this course now. It has no course site yet.'
              : 'This course is planned. We have not started the build.'}
        </p>
        <p><Link to="/courses/">See all courses</Link>.</p>
      </main>
    </Layout>
  );
}
