import React from 'react';
import Layout from '@theme/Layout';
import Catalogue from '../components/Catalogue';
import JsonLd from '../components/JsonLd';
import useDocusaurusContext from '@docusaurus/useDocusaurusContext';
import { breadcrumbs, courseList } from '../lib/schema';

export default function Courses(): React.JSX.Element {
  const { siteConfig } = useDocusaurusContext();
  return (
    <Layout title="Courses, exam by exam" description="One course for each Kubestronaut and Golden Kubestronaut exam: the exam type, length, pass mark and the true state of each course.">
      <JsonLd data={[courseList(siteConfig.url), breadcrumbs(siteConfig.url, [{ name: 'Home', path: '/' }, { name: 'Courses', path: '/courses/' }])]} />
      <main className="page-wide">
        <h1>Courses</h1>
        <p>
          One course for each exam. The status on each card is the true state today. "In build" means we are
          writing it now. "Planned" means we have not started the build. A link appears only when the
          course site is open.
        </p>
        <p>
          Exam facts here are the public ones: the type of exam, its length, and the pass mark. Check the
          official exam page before you book. Exams change.
        </p>
        <Catalogue />
      </main>
    </Layout>
  );
}
