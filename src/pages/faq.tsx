import React from 'react';
import Layout from '@theme/Layout';
import Link from '@docusaurus/Link';
import useDocusaurusContext from '@docusaurus/useDocusaurusContext';
import JsonLd from '../components/JsonLd';
import { ALL_QA, CHECKED } from '../lib/faq';
import { faqPage, breadcrumbs } from '../lib/schema';
import { formatDate, programBySlug } from '../lib/catalogue';

export default function Faq(): React.JSX.Element {
  const { siteConfig } = useDocusaurusContext();
  const prog = programBySlug('kubestronaut');
  return (
    <Layout title="Questions and answers" description="Short answers about the Kubestronaut and Golden Kubestronaut programs, the exams, and what is free and paid here.">
      <JsonLd data={[faqPage(ALL_QA), breadcrumbs(siteConfig.url, [{ name: 'Home', path: '/' }, { name: 'Questions and answers', path: '/faq/' }])]} />
      <main className="page-narrow">
        <h1>Questions and answers</h1>
        <p>
          Program and exam facts were checked on {formatDate(CHECKED)}. Source: the{' '}
          <a href={prog.source}>program page of the Cloud Native Computing Foundation</a>. See also the{' '}
          <Link to="/kubestronaut/">Kubestronaut</Link> and <Link to="/golden-kubestronaut/">Golden Kubestronaut</Link> pages.
        </p>
        {ALL_QA.map((x) => (
          <section key={x.id} id={x.id}>
            <h2>{x.q}</h2>
            <p>{x.a}</p>
          </section>
        ))}
      </main>
    </Layout>
  );
}
