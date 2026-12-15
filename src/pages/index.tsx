import React from 'react';
import Link from '@docusaurus/Link';
import Layout from '@theme/Layout';
import useDocusaurusContext from '@docusaurus/useDocusaurusContext';
import Catalogue from '../components/Catalogue';
import JsonLd from '../components/JsonLd';
import { allCourses, formatDate, programBySlug } from '../lib/catalogue';
import { CHECKED, EXTRA_QA, MAIN_QA } from '../lib/faq';
import { courseList, organization, website } from '../lib/schema';

const MORE: Record<string, React.ReactNode> = {
  'what-is-kubestronaut': <>See the <Link to="/kubestronaut/">Kubestronaut page</Link>.</>,
  'what-is-golden': <>See the <Link to="/golden-kubestronaut/">Golden Kubestronaut page</Link>.</>,
  'what-each-tests': <>Pick an exam in the <Link to="/courses/">course catalogue</Link>.</>,
  'free-and-paid': <>Read the <Link to="/licence/">licence page</Link>.</>,
};

export default function Home(): React.JSX.Element {
  const { siteConfig } = useDocusaurusContext();
  const prog = programBySlug('kubestronaut');
  const which = EXTRA_QA.find((x) => x.id === 'which-open')!;
  const description =
    'Free lessons, labs and slide decks for the Kubestronaut and Golden Kubestronaut exams, one course for each exam. An open learning initiative by School of DevOps.';
  return (
    <Layout title="Courses for the Kubestronaut and Golden Kubestronaut exams" description={description}>
      <JsonLd data={[organization(siteConfig.url), website(siteConfig.url, siteConfig.title, description), courseList(siteConfig.url)]} />
      <main className="page-wide">
        <header className="hero-home">
          <h1>{siteConfig.title}</h1>
          <p style={{ fontSize: '1.3rem' }}>{siteConfig.tagline}</p>
          <p>
            This site is one path through the Kubernetes and cloud native certification exams. Each exam gets
            its own course, with lessons, labs and slide decks. The courses are built in the open, one at a time.
          </p>
          <p>
            Program facts on this site were checked on {formatDate(CHECKED)}. Source:{' '}
            <a href={prog.source}>program page of the Cloud Native Computing Foundation</a>.
          </p>
        </header>

        {MAIN_QA.map((x) => (
          <section key={x.id} id={x.id}>
            <h2>{x.q}</h2>
            <p>{x.a} {MORE[x.id]}</p>
          </section>
        ))}

        <h2>Which courses can I open today?</h2>
        <p>{which.a} <Link to="/courses/">See the full catalogue</Link>.</p>
        <Catalogue />

        <h2>Is this the official program, and who is behind it?</h2>
        <p>
          No, it is not official. It is an independent project of School of DevOps. Gourav J Shah builds
          and teaches these courses. Read the story on the <Link to="/about/">about page</Link>, and more
          answers on the <Link to="/faq/">questions and answers page</Link>.
        </p>
        <p>
          The free lessons, labs and decks are CC BY-NC-SA 4.0. The paid parts are not under an open licence.
          The <Link to="/licence/">licence page</Link> has the details.
        </p>
      </main>
    </Layout>
  );
}
